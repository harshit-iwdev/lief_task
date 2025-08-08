'use client';

import { useState, useEffect } from 'react';
import FileUpload from '../components/FileUpload';
import NoteForm from '../components/NoteForm';
import { Note } from '../types/note';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

export default function HomePage() {
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch notes from API
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/notes');
      console.log(response.data, "---response.data---26");
      setNotes(response.data);
    } catch (error) {
      console.error('Failed to fetch notes:', error);
      toast.error('Failed to load notes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNoteCreated = (newNote: Note) => {
    setNotes(prevNotes => [newNote, ...prevNotes]);
    setShowNoteForm(false);
    setShowFileUpload(false);
    toast.success('Note created successfully!');
  };

  const handleFileUploaded = (newNote: Note) => {
    setNotes(prevNotes => [newNote, ...prevNotes]);
    setShowFileUpload(false);
    toast.success('Document processed and note created!');
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${note.patient?.firstName} ${note.patient?.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'badge-high';
      case 'URGENT':
        return 'badge-high';
      case 'MEDIUM':
        return 'badge-medium';
      default:
        return 'badge-low';
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return 'badge-published';
      case 'DRAFT':
        return 'badge-draft';
      default:
        return 'badge-draft';
    }
  };

  return (
    <div>
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-container">
            <div className="logo">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="logo-text">
              <h1>Patient Notes</h1>
              <p>NHS Clinical Management System</p>
            </div>
          </div>
          
          <div className="header-buttons">
            <button
              onClick={() => setShowFileUpload(true)}
              className="btn btn-secondary"
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload Scan
            </button>
            <button
              onClick={() => setShowNoteForm(true)}
              className="btn btn-primary"
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Note
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        {/* Page Header */}
        <div className="page-header">
          <div>
            <h2>Clinical Notes</h2>
            <p>
              {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-container">
          <div className="search-wrapper">
            <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search notes by title, content, or patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="loading">
            <div className="loading-spinner"></div>
            <span className="loading-text">Loading notes...</span>
          </div>
        )}

        {/* Content */}
        {!isLoading && (
          <div>
            {filteredNotes.length === 0 && !showNoteForm && !showFileUpload ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3>No notes found</h3>
                <p>
                  {searchTerm ? 'Try adjusting your search criteria.' : 'Get started by creating your first clinical note.'}
                </p>
                <div className="empty-buttons">
                  <button
                    onClick={() => setShowNoteForm(true)}
                    className="btn btn-primary"
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create Note
                  </button>
                  <button
                    onClick={() => setShowFileUpload(true)}
                    className="btn btn-secondary"
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Upload Scan
                  </button>
                </div>
              </div>
            ) : (
              <div className="notes-grid">
                {filteredNotes.map((note) => (
                  <div key={note.id} className="note-card">
                    {/* Card Header */}
                    <div className="note-header">
                      <div className="note-title-row">
                        <h3 className="note-title">
                          {note.title}
                        </h3>
                        <div className="badge-container">
                          <span className={`badge ${getPriorityClass(note.priority)}`}>
                            {note.priority}
                          </span>
                          <span className={`badge ${getStatusClass(note.status)}`}>
                            {note.status}
                          </span>
                        </div>
                      </div>
                      
                      {/* Patient & Doctor Info */}
                      <div className="info-section">
                        <div className="info-row">
                          <div className="avatar avatar-patient">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          <div className="info-text">
                            <h4>{note.patient?.firstName} {note.patient?.lastName}</h4>
                            <p>NHS: {note.patient?.nhsNumber}</p>
                          </div>
                        </div>
                        
                        <div className="info-row">
                          <div className="avatar avatar-doctor">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div className="info-text">
                            <h4>{note.doctor?.firstName} {note.doctor?.lastName}</h4>
                            <p>{note.doctor?.department}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="note-content">
                      <p className="note-text">
                        {note.content}
                      </p>
                      
                      {/* Tags */}
                      {note.tags && note.tags.length > 0 && (
                        <div className="tags">
                          {note.tags.map((tag) => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Footer */}
                      <div className="note-footer">
                        <span className="note-date">
                          {new Date(note.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        <div className="note-type">
                          <span className="note-type-text">
                            {note.noteType.toLowerCase()}
                          </span>
                          <div className="status-dot"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Component Modals */}
      {showNoteForm && (
        <NoteForm
          onClose={() => setShowNoteForm(false)}
          onNoteCreated={handleNoteCreated}
        />
      )}

      {showFileUpload && (
        <FileUpload
          onClose={() => setShowFileUpload(false)}
          onFileUploaded={handleFileUploaded}
        />
      )}
    </div>
  );
} 