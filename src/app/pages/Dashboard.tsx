import React, { useState } from 'react';
import { Users, UserCheck, Clock, UserX } from 'lucide-react';
import { StatCard, Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const chartData = [
  { day: 'Sen', hadir: 145 },
  { day: 'Sel', hadir: 148 },
  { day: 'Rab', hadir: 142 },
  { day: 'Kam', hadir: 150 },
  { day: 'Jum', hadir: 138 },
  { day: 'Sab', hadir: 65 },
  { day: 'Min', hadir: 45 },
];

const pieData = [
  { name: 'Hadir', value: 142, color: '#10B981' },
  { name: 'Terlambat', value: 8, color: '#F59E0B' },
  { name: 'Tidak Hadir', value: 8, color: '#EF4444' },
];

const recentActivity = [
  { id: 1, name: 'John Doe', action: 'Check-in', time: '09.00 WIB', status: 'Hadir' },
  { id: 2, name: 'Jane Smith', action: 'Check-in', time: '09.15 WIB', status: 'Terlambat' },
  { id: 3, name: 'Mike Johnson', action: 'Check-out', time: '18.00 WIB', status: 'Hadir' },
  { id: 4, name: 'Sarah Williams', action: 'Check-in', time: '08.45 WIB', status: 'Hadir' },
  { id: 5, name: 'David Brown', action: 'Check-in', time: '09.30 WIB', status: 'Terlambat' },
];

export function Dashboard() {
  const [showAllActivity, setShowAllActivity] = useState(false);
  const visibleActivity = showAllActivity ? recentActivity : recentActivity.slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Ringkasan absensi dan metrik utama</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Karyawan"
          value="150"
          icon={<Users className="w-6 h-6" />}
          trend="+5 bulan ini"
          trendUp={true}
          variant="default"
        />
        <StatCard
          title="Hadir Hari Ini"
          value="142"
          icon={<UserCheck className="w-6 h-6" />}
          trend="94.7%"
          trendUp={true}
          variant="success"
        />
        <StatCard
          title="Terlambat Hari Ini"
          value="8"
          icon={<Clock className="w-6 h-6" />}
          trend="-2 dari kemarin"
          trendUp={true}
          variant="warning"
        />
        <StatCard
          title="Tidak Hadir Hari Ini"
          value="8"
          icon={<UserX className="w-6 h-6" />}
          trend="5.3%"
          trendUp={false}
          variant="danger"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Kehadiran Mingguan</h2>
              <p className="text-sm text-gray-500">Tren 7 hari terakhir</p>
            </div>
            <div className="px-3 py-1 bg-gray-100 rounded-lg">
              <span className="text-xs font-semibold text-gray-700">Minggu ini</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorHadir" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6B7280" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#6B7280" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="day" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="hadir" stroke="#374151" strokeWidth={2} fillOpacity={1} fill="url(#colorHadir)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Summary Donut */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-1">Ringkasan Hari Ini</h2>
          <p className="text-sm text-gray-500 mb-6">Komposisi status absensi</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-6 space-y-2">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-bold text-gray-900">Aktivitas Terbaru</h2>
          <button
            onClick={() => setShowAllActivity((prev) => !prev)}
            className="text-sm text-gray-700 hover:text-gray-900 font-medium"
          >
            {showAllActivity ? 'Tampilkan Lebih Sedikit' : 'Lihat Semua'}
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-6">Check-in dan check-out terbaru</p>
        <div className="space-y-3">
          {visibleActivity.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-xs font-semibold text-gray-700">
                    {activity.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{activity.name}</p>
                  <p className="text-xs text-gray-500">{activity.action}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{activity.time}</p>
                <Badge variant={activity.status === 'Hadir' ? 'success' : 'warning'}>
                  {activity.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
