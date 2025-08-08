import { Injectable, Logger } from '@nestjs/common';
import * as tesseract from 'node-tesseract-ocr';
import * as pdf from 'pdf-parse';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';

export interface OCRResult {
  text: string;
  confidence: number;
  processingTime: number;
}

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(private prisma: PrismaService) {}

  async uploadFile(file: Express.Multer.File, body: any): Promise<any> {
    try {
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Save file to uploads directory
      const fileName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(uploadsDir, fileName);
      fs.writeFileSync(filePath, file.buffer);

      // Process the document with OCR
      const ocrResult = await this.processDocument(filePath, file.mimetype);

      // Get default doctor ID
      const doctor = await this.prisma.user.findFirst({
        where: { role: 'DOCTOR' },
        select: { id: true },
      });

      if (!doctor) {
        throw new Error('No doctor found in the system');
      }

      // Create note with OCR result first
      const note = await this.prisma.note.create({
        data: {
          patientId: body.patientId,
          doctorId: doctor.id,
          title: body.title || file.originalname,
          content: ocrResult.text,
          noteType: 'SCANNED',
          priority: 'MEDIUM',
          tags: ['scanned', 'ocr'],
        },
        include: {
          patient: true,
          doctor: true,
          documents: true,
        },
      });

      // Create document record in database with the correct noteId
      const document = await this.prisma.document.create({
        data: {
          fileName: file.originalname,
          filePath: filePath,
          fileSize: file.size,
          mimeType: file.mimetype,
          originalText: ocrResult.text,
          confidence: ocrResult.confidence,
          isProcessed: true,
          noteId: note.id, // Use the actual note ID
        },
      });

      // Update the note to include the document
      const updatedNote = await this.prisma.note.findUnique({
        where: { id: note.id },
        include: {
          patient: true,
          doctor: true,
          documents: true,
        },
      });

      return {
        note: updatedNote,
        ocrText: ocrResult.text,
        confidence: ocrResult.confidence,
        processingTime: ocrResult.processingTime,
      };
    } catch (error) {
      this.logger.error(`File upload failed: ${error.message}`);
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  async extractTextFromImage(filePath: string): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      const config = {
        lang: 'eng',
        oem: 1,
        psm: 3,
      };

      const text = await tesseract.recognize(filePath, config);
      const processingTime = Date.now() - startTime;
      
      this.logger.log(`OCR completed in ${processingTime}ms`);

      return {
        text: text || 'No text extracted',
        confidence: 0.8, // Default confidence for node-tesseract-ocr
        processingTime,
      };
    } catch (error) {
      this.logger.error(`OCR processing failed: ${error.message}`);
      
      // Fallback: return a placeholder text with low confidence
      const processingTime = Date.now() - startTime;
      this.logger.warn('Using fallback text due to OCR failure');
      
      return {
        text: `[OCR processing failed: ${error.message}] This document was uploaded but text extraction could not be completed. Please review the document manually.`,
        confidence: 0.1, // Very low confidence for fallback
        processingTime,
      };
    }
  }

  async extractTextFromPDF(filePath: string): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      
      const processingTime = Date.now() - startTime;
      
      this.logger.log(`PDF text extraction completed in ${processingTime}ms`);

      return {
        text: data.text,
        confidence: 1.0, // PDF text extraction is typically 100% accurate
        processingTime,
      };
    } catch (error) {
      this.logger.error(`PDF text extraction failed: ${error.message}`);
      throw new Error(`PDF text extraction failed: ${error.message}`);
    }
  }

  async processDocument(filePath: string, mimeType: string): Promise<OCRResult> {
    this.logger.log(`Processing document: ${filePath} (${mimeType})`);

    if (mimeType.startsWith('image/')) {
      return this.extractTextFromImage(filePath);
    } else if (mimeType === 'application/pdf') {
      return this.extractTextFromPDF(filePath);
    } else {
      throw new Error(`Unsupported file type: ${mimeType}`);
    }
  }

  async validateOCRResult(result: OCRResult): Promise<boolean> {
    // Basic validation - check if we got meaningful text
    const hasText = result.text.trim().length > 0;
    const hasGoodConfidence = result.confidence > 0.5;
    
    return hasText && hasGoodConfidence;
  }
} 