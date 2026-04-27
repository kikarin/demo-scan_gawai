import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCog,
  UserCheck,
  ClipboardList,
  FileText,
  Settings,
  Calendar,
  CalendarDays,
  ClipboardSignature,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/employees', icon: Users, label: 'Karyawan' },
    { path: '/face-verification', icon: UserCheck, label: 'Verifikasi Wajah' },
    { path: '/attendance', icon: ClipboardList, label: 'Absensi' },
    { path: '/leave-requests', icon: ClipboardSignature, label: 'Cuti & Izin' },
    { path: '/reports', icon: FileText, label: 'Laporan' },
    { path: '/monthly-report', icon: Calendar, label: 'Laporan Bulanan' },
    { path: '/notifications', icon: Bell, label: 'Notifikasi' },
    { path: '/users', icon: UserCog, label: 'Manajemen Pengguna' },
    { path: '/holiday-settings', icon: CalendarDays, label: 'Pengaturan Libur' },
    { path: '/settings', icon: Settings, label: 'Pengaturan' },
  ];

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-200 flex flex-col transition-all duration-200`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg font-bold">S</span>
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-lg font-bold text-gray-900">Scan Gawai</h1>
                <p className="text-xs text-gray-500">Portal Admin</p>
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center">
            <button
              onClick={() => setIsCollapsed((prev) => !prev)}
              className="w-full h-full rounded-xl text-white flex items-center justify-center hover:bg-gray-800 transition-colors"
            >
              {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className="w-5 h-5" />
                {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>


    </aside>
  );
}
