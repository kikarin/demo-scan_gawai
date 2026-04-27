import React, { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Mail, Phone, ShieldCheck, User, Save, MapPin } from 'lucide-react';
import { Card } from '../components/Card';
import { AppSelect } from '../components/AppSelect';

const PROFILE_STORAGE_KEY = 'adminProfile';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  role: string;
  division: string;
  location: string;
  image: string;
}

const defaultProfile: ProfileData = {
  name: 'Admin User',
  email: 'admin@company.com',
  phone: '+62 812 3456 7890',
  role: 'Administrator',
  division: 'HR',
  location: 'Kantor Pusat',
  image: '',
};

export function Profile() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!savedProfile) return;

    try {
      setProfile({ ...defaultProfile, ...JSON.parse(savedProfile) });
    } catch (error) {
      console.error('Failed to parse profile:', error);
    }
  }, []);

  const initials = useMemo(
    () => profile.name.split(' ').map((name) => name[0]).join('').slice(0, 2).toUpperCase(),
    [profile.name]
  );

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, image: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profil</h1>
        <p className="text-sm text-gray-500 mt-1">Kelola informasi akun dan foto profil admin</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="p-6 xl:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-3xl bg-gray-900 overflow-hidden flex items-center justify-center shadow-lg">
                {profile.image ? (
                  <img src={profile.image} alt="Foto profil" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-4xl font-bold">{initials}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-3 -right-3 w-11 h-11 rounded-2xl bg-white border border-gray-200 shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <Camera className="w-5 h-5 text-gray-700" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            <h2 className="text-xl font-bold text-gray-900 mt-6">{profile.name}</h2>
            <p className="text-sm text-gray-500">{profile.role}</p>

            <div className="w-full space-y-3 mt-6">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 text-left">
                <Mail className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700 truncate">{profile.email}</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 text-left">
                <Phone className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">{profile.phone}</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 text-left">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">{profile.location}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gray-100 rounded-xl">
              <User className="w-6 h-6 text-gray-700" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Informasi Profil</h2>
              <p className="text-sm text-gray-500">Perbarui data utama akun admin</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap</label>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Alamat Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nomor Telepon</label>
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jabatan</label>
                <input
                  value={profile.role}
                  onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Divisi</label>
                <AppSelect
                  value={profile.division}
                  onChange={(division) => setProfile({ ...profile, division })}
                  options={[
                    { value: 'HR', label: 'HR' },
                    { value: 'Engineering', label: 'Engineering' },
                    { value: 'Product', label: 'Product' },
                    { value: 'Finance', label: 'Finance' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Lokasi Kerja</label>
                <AppSelect
                  value={profile.location}
                  onChange={(location) => setProfile({ ...profile, location })}
                  options={[
                    { value: 'Kantor Pusat', label: 'Kantor Pusat' },
                    { value: 'Cabang Bandung', label: 'Cabang Bandung' },
                    { value: 'Cabang Surabaya', label: 'Cabang Surabaya' },
                  ]}
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Status akun aktif</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Perubahan profil tersimpan secara lokal sampai integrasi backend tersedia.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              {saved && <p className="text-sm font-medium text-green-700">Profil berhasil disimpan</p>}
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium"
              >
                <Save className="w-4 h-4" />
                Simpan Profil
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
