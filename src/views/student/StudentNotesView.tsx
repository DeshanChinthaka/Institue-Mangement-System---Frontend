import React, { useState } from 'react';
import { FileText, Plus, Trash2, Search, Tag, Download, Video, Link2 } from 'lucide-react'; // [CHANGED]
import { useAppDispatch, useAppSelector } from '../../store';
// [CHANGED] was addStudentNote / deleteStudentNote (local only). Now /student/notes
import { addStudentNoteApi, deleteStudentNoteApi } from '../../store/materialsSlice';
import { materialApi } from '../../api/services'; // [ADDED] class files download
import { errorMessage } from '../../api/client'; // [ADDED]
import { StudyMaterial } from '../../types'; // [ADDED]
import { Modal } from '../../components/common/Modal';

export const StudentNotesView: React.FC = () => {
  const dispatch = useAppDispatch();
  // [CHANGED] also reads the class materials (GET /student/materials), which were loaded but never shown
  const { studentNotes, materials } = useAppSelector((state) => state.materials);
  const sessions = useAppSelector((state) => state.schedule.sessions);
  // subjects of your own classes for the note "Subject" picker (falls back to a general list)
  const subjects = Array.from(new Set([...sessions.map((s) => s.subject), ...materials.map((m) => m.subject)]));
  const subjectOptions = subjects.length ? subjects : ['General'];
  const [saving, setSaving] = useState(false); // [ADDED]
  const [formError, setFormError] = useState<string | null>(null); // [ADDED]
  const [downloadingId, setDownloadingId] = useState<string | null>(null); // [ADDED]

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  // New Note state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('Physics, Formulas');

  // [CHANGED] POST /student/notes (kept in the database, private to you)
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    setSaving(true);
    setFormError(null);
    try {
      await dispatch(
        addStudentNoteApi({
          title,
          subject: subject || subjectOptions[0],
          content,
          tags,
        })
      ).unwrap();
      setIsModalOpen(false);
      setTitle('');
      setContent('');
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // [ADDED] DELETE /student/notes/{id}
  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await dispatch(deleteStudentNoteApi(id)).unwrap();
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  // [ADDED] class files from your teachers (download with the login token, links open in a new tab)
  const handleOpenMaterial = async (m: StudyMaterial) => {
    setDownloadingId(m.id);
    try {
      await materialApi.openOrDownload(m);
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const openNewNote = () => {
    setSubject(subjectOptions[0]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const filteredNotes = studentNotes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase()) ||
      n.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Personal Study Notebook & Flash Notes
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Download class files from your teachers and keep your own notes, organized by subject
          </p>
        </div>

        <button
          onClick={openNewNote} // [CHANGED]
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </div>

      {/* [ADDED] Class files shared by your teachers */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">Class Files from Your Teachers</h3>
          <span className="text-[11px] text-slate-400">{materials.length} file{materials.length === 1 ? '' : 's'}</span>
        </div>
        {materials.length === 0 ? (
          <p className="text-xs text-slate-500 pt-3">No files have been shared with your classes yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {materials.map((m) => (
              <li key={m.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    {m.fileType === 'video' ? (
                      <Video className="w-4 h-4" />
                    ) : m.fileType === 'link' ? (
                      <Link2 className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{m.title}</p>
                    <p className="text-[11px] text-slate-400">
                      {m.subject} • {m.uploadedBy} • {m.uploadDate} • {m.fileSize}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenMaterial(m)}
                  disabled={downloadingId === m.id}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 disabled:opacity-60 text-slate-700 hover:text-indigo-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  {m.fileType === 'link' ? 'Open' : downloadingId === m.id ? 'Downloading…' : 'Download'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search formulas, concepts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs sm:text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white shadow-sm"
        />
      </div>

      {/* [ADDED] empty state */}
      {filteredNotes.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          {search ? 'No note matches your search.' : 'Your notebook is empty. Use "New Note" to save your first note.'}
        </div>
      )}

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                  {note.subject}
                </span>
                <button
                  onClick={() => handleDelete(note.id)} // [CHANGED]
                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-base font-bold text-slate-900 mt-2.5 leading-snug">
                {note.title}
              </h3>

              <p className="text-xs text-slate-600 mt-2 whitespace-pre-line leading-relaxed font-mono bg-slate-50 p-3 rounded-xl border border-slate-100">
                {note.content}
              </p>

              <div className="mt-4 flex flex-wrap gap-1">
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1"
                  >
                    <Tag className="w-2.5 h-2.5" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
              Created on: {note.date}
            </div>
          </div>
        ))}
      </div>

      {/* New Note Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Study Note"
        description="Figma Component: 'New note' — Save formula derivations and lecture summaries."
        maxWidth="md"
      >
        <form onSubmit={handleAddNote} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Note Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Wave Mechanics & Potential Well Equations"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {/* [CHANGED] subjects of your own classes */}
              {subjectOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Content & Mathematical Equations *
            </label>
            <textarea
              rows={4}
              required
              placeholder="Write formulas, shortcuts, and reminder steps..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Physics, Exam-Prep, Formulas"
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* [ADDED] */}
          {formError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving} // [ADDED]
              className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl shadow-md shadow-indigo-600/20"
            >
              {saving ? 'Saving…' : 'Save Note'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
