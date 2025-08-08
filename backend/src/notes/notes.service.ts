import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { Note, Prisma } from '@prisma/client';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) {}

  async getDefaultDoctorId(): Promise<string> {
    const doctor = await this.prisma.user.findFirst({
      where: { role: 'DOCTOR' },
      select: { id: true },
    });
    
    if (!doctor) {
      throw new NotFoundException('No doctor found in the system');
    }
    
    return doctor.id;
  }

  async create(createNoteDto: CreateNoteDto, doctorId: string): Promise<Note> {
    const { patientId, ...noteData } = createNoteDto;
console.log(createNoteDto, "---createNoteDto---13");
    // Verify patient exists
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });
console.log(patient, "---patient---18");
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }
console.log(noteData, "---noteData---22");
    return this.prisma.note.create({
      data: {
        ...noteData,
        patientId,
        doctorId,
      },
      include: {
        patient: true,
        doctor: true,
        documents: true,
      },
    });
  }

  async findAll(
    doctorId: string,
    filters?: {
      patientId?: string;
      status?: string;
      priority?: string;
      search?: string;
    },
  ): Promise<Note[]> {
    const where: Prisma.NoteWhereInput = {
      doctorId,
    };

    if (filters?.patientId) {
      where.patientId = filters.patientId;
    }

    if (filters?.status) {
      where.status = filters.status as any;
    }

    if (filters?.priority) {
      where.priority = filters.priority as any;
    }

    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { content: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.note.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            nhsNumber: true,
          },
        },
        doctor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        documents: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, doctorId: string): Promise<Note> {
    const note = await this.prisma.note.findFirst({
      where: {
        id,
        doctorId,
      },
      include: {
        patient: true,
        doctor: true,
        documents: true,
      },
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    return note;
  }

  async update(id: string, updateNoteDto: UpdateNoteDto, doctorId: string): Promise<Note> {
    // Verify note exists and belongs to doctor
    await this.findOne(id, doctorId);

    return this.prisma.note.update({
      where: { id },
      data: updateNoteDto,
      include: {
        patient: true,
        doctor: true,
        documents: true,
      },
    });
  }

  async remove(id: string, doctorId: string): Promise<void> {
    // Verify note exists and belongs to doctor
    await this.findOne(id, doctorId);

    await this.prisma.note.delete({
      where: { id },
    });
  }

  async processScannedNote(
    noteId: string,
    documentId: string,
    transcribedText: string,
    confidence: number,
    doctorId: string,
  ): Promise<Note> {
    // Verify note exists and belongs to doctor
    const note = await this.findOne(noteId, doctorId);

    // Update document with OCR results
    await this.prisma.document.update({
      where: { id: documentId },
      data: {
        originalText: transcribedText,
        confidence,
        isProcessed: true,
      },
    });

    // Update note content with transcribed text if confidence is high enough
    if (confidence > 0.8) {
      return this.prisma.note.update({
        where: { id: noteId },
        data: {
          content: transcribedText,
          noteType: 'SCANNED',
        },
        include: {
          patient: true,
          doctor: true,
          documents: true,
        },
      });
    }

    return note;
  }
} 