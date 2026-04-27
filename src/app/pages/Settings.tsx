import React, { useEffect, useState, type FormEvent } from 'react';
import { Card } from '../components/Card';
import { MapPin, Clock, Save, Plus, Trash2, Building2 } from 'lucide-react';

interface OfficeLocation {
  id: number;
  branchName: string;
  latitude: string;
  longitude: string;
  radius: string;
}

const DIVISIONS_STORAGE_KEY = 'divisionCategories';
const LOCATIONS_STORAGE_KEY = 'officeLocations';

const defaultDivisions = ['Engineering', 'Product', 'HR'];
const defaultOfficeLocations: OfficeLocation[] = [
  {
    id: 1,
    branchName: 'Kantor Pusat',
    latitude: '40.7128',
    longitude: '-74.0060',
    radius: '100',
  },
];

export function Settings() {
  const [settings, setSettings] = useState({
    workStartTime: '09:00',
    workEndTime: '18:00',
    lateTolerance: '15',
  });
  const [divisions, setDivisions] = useState<string[]>(defaultDivisions);
  const [newDivision, setNewDivision] = useState('');
  const [officeLocations, setOfficeLocations] = useState<OfficeLocation[]>(defaultOfficeLocations);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedDivisions = localStorage.getItem(DIVISIONS_STORAGE_KEY);
    const savedLocations = localStorage.getItem(LOCATIONS_STORAGE_KEY);

    if (savedDivisions) {
      try {
        const parsedDivisions = JSON.parse(savedDivisions) as string[];
        if (Array.isArray(parsedDivisions) && parsedDivisions.length > 0) {
          setDivisions(parsedDivisions);
        }
      } catch (error) {
        console.error('Failed to parse divisions:', error);
      }
    }

    if (savedLocations) {
      try {
        const parsedLocations = JSON.parse(savedLocations) as OfficeLocation[];
        if (Array.isArray(parsedLocations) && parsedLocations.length > 0) {
          setOfficeLocations(parsedLocations);
        }
      } catch (error) {
        console.error('Failed to parse office locations:', error);
      }
    }
  }, []);

  const handleAddDivision = () => {
    const normalizedDivision = newDivision.trim();
    if (!normalizedDivision) return;
    if (divisions.some((division) => division.toLowerCase() === normalizedDivision.toLowerCase())) {
      return;
    }

    setDivisions([...divisions, normalizedDivision]);
    setNewDivision('');
  };

  const handleDeleteDivision = (divisionToDelete: string) => {
    setDivisions(divisions.filter((division) => division !== divisionToDelete));
  };

  const handleAddOfficeLocation = () => {
    const nextId = officeLocations.length > 0 ? Math.max(...officeLocations.map((location) => location.id)) + 1 : 1;
    setOfficeLocations([
      ...officeLocations,
      {
        id: nextId,
        branchName: '',
        latitude: '',
        longitude: '',
        radius: '100',
      },
    ]);
  };

  const handleDeleteOfficeLocation = (locationId: number) => {
    setOfficeLocations(officeLocations.filter((location) => location.id !== locationId));
  };

  const handleOfficeLocationChange = (
    locationId: number,
    field: keyof Omit<OfficeLocation, 'id'>,
    value: string
  ) => {
    setOfficeLocations(
      officeLocations.map((location) =>
        location.id === locationId ? { ...location, [field]: value } : location
      )
    );
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem(DIVISIONS_STORAGE_KEY, JSON.stringify(divisions));
    localStorage.setItem(LOCATIONS_STORAGE_KEY, JSON.stringify(officeLocations));
    console.log('Saving settings:', { settings, divisions, officeLocations });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Pengaturan</h1>
        <p className="text-sm text-gray-500 mt-1">Konfigurasi preferensi sistem</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gray-100 rounded-xl">
              <Clock className="w-6 h-6 text-gray-700" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Jam Kerja</h2>
              <p className="text-sm text-gray-500">Standar jam operasional</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Mulai</label>
              <input
                type="time"
                value={settings.workStartTime}
                onChange={(e) => setSettings({ ...settings, workStartTime: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Selesai</label>
              <input
                type="time"
                value={settings.workEndTime}
                onChange={(e) => setSettings({ ...settings, workEndTime: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Toleransi Keterlambatan (menit)
            </label>
            <input
              type="number"
              value={settings.lateTolerance}
              onChange={(e) => setSettings({ ...settings, lateTolerance: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="15"
              min="0"
              required
            />
            <p className="text-xs text-gray-500 mt-1.5">
              Batas menit setelah jam mulai sebelum status terlambat
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gray-100 rounded-xl">
                <Building2 className="w-6 h-6 text-gray-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Kategori Divisi</h2>
                <p className="text-sm text-gray-500">Kategori divisi untuk modul karyawan</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={newDivision}
              onChange={(e) => setNewDivision(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
              placeholder="Contoh: Finance"
            />
            <button
              type="button"
              onClick={handleAddDivision}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Tambah Divisi
            </button>
          </div>

          <div className="space-y-2">
            {divisions.map((division) => (
              <div
                key={division}
                className="flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
              >
                <p className="text-sm text-gray-800 font-medium">{division}</p>
                <button
                  type="button"
                  onClick={() => handleDeleteDivision(division)}
                  className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gray-100 rounded-xl">
              <MapPin className="w-6 h-6 text-gray-700" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Pengaturan GPS</h2>
              <p className="text-sm text-gray-500">Koordinat lokasi kantor per cabang</p>
            </div>
          </div>

          <div className="space-y-6">
            {officeLocations.map((location, index) => (
              <div key={location.id} className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">Lokasi Kantor #{index + 1}</p>
                  {officeLocations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteOfficeLocation(location.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Cabang Kantor</label>
                  <input
                    type="text"
                    value={location.branchName}
                    onChange={(e) => handleOfficeLocationChange(location.id, 'branchName', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                    placeholder="Contoh: Cabang Bandung"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Latitude Kantor</label>
                    <input
                      type="text"
                      value={location.latitude}
                      onChange={(e) => handleOfficeLocationChange(location.id, 'latitude', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                      placeholder="e.g., -6.9175"
                      pattern="-?[0-9]*\.?[0-9]+"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Longitude Kantor</label>
                    <input
                      type="text"
                      value={location.longitude}
                      onChange={(e) => handleOfficeLocationChange(location.id, 'longitude', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                      placeholder="e.g., 107.6191"
                      pattern="-?[0-9]*\.?[0-9]+"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Radius Diizinkan (meter)</label>
                  <input
                    type="number"
                    value={location.radius}
                    onChange={(e) => handleOfficeLocationChange(location.id, 'radius', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                    placeholder="100"
                    min="1"
                    required
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddOfficeLocation}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Tambah Lokasi Kantor
            </button>
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Reset
          </button>
          <button
            type="submit"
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
      </form>
    </div>
  );
}
