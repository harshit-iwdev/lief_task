'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Note, CreateNoteRequest } from '../types/note';
import { api } from '../lib/api';

const noteSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  content: z.string().min(1, 'Content is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  tags: z.array(z.string()).default([]),
});

type NoteFormData = z.infer<typeof noteSchema>;

interface Patient {
  id: string;
  nhsNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
}

interface NoteFormProps {
  onClose: () => void;
  onNoteCreated: (note: Note) => void;
}

export default function NoteForm({ onClose, onNoteCreated }: NoteFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<NoteFormData>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      priority: 'MEDIUM',
      tags: [],
    },
  });

  const watchedTags = watch('tags');

  // Fetch patients on component mount
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/patients');
        setPatients(response.data);
      } catch (error) {
        console.error('Failed to fetch patients:', error);
      } finally {
        setIsLoadingPatients(false);
      }
    };

    fetchPatients();
  }, []);

  const addTag = () => {
    if (tagInput.trim() && !watchedTags.includes(tagInput.trim())) {
      setValue('tags', [...watchedTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue('tags', watchedTags.filter(tag => tag !== tagToRemove));
  };

  const onSubmit = async (data: NoteFormData) => {
    setIsSubmitting(true);
    try {
      const createNoteRequest: CreateNoteRequest = {
        noteType: 'MANUAL',
        patientId: data.patientId,
        title: data.title,
        content: data.content,
        priority: data.priority,
        tags: data.tags,
      };
      console.log(createNoteRequest, "---createNoteRequest---68");
      const response = await api.post('/notes', createNoteRequest);
      console.log(response, "---response---70");
      onNoteCreated(response.data);
    } catch (error) {
      console.error('Failed to create note:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">Create New Note</h2>
          <button
            onClick={onClose}
            className="modal-close"
          >
            <XMarkIcon />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
            {/* Patient Selection */}
            <div className="form-group">
              <label className="form-label">
                Patient
              </label>
              <select
                {...register('patientId')}
                className="form-input"
                disabled={isLoadingPatients}
              >
                <option value="">
                  {isLoadingPatients ? 'Loading patients...' : 'Select a patient'}
                </option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName} (NHS: {patient.nhsNumber})
                  </option>
                ))}
              </select>
              {errors.patientId && (
                <p className="form-error">{errors.patientId.message}</p>
              )}
            </div>

            {/* Title */}
            <div className="form-group">
              <label className="form-label">
                Title
              </label>
              <input
                type="text"
                {...register('title')}
                className="form-input"
                placeholder="Enter note title"
              />
              {errors.title && (
                <p className="form-error">{errors.title.message}</p>
              )}
            </div>

            {/* Priority */}
            <div className="form-group">
              <label className="form-label">
                Priority
              </label>
              <select
                {...register('priority')}
                className="form-input"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label className="form-label">
                Tags
              </label>
              <div className="form-row">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="form-input"
                  placeholder="Add a tag and press Enter"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="btn btn-secondary"
                >
                  Add
                </button>
              </div>
              {watchedTags.length > 0 && (
                <div className="tag-input-container">
                  {watchedTags.map((tag) => (
                    <span
                      key={tag}
                      className="tag-item"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="tag-remove"
                      >
                        <XMarkIcon />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="form-group">
              <label className="form-label">
                Content
              </label>
              <textarea
                {...register('content')}
                rows={8}
                className="form-input form-textarea"
                placeholder="Enter note content..."
              />
              {errors.content && (
                <p className="form-error">{errors.content.message}</p>
              )}
            </div>

            {/* Form Actions */}
            <div className="modal-actions">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isLoadingPatients}
                className={`btn btn-primary ${isSubmitting || isLoadingPatients ? 'btn-disabled' : ''}`}
              >
                {isSubmitting ? 'Creating...' : 'Create Note'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 