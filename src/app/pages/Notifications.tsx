import React from 'react';
import { Bell, CheckCircle2, Clock3, TriangleAlert } from 'lucide-react';
import { Card } from '../components/Card';

const notifications = [
  {
    id: 1,
    title: 'Absensi terlambat',
    description: '3 karyawan tercatat terlambat pada hari ini.',
    time: '28 Apr 2026, 09.15 WIB',
    type: 'warning',
  },
  {
    id: 2,
    title: 'Verifikasi wajah berhasil',
    description: 'Data biometrik untuk Andi Saputra berhasil diperbarui.',
    time: '28 Apr 2026, 08.40 WIB',
    type: 'success',
  },
  {
    id: 3,
    title: 'Pengajuan izin baru',
    description: 'Ada 1 pengajuan izin yang menunggu persetujuan.',
    time: '27 Apr 2026, 16.05 WIB',
    type: 'info',
  },
];

const iconByType = {
  warning: TriangleAlert,
  success: CheckCircle2,
  info: Bell,
};

const colorByType = {
  warning: 'text-orange-600 bg-orange-100',
  success: 'text-green-600 bg-green-100',
  info: 'text-blue-600 bg-blue-100',
};

function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Notifikasi</h1>
        <p className="text-sm text-gray-500 mt-1">Semua pemberitahuan sistem terbaru</p>
      </div>

      <Card className="p-6">
        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = iconByType[notification.type as keyof typeof iconByType];
            const iconStyle = colorByType[notification.type as keyof typeof colorByType];

            return (
              <div
                key={notification.id}
                className="flex items-start justify-between gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${iconStyle}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{notification.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                  <Clock3 className="w-3.5 h-3.5" />
                  <span>{notification.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export { NotificationsPage as Notifications };
