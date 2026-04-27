import React, { useEffect, useState } from 'react';
import { Download, Calendar, Filter } from 'lucide-react';
import { Card, StatCard } from '../components/Card';
import { Users, UserCheck, UserX, CalendarDays } from 'lucide-react';
import { Badge } from '../components/Badge';
import { AppSelect } from '../components/AppSelect';

const DIVISIONS_STORAGE_KEY = 'divisionCategories';
const defaultDivisions = ['Engineering', 'Product', 'HR'];

interface EmployeeReport {
  id: number;
  name: string;
  division: string;
  present: number;
  absent: number;
  leave: number;
  attendancePercentage: number;
}

const mockReportData: EmployeeReport[] = [
  { id: 1, name: 'John Doe', division: 'Engineering', present: 24, absent: 1, leave: 1, attendancePercentage: 92.3 },
  { id: 2, name: 'Jane Smith', division: 'Product', present: 25, absent: 0, leave: 1, attendancePercentage: 96.2 },
  { id: 3, name: 'Mike Johnson', division: 'Design', present: 23, absent: 2, leave: 1, attendancePercentage: 88.5 },
  { id: 4, name: 'Sarah Williams', division: 'HR', present: 22, absent: 3, leave: 1, attendancePercentage: 84.6 },
  { id: 5, name: 'David Brown', division: 'Marketing', present: 24, absent: 1, leave: 1, attendancePercentage: 92.3 },
  { id: 6, name: 'Emily Davis', division: 'Engineering', present: 26, absent: 0, leave: 0, attendancePercentage: 100.0 },
  { id: 7, name: 'Tom Wilson', division: 'Product', present: 21, absent: 4, leave: 1, attendancePercentage: 80.8 },
];

const getAttendanceColor = (percentage: number) => {
  if (percentage >= 95) return 'success';
  if (percentage >= 85) return 'warning';
  return 'danger';
};

export function MonthlyReport() {
  const [filters, setFilters] = useState({
    month: '04',
    year: '2026',
    employee: 'all',
    division: 'all',
  });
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

  const totalWorkingDays = 26;
  const totalPresentDays = mockReportData.reduce((sum, emp) => sum + emp.present, 0);
  const totalAbsentDays = mockReportData.reduce((sum, emp) => sum + emp.absent, 0);
  const avgAttendancePercentage = (totalPresentDays / (mockReportData.length * totalWorkingDays) * 100).toFixed(1);

  const filteredData = mockReportData.filter((employee) => {
    const matchesEmployee = filters.employee === 'all' || employee.id === parseInt(filters.employee, 10);
    const matchesDivision = filters.division === 'all' || employee.division === filters.division;
    return matchesEmployee && matchesDivision;
  });

  const handleExport = (format: string) => {
    alert(`Exporting ${format}...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Laporan Bulanan</h1>
        <p className="text-sm text-gray-500 mt-1">Analisis detail absensi bulanan</p>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bulan</label>
            <AppSelect
              value={filters.month}
              onChange={(month) => setFilters({ ...filters, month })}
              options={['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].map((month, idx) => ({
                value: String(idx + 1).padStart(2, '0'),
                label: month,
              }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun</label>
            <AppSelect
              value={filters.year}
              onChange={(year) => setFilters({ ...filters, year })}
              options={[
                { value: '2024', label: '2024' },
                { value: '2025', label: '2025' },
                { value: '2026', label: '2026' },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Karyawan</label>
            <AppSelect
              value={filters.employee}
              onChange={(employee) => setFilters({ ...filters, employee })}
              options={[
                { value: 'all', label: 'Semua Karyawan' },
                ...mockReportData.map((employee) => ({ value: employee.id.toString(), label: employee.name })),
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Divisi</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <AppSelect
                value={filters.division}
                onChange={(division) => setFilters({ ...filters, division })}
                className="pl-10"
                options={[
                  { value: 'all', label: 'Semua Divisi' },
                  ...divisions.map((division) => ({ value: division, label: division })),
                ]}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Hari Kerja"
          value={totalWorkingDays}
          icon={<CalendarDays className="w-6 h-6" />}
          variant="default"
        />
        <StatCard
          title="Hari Hadir"
          value={totalPresentDays}
          icon={<UserCheck className="w-6 h-6" />}
          variant="success"
        />
        <StatCard
          title="Hari Tidak Hadir"
          value={totalAbsentDays}
          icon={<UserX className="w-6 h-6" />}
          variant="danger"
        />
        <StatCard
          title="Persentase Kehadiran"
          value={`${avgAttendancePercentage}%`}
          icon={<Users className="w-6 h-6" />}
          variant="default"
        />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Detail Karyawan</h2>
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

        <div className="space-y-3">
          {filteredData.map((employee) => (
            <div key={employee.id} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{employee.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{employee.division}</p>
                  <div className="flex gap-4 mt-1 text-xs text-gray-600">
                    <span>Hadir: <strong className="text-green-600">{employee.present}</strong></span>
                    <span>Tidak Hadir: <strong className="text-red-600">{employee.absent}</strong></span>
                    <span>Cuti/Izin: <strong className="text-gray-700">{employee.leave}</strong></span>
                  </div>
                </div>
                <Badge variant={getAttendanceColor(employee.attendancePercentage)}>
                  {employee.attendancePercentage}%
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    employee.attendancePercentage >= 95
                      ? 'bg-green-600'
                      : employee.attendancePercentage >= 85
                      ? 'bg-orange-600'
                      : 'bg-red-600'
                  }`}
                  style={{ width: `${employee.attendancePercentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
        {filteredData.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">Tidak ada data laporan untuk filter ini</p>
          </div>
        )}
      </Card>
    </div>
  );
}
