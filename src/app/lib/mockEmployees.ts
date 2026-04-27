export interface EmployeeFacePhoto {
  id: string;
  label: string;
  angle: 'Depan' | 'Kiri' | 'Kanan';
  url: string;
}

export interface EmployeeProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  division: string;
  workLocation: string;
  faceVerified: boolean;
  verifiedDate: string | null;
  profilePhotoUrl: string;
  facePhotos: EmployeeFacePhoto[];
}

export const mockEmployees: EmployeeProfile[] = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@company.com',
    phone: '+62 812 1000 0001',
    role: 'Software Engineer',
    division: 'Engineering',
    workLocation: 'Kantor Pusat',
    faceVerified: true,
    verifiedDate: '2026-04-15',
    profilePhotoUrl: 'https://i.pravatar.cc/240?img=12',
    facePhotos: [
      { id: 'john-front', label: 'Wajah depan', angle: 'Depan', url: 'https://i.pravatar.cc/480?img=12' },
      { id: 'john-left', label: 'Angle kiri', angle: 'Kiri', url: 'https://i.pravatar.cc/480?img=13' },
      { id: 'john-right', label: 'Angle kanan', angle: 'Kanan', url: 'https://i.pravatar.cc/480?img=14' },
    ],
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    phone: '+62 812 1000 0002',
    role: 'Product Manager',
    division: 'Product',
    workLocation: 'Kantor Pusat',
    faceVerified: true,
    verifiedDate: '2026-04-10',
    profilePhotoUrl: 'https://i.pravatar.cc/240?img=47',
    facePhotos: [
      { id: 'jane-front', label: 'Wajah depan', angle: 'Depan', url: 'https://i.pravatar.cc/480?img=47' },
      { id: 'jane-left', label: 'Angle kiri', angle: 'Kiri', url: 'https://i.pravatar.cc/480?img=48' },
    ],
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike.j@company.com',
    phone: '+62 812 1000 0003',
    role: 'Designer',
    division: 'Design',
    workLocation: 'Cabang Bandung',
    faceVerified: false,
    verifiedDate: null,
    profilePhotoUrl: 'https://i.pravatar.cc/240?img=33',
    facePhotos: [],
  },
  {
    id: 4,
    name: 'Sarah Williams',
    email: 'sarah.w@company.com',
    phone: '+62 812 1000 0004',
    role: 'HR Manager',
    division: 'HR',
    workLocation: 'Cabang Surabaya',
    faceVerified: true,
    verifiedDate: '2026-04-20',
    profilePhotoUrl: 'https://i.pravatar.cc/240?img=45',
    facePhotos: [
      { id: 'sarah-front', label: 'Wajah depan', angle: 'Depan', url: 'https://i.pravatar.cc/480?img=45' },
      { id: 'sarah-left', label: 'Angle kiri', angle: 'Kiri', url: 'https://i.pravatar.cc/480?img=46' },
      { id: 'sarah-right', label: 'Angle kanan', angle: 'Kanan', url: 'https://i.pravatar.cc/480?img=49' },
    ],
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david.b@company.com',
    phone: '+62 812 1000 0005',
    role: 'Marketing Lead',
    division: 'Marketing',
    workLocation: 'Kantor Pusat',
    faceVerified: false,
    verifiedDate: null,
    profilePhotoUrl: 'https://i.pravatar.cc/240?img=59',
    facePhotos: [],
  },
];

export function getEmployeeById(id: number) {
  return mockEmployees.find((employee) => employee.id === id);
}
