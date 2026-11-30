import React from 'react';
import { Calendar, Clock, MapPin, Users, BookOpen } from 'lucide-react';
import { useAppSelector } from '../../store';
import { Badge } from '../../components/common/Badge';

export const StudentScheduleView: React.FC = () => {
  // [CHANGED] sessions = weekly slots of your enrolled classes (GET /student/schedule)
  const { sessions, loading, error } = useAppSelector((state) => state.schedule);
  const batches = Array.from(new Set(sessions.map((s) => s.batch))).join(', ');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          My Academic Lecture & Lab Timetable
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {/* [CHANGED] was fixed text "Grade 12 STEM (Batch Alpha)" */}
          Weekly schedule{batches ? ` for ${batches}` : ''} • Scan your ID pass upon entering the hall
        </p>
      </div>

      {/* [ADDED] loading / error / empty states */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}
      {!error && sessions.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          {loading ? 'Loading your timetable…' : 'No lectures yet. Your timetable appears once you are enrolled in a class.'}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="bg-white rounded-2xl border-l-4 border-y border-r border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            style={{
              borderLeftColor: session.status === 'Live' ? '#10b981' : '#4f46e5',
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  {session.dayOfWeek}
                </span>
                <Badge
                  variant={
                    session.status === 'Live'
                      ? 'success'
                      : session.status === 'Completed'
                      ? 'neutral'
                      : 'info'
                  }
                  size="sm"
                  dot={session.status === 'Live'}
                >
                  {session.status}
                </Badge>
              </div>

              <h3 className="text-base font-bold text-slate-900 mt-2.5">
                {session.title}
              </h3>
              <p className="text-xs font-semibold text-emerald-600 mt-0.5">
                {session.subject}
              </p>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-800">
                    {session.startTime} – {session.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{session.room}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Faculty: {session.teacherName}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              {/* [CHANGED] real duration; the "Attendance Verified" label was not based on any data */}
              <span>{session.durationMinutes ?? '—'} mins lecture</span>
              <span className="text-emerald-600 font-semibold">{session.batch}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
