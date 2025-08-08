import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { NotesService } from './notes.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Notes')
@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) {}

    @Get()
    async getNotes(@Body() body: any): Promise<any> {
        const doctorId = body.doctorId || await this.notesService.getDefaultDoctorId();
        const notes = await this.notesService.findAll(doctorId);
        return notes;
    }

    @Get(':id')
    async getNote(@Param('id') id: string, @Body() body: any): Promise<any> {
        const doctorId = body.doctorId || await this.notesService.getDefaultDoctorId();
        const note = await this.notesService.findOne(id, doctorId);
        return note;
    }

    @Post()
    async createNote(@Body() body: any): Promise<any> {
        const doctorId = body.doctorId || await this.notesService.getDefaultDoctorId();
        const note = await this.notesService.create(body, doctorId);
        return note;
    }

    @Put(':id')
    async updateNote(@Param('id') id: string, @Body() body: any): Promise<any> {
        const doctorId = body.doctorId || await this.notesService.getDefaultDoctorId();
        const note = await this.notesService.update(id, body, doctorId);
        return note;
    }

    @Delete(':id')
    async deleteNote(@Param('id') id: string, @Body() body: any): Promise<any> {
        const doctorId = body.doctorId || await this.notesService.getDefaultDoctorId();
        await this.notesService.remove(id, doctorId);
        return { message: 'Note deleted successfully' };
    }

    @Post('process-scanned-note')
    async processScannedNote(@Body() body: any): Promise<any> {
        const doctorId = body.doctorId || await this.notesService.getDefaultDoctorId();
        const note = await this.notesService.processScannedNote(body.noteId, body.documentId, body.transcribedText, body.confidence, doctorId);
        return note;
    }
} 