import React, { useCallback, useEffect, useState } from 'react'; // [CHANGED] added useCallback, useEffect
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Users,
  Search,
  Save,
  Sparkles,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
// [CHANGED] was: setAttendanceStatus, markAllPresent, setSelectedDate, setSelectedBatch (local-only actions).
// The register now comes from the backend and is saved with POST /teacher/attendance/sessions/{id}.
import { saveBatchAttendance } from '../../store/attendanceSlice';
import { rosterApi, Roster } from '../../api/services'; // [ADDED]
import { errorMessage } from '../../api/client'; // [ADDED]
import { Badge } from '../../components/common/Badge';

type Status = 'Present' | 'Absent' | 'Late' | 'Excused';
const todayStr = () => new Date().toISOString().split('T')[0];

export const ManualAttendanceView: React.FC = () => {
  const dispatch = useAppDispatch();

  // [CHANGED] The student list, batch and subject now come from the backend (the teacher's real class),
  // not from the mock `students` / `records` arrays.
  const [date, setDate] = useState(todayStr());
  const [roster, setRoster] = useState<Roster | null>(null);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showSavedToast, setShowSavedToast] = useState(false);

  // [ADDED] POST /teacher/attendance/roster: load the register for the chosen date, including anything
  // saved earlier. This is why the marks survive a page refresh now.
  const loadRoster = useCallback(async (forDate: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await rosterApi.open(forDate);
      setRoster(data);
      const next: Record<string, Status> = {};
      data.students.forEach((st) => {
        next[st.studentId] = st.status ?? 'Present'; // students not saved yet default to Present
      });
      setStatuses(next);
    } catch (err) {
      setRoster(null);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoster(date);
  }, [date, loadRoster]);

  const handleStatusChange = (studentId: string, status: Status) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = () => {
    if (!roster) return;
    const next: Record<string, Status> = {};
    roster.students.forEach((st) => {
      next[st.studentId] = 'Present';
    });
    setStatuses(next);
  };

  // [CHANGED] was just a toast. Now: POST /teacher/attendance/sessions/{sessionId} with every row, then reload.
  const handleSaveBatch = async () => {
    if (!roster) return;
    setSaving(true);
    setError(null);
    try {
      await dispatch(
        saveBatchAttendance({
          sessionId: roster.sessionId,
          records: roster.students.map((st) => ({
            studentId: st.studentId,
            status: statuses[st.studentId] ?? 'Present',
          })),
        })
      ).unwrap();
      await loadRoster(date); // re-read from the database to confirm it was saved
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 2500);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const students = roster?.students ?? [];
  const filteredStudents = students.filter(
    (st) =>
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      (st.rollNumber ?? '').toLowerCase().includes(search.toLowerCase())
  );

  // Current counts
  const currentStatuses = students.map((st) => statuses[st.studentId] ?? 'Present');
  const presentCount = currentStatuses.filter((x) => x === 'Present').length;
  const absentCount = currentStatuses.filter((x) => x === 'Absent').length;
  const lateCount = currentStatuses.filter((x) => x === 'Late').length;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Manual Student Attendance Register
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Figma Screen: "Attendance manually marked" — Select batch, date, and toggle student presence
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleMarkAll}
            className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Mark All Present
          </button>
          <button
            onClick={handleSaveBatch}
            disabled={saving || loading || !roster || students.length === 0} // [ADDED]
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving…' : 'Save Attendance'} {/* [CHANGED] */}
          </button>
        </div>
      </div>

      {showSavedToast && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold text-emerald-900">
            Attendance register for {date} saved to the database!
          </p>
        </div>
      )}

      {/* [ADDED] errors from the backend */}
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">{error}</div>
      )}

      {/* Filter Toolbar & Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Select Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)} // [CHANGED] reloads the register for that date
            className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Assigned Batch
          </label>
          {/* [CHANGED] was a dropdown of made-up batches. The class comes from the teacher's real assignment. */}
          <div className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
            {roster ? roster.batch : '—'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Subject Track
          </label>
          {/* [CHANGED] was a dropdown of made-up subjects */}
          <div className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
            {roster ? roster.subject : '—'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-around">
          <div className="text-center">
            <span className="text-[10px] font-bold text-emerald-600 uppercase block">Present</span>
            <span className="text-xl font-bold text-slate-900">{presentCount}</span>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-center">
            <span className="text-[10px] font-bold text-rose-600 uppercase block">Absent</span>
            <span className="text-xl font-bold text-slate-900">{absentCount}</span>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-center">
            <span className="text-[10px] font-bold text-amber-600 uppercase block">Late</span>
            <span className="text-xl font-bold text-slate-900">{lateCount}</span>
          </div>
        </div>
      </div>

      {/* Student Attendance Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name or roll..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <span className="text-xs text-slate-500">
            {loading ? 'Loading register…' : `Total ${filteredStudents.length} Students in Register`} {/* [CHANGED] */}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3.5 pl-6">Roll No</th>
                <th className="py-3.5">Student Name</th>
                <th className="py-3.5">Overall Attendance</th>
                <th className="py-3.5">Marked Status ({date})</th>
                <th className="py-3.5 pr-6 text-right">Quick Mark Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                    {roster
                      ? 'No students are actively enrolled in this class.'
                      : 'The register could not be loaded.'}
                  </td>
                </tr>
              )}
              {filteredStudents.map((student) => {
                // [CHANGED] status now comes from the local `statuses` map loaded from the backend
                const currentStatus = statuses[student.studentId] ?? 'Present';

                return (
                  <tr key={student.studentId} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 pl-6 font-mono text-xs font-semibold text-slate-500">
                      {student.rollNumber ?? '—'}
                    </td>
                    <td className="py-3.5 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            student.avatar ||
                            `https://ui-avatars.com/api/?background=4f46e5&color=fff&name=${encodeURIComponent(student.name)}`
                          } // [CHANGED] fallback when the student has no photo
                          alt={student.name}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">
                            {student.name}
                          </p>
                          <p className="text-[10px] text-slate-400">{student.grade ?? ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 font-semibold text-slate-700">
                      {student.attendanceRate != null ? `${student.attendanceRate}%` : '—'} {/* [CHANGED] */}
                    </td>
                    <td className="py-3.5">
                      <Badge
                        variant={
                          currentStatus === 'Present'
                            ? 'success'
                            : currentStatus === 'Absent'
                            ? 'danger'
                            : currentStatus === 'Late'
                            ? 'warning'
                            : 'neutral'
                        }
                        dot={true}
                      >
                        {currentStatus}
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-6 text-right">
                      <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                        <button
                          onClick={() => handleStatusChange(student.studentId, 'Present')}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                            currentStatus === 'Present'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-200/60'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.studentId, 'Absent')}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                            currentStatus === 'Absent'
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-rose-700 hover:bg-slate-200/60'
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.studentId, 'Late')}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                            currentStatus === 'Late'
                              ? 'bg-amber-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-amber-700 hover:bg-slate-200/60'
                          }`}
                        >
                          Late
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
