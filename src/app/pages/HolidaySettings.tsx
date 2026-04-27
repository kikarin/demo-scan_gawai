import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Plus, Trash2, Save, AlertCircle } from 'lucide-react';
import {
  defaultHolidayCalendarState,
  loadHolidayCalendarState,
  saveHolidayCalendarState,
  type CalendarHoliday,
} from '../lib/calendarSettings';

export function HolidaySettings() {
  const initial = loadHolidayCalendarState();
  const [weeklyHolidays, setWeeklyHolidays] = useState(initial.weeklyHolidays);

  const [customHolidays, setCustomHolidays] = useState<CalendarHoliday[]>(initial.customHolidays);
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '' });
  const [saved, setSaved] = useState(false);

  const handleAddHoliday = () => {
    if (newHoliday.date && newHoliday.name) {
      const holiday: CalendarHoliday = {
        id: Date.now(),
        date: newHoliday.date,
        name: newHoliday.name,
      };
      setCustomHolidays([...customHolidays, holiday].sort((a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
      ));
      setNewHoliday({ date: '', name: '' });
    }
  };

  const handleRemoveHoliday = (id: number) => {
    setCustomHolidays(customHolidays.filter(h => h.id !== id));
  };

  const handleSave = () => {
    saveHolidayCalendarState({ weeklyHolidays, customHolidays });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Jakarta',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Pengaturan Hari Libur</h1>
        <p className="text-sm text-gray-500 mt-1 max-w-3xl">
          Kalender libur bersama (tanggal merah, cuti bersama, libur kantor). Dipakai untuk hari tidak kerja dan
          menghitung hari kerja — <span className="text-gray-700 font-medium">bukan</span> pengajuan cuti per
          pegawai (sakit/menikah/dll. ada di menu Pengajuan Cuti &amp; Izin).
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Libur Mingguan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={weeklyHolidays.saturday}
              onChange={(e) => setWeeklyHolidays({ ...weeklyHolidays, saturday: e.target.checked })}
              className="w-5 h-5 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
            />
            <div>
              <p className="text-sm font-semibold text-gray-900">Sabtu</p>
              <p className="text-xs text-gray-500">Tandai sebagai hari libur</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={weeklyHolidays.sunday}
              onChange={(e) => setWeeklyHolidays({ ...weeklyHolidays, sunday: e.target.checked })}
              className="w-5 h-5 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
            />
            <div>
              <p className="text-sm font-semibold text-gray-900">Minggu</p>
              <p className="text-xs text-gray-500">Tandai sebagai hari libur</p>
            </div>
          </label>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Libur Khusus</h2>

        <div className="mb-6 p-4 bg-gray-50 rounded-xl">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Tambah Hari Libur</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <input
              type="date"
              value={newHoliday.date}
              onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })}
              className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
            />
            <input
              type="text"
              value={newHoliday.name}
              onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })}
              placeholder="Nama hari libur"
              className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
            />
          </div>
          <button
            onClick={handleAddHoliday}
            disabled={!newHoliday.date || !newHoliday.name}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Tambah Libur
          </button>
        </div>

        <div className="space-y-2">
          {customHolidays.map((holiday) => (
            <div
              key={holiday.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">{holiday.name}</p>
                <p className="text-xs text-gray-500">{formatDate(holiday.date)}</p>
              </div>
              <button
                onClick={() => handleRemoveHoliday(holiday.id)}
                className="p-2 hover:bg-red-100 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <p className="text-sm text-orange-900">
              Hari libur ini tidak memotong kuota cuti pegawai. Pengajuan cuti/izin individu dikelola terpisah.
            </p>
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => {
            const d = defaultHolidayCalendarState;
            setWeeklyHolidays({ ...d.weeklyHolidays });
            setCustomHolidays([...d.customHolidays]);
          }}
          className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Reset
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium"
        >
          <Save className="w-4 h-4" />
          Simpan Pengaturan
        </button>
      </div>

      {saved && (
        <Card className="p-4 bg-green-50 border border-green-200">
          <p className="text-sm text-green-900 font-medium">Pengaturan berhasil disimpan</p>
        </Card>
      )}
    </div>
  );
}
