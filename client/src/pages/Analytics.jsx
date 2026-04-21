import { useEffect, useState } from 'react';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, PointElement, LineElement,
} from 'chart.js';
import api from '../api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

const chartOptions = {
  responsive: true,
  plugins: { legend: { labels: { color: '#94a3b8' } } },
  scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } } },
};

const STATUS_PALETTE = ['#475569', '#3b82f6', '#eab308', '#a855f7', '#22c55e', '#ef4444', '#6b7280'];
const STATUSES = ['Wishlist', 'Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/analytics').then(r => setData(r.data)); }, []);

  if (!data) return <div className="p-8 text-slate-400">Loading analytics...</div>;

  const statusChart = {
    labels: STATUSES,
    datasets: [{ data: STATUSES.map(s => data.statusCounts[s] || 0), backgroundColor: STATUS_PALETTE, borderWidth: 0 }],
  };

  const monthlyChart = {
    labels: Object.keys(data.monthly),
    datasets: [{ label: 'Applications', data: Object.values(data.monthly), backgroundColor: '#6366f1', borderRadius: 6 }],
  };

  const priorityChart = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [{ label: 'Jobs', data: ['Low', 'Medium', 'High'].map(p => data.priorityCounts[p] || 0), backgroundColor: ['#475569', '#eab308', '#ef4444'], borderRadius: 6 }],
  };

  const stats = [
    { label: 'Total Applications', value: data.total },
    { label: 'Response Rate', value: `${data.responseRate}%` },
    { label: 'Offer Rate', value: `${data.offerRate}%` },
    { label: 'Upcoming Interviews', value: data.upcomingInterviews },
  ];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-white mb-6">Analytics Dashboard</h2>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-slate-800 rounded-xl border border-slate-700 p-5 text-center">
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-slate-400 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h3 className="font-semibold text-white mb-4">Applications by Status</h3>
          {data.total > 0 ? <Doughnut data={statusChart} options={{ responsive: true, plugins: { legend: { labels: { color: '#94a3b8', boxWidth: 12 } } } }} /> : <p className="text-slate-500 text-sm">No data yet</p>}
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h3 className="font-semibold text-white mb-4">By Priority</h3>
          <Bar data={priorityChart} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h3 className="font-semibold text-white mb-4">Monthly Applications</h3>
          {Object.keys(data.monthly).length > 0
            ? <Bar data={monthlyChart} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
            : <p className="text-slate-500 text-sm">No applied date data yet</p>}
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
        <h3 className="font-semibold text-white mb-4">Status Breakdown</h3>
        <div className="grid grid-cols-7 gap-3">
          {STATUSES.map((status, i) => (
            <div key={status} className="text-center">
              <div className="text-2xl font-bold text-white">{data.statusCounts[status] || 0}</div>
              <div className="text-xs mt-1" style={{ color: STATUS_PALETTE[i] }}>{status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
