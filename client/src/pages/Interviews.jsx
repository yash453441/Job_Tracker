import { useEffect, useState } from 'react';
import { Plus, Calendar, Clock, Video, Trash2, Edit } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';
import { format, isPast } from 'date-fns';

const TYPE_ICONS = { Phone: '📞', Video: '💻', Onsite: '🏢', Technical: '⚙️', HR: '👥', Final: '🎯' };
const STATUS_COLORS = { Scheduled: 'text-green-400', Completed: 'text-slate-400', Cancelled: 'text-red-400', Rescheduled: 'text-yellow-400' };

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ job: '', type: 'Video', scheduledAt: '', duration: 60, location: '', meetingLink: '', notes: '', status: 'Scheduled' });

  const fetchInterviews = () => api.get('/interviews').then(r => setInterviews(r.data));
  useEffect(() => {
    fetchInterviews();
    api.get('/jobs').then(r => setJobs(r.data));
  }, []);

  const openEdit = (interview) => {
    setEditing(interview);
    setForm({ ...interview, job: interview.job?._id, scheduledAt: interview.scheduledAt?.slice(0, 16) });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/interviews/${editing._id}`, form);
        toast.success('Interview updated');
      } else {
        await api.post('/interviews', form);
        toast.success('Interview scheduled');
      }
      setShowForm(false); setEditing(null);
      setForm({ job: '', type: 'Video', scheduledAt: '', duration: 60, location: '', meetingLink: '', notes: '', status: 'Scheduled' });
      fetchInterviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving interview');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this interview?')) return;
    await api.delete(`/interviews/${id}`);
    toast.success('Interview deleted');
    fetchInterviews();
  };

  const upcoming = interviews.filter(i => i.status === 'Scheduled' && !isPast(new Date(i.scheduledAt)));
  const past = interviews.filter(i => i.status !== 'Scheduled' || isPast(new Date(i.scheduledAt)));

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Interviews</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
          <Plus size={16} /> Schedule Interview
        </button>
      </div>

      {upcoming.length > 0 && (
        <div className="mb-8">
          <h3 className="text-slate-400 text-sm font-medium mb-3 uppercase tracking-wide">Upcoming</h3>
          <div className="space-y-3">
            {upcoming.map(interview => (
              <div key={interview._id} className="bg-slate-800 rounded-xl border border-indigo-500/30 p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{TYPE_ICONS[interview.type]}</span>
                  <div>
                    <p className="text-white font-medium">{interview.job?.company} — {interview.job?.position}</p>
                    <p className="text-slate-400 text-sm">{interview.type} Interview</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-white text-sm"><Calendar size={14} /> {format(new Date(interview.scheduledAt), 'MMM d, yyyy')}</div>
                    <div className="flex items-center gap-1 text-slate-400 text-xs mt-1"><Clock size={12} /> {format(new Date(interview.scheduledAt), 'h:mm a')} · {interview.duration}min</div>
                  </div>
                  {interview.meetingLink && <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs transition-colors"><Video size={12} /> Join</a>}
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(interview)} className="text-slate-400 hover:text-white transition-colors"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(interview._id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <h3 className="text-slate-400 text-sm font-medium mb-3 uppercase tracking-wide">Past</h3>
          <div className="space-y-2">
            {past.map(interview => (
              <div key={interview._id} className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex items-center justify-between opacity-70">
                <div className="flex items-center gap-3">
                  <span>{TYPE_ICONS[interview.type]}</span>
                  <div>
                    <p className="text-white text-sm">{interview.job?.company} — {interview.type}</p>
                    <p className="text-slate-400 text-xs">{format(new Date(interview.scheduledAt), 'MMM d, yyyy h:mm a')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs ${STATUS_COLORS[interview.status]}`}>{interview.status}</span>
                  <button onClick={() => handleDelete(interview._id)} className="text-slate-500 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {interviews.length === 0 && <p className="text-slate-500">No interviews scheduled yet.</p>}

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <h3 className="font-semibold text-white">{editing ? 'Edit Interview' : 'Schedule Interview'}</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-slate-400 text-sm mb-1 block">Job *</label>
                <select required className="input-field" value={form.job} onChange={e => setForm(f => ({ ...f, job: e.target.value }))}>
                  <option value="">Select a job</option>
                  {jobs.map(j => <option key={j._id} value={j._id}>{j.company} — {j.position}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 text-sm mb-1 block">Type</label>
                  <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {['Phone', 'Video', 'Onsite', 'Technical', 'HR', 'Final'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 text-sm mb-1 block">Status</label>
                  <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 text-sm mb-1 block">Date & Time *</label>
                  <input required type="datetime-local" className="input-field" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
                </div>
                <div>
                  <label className="text-slate-400 text-sm mb-1 block">Duration (min)</label>
                  <input type="number" className="input-field" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1 block">Meeting Link</label>
                <input type="url" className="input-field" value={form.meetingLink} onChange={e => setForm(f => ({ ...f, meetingLink: e.target.value }))} placeholder="https://zoom.us/..." />
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1 block">Location</label>
                <input className="input-field" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1 block">Notes</label>
                <textarea rows={3} className="input-field resize-none w-full" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg transition-colors">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
