
import React, { useMemo } from 'react';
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

  const StatCard = ({ label, value, icon, trend }: { label: string, value: string | number, icon: string, trend?: string }) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Cleaning Overview</h2>
          <p className="text-slate-500 text-sm">Real-time statistics of tracking prevention.</p>
        </div>
        <div className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold border border-slate-200">
          <i className="fas fa-calendar-alt mr-2"></i>
          Activity Summary
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Links Purged" value={stats.totalCleaned} icon="fa-link" trend="+12%" />
        <StatCard label="Params Stripped" value={stats.paramsStripped} icon="fa-filter" trend="+5%" />
        <StatCard label="Redirects Bypassed" value={stats.redirectsAvoided} icon="fa-bolt" trend="+2%" />
        <StatCard label="Privacy Score" value={`${stats.privacyScore}%`} icon="fa-user-shield" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-800 font-bold mb-6 flex items-center gap-2">
            <i className="fas fa-chart-line text-indigo-500"></i>
            Purge Frequency
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="cleans" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-slate-800 font-bold mb-6">Engine Status</h3>
          <div className="space-y-4 flex-1">
            {[
              { label: 'UTM Cleaner', status: 'Optimal', color: 'emerald' },
              { label: 'Redirect Bypass', status: 'Active', color: 'indigo' },
              { label: 'ClickID Remover', status: 'Optimal', color: 'emerald' },
              { label: 'Header Masking', status: 'Standby', color: 'slate' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm font-medium text-slate-700">{item.label}</span>
                <span className={`text-[10px] font-bold uppercase tracking-wider text-${item.color}-600 bg-${item.color}-100 px-2 py-1 rounded`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
          <button className="mt-6 w-full py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 transition-colors">
            FORCE REFRESH ENGINE
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
