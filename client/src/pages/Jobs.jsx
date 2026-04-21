import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';
import JobModal from '../components/JobModal';

const STATUS_COLORS = {
  Wishlist: 'bg-slate-600', Applied: 'bg-blue-600', 'Phone Screen': 'bg-yellow-600',
  Interview: 'bg-purple-600', Offer: 'bg-green-600', Rejected: 'bg-red-600', Withdrawn: 'bg-gray-600',
};
const PRIORITY_COLORS = { Low: 'text-slate-400', Medium: 'text-yellow-400', High: 'text-red-400' };
const STATUSES = ['', 'Wishlist', 'Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);

  const fetchJobs = async () => {
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    const { data } = await api.get('/jobs', { params });
    setJobs(data);
  };

  useEffect(() => { fetchJobs(); }, [search, statusFilter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this job?')) return;
    await api.delete(`/jobs/${id}`);
    toast.success('Job deleted');
    fetchJobs();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Job Applications</h2>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
          <Plus size={16} /> Add Job
        </button>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search company or position..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 appearance-none"
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          >
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              {['Company', 'Position', 'Status', 'Priority', 'Applied', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-slate-400 text-sm font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 && (
              <tr><td colSpan={6} className="text-center py-12 text-slate-500">No jobs found. Add your first application!</td></tr>
            )}
            {jobs.map(job => (
              <tr key={job._id} className="border-b border-slate-700 hover:bg-slate-750 transition-colors">
                <td className="px-4 py-3 text-white font-medium">{job.company}</td>
                <td className="px-4 py-3 text-slate-300">{job.position}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full text-white ${STATUS_COLORS[job.status]}`}>{job.status}</span>
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${PRIORITY_COLORS[job.priority]}`}>{job.priority}</td>
                <td className="px-4 py-3 text-slate-400 text-sm">
                  {job.appliedDate ? new Date(job.appliedDate).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link to={`/jobs/${job._id}`} className="text-indigo-400 hover:underline text-sm">View</Link>
                    <button onClick={() => handleDelete(job._id)} className="text-red-400 hover:underline text-sm">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <JobModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchJobs(); }} />}
    </div>
  );
}
