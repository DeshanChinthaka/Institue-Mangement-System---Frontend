import React, { useState } from 'react';
import { Award, Plus, Calendar, Clock, MapPin, Check, Edit2, Search } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
// [CHANGED] was: addExam, updateExamMarks (local-only actions)
import { createExamApi, recordMarkApi } from '../../store/examsSlice';
import { errorMessage } from '../../api/client'; // [ADDED]
import { examApi } from '../../api/services'; // [ADDED] marksheet for the grading modal
import { Exam, MarkSheetRow } from '../../types'; // [CHANGED] ExamResult no longer needed here, MarkSheetRow added
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const ExamsAndMarksView: React.FC = () => {
  const dispatch = useAppDispatch();
  const { exams, results } = useAppSelector((state) => state.exams);
  // [CHANGED] was the sample student list (state.attendance.students). Classes come from GET /teacher/classes
  // and the students of an exam from GET /teacher/exams/{id}/marksheet.
  const { teacherClasses } = useAppSelector((state) => state.schedule);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [activeExam, setActiveExam] = useState<Exam | null>(null);

  // New Exam Form
  const [newTitle, setNewTitle] = useState('');
  const [newClassId, setNewClassId] = useState(''); // [CHANGED] replaces the made-up subject / batch pickers
  const [newDate, setNewDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]); // [CHANGED] a week from today
  const [newTime, setNewTime] = useState('09:00'); // [CHANGED] 24h value from <input type="time">
  const [newDuration, setNewDuration] = useState(120);
  const [newTotalMarks, setNewTotalMarks] = useState(100);
  const [newPassingMarks, setNewPassingMarks] = useState(40);
  const [newRoom, setNewRoom] = useState(''); // [CHANGED] filled with the chosen class hall

  // Grading form
  const [gradeStudentId, setGradeStudentId] = useState(''); // [CHANGED] was 'stu-1'
  const [gradeMarks, setGradeMarks] = useState(0);
  const [gradeFeedback, setGradeFeedback] = useState('');
  // [ADDED] students of the exam's class with any marks already saved
  const [markSheet, setMarkSheet] = useState<MarkSheetRow[]>([]);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // [ADDED] fill the form with what is already saved for this student
  const selectStudent = (studentId: string, sheet: MarkSheetRow[] = markSheet) => {
    const row = sheet.find((r) => r.studentId === studentId);
    setGradeStudentId(studentId);
    setGradeMarks(row?.marks ?? 0);
    setGradeFeedback(row?.feedback ?? '');
  };

  // [ADDED]
  const openCreateModal = () => {
    setNewClassId(teacherClasses[0]?.id ?? '');
    setNewRoom(teacherClasses[0]?.hall ?? '');
    setFormError(null);
    setIsCreateModalOpen(true);
  };

  // [CHANGED] was dispatch(addExam(...)) -> now POST /teacher/exams (saved in the database)
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    const cls = teacherClasses.find((c) => c.id === newClassId);
    if (!cls) {
      setFormError('You have no class assigned yet. Ask the institute office to assign one.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await dispatch(
        createExamApi({
          classId: cls.id, // [ADDED] the server uses this class (was always the first class)
          title: newTitle,
          subject: cls.subject,
          batch: cls.batch,
          date: newDate,
          startTime: newTime,
          durationMinutes: Number(newDuration),
          totalMarks: Number(newTotalMarks),
          passingMarks: Number(newPassingMarks),
          room: newRoom,
          status: 'Upcoming',
        })
      ).unwrap();
      setIsCreateModalOpen(false);
      setNewTitle('');
    } catch (err) {
      setFormError(errorMessage(err)); // [CHANGED] shown inside the form
    } finally {
      setSaving(false);
    }
  };

  // [CHANGED] loads the real class roster for this exam (GET /teacher/exams/{id}/marksheet)
  const handleOpenGrading = async (exam: Exam) => {
    setActiveExam(exam);
    setFormError(null);
    setMarkSheet([]);
    setGradeStudentId('');
    setIsGradeModalOpen(true);
    setSheetLoading(true);
    try {
      const sheet = await examApi.markSheet(exam.id);
      setMarkSheet(sheet);
      const firstUnmarked = sheet.find((r) => r.marks == null) ?? sheet[0];
      if (firstUnmarked) selectStudent(firstUnmarked.studentId, sheet);
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSheetLoading(false);
    }
  };

  // [CHANGED] was dispatch(updateExamMarks(...)) -> now POST /teacher/exams/{id}/results.
  // The backend calculates grade / percentage / rank and returns the saved result.
  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExam || !gradeStudentId) return;

    setSaving(true);
    setFormError(null);
    try {
      const saved = await dispatch(
        recordMarkApi({
          examId: activeExam.id,
          studentId: gradeStudentId,
          marks: Number(gradeMarks),
          feedback: gradeFeedback,
        })
      ).unwrap();
      // [CHANGED] keep the modal open and move to the next student without marks, so a whole class
      // can be graded in one go. Close it when everyone has marks.
      const nextSheet = markSheet.map((r) =>
        r.studentId === saved.studentId
          ? { ...r, marks: saved.marksObtained, grade: saved.grade, feedback: saved.feedback ?? '' }
          : r
      );
      setMarkSheet(nextSheet);
      const next = nextSheet.find((r) => r.marks == null);
      if (next) selectStudent(next.studentId, nextSheet);
      else setIsGradeModalOpen(false);
    } catch (err) {
      setFormError(errorMessage(err)); // [CHANGED] shown inside the form
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Examinations & Marks Registry
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Figma Screens: "Create exam" & "Exams & marks" — Formulate question papers, datesheets, and student scoring
          </p>
        </div>

        <button
          onClick={openCreateModal} // [CHANGED]
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Exam
        </button>
      </div>

      {/* [ADDED] empty state */}
      {exams.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          No exams yet. Use "Create Exam" to schedule the first one.
        </div>
      )}

      {/* Exams Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {exams.map((exam) => {
          const examResults = results.filter((r) => r.examId === exam.id);

          return (
            <div
              key={exam.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {exam.subject}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-2">
                      {exam.title}
                    </h3>
                    <p className="text-xs text-slate-500">{exam.batch}</p>
                  </div>
                  <Badge variant={exam.status === 'Graded' ? 'success' : 'info'} dot={true}>
                    {exam.status}
                  </Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{exam.date}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{exam.startTime} ({exam.durationMinutes}m)</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{exam.room}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                    <Award className="w-3.5 h-3.5 text-slate-400" />
                    <span>Max Marks: {exam.totalMarks}</span>
                  </div>
                </div>

                {examResults.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                      Submissions Graded ({examResults.length})
                    </p>
                    <div className="space-y-1">
                      {examResults.slice(0, 2).map((res) => (
                        <div
                          key={res.id}
                          className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-50"
                        >
                          <span className="font-medium text-slate-800">{res.studentName}</span>
                          <span className="font-bold text-indigo-600">
                            {res.marksObtained}/{res.totalMarks} ({res.grade})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={() => handleOpenGrading(exam)}
                  className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Grade Students & Marks
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Exam Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Examination"
        description="Figma Component: 'Create exam' — Define test title, subject, venue, and mark distribution."
        maxWidth="lg"
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Examination Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Chapter 4 Thermodynamics & Statistical Mechanics Test"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
            />
          </div>

          {/* [CHANGED] was made-up Subject / Batch lists; now one of the teacher's real classes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Class (Subject • Batch)
              </label>
              <select
                value={newClassId}
                onChange={(e) => {
                  setNewClassId(e.target.value);
                  setNewRoom(teacherClasses.find((c) => c.id === e.target.value)?.hall ?? newRoom);
                }}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {teacherClasses.length === 0 && <option value="">No class assigned</option>}
                {teacherClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.subject} • {c.batch}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Students Sitting
              </label>
              <div className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-600">
                {teacherClasses.find((c) => c.id === newClassId)?.enrolledCount ?? 0} enrolled students
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Exam Date
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Start Time
              </label>
              <input
                type="time" // [CHANGED] was free text
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration (Mins)
              </label>
              <input
                type="number"
                value={newDuration}
                onChange={(e) => setNewDuration(Number(e.target.value))}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Marks
              </label>
              <input
                type="number"
                value={newTotalMarks}
                onChange={(e) => setNewTotalMarks(Number(e.target.value))}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Passing Marks
              </label>
              <input
                type="number"
                value={newPassingMarks}
                onChange={(e) => setNewPassingMarks(Number(e.target.value))}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Room / Venue
              </label>
              <input
                type="text"
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                placeholder="Hall B-201"
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* [ADDED] */}
          {isCreateModalOpen && formError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving} // [ADDED]
              className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl shadow-md shadow-indigo-600/20"
            >
              {saving ? 'Saving…' : 'Save & Schedule Exam'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Grade Students Modal */}
      <Modal
        isOpen={isGradeModalOpen}
        onClose={() => setIsGradeModalOpen(false)}
        title={`Enter Student Marks: ${activeExam?.title || ''}`}
        description="Figma Component: 'Exams & marks' — Record marks and teacher feedback for report cards."
        maxWidth="md"
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Student
            </label>
            {/* [CHANGED] the real students of this exam's class; a saved mark is shown next to the name */}
            <select
              value={gradeStudentId}
              onChange={(e) => selectStudent(e.target.value)}
              disabled={sheetLoading || markSheet.length === 0}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {sheetLoading && <option value="">Loading students…</option>}
              {!sheetLoading && markSheet.length === 0 && <option value="">No students enrolled in this class</option>}
              {markSheet.map((row) => (
                <option key={row.studentId} value={row.studentId}>
                  {row.name} ({row.rollNumber}){row.marks != null ? ` • saved: ${row.marks} (${row.grade})` : ''}
                </option>
              ))}
            </select>
            {markSheet.length > 0 && (
              <p className="text-[11px] text-slate-400 mt-1">
                {markSheet.filter((r) => r.marks != null).length} of {markSheet.length} students graded
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Marks Obtained (Max: {activeExam?.totalMarks || 100})
            </label>
            <input
              type="number"
              min="0"
              max={activeExam?.totalMarks || 100}
              required
              value={gradeMarks}
              onChange={(e) => setGradeMarks(Number(e.target.value))}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-bold text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teacher Feedback / Performance Remark
            </label>
            <textarea
              rows={3}
              value={gradeFeedback}
              onChange={(e) => setGradeFeedback(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="Commend mastery of topics or highlight improvement areas..."
            />
          </div>

          {/* [ADDED] */}
          {isGradeModalOpen && formError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsGradeModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !gradeStudentId} // [ADDED]
              className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl shadow-md shadow-indigo-600/20"
            >
              {saving ? 'Saving…' : 'Record Grade & Publish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
