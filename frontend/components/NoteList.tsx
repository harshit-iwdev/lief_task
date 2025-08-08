'use client';

import { Note } from '../types/note';

interface NoteListProps {
  notes: Note[];
}

export default function NoteList({ notes }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="mx-auto h-12 w-12 text-gray-400 max-w-full max-h-full flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No notes found</h3>
        <p className="mt-1 text-sm text-gray-500">
          Try adjusting your search criteria or create a new note.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notes.map((note) => (
        <div key={note.id} className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{note.title}</h3>
              <p className="text-sm text-gray-500">
                Patient: {note.patient?.firstName} {note.patient?.lastName} (NHS: {note.patient?.nhsNumber})
              </p>
              <p className="text-sm text-gray-500">
                Doctor: {note.doctor?.firstName} {note.doctor?.lastName}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                note.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                note.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {note.priority}
              </span>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                note.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {note.status}
              </span>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{note.content}</p>
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {note.tags?.map((tag) => (
                <span key={tag} className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-sm text-gray-500">
              {new Date(note.createdAt).toLocaleDateString('en-GB')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
} 