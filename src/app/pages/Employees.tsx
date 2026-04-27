import React, { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Edit, Trash2, Filter, Send } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { AppSelect } from '../components/AppSelect';
import { mockEmployees, type EmployeeProfile } from '../lib/mockEmployees';

const DIVISIONS_STORAGE_KEY = 'divisionCategories';
const LOCATIONS_STORAGE_KEY = 'officeLocations';
const RBAC_USERS_STORAGE_KEY = 'rbacUsers';
const RBAC_ROLES_STORAGE_KEY = 'rbacRoles';
const defaultDivisions = ['Engineering', 'Product', 'HR'];
const defaultWorkLocations = ['Kantor Pusat', 'Cabang Bandung', 'Cabang Surabaya'];
const employeeMobileRole = {
  id: 'role-pegawai-mobile',
  name: 'Pegawai (Mobile)',
  slug: 'pegawai-mobile',
  isSystem: true,
  permissions: {
    dashboard: false,
    employees: false,
    users: false,
    faceVerification: false,
    attendance: false,
    reports: false,
    monthlyReport: false,
    notifications: false,
    holidaySettings: false,
    leaveRequests: false,
    settings: false,
    profile: false,
  },
};
const defaultSuperadminUser = {
  id: 1,
  name: 'Super Administrator',
  email: 'superadmin@company.com',
  roleSlug: 'superadmin',
  status: 'Aktif',
  lastLogin: '28 Apr 2026, 08.00 WIB',
  device: '-',
};

export function Employees() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [divisions, setDivisions] = useState<string[]>(defaultDivisions);
  const [workLocations, setWorkLocations] = useState<string[]>(defaultWorkLocations);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    division: defaultDivisions[0],
    workLocation: defaultWorkLocations[0],
  });

  useEffect(() => {
    const savedDivisions = localStorage.getItem(DIVISIONS_STORAGE_KEY);
    const savedLocations = localStorage.getItem(LOCATIONS_STORAGE_KEY);
    if (!savedDivisions) {
      setFormData((prev) => ({ ...prev, division: defaultDivisions[0], workLocation: defaultWorkLocations[0] }));
    } else {
      try {
        const parsedDivisions = JSON.parse(savedDivisions) as string[];
        if (Array.isArray(parsedDivisions) && parsedDivisions.length > 0) {
          setDivisions(parsedDivisions);
          setFormData((prev) => ({ ...prev, division: parsedDivisions[0] }));
        } else {
          setFormData((prev) => ({ ...prev, division: defaultDivisions[0] }));
        }
      } catch (error) {
        console.error('Failed to parse divisions:', error);
        setFormData((prev) => ({ ...prev, division: defaultDivisions[0] }));
      }
    }

    if (savedLocations) {
      try {
        const parsedLocations = JSON.parse(savedLocations) as Array<{ branchName?: string }>;
        const branchNames = parsedLocations
          .map((location) => location.branchName)
          .filter((branchName): branchName is string => Boolean(branchName));

        if (branchNames.length > 0) {
          setWorkLocations(branchNames);
          setFormData((prev) => ({ ...prev, workLocation: branchNames[0] }));
        }
      } catch (error) {
        console.error('Failed to parse office locations:', error);
      }
    }
  }, []);

  const filteredEmployees = mockEmployees.filter(emp =>
    (emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.phone.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (selectedDivision === 'all' || emp.division === selectedDivision)
  );

  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedEmployeeId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: '',
      division: divisions[0] || '',
      workLocation: workLocations[0] || '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (employee: EmployeeProfile) => {
    setIsEditMode(true);
    setSelectedEmployeeId(employee.id);
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      division: employee.division,
      workLocation: employee.workLocation,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log(isEditMode ? 'Update data karyawan:' : 'Tambah data karyawan:', {
      id: selectedEmployeeId,
      ...formData,
    });
    setIsModalOpen(false);
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: '',
      division: divisions[0] || '',
      workLocation: workLocations[0] || '',
    });
  };

  const generateDefaultPassword = (employee: EmployeeProfile) => {
    const nameToken = employee.name.replace(/\s+/g, '').slice(0, 4).toLowerCase();
    return `${nameToken}@${employee.id}${new Date().getFullYear()}`;
  };

  const ensureEmployeeMobileRole = () => {
    const savedRoles = localStorage.getItem(RBAC_ROLES_STORAGE_KEY);
    const roles = savedRoles ? JSON.parse(savedRoles) as Array<{ slug: string }> : [];
    const hasMobileRole = roles.some((role) => role.slug === employeeMobileRole.slug);

    if (!hasMobileRole) {
      localStorage.setItem(RBAC_ROLES_STORAGE_KEY, JSON.stringify([...roles, employeeMobileRole]));
    }
  };

  const handleInviteEmployee = (employee: EmployeeProfile) => {
    ensureEmployeeMobileRole();

    const savedUsers = localStorage.getItem(RBAC_USERS_STORAGE_KEY);
    const parsedUsers = savedUsers ? JSON.parse(savedUsers) as Array<{ id: number; email: string }> : [];
    const users = parsedUsers.length > 0 ? parsedUsers : [defaultSuperadminUser];
    const existingUser = users.find((user) => user.email.toLowerCase() === employee.email.toLowerCase());

    if (existingUser) {
      alert(`${employee.name} sudah memiliki akun user.`);
      return;
    }

    const defaultPassword = generateDefaultPassword(employee);
    const nextId = users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1;
    const invitedUser = {
      id: nextId,
      name: employee.name,
      email: employee.email,
      roleSlug: employeeMobileRole.slug,
      status: 'Nonaktif',
      lastLogin: '-',
      device: '-',
      invitedFromEmployeeId: employee.id,
      defaultPassword,
    };

    localStorage.setItem(RBAC_USERS_STORAGE_KEY, JSON.stringify([...users, invitedUser]));

    console.log('Simulasi email undangan:', {
      to: employee.email,
      subject: 'Undangan Aplikasi Scan Gawai',
      message: `Halo ${employee.name}, silakan install aplikasi Scan Gawai dan login menggunakan email ${employee.email} dengan password default ${defaultPassword}.`,
    });

    alert(`Undangan dikirim ke ${employee.email}\nPassword default: ${defaultPassword}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Karyawan</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola data anggota tim</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Tambah Karyawan
        </button>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama, email, atau nomor telepon..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
            />
          </div>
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
                  <p className="text-xs text-gray-500">{employee.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden md:flex -space-x-2">
                  {employee.facePhotos.slice(0, 3).map((photo) => (
                    <img
                      key={photo.id}
                      src={photo.url}
                      alt={`${employee.name} ${photo.angle}`}
                      className="w-9 h-9 rounded-full object-cover border-2 border-white"
                      title={`${photo.label} (${photo.angle})`}
                    />
                  ))}
                  {employee.faceVerified && employee.facePhotos.length === 0 && (
                    <span className="text-xs text-gray-500">Belum ada foto wajah</span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-700">{employee.role}</p>
                  <p className="text-xs text-gray-500">{employee.division}</p>
                  <p className="text-xs text-gray-500">{employee.workLocation}</p>
                </div>
                <Badge variant={employee.faceVerified ? 'success' : 'danger'}>
                  {employee.faceVerified ? 'Terverifikasi' : 'Belum Verifikasi'}
                </Badge>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEditModal(employee)} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                  <button
                    onClick={() => handleInviteEmployee(employee)}
                    className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Undang ke aplikasi mobile"
                  >
                    <Send className="w-4 h-4 text-blue-600" />
                  </button>
                  <button className="p-2 hover:bg-red-100 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {filteredEmployees.length === 0 && (
          <div className="text-center py-10">
            <p className="text-sm text-gray-500">Tidak ada data karyawan untuk filter ini</p>
          </div>
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Ubah Data Karyawan' : 'Tambah Karyawan Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="Masukkan nama lengkap"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Alamat Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="email@company.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nomor Telepon</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="Contoh: +62 812 3456 7890"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Jabatan</label>
            <input
              type="text"
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="Contoh: Software Engineer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Divisi</label>
            <AppSelect
              value={formData.division}
              onChange={(division) => setFormData({ ...formData, division })}
              options={divisions.map((division) => ({ value: division, label: division }))}
              placeholder="Pilih divisi"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Lokasi Kerja</label>
            <AppSelect
              value={formData.workLocation}
              onChange={(workLocation) => setFormData({ ...formData, workLocation })}
              options={workLocations.map((location) => ({ value: location, label: location }))}
              placeholder="Pilih lokasi kerja"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              {isEditMode ? 'Simpan Perubahan' : 'Tambah Karyawan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
