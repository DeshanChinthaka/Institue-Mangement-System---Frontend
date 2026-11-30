import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, BookOpen, Plus, CheckCircle2, Trash2 } from 'lucide-react'; // [CHANGED] added Trash2
import { useAppDispatch, useAppSelector } from '../../store';
// [CHANGED] was addSession (local only). Now POST / DELETE /teacher/schedule
import { setSelectedDay, addScheduleSlotApi, removeScheduleSlotApi } from '../../store/scheduleSlice';
import { errorMessage } from '../../api/client'; // [ADDED]
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const TeacherScheduleView: React.FC = () => {
  const dispatch = useAppDispatch();
  // [CHANGED] sessions are the weekly slots from GET /teacher/schedule; teacherClasses from GET /teacher/classes
  const { sessions, selectedDay, teacherClasses, loading, error } = useAppSelector((state) => state.schedule);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newClassId, setNewClassId] = useState(''); // [ADDED] replaces the made-up subject / batch pickers
  const [newDay, setNewDay] = useState('Monday');
  const [newStart, setNewStart] = useState('09:00'); // [CHANGED] 24h value from <input type="time">
  const [newEnd, setNewEnd] = useState('10:30');
  const [newRoom, setNewRoom] = useState('');
  const [saving, setSaving] = useState(false); // [ADDED]
  const [formError, setFormError] = useState<string | null>(null); // [ADDED]
  const [removingId, setRemovingId] = useState<string | null>(null); // [ADDED]

  // [CHANGED] weekend added: many tuition classes run on Saturday and Sunday
  const days = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // [ADDED] open the modal with the first class preselected
  const openAddModal = () => {
    const first = teacherClasses[0];
    setNewClassId(first?.id ?? '');
    setNewRoom(first?.hall ?? '');
    setNewTitle('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const filteredSessions = sessions.filter((s) => {
    const matchesDay = selectedDay === 'All' || s.dayOfWeek === selectedDay;
    return matchesDay;
  });

  // [CHANGED] POST /teacher/schedule. The server rejects overlapping slots and end times before start times.
  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassId) {
      setFormError('You have no class assigned yet. Ask the institute office to assign one.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await dispatch(
        addScheduleSlotApi({
          classId: newClassId,
          title: newTitle,
          dayOfWeek: newDay,
          startTime: newStart,
          endTime: newEnd,
          room: newRoom,
        })
      ).unwrap();
      setIsModalOpen(false);
      setNewTitle('');
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // [ADDED] DELETE /teacher/schedule/{id}
  const handleRemove = async (id: string, title: string) => {
    if (!window.confirm(`Remove "${title}" from the weekly timetable?`)) return;
    setRemovingId(id);
    try {
      await dispatch(removeScheduleSlotApi(id)).unwrap();
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Weekly Class & Lecture Timetable
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Figma Screen: "Schedule screen" — Interactive weekly timetable across laboratory and theory halls
          </p>
        </div>

        <button
          onClick={openAddModal} // [CHANGED]
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Schedule Slot
        </button>
      </div>

      {/* Days Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm">
        {days.map((day) => (
          <button
            key={day}
            onClick={() => dispatch(setSelectedDay(day))}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedDay === day
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* [ADDED] loading / error / empty states */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}
      {!error && filteredSessions.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          {loading
            ? 'Loading timetable…'
            : selectedDay === 'All'
            ? 'Your weekly timetable is empty. Use "Add Schedule Slot" to add your first lecture.'
            : `No lectures on ${selectedDay}.`}
        </div>
      )}

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSessions.map((session) => (
          <div
            key={session.id}
            className="bg-white rounded-2xl border-l-4 border-y border-r border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            style={{
              borderLeftColor: session.status === 'Live' ? '#10b981' : '#4f46e5',
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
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

              <h3 className="text-base font-bold text-slate-900 mt-2.5 leading-snug">
                {session.title}
              </h3>
              <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                {session.subject} • {session.batch}
              </p>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium text-slate-800">
                    {session.startTime} – {session.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{session.room}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Instructor: {session.teacherName}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              {/* [CHANGED] real duration (was always "90 mins") */}
              <span className="text-slate-400">Duration: {session.durationMinutes ?? '—'} mins</span>
              {/* [CHANGED] was a "Class Details" button that did nothing */}
              <button
                onClick={() => handleRemove(session.id, session.title)}
                disabled={removingId === session.id}
                className="text-rose-500 hover:text-rose-700 disabled:opacity-50 font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {removingId === session.id ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Slot Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Schedule Time Slot"
        description="Figma Component: 'Schedule screen' — Reserve class hall, day and teaching duration."
        maxWidth="md"
      >
        <form onSubmit={handleAddClass} className="space-y-4">
          {/* [ADDED] the slot belongs to one of the teacher's real classes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Class *
            </label>
            <select
              value={newClassId}
              onChange={(e) => {
                setNewClassId(e.target.value);
                const cls = teacherClasses.find((c) => c.id === e.target.value);
                if (cls) setNewRoom(cls.hall);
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
              Lecture Title {/* [CHANGED] optional: the class name is used when empty */}
            </label>
            <input
              type="text"
              placeholder="e.g. Statistical Mechanics Lab (leave empty to use the class name)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Day of Week
              </label>
              <select
                value={newDay}
                onChange={(e) => setNewDay(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Room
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Start Time
              </label>
              <input
                type="time" // [CHANGED] was free text
                required
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                End Time
              </label>
              <input
                type="time" // [CHANGED] was free text
                required
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* [ADDED] e.g. "This overlaps with ..." from the server */}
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
              {saving ? 'Saving…' : 'Add To Timetable'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
