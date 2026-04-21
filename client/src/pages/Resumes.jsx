import { useEffect, useState } from 'react';
import { Plus, Star, Trash2, Edit } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', version: '', tags: '', content: '', fileUrl: '', isDefault: false });

  const fetchResumes = () => api.get('/resumes').then(r => setResumes(r.data));
  useEffect(() => { fetchResumes(); }, []);

  const openEdit = (resume) => {
    setEditing(resume);
    setForm({ ...resume, tags: resume.tags?.join(', ') || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    try {
      if (editing) {
        await api.put(`/resumes/${editing._id}`, payload);
        toast.success('Resume updated');
      } else {
        await api.post('/resumes', payload);
        toast.success('Resume added');
      }
      setShowForm(false); setEditing(null);
      setForm({ name: '', version: '', tags: '', content: '', fileUrl: '', isDefault: false });
      fetchResumes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving resume');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this resume?')) return;
    await api.delete(`/resumes/${id}`);
    toast.success('Resume deleted');
    fetchResumes();
  };

  const setDefault = async (id) => {
    await api.put(`/resumes/${id}`, { isDefault: true });
    fetchResumes();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Resume Versions</h2>
        <button onClick={() => { setEditing(null); setForm({ name: '', version: '', tags: '', content: '', fileUrl: '', isDefault: false }); setShowForm(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
          <Plus size={16} /> Add Resume
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {resumes.length === 0 && <p className="text-slate-500 col-span-3">No resumes yet. Add your first version!</p>}
        {resumes.map(resume => (
          <div key={resume._id} className="bg-slate-800 rounded-xl border border-slate-700 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-white">{resume.name}</h3>
                <p className="text-slate-400 text-sm">v{resume.version}</p>
              </div>
              {resume.isDefault && <span className="flex items-center gap-1 text-yellow-400 text-xs"><Star size={12} fill="currentColor" /> Default</span>}
            </div>
            {resume.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {resume.tags.map(tag => <span key={tag} className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded">{tag}</span>)}
              </div>
            )}
            {resume.fileUrl && <a href={resume.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-400 text-sm hover:underline block mb-3">View File ↗</a>}
            <div className="flex gap-2 pt-3 border-t border-slate-700">
              {!resume.isDefault && (
                <button onClick={() => setDefault(resume._id)} className="text-slate-400 hover:text-yellow-400 text-xs transition-colors">Set Default</button>
              )}
              <button onClick={() => openEdit(resume)} className="text-slate-400 hover:text-white transition-colors ml-auto"><Edit size={14} /></button>
              <button onClick={() => handleDelete(resume._id)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <h3 className="font-semibold text-white">{editing ? 'Edit Resume' : 'Add Resume'}</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 text-sm mb-1 block">Name *</label>
                  <input required className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Software Engineer" />
                </div>
                <div>
                  <label className="text-slate-400 text-sm mb-1 block">Version *</label>
                  <input required className="input-field" value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} placeholder="e.g. 1.0" />
                </div>
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1 block">File URL</label>
                <input type="url" className="input-field" value={form.fileUrl} onChange={e => setForm(f => ({ ...f, fileUrl: e.target.value }))} placeholder="https://..." />
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1 block">Tags (comma separated)</label>
                <input className="input-field" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="React, Node.js, AWS" />
              </div>
              <div>
                <label className="text-slate-400 text-sm mb-1 block">Content (for AI cover letter)</label>
                <textarea rows={4} className="input-field resize-none w-full" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Paste your resume text here..." />
              </div>
              <label className="flex items-center gap-2 text-slate-300 text-sm cursor-pointer">
                <input type="checkbox" checked={form.isDefault} onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} />
                Set as default resume
              </label>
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
