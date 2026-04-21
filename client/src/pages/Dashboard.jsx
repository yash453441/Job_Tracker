import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, TrendingUp, Award } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const STATUS_COLORS = {
  Wishlist: 'bg-slate-600', Applied: 'bg-blue-600', 'Phone Screen': 'bg-yellow-600',
  Interview: 'bg-purple-600', Offer: 'bg-green-600', Rejected: 'bg-red-600', Withdrawn: 'bg-gray-600',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [recentJobs, setRecentJobs] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);

  useEffect(() => {
    api.get('/analytics').then(r => setAnalytics(r.data));
    api.get('/jobs').then(r => setRecentJobs(r.data.slice(0, 5)));
    api.get('/interviews').then(r =>
      setUpcomingInterviews(r.data.filter(i => i.status === 'Scheduled' && new Date(i.scheduledAt) > new Date()).slice(0, 3))
    );
  }, []);

  const stats = [
    { label: 'Total Applications', value: analytics?.total || 0, icon: Briefcase, color: 'text-blue-400' },
    { label: 'Response Rate', value: `${analytics?.responseRate || 0}%`, icon: TrendingUp, color: 'text-green-400' },
    { label: 'Interviews', value: analytics?.totalInterviews || 0, icon: Calendar, color: 'text-purple-400' },
    { label: 'Offers', value: analytics?.statusCounts?.Offer || 0, icon: Award, color: 'text-yellow-400' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Good morning, {user?.name?.split(' ')[0]} 👋</h2>
        <p className="text-slate-400 mt-1">Here's your job search overview</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-800 rounded-xl border border-slate-700 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-slate-400 text-sm">{label}</span>
              <Icon size={20} className={color} />
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Recent Applications</h3>
            <Link to="/jobs" className="text-indigo-400 text-sm hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentJobs.length === 0 && <p className="text-slate-500 text-sm">No applications yet. <Link to="/jobs" className="text-indigo-400 hover:underline">Add one</Link></p>}
            {recentJobs.map(job => (
              <Link key={job._id} to={`/jobs/${job._id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-700 transition-colors">
                <div>
                  <p className="text-white text-sm font-medium">{job.position}</p>
                  <p className="text-slate-400 text-xs">{job.company}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full text-white ${STATUS_COLORS[job.status]}`}>{job.status}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Upcoming Interviews</h3>
            <Link to="/interviews" className="text-indigo-400 text-sm hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {upcomingInterviews.length === 0 && <p className="text-slate-500 text-sm">No upcoming interviews.</p>}
            {upcomingInterviews.map(interview => (
              <div key={interview._id} className="p-3 rounded-lg bg-slate-700">
                <p className="text-white text-sm font-medium">{interview.job?.company} — {interview.type}</p>
                <p className="text-slate-400 text-xs mt-1">{format(new Date(interview.scheduledAt), 'MMM d, yyyy h:mm a')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
