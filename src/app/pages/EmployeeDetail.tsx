import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Modal } from '../components/Modal';
import { getEmployeeById, type EmployeeFacePhoto } from '../lib/mockEmployees';

export function EmployeeDetail() {
  const { employeeId } = useParams();
  const employee = getEmployeeById(Number(employeeId));
  const [selectedFacePhoto, setSelectedFacePhoto] = useState<EmployeeFacePhoto | null>(null);

  if (!employee) {
    return (
      <div className="space-y-4">
        <Link to="/employees" className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke karyawan
        </Link>
        <Card className="p-8 text-center">
          <p className="text-sm text-gray-500">Data karyawan tidak ditemukan.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/employees" className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900">
        <ArrowLeft className="w-4 h-4" />
        Kembali ke karyawan
      </Link>

      <Card className="p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <img
            src={employee.profilePhotoUrl}
            alt={`Foto profil ${employee.name}`}
            className="w-32 h-32 rounded-2xl object-cover border border-gray-200"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">{employee.name}</h1>
              <Badge variant={employee.faceVerified ? 'success' : 'danger'}>
                {employee.faceVerified ? 'Wajah Terverifikasi' : 'Belum Verifikasi'}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mt-1">{employee.role}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Mail className="w-4 h-4 text-gray-400" />
                {employee.email}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Phone className="w-4 h-4 text-gray-400" />
                {employee.phone}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <ShieldCheck className="w-4 h-4 text-gray-400" />
                {employee.division}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <MapPin className="w-4 h-4 text-gray-400" />
                {employee.workLocation}
              </div>
            </div>

            {employee.verifiedDate && (
              <p className="text-xs text-gray-500 mt-5">Verifikasi wajah terakhir: {employee.verifiedDate}</p>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Foto Wajah Mobile</h2>
            <p className="text-sm text-gray-500 mt-1">
              Foto enrollment dari aplikasi mobile. Sistem bisa menyimpan 1-3 angle: depan, kiri, dan kanan.
            </p>
          </div>
          <Badge variant={employee.facePhotos.length > 0 ? 'info' : 'default'}>
            {employee.facePhotos.length} foto
          </Badge>
        </div>

        {employee.faceVerified && employee.facePhotos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {employee.facePhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedFacePhoto(photo)}
                className="text-left bg-gray-50 rounded-xl border border-gray-100 overflow-hidden hover:border-gray-300 hover:bg-gray-100 transition-colors"
              >
                <img src={photo.url} alt={`${employee.name} - ${photo.label}`} className="w-full h-44 object-cover" />
                <div className="p-3">
                  <p className="text-sm font-semibold text-gray-900">{photo.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Angle {photo.angle}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-500">
              Belum ada foto wajah enrollment. Foto akan muncul setelah karyawan melakukan verifikasi dari mobile.
            </p>
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(selectedFacePhoto)}
        onClose={() => setSelectedFacePhoto(null)}
        title={selectedFacePhoto ? selectedFacePhoto.label : 'Foto wajah'}
      >
        {selectedFacePhoto && (
          <div className="space-y-3">
            <img
              src={selectedFacePhoto.url}
              alt={`${employee.name} - ${selectedFacePhoto.label}`}
              className="w-full rounded-xl object-cover"
            />
            <p className="text-sm text-gray-600">Angle: {selectedFacePhoto.angle}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
