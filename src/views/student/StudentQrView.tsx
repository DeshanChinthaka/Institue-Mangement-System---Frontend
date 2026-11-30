import React, { useEffect, useState } from 'react'; // [CHANGED] added useEffect
import { CheckCircle2, Download, RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
// [CHANGED] was setAttendanceStatus (marked yourself present in the browser only)
import { fetchStudentAttendance } from '../../store/attendanceSlice';
import { attendanceApi } from '../../api/services'; // [ADDED]
import { errorMessage } from '../../api/client'; // [ADDED]
import { StudentQrPass } from '../../types'; // [ADDED]

export const StudentQrView: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentUser } = useAppSelector((state) => state.auth);
  const { records, loading: attendanceLoading } = useAppSelector((state) => state.attendance);

  // [ADDED] card details (GET /student/qr) and the scannable QR image (GET /student/qr/image)
  const [pass, setPass] = useState<StudentQrPass | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let objectUrl: string | null = null;
    Promise.all([attendanceApi.studentQrPass(), attendanceApi.studentQrImage()])
      .then(([data, blob]) => {
        if (!alive) return;
        objectUrl = URL.createObjectURL(blob);
        setPass(data);
        setQrUrl(objectUrl);
      })
      .catch((err) => alive && setLoadError(errorMessage(err)));
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // [ADDED] the teacher scans this code; the student can then refresh to see today's record
  const today = new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd in local time
  const todayRecords = records.filter((r) => r.date === today);

  const handleCheckToday = async () => {
    await dispatch(fetchStudentAttendance());
    setCheckedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  const handleDownload = () => {
    if (!qrUrl) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `attendance-qr-${pass?.studentCode ?? 'student'}.png`;
    a.click();
  };

  const validUntil = pass?.validUntil
    ? new Date(pass.validUntil).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="space-y-6 max-w-2xl mx-auto text-center">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Digital Student ID & Instant QR Pass
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Show this QR pass to your teacher's scanner when you enter the hall to record your attendance
        </p>
      </div>

      {/* [ADDED] */}
      {loadError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-left text-xs sm:text-sm font-semibold text-rose-700">
          Could not load your ID pass: {loadError}
        </div>
      )}

      {/* [CHANGED] was a fake "Check-In Confirmed" banner. Now today's real attendance records. */}
      {checkedAt && (
        <div
          className={`p-4 rounded-2xl border text-left ${
            todayRecords.length ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
          }`}
        >
          {todayRecords.length ? (
            <>
              <p className="text-sm font-bold text-emerald-950">Today's attendance is recorded</p>
              <ul className="mt-1 space-y-0.5 text-xs text-emerald-800">
                {todayRecords.map((r) => (
                  <li key={r.id}>
                    {r.subject}: <strong>{r.status}</strong>
                    {r.time ? ` at ${r.time}` : ''} (marked by {r.markedBy})
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-amber-900">No attendance recorded for today yet</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Checked at {checkedAt}. Ask your teacher to scan your code, then check again.
              </p>
            </>
          )}
        </div>
      )}

      {/* ID Badge Card */}
      <div className="bg-gradient-to-b from-indigo-900 via-indigo-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-indigo-800/40 relative overflow-hidden text-left">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-indigo-800/60">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Apex Tuition & Science Institute
            </h3>
            <p className="text-[10px] text-slate-400">Official Student Identity Pass</p>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
            {pass?.academicYear ?? 'Active'} {/* [CHANGED] was fixed "Active 2026/27" */}
          </span>
        </div>

        {/* Center Details with Photo & QR */}
        <div className="py-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="flex flex-col items-center shrink-0">
            <img
              src={pass?.avatar || currentUser.avatar}
              alt={currentUser.name}
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-indigo-500/30 shadow-lg"
            />
            <span className="text-[11px] font-mono text-indigo-300 mt-2 font-bold">
              ID: {pass?.studentCode ?? currentUser.studentId ?? '—'}
            </span>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <div>
              <p className="text-xs text-indigo-300 font-medium">Student Name</p>
              <h4 className="text-xl font-extrabold text-white">{pass?.studentName ?? currentUser.name}</h4>
            </div>
            <div>
              <p className="text-xs text-indigo-300 font-medium">Program & Batch</p>
              <p className="text-sm font-semibold text-slate-200">
                {/* [CHANGED] real grade and batches (was fixed text) */}
                {[pass?.grade ?? currentUser.grade, pass?.batches].filter(Boolean).join(' • ') || '—'}
              </p>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-slate-300 pt-1">
              {/* [CHANGED] expiry = end of the active academic year; blood group was made up, school shown instead */}
              <span>Valid until: <strong>{validUntil}</strong></span>
              {pass?.schoolName && (
                <>
                  <span>•</span>
                  <span>{pass.schoolName}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* [CHANGED] was a decorative SVG that could not be scanned. Now the real QR code of your qr_token. */}
        <div className="bg-white p-5 rounded-2xl text-slate-900 flex flex-col items-center justify-center shadow-inner">
          <div className="p-3 bg-slate-50 border-2 border-slate-200 rounded-xl relative w-[200px] h-[200px] flex items-center justify-center">
            {qrUrl ? (
              <img src={qrUrl} alt="Attendance QR code" className="w-44 h-44" style={{ imageRendering: 'pixelated' }} />
            ) : (
              <span className="text-xs text-slate-400">{loadError ? 'Unavailable' : 'Loading QR…'}</span>
            )}
          </div>
          <p className="text-[11px] font-mono font-semibold text-slate-500 mt-3 tracking-wider">
            {pass ? `${pass.studentCode} • ${pass.qrToken.slice(0, 8).toUpperCase()}` : '—'}
          </p>
        </div>

        {/* Card Footer Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-indigo-800/60">
          {/* [ADDED] save the code to show it offline */}
          <button
            onClick={handleDownload}
            disabled={!qrUrl}
            className="w-full sm:w-auto px-4 py-2.5 bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white font-semibold text-xs rounded-xl border border-white/20 transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Download QR
          </button>

          {/* [CHANGED] was "Simulate Campus Check-In" (marked you present without the teacher) */}
          <button
            onClick={handleCheckToday}
            disabled={attendanceLoading}
            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
          >
            {attendanceLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            Check Today's Attendance
          </button>
        </div>
      </div>
    </div>
  );
};
