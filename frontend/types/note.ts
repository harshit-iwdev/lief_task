export interface Note {
  id: string;
  patientId: string;
  doctorId: string;
  title: string;
  content: string;
  noteType: 'MANUAL' | 'SCANNED' | 'DICTATED';
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'DELETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  tags: string[];
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: User;
  documents?: Document[];
}

export interface Patient {
  id: string;
  nhsNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';
  address?: string;
  phoneNumber?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  nhsNumber: string;
  firstName: string;
  lastName: string;
  role: 'DOCTOR' | 'NURSE' | 'ADMIN' | 'SPECIALIST';
  hospital: string;
  department?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  noteId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  originalText?: string;
  confidence?: number;
  isProcessed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteRequest {
  patientId: string;
  title: string;
  content: string;
  noteType?: 'MANUAL' | 'SCANNED' | 'DICTATED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateNoteRequest {
  title?: string;
  content?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'DELETED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface OCRResult {
  text: string;
  confidence: number;
  processingTime: number;
} 