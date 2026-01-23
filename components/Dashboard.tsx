
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { CleanedUrl, CleaningStats } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  history: CleanedUrl[];
}

const Dashboard: React.FC<DashboardProps> = ({ history }) => {
  const stats: CleaningStats = useMemo(() => {
    return history.reduce((acc, curr) => ({
      totalCleaned: acc.totalCleaned + 1,
      paramsStripped: acc.paramsStripped + curr.parametersRemoved.length,
      redirectsAvoided: acc.redirectsAvoided + (curr.redirectBypassed ? 1 : 0),
      privacyScore: 98.2 
    }), { totalCleaned: 0, paramsStripped: 0, redirectsAvoided: 0, privacyScore: 0 });
  }, [history]);

  const chartData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => ({
      name: day,
      cleans: Math.floor(Math.random() * 20) + 5
    }));
  }, []);

  const [chartReady, setChartReady] = useState(false);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Use ResizeObserver to ensure we only render the chart when its container has non-zero size
    if (!chartContainerRef.current) return;

    const el = chartContainerRef.current;
    const checkAndSet = () => {
      const { clientWidth, clientHeight } = el as HTMLDivElement;
      if (clientWidth > 0 && clientHeight > 0) setChartReady(true);
    };

    // Initial check and small delayed retries to avoid race conditions when layout is still stabilizing
    checkAndSet();
    const t1 = window.setTimeout(checkAndSet, 50);
    const t2 = window.setTimeout(checkAndSet, 250);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(entries => {
        const rect = entries[0].contentRect;
        if (rect.width > 0 && rect.height > 0) setChartReady(true);
      });
      ro.observe(el);
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (ro) ro.disconnect();
    };
  }, []);

  const StatCard = ({ label, value, icon, trend }: { label: string, value: string | number, icon: string, trend?: string }) => (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-slate-50 rounded-lg text-indigo-600">
          <i className={`fas ${icon} text-lg`}></i>
        </div>
        {trend && (
          <span className="text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded">
            {trend}
          </span>
        )}
      </div>
      <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{label}</h3>
      <p className="text-3xl font-bold text-slate-800 tracking-tight">{value}</p>
    </div>
  );

  return (
    <div className="card">
      <div className="flex flex-col items-center gap-2 mb-2">
        <img src="/icons/card-icon.png" alt="LinkPurge" className="card-image w-24 h-24 rounded-lg object-cover" />
        <h2 className="text-lg font-bold">Overview</h2>
      </div>

      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="stats-grid">
            <div className="stat-box">
              <span className="label">URLs Purged Today</span>
              <span className="value">{stats.totalCleaned}</span>
            </div>
            <div className="stat-box">
              <span className="label">URLs Purged (Users)</span>
              <span className="value">17,300</span>
            </div>
          </div>
          <div className="mt-4 text-[12px] text-slate-500">Purged URLs Data and Last 70 Days</div>
        </div>

        <div style={{width: 220}}>
          <div ref={chartContainerRef} className="bg-white rounded-lg p-2 shadow-sm small-chart">
            {chartReady ? (
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={chartData}>
                  <Bar dataKey="cleans" fill="#2563eb" barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{height: 140}} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
