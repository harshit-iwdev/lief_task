import { Body, Controller, Post, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { ApiTags, ApiConsumes, ApiBody } from '@nestjs/swagger';

@ApiTags('Documents')
@Controller('documents')
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
                patientId: {
                    type: 'string',
                },
                title: {
                    type: 'string',
                },
            },
        },
    })
    async uploadFile(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
                    new FileTypeValidator({ fileType: /(pdf|jpeg|jpg|png|tiff)$/ }),
                ],
            }),
        )
        file: Express.Multer.File,
        @Body() body: any
    ): Promise<any> {
        const result = await this.documentsService.uploadFile(file, body);
        return result;
    }

    @Post('ocr')
    async getOCR(@Body() body: any): Promise<any> {
        const ocrResult = await this.documentsService.extractTextFromImage(body.filePath);
        return ocrResult;
    }

    @Post('ocr/pdf')
    async getOCRPDF(@Body() body: any): Promise<any> {
        const ocrResult = await this.documentsService.extractTextFromPDF(body.filePath);
        return ocrResult;
    }

    @Post('ocr/document')
    async getOCRDocument(@Body() body: any): Promise<any> {
        const ocrResult = await this.documentsService.processDocument(body.filePath, body.mimeType);
        return ocrResult;
    }

    @Post('ocr/validate')
    async validateOCR(@Body() body: any): Promise<any> {
        const ocrResult = await this.documentsService.validateOCRResult(body.ocrResult);
        return ocrResult;
    }
} 