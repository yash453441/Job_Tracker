import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Sparkles, Copy, Check } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';
import JobModal from '../components/JobModal';

const STATUS_COLORS = {
  Wishlist: 'bg-slate-600', Applied: 'bg-blue-600', 'Phone Screen': 'bg-yellow-600',
  Interview: 'bg-purple-600', Offer: 'bg-green-600', Rejected: 'bg-red-600', Withdrawn: 'bg-gray-600',
};

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [jobDesc, setJobDesc] = useState('');
  const [tone, setTone] = useState('professional');

  const fetchJob = () => api.get(`/jobs/${id}`).then(r => setJob(r.data));
  useEffect(() => { fetchJob(); }, [id]);

  const generateCoverLetter = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post('/cover-letter/generate', {
        company: job.company, position: job.position,
        jobDescription: jobDesc, resumeContent: job.resumeVersion?.content, tone,
      });
      setCoverLetter(data.coverLetter);
      await api.put(`/jobs/${id}`, { coverLetter: data.coverLetter });
      toast.success('Cover letter generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed. Check your OpenAI API key.');
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!job) return <div className="p-8 text-slate-400">Loading...</div>;

  return (
    <div className="p-8 max-w-4xl">
      <button onClick={() => navigate('/jobs')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Jobs
      </button>

      <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white">{job.position}</h2>
            <p className="text-slate-400 mt-1">{job.company} {job.location && `· ${job.location}`}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm px-3 py-1 rounded-full text-white ${STATUS_COLORS[job.status]}`}>{job.status}</span>
            <button onClick={() => setShowEdit(true)} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-lg text-sm transition-colors">
              <Edit size={14} /> Edit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          {job.appliedDate && <div><span className="text-slate-400">Applied:</span> <span className="text-white ml-1">{new Date(job.appliedDate).toLocaleDateString()}</span></div>}
          {job.priority && <div><span className="text-slate-400">Priority:</span> <span className="text-white ml-1">{job.priority}</span></div>}
          {(job.salary?.min || job.salary?.max) && (
            <div><span className="text-slate-400">Salary:</span> <span className="text-white ml-1">${job.salary.min?.toLocaleString()} - ${job.salary.max?.toLocaleString()}</span></div>
          )}
          {job.jobUrl && <div><a href={job.jobUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">View Job Posting ↗</a></div>}
          {job.resumeVersion && <div><span className="text-slate-400">Resume:</span> <span className="text-white ml-1">{job.resumeVersion.name} v{job.resumeVersion.version}</span></div>}
        </div>

        {job.notes && (
          <div className="mt-4 pt-4 border-t border-slate-700">
            <p className="text-slate-400 text-sm mb-1">Notes</p>
            <p className="text-slate-300 text-sm whitespace-pre-wrap">{job.notes}</p>
          </div>
        )}
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={18} className="text-indigo-400" />
          <h3 className="font-semibold text-white">AI Cover Letter Generator</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Tone</label>
            <select className="input-field" value={tone} onChange={e => setTone(e.target.value)}>
              {['professional', 'enthusiastic', 'formal', 'conversational'].map(t => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-slate-400 text-sm mb-1 block">Job Description (optional)</label>
          <textarea
            rows={4} className="input-field resize-none w-full"
            placeholder="Paste the job description for a more tailored cover letter..."
            value={jobDesc} onChange={e => setJobDesc(e.target.value)}
          />
        </div>

        <button
          onClick={generateCoverLetter} disabled={generating}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50 mb-4"
        >
          <Sparkles size={14} />
          {generating ? 'Generating...' : 'Generate Cover Letter'}
        </button>

        {(coverLetter || job.coverLetter) && (
          <div className="relative">
            <div className="bg-slate-700 rounded-lg p-4">
              <pre className="text-slate-300 text-sm whitespace-pre-wrap font-sans">{coverLetter || job.coverLetter}</pre>
            </div>
            <button
              onClick={copyToClipboard}
              className="absolute top-3 right-3 flex items-center gap-1 bg-slate-600 hover:bg-slate-500 text-white px-2 py-1 rounded text-xs transition-colors"
            >
              {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
          </div>
        )}
      </div>

      {showEdit && <JobModal job={job} onClose={() => setShowEdit(false)} onSave={() => { setShowEdit(false); fetchJob(); }} />}
    </div>
  );
}
