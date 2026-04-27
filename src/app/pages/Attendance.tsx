import React, { useEffect, useState } from 'react';
import { Calendar, Filter } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { AppSelect } from '../components/AppSelect';
import { Modal } from '../components/Modal';

const DIVISIONS_STORAGE_KEY = 'divisionCategories';
const defaultDivisions = ['Engineering', 'Product', 'HR'];

interface AttendanceRecord {
  id: number;
  name: string;
  division: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'Hadir' | 'Terlambat' | 'Tidak Hadir' | 'Cuti';
  leaveType: string | null;
  attendancePhotoUrl: string | null;
}

const mockRecords: AttendanceRecord[] = [
  { id: 1, name: 'John Doe', division: 'Engineering', date: '2026-04-26', checkIn: '09:00 AM', checkOut: '06:00 PM', status: 'Hadir', leaveType: null, attendancePhotoUrl: 'https://i.pravatar.cc/480?img=12' },
  { id: 2, name: 'Jane Smith', division: 'Product', date: '2026-04-26', checkIn: '09:15 AM', checkOut: '06:15 PM', status: 'Terlambat', leaveType: null, attendancePhotoUrl: 'https://i.pravatar.cc/480?img=47' },
  { id: 3, name: 'Mike Johnson', division: 'Design', date: '2026-04-26', checkIn: '08:55 AM', checkOut: '06:05 PM', status: 'Hadir', leaveType: null, attendancePhotoUrl: 'https://i.pravatar.cc/480?img=33' },
  { id: 4, name: 'Sarah Williams', division: 'HR', date: '2026-04-26', checkIn: '-', checkOut: '-', status: 'Cuti', leaveType: 'Melahirkan', attendancePhotoUrl: null },
  { id: 5, name: 'David Brown', division: 'Marketing', date: '2026-04-26', checkIn: '09:30 AM', checkOut: '06:30 PM', status: 'Terlambat', leaveType: null, attendancePhotoUrl: 'https://i.pravatar.cc/480?img=59' },
];

export function Attendance() {
  const [selectedDate, setSelectedDate] = useState('2026-04-26');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedDivision, setSelectedDivision] = useState('all');
  const [divisions, setDivisions] = useState<string[]>(defaultDivisions);
  const [selectedPhotoRecord, setSelectedPhotoRecord] = useState<AttendanceRecord | null>(null);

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

  const filteredRecords = mockRecords.filter(record => {
    const matchesDate = record.date === selectedDate;
    const matchesStatus = selectedStatus === 'Semua' || record.status === selectedStatus;
    const matchesDivision = selectedDivision === 'all' || record.division === selectedDivision;
    return matchesDate && matchesStatus && matchesDivision;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Absensi</h1>
        <p className="text-sm text-gray-500 mt-1">Pantau data kehadiran karyawan</p>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Filter Tanggal</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Filter Status</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <AppSelect
                value={selectedStatus}
                onChange={setSelectedStatus}
                className="pl-10"
                options={[
                  { value: 'Semua', label: 'Semua' },
                  { value: 'Hadir', label: 'Hadir' },
                  { value: 'Terlambat', label: 'Terlambat' },
                  { value: 'Tidak Hadir', label: 'Tidak Hadir' },
                  { value: 'Cuti', label: 'Cuti' },
                ]}
              />
            </div>
          </div>

          <div>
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Karyawan</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Divisi</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tanggal</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Jam Masuk</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Foto Absen</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Jam Pulang</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Cuti</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-900">{record.name}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.division}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.date}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.checkIn}</td>
                  <td className="py-3 px-4">
                    {record.attendancePhotoUrl ? (
                      <button
                        type="button"
                        onClick={() => setSelectedPhotoRecord(record)}
                        className="block rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                        title={`Lihat foto absensi ${record.name}`}
                      >
                        <img
                          src={record.attendancePhotoUrl}
                          alt={`Foto absensi ${record.name}`}
                          className="w-11 h-11 rounded-lg object-cover border border-gray-200 hover:opacity-90 transition-opacity"
                        />
                      </button>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{record.checkOut}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {record.leaveType ? (
                      <Badge variant="info">{record.leaveType}</Badge>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        record.status === 'Hadir'
                          ? 'success'
                          : record.status === 'Terlambat'
                          ? 'warning'
                          : record.status === 'Cuti'
                          ? 'info'
                          : 'danger'
                      }
                    >
                      {record.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRecords.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">Data absensi tidak ditemukan</p>
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(selectedPhotoRecord)}
        onClose={() => setSelectedPhotoRecord(null)}
        title={selectedPhotoRecord ? `Foto absensi ${selectedPhotoRecord.name}` : 'Foto absensi'}
      >
        {selectedPhotoRecord?.attendancePhotoUrl && (
          <div className="space-y-3">
            <img
              src={selectedPhotoRecord.attendancePhotoUrl}
              alt={`Foto absensi ${selectedPhotoRecord.name}`}
              className="w-full rounded-xl object-cover"
            />
            <div className="text-sm text-gray-600">
              <p className="font-medium text-gray-900">{selectedPhotoRecord.name}</p>
              <p>{selectedPhotoRecord.date} - {selectedPhotoRecord.checkIn}</p>
              <p>{selectedPhotoRecord.division}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
