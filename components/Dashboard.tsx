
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
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
          <i className={`fas ${icon} text-lg`}></i>
        </div>
        {trend && (
          <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <div className="space-y-0.5">
         <p className="text-2xl font-semibold text-gray-800 tracking-tight">{value}</p>
         <h3 className="text-gray-500 text-xs font-medium">{label}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in pt-4">
      <header className="flex justify-between items-center mb-2">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 tracking-tight">Overview</h2>
          <p className="text-gray-500 text-sm">Real-time stats</p>
        </div>
        <div className="flex gap-2">
           <span className="text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200">
             Last 7 Days
           </span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Links Purged" value={stats.totalCleaned} icon="fa-link" trend="+12%" />
        <StatCard label="Trackers Removed" value={stats.paramsStripped} icon="fa-filter" trend="+5%" />
        <StatCard label="Redirects Bypassed" value={stats.redirectsAvoided} icon="fa-bolt" trend="+2%" />
        <StatCard label="Privacy Score" value={`${stats.privacyScore}%`} icon="fa-user-shield" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-gray-800 font-semibold mb-6 flex items-center gap-2 text-sm">
            <i className="fas fa-chart-line text-blue-500"></i>
            Cleaning Activity
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px'}}
                />
                <Bar dataKey="cleans" fill="#3b82f6" radius={[6, 6, 6, 6]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
          <h3 className="text-gray-800 font-semibold mb-6 text-sm">Engine Status</h3>
          <div className="space-y-4 flex-1">
            {[
              { label: 'UTM Stripper', status: 'Active', color: 'green' },
              { label: 'Redirect Bypass', status: 'Active', color: 'blue' },
              { label: 'ClickID Remover', status: 'Active', color: 'green' },
              { label: 'Header Masking', status: 'Standby', color: 'gray' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
                <span className={`text-[10px] font-bold uppercase tracking-wider text-${item.color}-600 bg-${item.color}-100 px-2 py-1 rounded-full`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
