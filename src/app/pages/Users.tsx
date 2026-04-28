import React, { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Edit, Eye, EyeOff, Plus, Search, Shield, Smartphone, Trash2, UserCog, Users as UsersIcon } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Modal } from '../components/Modal';
import { AppSelect } from '../components/AppSelect';

const ROLES_STORAGE_KEY = 'rbacRoles';
const USERS_STORAGE_KEY = 'rbacUsers';

type UserStatus = 'Aktif' | 'Nonaktif';

export type ModuleKey =
  | 'dashboard'
  | 'employees'
  | 'users'
  | 'faceVerification'
  | 'attendance'
  | 'reports'
  | 'monthlyReport'
  | 'notifications'
  | 'holidaySettings'
  | 'leaveRequests'
  | 'settings'
  | 'profile';

const MODULES: { key: ModuleKey; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'employees', label: 'Karyawan' },
  { key: 'users', label: 'Manajemen User' },
  { key: 'faceVerification', label: 'Verifikasi Wajah' },
  { key: 'attendance', label: 'Absensi' },
  { key: 'reports', label: 'Laporan' },
  { key: 'monthlyReport', label: 'Laporan Bulanan' },
  { key: 'notifications', label: 'Notifikasi' },
  { key: 'holidaySettings', label: 'Pengaturan Libur' },
  { key: 'leaveRequests', label: 'Cuti & Izin' },
  { key: 'settings', label: 'Pengaturan' },
  { key: 'profile', label: 'Profil' },
];

type RolePermissions = Record<ModuleKey, boolean>;

interface Role {
  id: string;
  name: string;
  slug: string;
  isSystem: boolean;
  permissions: RolePermissions;
}

interface AppUser {
  id: number;
  name: string;
  email: string;
  roleSlug: string;
  status: UserStatus;
  lastLogin: string;
  device?: string;
  invitedFromEmployeeId?: number;
  defaultPassword?: string;
}

const allTruePermissions = (): RolePermissions =>
  MODULES.reduce((acc, module) => {
    acc[module.key] = true;
    return acc;
  }, {} as RolePermissions);

const partialPermissions = (allowed: ModuleKey[]): RolePermissions => {
  const base = MODULES.reduce((acc, module) => {
    acc[module.key] = false;
    return acc;
  }, {} as RolePermissions);
  allowed.forEach((key) => {
    base[key] = true;
  });
  return base;
};

const defaultRoles: Role[] = [
  {
    id: 'role-superadmin',
    name: 'Superadmin',
    slug: 'superadmin',
    isSystem: true,
    permissions: allTruePermissions(),
  },
  {
    id: 'role-admin',
    name: 'Admin',
    slug: 'admin',
    isSystem: true,
    permissions: partialPermissions([
      'dashboard',
      'employees',
      'users',
      'faceVerification',
      'attendance',
      'reports',
      'monthlyReport',
      'notifications',
      'holidaySettings',
      'leaveRequests',
      'settings',
      'profile',
    ]),
  },
  {
    id: 'role-hr',
    name: 'HR',
    slug: 'hr',
    isSystem: true,
    permissions: partialPermissions([
      'dashboard',
      'employees',
      'faceVerification',
      'attendance',
      'reports',
      'monthlyReport',
      'notifications',
      'holidaySettings',
      'leaveRequests',
      'profile',
    ]),
  },
  {
    id: 'role-pegawai-mobile',
    name: 'Pegawai (Mobile)',
    slug: 'pegawai-mobile',
    isSystem: true,
    permissions: partialPermissions([]),
  },
];

const defaultUsers: AppUser[] = [
  {
    id: 1,
    name: 'Super Administrator',
    email: 'superadmin@company.com',
    roleSlug: 'superadmin',
    status: 'Aktif',
    lastLogin: '28 Apr 2026, 08.00 WIB',
  },
];

const statusFilterOptions = [
  { value: 'Semua', label: 'Semua Status' },
  { value: 'Aktif', label: 'Aktif' },
  { value: 'Nonaktif', label: 'Nonaktif' },
];

const userStatusFormOptions = [
  { value: 'Aktif', label: 'Aktif' },
  { value: 'Nonaktif', label: 'Nonaktif' },
];

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `role-${Date.now()}`;

const getStatusVariant = (status: UserStatus) => (status === 'Aktif' ? 'success' : 'danger');

/** Isi permission yang hilang dari localStorage dengan template role bawaan (supaya modul baru tidak tertelan). */
const fillPermissions = (role: Role): RolePermissions => {
  const template = defaultRoles.find((r) => r.slug === role.slug);
  return MODULES.reduce((acc, m) => {
    const v = role.permissions[m.key];
    if (typeof v === 'boolean') {
      acc[m.key] = v;
    } else if (template) {
      acc[m.key] = template.permissions[m.key];
    } else {
      acc[m.key] = false;
    }
    return acc;
  }, {} as RolePermissions);
};

const mergeDefaultRoles = (savedRoles: Role[]) => {
  const roleBySlug = new Map(savedRoles.map((role) => [role.slug, role]));
  defaultRoles.forEach((role) => {
    if (!roleBySlug.has(role.slug)) {
      roleBySlug.set(role.slug, role);
    }
  });
  return Array.from(roleBySlug.values()).map((role) => ({
    ...role,
    permissions: fillPermissions(role),
  }));
};
const mergeDefaultUsers = (savedUsers: AppUser[]) => {
  const hasSuperadmin = savedUsers.some((user) => user.email === 'superadmin@company.com');
  if (hasSuperadmin) {
    return savedUsers;
  }

  const nextId = savedUsers.length ? Math.max(...savedUsers.map((user) => user.id)) + 1 : 1;
  return [{ ...defaultUsers[0], id: nextId }, ...savedUsers];
};

export function Users() {
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  const [roles, setRoles] = useState<Role[]>(defaultRoles);
  const [users, setUsers] = useState<AppUser[]>(defaultUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Semua');

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isEditUser, setIsEditUser] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    roleSlug: 'superadmin',
    status: 'Aktif' as UserStatus,
    temporaryPassword: '',
  });

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [roleForm, setRoleForm] = useState({ name: '', permissions: partialPermissions([]) });

  const [selectedRoleId, setSelectedRoleId] = useState<string>('role-superadmin');

  useEffect(() => {
    const savedRoles = localStorage.getItem(ROLES_STORAGE_KEY);
    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);

    if (savedRoles) {
      try {
        const parsed = JSON.parse(savedRoles) as Role[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRoles(mergeDefaultRoles(parsed));
        }
      } catch (e) {
        console.error('Failed to parse roles', e);
      }
    } else {
      localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(defaultRoles));
    }

    if (savedUsers) {
      try {
        const parsed = JSON.parse(savedUsers) as AppUser[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setUsers(mergeDefaultUsers(parsed).map((user) => ({ ...user, device: user.device || '-' })));
        }
      } catch (e) {
        console.error('Failed to parse users', e);
      }
    } else {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  const selectedRole = useMemo(
    () => roles.find((role) => role.id === selectedRoleId) || roles[0],
    [roles, selectedRoleId]
  );

  const roleOptionsForUserForm = useMemo(
    () => roles.map((role) => ({ value: role.slug, label: role.name })),
    [roles]
  );

  const activeUsers = users.filter((u) => u.status === 'Aktif').length;
  const inactiveUsers = users.filter((u) => u.status === 'Nonaktif').length;

  const filteredUsers = users.filter((user) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.roleSlug.toLowerCase().includes(q);
    const matchesStatus = selectedStatus === 'Semua' || user.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const openAddUser = () => {
    setIsEditUser(false);
    setSelectedUserId(null);
    const defaultRole = roles.find((r) => r.slug === 'admin')?.slug || roles[0]?.slug || 'superadmin';
    setUserForm({
      name: '',
      email: '',
      roleSlug: defaultRole,
      status: 'Aktif',
      temporaryPassword: '',
    });
    setShowTemporaryPassword(false);
    setIsUserModalOpen(true);
  };

  const openEditUser = (user: AppUser) => {
    setIsEditUser(true);
    setSelectedUserId(user.id);
    setUserForm({
      name: user.name,
      email: user.email,
      roleSlug: user.roleSlug,
      status: user.status,
      temporaryPassword: '',
    });
    setShowTemporaryPassword(false);
    setIsUserModalOpen(true);
  };

  const handleUserSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isEditUser && selectedUserId) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedUserId
            ? { ...u, name: userForm.name, email: userForm.email, roleSlug: userForm.roleSlug, status: userForm.status }
            : u
        )
      );
    } else {
      const nextId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
      setUsers((prev) => [
        ...prev,
        {
          id: nextId,
          name: userForm.name,
          email: userForm.email,
          roleSlug: userForm.roleSlug,
          status: userForm.status,
          lastLogin: '-',
        },
      ]);
    }
    console.log('Simpan user (mock):', { isEditUser, selectedUserId, userForm });
    setIsUserModalOpen(false);
  };

  const handleDeleteUser = (user: AppUser) => {
    if (user.roleSlug === 'superadmin' && user.email === 'superadmin@company.com') {
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
  };

  const simulateMobileLogin = (user: AppUser) => {
    const detectedDevice = window.confirm('Simulasikan perangkat iOS? Klik Cancel untuk Android.') ? 'iOS' : 'Android';
    const loginTime = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    });

    setUsers((prev) =>
      prev.map((item) =>
        item.id === user.id
          ? {
              ...item,
              status: 'Aktif',
              device: detectedDevice,
              lastLogin: `${loginTime} WIB`,
            }
          : item
      )
    );
  };

  const togglePermission = (moduleKey: ModuleKey) => {
    if (!selectedRole || selectedRole.slug === 'superadmin' || selectedRole.slug === 'pegawai-mobile') return;
    setRoles((prev) =>
      prev.map((role) =>
        role.id === selectedRole.id
          ? { ...role, permissions: { ...role.permissions, [moduleKey]: !role.permissions[moduleKey] } }
          : role
      )
    );
  };

  const openAddRole = () => {
    setRoleForm({ name: '', permissions: partialPermissions([]) });
    setIsRoleModalOpen(true);
  };

  const handleRoleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const slug = slugify(roleForm.name);
    const newRole: Role = {
      id: `role-${Date.now()}`,
      name: roleForm.name.trim(),
      slug,
      isSystem: false,
      permissions: { ...roleForm.permissions },
    };
    setRoles((prev) => [...prev, newRole]);
    setSelectedRoleId(newRole.id);
    setIsRoleModalOpen(false);
  };

  const handleDeleteRole = (role: Role) => {
    if (role.isSystem) return;
    const inUse = users.some((u) => u.roleSlug === role.slug);
    if (inUse) {
      alert('Role tidak bisa dihapus karena masih digunakan oleh user.');
      return;
    }
    setRoles((prev) => {
      const next = prev.filter((r) => r.id !== role.id);
      if (selectedRoleId === role.id) {
        const fallback = next.find((r) => r.slug === 'superadmin')?.id || next[0]?.id || 'role-superadmin';
        setSelectedRoleId(fallback);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Manajemen User</h1>
        <p className="text-sm text-gray-500 mt-1">Akun admin portal dan definisi role beserta hak akses per modul (mock, siap sambung backend)</p>
      </div>

      <div className="flex gap-2 border-b border-gray-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeTab === 'users' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <UsersIcon className="w-4 h-4" />
          Pengguna
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('roles')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeTab === 'roles' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Shield className="w-4 h-4" />
          Role &amp; Hak Akses
        </button>
      </div>

      {activeTab === 'users' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              <Card className="p-4">
                <p className="text-xs text-gray-500">User Aktif</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{activeUsers}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-gray-500">User Nonaktif</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{inactiveUsers}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-gray-500">Total User</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{users.length}</p>
              </Card>
            </div>
            <button
              type="button"
              onClick={openAddUser}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium shrink-0"
            >
              <Plus className="w-4 h-4" />
              Tambah User
            </button>
          </div>

          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama, email, atau slug role..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                />
              </div>
              <AppSelect value={selectedStatus} onChange={setSelectedStatus} options={statusFilterOptions} />
            </div>

            <div className="space-y-3">
              {filteredUsers.map((user) => {
                const roleName = roles.find((r) => r.slug === user.roleSlug)?.name || user.roleSlug;
                const isSeedSuperadmin = user.roleSlug === 'superadmin' && user.email === 'superadmin@company.com';
                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center shrink-0">
                        <span className="text-xs font-semibold text-white">
                          {user.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        <p className="text-xs text-gray-500">Login terakhir: {user.lastLogin}</p>
                        {user.defaultPassword && user.status === 'Nonaktif' && (
                          <p className="text-xs text-orange-600">Password default: {user.defaultPassword}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right hidden sm:block">
                        <p className="text-sm text-gray-700">{roleName}</p>
                        <p className="text-xs text-gray-500">{user.roleSlug}</p>
                        <div className="flex items-center justify-end gap-1 text-xs text-gray-500">
                          <Smartphone className="w-3.5 h-3.5" />
                          {user.device || '-'}
                        </div>
                      </div>
                      <Badge variant={getStatusVariant(user.status)}>{user.status}</Badge>
                      {user.roleSlug === 'pegawai-mobile' && user.status === 'Nonaktif' && (
                        <button
                          type="button"
                          onClick={() => simulateMobileLogin(user)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-xs font-medium"
                        >
                          Simulasi Login
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditUser(user)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(user)}
                        disabled={isSeedSuperadmin}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            {filteredUsers.length === 0 && (
              <div className="text-center py-10">
                <p className="text-sm text-gray-500">Tidak ada user untuk filter ini</p>
              </div>
            )}
          </Card>
        </>
      )}

      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="p-4 lg:col-span-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-900">Daftar Role</h2>
              <button
                type="button"
                onClick={openAddRole}
                className="text-xs font-semibold text-gray-700 hover:text-gray-900"
              >
                + Baru
              </button>
            </div>
            <div className="space-y-2">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full text-left px-3 py-3 rounded-xl border transition-colors ${
                    role.id === selectedRoleId
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <p className="text-sm font-semibold">{role.name}</p>
                  <p className={`text-xs mt-0.5 ${role.id === selectedRoleId ? 'text-gray-300' : 'text-gray-500'}`}>
                    {role.slug}
                    {role.isSystem ? ' · sistem' : ''}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6 lg:col-span-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gray-100 rounded-xl">
                  <UserCog className="w-6 h-6 text-gray-700" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Hak akses modul</h2>
                  <p className="text-sm text-gray-500">
                    {selectedRole?.slug === 'superadmin'
                      ? 'Superadmin selalu memiliki akses penuh ke semua modul.'
                      : selectedRole?.slug === 'pegawai-mobile'
                      ? 'Pegawai (Mobile) tidak memiliki hak akses web karena hanya digunakan untuk aplikasi mobile.'
                      : 'Centang modul yang boleh diakses oleh role ini.'}
                  </p>
                </div>
              </div>
              {selectedRole && !selectedRole.isSystem && (
                <button
                  type="button"
                  onClick={() => handleDeleteRole(selectedRole)}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Hapus role
                </button>
              )}
            </div>

            <div className="space-y-2">
              {MODULES.map((module) => {
                const checked = selectedRole?.slug === 'superadmin' ? true : Boolean(selectedRole?.permissions[module.key]);
                const disabled = selectedRole?.slug === 'superadmin' || selectedRole?.slug === 'pegawai-mobile';
                return (
                  <label
                    key={module.key}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
                      disabled ? 'border-gray-200 bg-gray-50' : 'border-gray-200 bg-white hover:bg-gray-50 cursor-pointer'
                    }`}
                  >
                    <span className="text-sm font-medium text-gray-800">{module.label}</span>
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => togglePermission(module.key)}
                    />
                  </label>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      <Modal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        title={isEditUser ? 'Ubah User' : 'Tambah User'}
      >
        <form onSubmit={handleUserSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama</label>
            <input
              required
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="Nama lengkap"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="email@company.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
            <AppSelect
              value={userForm.roleSlug}
              onChange={(slug) => setUserForm({ ...userForm, roleSlug: slug })}
              options={roleOptionsForUserForm}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <AppSelect
              value={userForm.status}
              onChange={(s) => setUserForm({ ...userForm, status: s as UserStatus })}
              options={userStatusFormOptions}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password sementara (opsional)</label>
            <div className="relative">
              <input
                type={showTemporaryPassword ? 'text' : 'password'}
                value={userForm.temporaryPassword}
                onChange={(e) => setUserForm({ ...userForm, temporaryPassword: e.target.value })}
                className="w-full pl-3 pr-11 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                placeholder="Nanti diganti lewat backend / undangan"
              />
              <button
                type="button"
                onClick={() => setShowTemporaryPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700"
                aria-label={showTemporaryPassword ? 'Sembunyikan password sementara' : 'Tampilkan password sementara'}
              >
                {showTemporaryPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsUserModalOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-medium"
            >
              Batal
            </button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 text-sm font-medium">
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} title="Tambah Role">
        <form onSubmit={handleRoleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama role</label>
            <input
              required
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="Contoh: Finance"
            />
          </div>
          <p className="text-xs text-gray-500">Slug role akan dibuat otomatis dari nama. Permission bisa diatur setelah role dibuat.</p>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsRoleModalOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-medium"
            >
              Batal
            </button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 text-sm font-medium">
              Tambah
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
