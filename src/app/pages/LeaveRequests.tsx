import React, { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, Filter, Check, X } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { AppSelect } from '../components/AppSelect';
import {
  countWorkingDaysInclusive,
  loadHolidayCalendarState,
  type HolidayCalendarState,
} from '../lib/calendarSettings';

const LEAVE_REQUESTS_STORAGE_KEY = 'leaveRequestsV1';

export type LeaveRequestStatus = 'pending' | 'approved' | 'rejected';

export type LeaveTypeId = 'sick' | 'maternity' | 'marriage' | 'annual' | 'other';

const LEAVE_TYPE_OPTIONS: { value: LeaveTypeId; label: string; requiresAttachment: boolean }[] = [
  { value: 'sick', label: 'Sakit', requiresAttachment: true },
  { value: 'maternity', label: 'Melahirkan', requiresAttachment: true },
  { value: 'marriage', label: 'Menikah', requiresAttachment: false },
  { value: 'annual', label: 'Cuti Tahunan', requiresAttachment: false },
  { value: 'other', label: 'Lainnya', requiresAttachment: false },
];

const STATUS_FILTER = [
  { value: 'all', label: 'Semua status' },
  { value: 'pending', label: 'Menunggu persetujuan' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
];

const mockEmployees = [
  { id: 1, name: 'John Doe' },
  { id: 2, name: 'Jane Smith' },
  { id: 3, name: 'Mike Johnson' },
  { id: 4, name: 'Sarah Williams' },
  { id: 5, name: 'David Brown' },
];

export interface LeaveRequestRow {
  id: string;
  employeeId: number;
  employeeName: string;
  type: LeaveTypeId;
  startDate: string;
  endDate: string;
  workingDays: number;
  reason: string;
  attachmentName: string | null;
  status: LeaveRequestStatus;
  createdAt: string;
}

const seedRequests: LeaveRequestRow[] = [
  {
    id: 'lr-seed-1',
    employeeId: 2,
    employeeName: 'Jane Smith',
    type: 'sick',
    startDate: '2026-04-22',
    endDate: '2026-04-24',
    workingDays: 3,
    reason: 'Demam dan surat dokter dilampirkan.',
    attachmentName: 'surat-dokter-jane.pdf',
    status: 'approved',
    createdAt: '2026-04-21T09:00:00',
  },
  {
    id: 'lr-seed-2',
    employeeId: 1,
    employeeName: 'John Doe',
    type: 'marriage',
    startDate: '2026-05-10',
    endDate: '2026-05-12',
    workingDays: 2,
    reason: 'Cuti menikah (akad + resepsi).',
    attachmentName: null,
    status: 'pending',
    createdAt: '2026-04-26T14:30:00',
  },
];

function leaveTypeLabel(type: LeaveTypeId): string {
  return LEAVE_TYPE_OPTIONS.find((o) => o.value === type)?.label ?? type;
}

function statusBadge(
  status: LeaveRequestStatus
): { label: string; variant: 'warning' | 'success' | 'danger' | 'default' } {
  switch (status) {
    case 'pending':
      return { label: 'Menunggu', variant: 'warning' };
    case 'approved':
      return { label: 'Disetujui', variant: 'success' };
    case 'rejected':
      return { label: 'Ditolak', variant: 'danger' };
    default:
      return { label: String(status), variant: 'default' };
  }
}

function formatIdDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    });
  } catch {
    return iso;
  }
}

function formatRange(start: string, end: string): string {
  const s = new Date(start + 'T12:00:00');
  const e = new Date(end + 'T12:00:00');
  const opt: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
  return `${s.toLocaleDateString('id-ID', opt)} – ${e.toLocaleDateString('id-ID', opt)}`;
}

function loadRequests(): LeaveRequestRow[] {
  try {
    const raw = localStorage.getItem(LEAVE_REQUESTS_STORAGE_KEY);
    if (!raw) return [...seedRequests];
    const parsed = JSON.parse(raw) as LeaveRequestRow[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [...seedRequests];
    return parsed;
  } catch {
    return [...seedRequests];
  }
}

function saveRequests(rows: LeaveRequestRow[]) {
  localStorage.setItem(LEAVE_REQUESTS_STORAGE_KEY, JSON.stringify(rows));
}

export function LeaveRequests() {
  const [calendar, setCalendar] = useState<HolidayCalendarState>(() => loadHolidayCalendarState());
  const [rows, setRows] = useState<LeaveRequestRow[]>(() => loadRequests());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    employeeId: String(mockEmployees[0].id),
    type: 'annual' as LeaveTypeId,
    startDate: '',
    endDate: '',
    reason: '',
    attachmentName: '' as string,
  });

  const refreshCalendar = useCallback(() => {
    setCalendar(loadHolidayCalendarState());
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === 'holidayCalendarSettings') {
        refreshCalendar();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refreshCalendar]);

  const selectedTypeMeta = useMemo(
    () => LEAVE_TYPE_OPTIONS.find((o) => o.value === form.type),
    [form.type]
  );

  const previewWorkingDays =
    form.startDate && form.endDate
      ? countWorkingDaysInclusive(form.startDate, form.endDate, calendar)
      : 0;

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const q = search.toLowerCase();
      const matchText =
        r.employeeName.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q) ||
        leaveTypeLabel(r.type).toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchText && matchStatus;
    });
  }, [rows, search, statusFilter]);

  const openModal = () => {
    refreshCalendar();
    setForm({
      employeeId: String(mockEmployees[0].id),
      type: 'annual',
      startDate: '',
      endDate: '',
      reason: '',
      attachmentName: '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const empId = Number(form.employeeId);
    const emp = mockEmployees.find((m) => m.id === empId);
    if (!emp || !form.startDate || !form.endDate) return;

    if (selectedTypeMeta?.requiresAttachment && !form.attachmentName.trim()) {
      alert('Jenis izin ini memerlukan lampiran (nama file simulasi).');
      return;
    }

    const workingDays = countWorkingDaysInclusive(form.startDate, form.endDate, calendar);
    const row: LeaveRequestRow = {
      id: `lr-${Date.now()}`,
      employeeId: empId,
      employeeName: emp.name,
      type: form.type,
      startDate: form.startDate,
      endDate: form.endDate,
      workingDays,
      reason: form.reason.trim(),
      attachmentName: form.attachmentName.trim() || null,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const next = [row, ...rows];
    setRows(next);
    saveRequests(next);
    setModalOpen(false);
  };

  const setStatus = (id: string, status: LeaveRequestStatus) => {
    const next = rows.map((r) => (r.id === id ? { ...r, status } : r));
    setRows(next);
    saveRequests(next);
  };

  const onFileChange = (files: FileList | null) => {
    const f = files?.[0];
    setForm((prev) => ({ ...prev, attachmentName: f ? f.name : '' }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pengajuan Cuti &amp; Izin</h1>
          <p className="text-sm text-gray-500 mt-1 max-w-2xl">
            Izin per pegawai (sakit, menikah, melahirkan, cuti tahunan, dll.). Lama cuti dihitung dalam{' '}
            <strong className="text-gray-700">hari kerja</strong> dengan mengabaikan akhir pekan dan hari libur
            kalender dari menu <span className="text-gray-700">Pengaturan Libur</span> (tanggal merah).
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium shrink-0"
        >
          <Plus className="w-4 h-4" />
          Ajukan cuti/izin
        </button>
      </div>

      <Card className="p-4 bg-blue-50 border border-blue-100">
        <p className="text-sm text-blue-900">
          <strong>Bedakan dengan Pengaturan Libur:</strong> libur kalender tidak memotong kuota cuti pegawai dan
          bukan pengajuan individu — hanya menentukan hari tidak kerja bersama.
        </p>
      </Card>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama, jenis, atau alasan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
            <AppSelect
              value={statusFilter}
              onChange={setStatusFilter}
              className="pl-10"
              options={STATUS_FILTER}
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((r) => {
            const st = statusBadge(r.status);
            return (
              <div
                key={r.id}
                className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{r.employeeName}</p>
                    <Badge variant="info">{leaveTypeLabel(r.type)}</Badge>
                    <Badge variant={st.variant}>{st.label}</Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{formatRange(r.startDate, r.endDate)}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    <span className="font-medium text-gray-800">{r.workingDays}</span> hari kerja efektif
                  </p>
                  <p className="text-sm text-gray-700 mt-2">{r.reason || '—'}</p>
                  {r.attachmentName && (
                    <p className="text-xs text-gray-500 mt-1">Lampiran: {r.attachmentName}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">Diajukan: {formatIdDate(r.createdAt)} WIB</p>
                </div>
                {r.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setStatus(r.id, 'approved')}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(r.id, 'rejected')}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-700 text-sm font-medium hover:bg-red-50 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-sm text-gray-500">Tidak ada pengajuan untuk filter ini.</div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Form pengajuan cuti / izin">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Karyawan</label>
            <AppSelect
              value={form.employeeId}
              onChange={(v) => setForm((prev) => ({ ...prev, employeeId: v }))}
              options={mockEmployees.map((m) => ({ value: String(m.id), label: m.name }))}
            />
            <p className="text-xs text-gray-500 mt-1">Data karyawan mock — nanti disambung API.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Jenis</label>
            <AppSelect
              value={form.type}
              onChange={(v) => setForm((prev) => ({ ...prev, type: v as LeaveTypeId }))}
              options={LEAVE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            />
            {selectedTypeMeta?.requiresAttachment && (
              <p className="text-xs text-amber-700 mt-1.5">Jenis ini biasanya memerlukan bukti (surat dokter / dokumen).</p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mulai</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Selesai</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>
          {form.startDate && form.endDate && (
            <p className="text-sm text-gray-600">
              Perkiraan hari kerja (setelah libur weekend &amp; tanggal merah tersimpan):{' '}
              <strong className="text-gray-900">{previewWorkingDays}</strong> hari
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Alasan</label>
            <textarea
              required
              rows={3}
              value={form.reason}
              onChange={(e) => setForm((prev) => ({ ...prev, reason: e.target.value }))}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              placeholder="Jelaskan singkat keperluan izin..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Lampiran (simulasi)</label>
            <input
              type="file"
              onChange={(e) => onFileChange(e.target.files)}
              className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-800"
            />
            {form.attachmentName && <p className="text-xs text-gray-500 mt-1">File: {form.attachmentName}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-medium"
            >
              Batal
            </button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 text-sm font-medium">
              Kirim pengajuan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
