import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, XCircle, Filter, Search } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { AppSelect } from '../components/AppSelect';
import { mockEmployees } from '../lib/mockEmployees';

const DIVISIONS_STORAGE_KEY = 'divisionCategories';
const defaultDivisions = ['Engineering', 'Product', 'HR'];

export function FaceVerification() {
  const [divisions, setDivisions] = useState<string[]>(defaultDivisions);
  const [selectedDivision, setSelectedDivision] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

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

  const filteredEmployees = mockEmployees.filter((employee) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      employee.name.toLowerCase().includes(q) ||
      employee.email.toLowerCase().includes(q) ||
      employee.phone.toLowerCase().includes(q);
    const matchesDivision = selectedDivision === 'all' || employee.division === selectedDivision;
    return matchesSearch && matchesDivision;
  });
  const verifiedCount = filteredEmployees.filter((e) => e.faceVerified).length;
  const notVerifiedCount = filteredEmployees.filter((e) => !e.faceVerified).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Face Verification</h1>
        <p className="text-sm text-gray-500 mt-1">Status verifikasi biometrik dan foto wajah dari aplikasi mobile</p>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Cari Karyawan</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama, email, atau nomor telepon..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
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
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <CheckCircle className="w-7 h-7 text-green-700" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Terverifikasi</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{verifiedCount}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 rounded-xl">
              <XCircle className="w-7 h-7 text-red-700" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Belum Verifikasi</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{notVerifiedCount}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Daftar Karyawan</h2>
        <div className="space-y-3">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Link to={`/employees/${employee.id}`} className="shrink-0" title={`Lihat detail ${employee.name}`}>
                  <img
                    src={employee.profilePhotoUrl}
                    alt={`Foto profil ${employee.name}`}
                    className="w-12 h-12 rounded-full object-cover border border-gray-200 hover:ring-2 hover:ring-gray-900 transition-all"
                  />
                </Link>
                <div>
                  <Link to={`/employees/${employee.id}`} className="text-sm font-semibold text-gray-900 hover:underline">
                    {employee.name}
                  </Link>
                  <p className="text-xs text-gray-500">{employee.email}</p>
                  <p className="text-xs text-gray-500">{employee.division}</p>
                  {employee.faceVerified && employee.verifiedDate && (
                    <p className="text-xs text-gray-500 mt-0.5">Diverifikasi pada {employee.verifiedDate}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {employee.facePhotos.length > 0 && (
                  <div className="flex -space-x-2">
                    {employee.facePhotos.slice(0, 3).map((photo) => (
                      <img
                        key={photo.id}
                        src={photo.url}
                        alt={`${employee.name} ${photo.angle}`}
                        className="w-9 h-9 rounded-full object-cover border-2 border-white"
                        title={`${photo.label} (${photo.angle})`}
                      />
                    ))}
                  </div>
                )}
                <Badge variant={employee.faceVerified ? 'success' : 'danger'}>
                  {employee.faceVerified ? 'Terverifikasi' : 'Belum Verifikasi'}
                </Badge>
                {!employee.faceVerified && (
                  <Link
                    to={`/employees/${employee.id}`}
                    className="px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-xs font-medium"
                  >
                    Atur
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
        {filteredEmployees.length === 0 && (
          <div className="text-center py-10">
            <p className="text-sm text-gray-500">Tidak ada data karyawan untuk divisi ini</p>
          </div>
        )}
      </Card>
    </div>
  );
}
