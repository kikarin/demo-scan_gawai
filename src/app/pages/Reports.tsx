import React, { useEffect, useState } from 'react';
import { Download, Calendar, Filter } from 'lucide-react';
import { Card, StatCard } from '../components/Card';
import { Users, UserCheck, Clock, UserX } from 'lucide-react';
import { AppSelect } from '../components/AppSelect';

const DIVISIONS_STORAGE_KEY = 'divisionCategories';
const defaultDivisions = ['Engineering', 'Product', 'HR'];

const employeeBreakdown = [
  { name: 'John Doe', division: 'Engineering', hadir: 24, terlambat: 1, tidakHadir: 0, cuti: 1 },
  { name: 'Jane Smith', division: 'Product', hadir: 25, terlambat: 0, tidakHadir: 0, cuti: 1 },
  { name: 'Mike Johnson', division: 'Design', hadir: 23, terlambat: 2, tidakHadir: 0, cuti: 1 },
  { name: 'Sarah Williams', division: 'HR', hadir: 22, terlambat: 1, tidakHadir: 2, cuti: 1 },
  { name: 'David Brown', division: 'Marketing', hadir: 24, terlambat: 2, tidakHadir: 0, cuti: 0 },
];

const calculateAttendanceRate = (employee: typeof employeeBreakdown[number]) => {
  const totalDays = employee.hadir + employee.terlambat + employee.tidakHadir + employee.cuti;
  if (totalDays === 0) return '0.0%';
  const weightedPresent = employee.hadir + employee.terlambat * 0.5;
  return `${((weightedPresent / totalDays) * 100).toFixed(1)}%`;
};

export function Reports() {
  const [selectedDivision, setSelectedDivision] = useState('all');
  const [divisions, setDivisions] = useState<string[]>(defaultDivisions);

  useEffect(() => {
    const savedDivisions = localStorage.getItem(DIVISIONS_STORAGE_KEY);
    if (!savedDivisions) return;

    try {
      const parsedDivisions = JSON.parse(savedDivisions) as string[];
      if (Array.isArray(parsedDivisions) && parsedDivisions.length > 0) {
        setDivisions(parsedDivisions);
      }
    } catch (error) {
      console.error('Failed to parse divisions:', error);
    }
  }, []);

  const filteredBreakdown = employeeBreakdown.filter(
    (employee) => selectedDivision === 'all' || employee.division === selectedDivision
  );
  const totalHadir = filteredBreakdown.reduce((sum, employee) => sum + employee.hadir, 0);
  const totalTerlambat = filteredBreakdown.reduce((sum, employee) => sum + employee.terlambat, 0);
  const totalTidakHadir = filteredBreakdown.reduce((sum, employee) => sum + employee.tidakHadir, 0);
  const totalCuti = filteredBreakdown.reduce((sum, employee) => sum + employee.cuti, 0);
  const totalDays = totalHadir + totalTerlambat + totalTidakHadir + totalCuti;
  const attendanceRate =
    totalDays > 0 ? `${(((totalHadir + totalTerlambat * 0.5) / totalDays) * 100).toFixed(1)}%` : '0.0%';

  const handleExport = (format: string) => {
    console.log(`Exporting as ${format}...`);
    alert(`Export ${format} functionality would be implemented here`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Laporan</h1>
        <p className="text-sm text-gray-500 mt-1">Ringkasan bulanan - April 2026</p>
      </div>

      <Card className="p-6">
        <div className="mb-6 max-w-md">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Filter Divisi</label>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <AppSelect
              value={selectedDivision}
              onChange={setSelectedDivision}
              className="pl-10"
              options={[
                { value: 'all', label: 'Semua Divisi' },
                ...divisions.map((division) => ({ value: division, label: division })),
              ]}
            />
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Ringkasan Bulanan</h2>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('CSV')}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
            <button
              onClick={() => handleExport('Excel')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Excel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard
            title="Total Hari Hadir"
            value={totalHadir}
            icon={<UserCheck className="w-6 h-6" />}
            variant="success"
          />
          <StatCard
            title="Total Terlambat"
            value={totalTerlambat}
            icon={<Clock className="w-6 h-6" />}
            variant="warning"
          />
          <StatCard
            title="Total Tidak Hadir"
            value={totalTidakHadir}
            icon={<UserX className="w-6 h-6" />}
            variant="danger"
          />
          <StatCard
            title="Tingkat Kehadiran"
            value={attendanceRate}
            icon={<Users className="w-6 h-6" />}
            variant="default"
          />
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-base font-bold text-gray-900 mb-4">Rincian Karyawan</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Karyawan</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Divisi</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Hadir</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Terlambat</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tidak Hadir</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Cuti</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Rate</th>
                </tr>
              </thead>
              <tbody>
                {filteredBreakdown.map((employee, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-900">{employee.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{employee.division}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{employee.hadir}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{employee.terlambat}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{employee.tidakHadir}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{employee.cuti}</td>
                    <td className="py-3 px-4 text-sm font-semibold text-gray-900">{calculateAttendanceRate(employee)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredBreakdown.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">Tidak ada data laporan untuk divisi ini</p>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-4 bg-blue-50 border border-blue-100">
        <p className="text-sm text-blue-900">
          Rate dihitung dari bobot kehadiran: hadir penuh bernilai 1 hari, terlambat tetap hadir tetapi bernilai 0.5 hari.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Rentang Tanggal Kustom</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tanggal Mulai</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                defaultValue="2026-04-01"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tanggal Selesai</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                defaultValue="2026-04-26"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              />
            </div>
          </div>
        </div>
        <button className="px-6 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium">
          Buat Laporan
        </button>
      </Card>
    </div>
  );
}
