export interface Site {
  street: string;
  place: string;
  city: string;
  contact: string;
  email: string;
  phone: string;
  bankName: string;
  bankTitle: string;
  bankAccount: string;
  bankIban: string;
  bankBranch: string;
}

export interface Supplier {
  supplyId: string;
  category: string;
  name: string;
  status: 'Active' | 'Hold' | 'Inactive';
  web?: string;
  sites: Site[];
}

export const initialSuppliers: Supplier[] = [
  {
    supplyId: '100000001',
    category: 'Raw Materials',
    name: 'Acme Supplies',
    status: 'Active',
    web: 'https://acme.example.com',
    sites: [
      {
        street: 'Ataturk Cad.',
        place: 'Maslak',
        city: 'Istanbul',
        contact: 'Jane Doe',
        email: 'jane.doe@example.com',
        phone: '+90 212 555 0101',
        bankName: 'Istanbul Bank',
        bankTitle: 'Acme Supplies',
        bankAccount: '000123456789',
        bankIban: 'TR000000000000000000000000',
        bankBranch: 'Maslak',
      },
    ],
  },
  {
    supplyId: '100000002',
    category: 'IT & Software',
    name: 'Nova Tech Solutions',
    status: 'Hold',
    web: 'https://novatech.example.com',
    sites: [
      {
        street: 'Levent Mah.',
        place: 'Besiktas',
        city: 'Istanbul',
        contact: 'Murat Yilmaz',
        email: 'murat.yilmaz@novatech.example.com',
        phone: '+90 212 555 0202',
        bankName: 'Turkey Tech Bank',
        bankTitle: 'Nova Tech Solutions',
        bankAccount: '000987654321',
        bankIban: 'TR111111111111111111111111',
        bankBranch: 'Besiktas',
      },
    ],
  },
];
