'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { DocumentArrowUpIcon, DocumentTextIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import api from '../lib/api';
import { Note } from '../types/note';

interface Patient {
  id: string;
  nhsNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
}

interface FileUploadProps {
  onClose: () => void;
  onFileUploaded: (note: Note) => void;
}

export default function FileUpload({ onClose, onFileUploaded }: FileUploadProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<string>('');
  const [confidence, setConfidence] = useState<number>(0);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');

  // Fetch patients on component mount
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/patients');
        setPatients(response.data);
        // Set the first patient as default if available
        if (response.data.length > 0) {
          setSelectedPatientId(response.data[0].id);
        }
      } catch (error) {
        console.error('Failed to fetch patients:', error);
      }
    };
    fetchPatients();
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setUploadedFile(acceptedFiles[0]);
      setOcrResult(''); // Reset OCR result when new file is selected
      setConfidence(0);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/tiff': ['.tiff', '.tif'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  const processFile = async () => {
    if (!uploadedFile || !selectedPatientId) return;

    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);
      formData.append('patientId', selectedPatientId);
      formData.append('title', uploadedFile.name);

      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const { note, ocrText, confidence: ocrConfidence } = response.data;
      
      setOcrResult(ocrText);
      setConfidence(ocrConfidence);
      
      toast.success('Document processed and note created successfully!');
      onFileUploaded(note);
      onClose(); // Close modal after successful upload
    } catch (error) {
      console.error('Failed to process file:', error);
      toast.error('Failed to process document. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getConfidenceClass = (confidence: number) => {
    if (confidence > 0.8) return 'confidence-high';
    if (confidence > 0.6) return 'confidence-medium';
    return 'confidence-low';
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container modal-container-large">
        <div className="modal-header">
          <h2 className="modal-title">Upload Scanned Document</h2>
          <button
            onClick={onClose}
            className="modal-close"
          >
            <XMarkIcon />
          </button>
        </div>

        <div className="modal-body">
          {/* Patient Selection */}
          <div className="form-group">
            <label className="form-label">
              Patient
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="form-input"
            >
              <option value="">Select a patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.firstName} {patient.lastName} (NHS: {patient.nhsNumber})
                </option>
              ))}
            </select>
          </div>

          {/* File Upload Area */}
          {!uploadedFile && (
            <div
              {...getRootProps()}
              className={`upload-area ${isDragActive ? 'upload-area-drag' : ''}`}
            >
              <input {...getInputProps()} />
              <DocumentArrowUpIcon className="upload-icon" />
              <p className="upload-title">
                {isDragActive ? 'Drop the file here' : 'Drag & drop a file here'}
              </p>
              <p className="upload-description">
                Supports PDF, JPEG, PNG, TIFF files up to 10MB
              </p>
              <div>
                <button type="button" className="btn btn-primary" onClick={() => document.getElementById('file-input')?.click()}>
                  Select File
                </button>
              </div>
            </div>
          )}

          {/* File Preview */}
          {uploadedFile && (
            <div>
              <div className="file-preview">
                <div className="file-info">
                  <DocumentTextIcon className="file-icon" />
                  <div className="file-details">
                    <h4>{uploadedFile.name}</h4>
                    <p>{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button
                  onClick={() => setUploadedFile(null)}
                  className="modal-close"
                >
                  <XMarkIcon />
                </button>
              </div>

              {/* OCR Processing */}
              {!ocrResult && (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <button
                    onClick={processFile}
                    disabled={isProcessing || !selectedPatientId}
                    className={`btn btn-primary ${isProcessing || !selectedPatientId ? 'btn-disabled' : ''}`}
                  >
                    {isProcessing ? 'Processing...' : 'Process Document & Create Note'}
                  </button>
                  {isProcessing && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                      Extracting text and creating note...
                    </p>
                  )}
                </div>
              )}

              {/* OCR Results Preview */}
              {ocrResult && (
                <div className="ocr-section">
                  <div className="ocr-header">
                    <h3 className="ocr-title">Extracted Text</h3>
                    <div className="confidence-badge">
                      <span className="confidence-label">Confidence:</span>
                      <span className={`confidence-value ${getConfidenceClass(confidence)}`}>
                        {(confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  <textarea
                    value={ocrResult}
                    readOnly
                    className="ocr-textarea"
                    placeholder="Extracted text will appear here..."
                  />

                  <div className="modal-actions">
                    <button
                      onClick={onClose}
                      className="btn btn-secondary"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 