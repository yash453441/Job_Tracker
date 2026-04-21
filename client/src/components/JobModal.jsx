import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const STATUSES = ['Wishlist', 'Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
const PRIORITIES = ['Low', 'Medium', 'High'];

export default function JobModal({ job, onClose, onSave }) {
  const [form, setForm] = useState({
    company: '', position: '', location: '', jobUrl: '', status: 'Wishlist',
    priority: 'Medium', notes: '', appliedDate: '', salary: { min: '', max: '' },
    ...job,
    appliedDate: job?.appliedDate ? job.appliedDate.split('T')[0] : '',
  });
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/resumes').then(r => setResumes(r.data)); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (job?._id) {
        await api.put(`/jobs/${job._id}`, form);
        toast.success('Job updated');
      } else {
        await api.post('/jobs', form);
        toast.success('Job added');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving job');
    } finally {
      setLoading(false);
    }
  };

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white">{job ? 'Edit Job' : 'Add Job Application'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Company *</label>
              <input required className="input-field" value={form.company} onChange={e => set('company', e.target.value)} />
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Position *</label>
              <input required className="input-field" value={form.position} onChange={e => set('position', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Status</label>
              <select className="input-field" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Priority</label>
              <select className="input-field" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Location</label>
              <input className="input-field" value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Applied Date</label>
              <input type="date" className="input-field" value={form.appliedDate} onChange={e => set('appliedDate', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Job URL</label>
            <input type="url" className="input-field" value={form.jobUrl} onChange={e => set('jobUrl', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Salary Min</label>
              <input type="number" className="input-field" value={form.salary?.min} onChange={e => setForm(f => ({ ...f, salary: { ...f.salary, min: e.target.value } }))} />
            </div>
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Salary Max</label>
              <input type="number" className="input-field" value={form.salary?.max} onChange={e => setForm(f => ({ ...f, salary: { ...f.salary, max: e.target.value } }))} />
            </div>
          </div>
          {resumes.length > 0 && (
            <div>
              <label className="text-slate-400 text-sm mb-1 block">Resume Version</label>
              <select className="input-field" value={form.resumeVersion || ''} onChange={e => set('resumeVersion', e.target.value)}>
                <option value="">None</option>
                {resumes.map(r => <option key={r._id} value={r._id}>{r.name} v{r.version}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Notes</label>
            <textarea rows={3} className="input-field resize-none" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg transition-colors disabled:opacity-50">
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
