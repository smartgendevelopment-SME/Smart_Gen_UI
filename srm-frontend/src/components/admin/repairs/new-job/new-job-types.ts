export type JobStep = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 7 = Created success screen

export type DeviceType = 'Phone' | 'Tablet' | 'Laptop' | 'Other';
export type ConditionAnswer = 'yes' | 'no' | 'not_tested' | null;
export type ScreenLockOption = 'none' | 'provided' | 'not_provided';
export type PaymentMethodOption = 'Cash' | 'Card' | 'Transfer';
export type PriorityOption = 'Normal' | 'Urgent';

export interface IntakeCustomer {
  id: string;
  name: string;
  initials: string;
  phone: string;
  maskedPhone: string;
  email?: string;
  sendUpdatesByEmail: boolean;
  jobsCount: number;
}

export interface IntakePhoto {
  id: string;
  name: string;
  dataUrl: string;
}

export interface ConditionChecklist {
  powersOn: ConditionAnswer;
  screenCracked: ConditionAnswer;
  bodyDamage: ConditionAnswer;
  waterMarks: ConditionAnswer;
  buttonsWorking: ConditionAnswer;
}

export interface TechnicianOption {
  id: string;
  initials: string;
  name: string;
  openJobs: number;
  dueToday: number;
  leastBusy?: boolean;
  onLeave?: boolean;
}

export interface PriceListItem {
  id: string;
  label: string;
  category: string;
  price: number;
}

export interface NewJobDraft {
  branch: string;
  customer: IntakeCustomer | null;
  deviceType: DeviceType;
  brand: string;
  model: string;
  imei: string;
  imei2: string;
  showSecondImei: boolean;
  noImeiFound: boolean;
  colour: string;
  accessories: string[];
  screenLock: ScreenLockOption;
  commonFaults: string[];
  faultDescription: string;
  condition: ConditionChecklist;
  photos: IntakePhoto[];
  photosDeclined: boolean;
  customerNotes: string;
  quotedPrice: number;
  advancePayment: number;
  paymentMethod: PaymentMethodOption;
  paymentReference: string;
  promisedDate: string; // YYYY-MM-DD
  promisedTime: string; // HH:mm
  priority: PriorityOption;
  technicianId: string | 'later';
  internalNote: string;
  secureNote: string;
  signatureDataUrl: string | null;
  typedSignature: string;
  termsAccepted: boolean;
  customerAbsent: boolean;
  signedAt: string | null;
  createdJobId: string | null;
  createdAt: string | null;
}

export const JOB_DRAFT_STORAGE_KEY = 'smartgen_new_repair_job_draft_v1';

export const STEP_LABELS: { step: 1 | 2 | 3 | 4 | 5 | 6; label: string; shortLabel: string }[] = [
  { step: 1, label: 'Customer', shortLabel: 'Customer' },
  { step: 2, label: 'Device', shortLabel: 'Device' },
  { step: 3, label: 'Fault and photos', shortLabel: 'Fault' },
  { step: 4, label: 'Quote and technician', shortLabel: 'Quote' },
  { step: 5, label: 'Signature', shortLabel: 'Signature' },
  { step: 6, label: 'Review', shortLabel: 'Review' },
];

export const MOCK_CUSTOMERS: IntakeCustomer[] = [
  {
    id: 'cust-1',
    name: 'Nimal Perera',
    initials: 'NP',
    phone: '+94 77 234 5482',
    maskedPhone: '+94 ••• ••• 482',
    email: 'nimal.perera@gmail.com',
    sendUpdatesByEmail: true,
    jobsCount: 3,
  },
  {
    id: 'cust-2',
    name: 'Nimali Fernando',
    initials: 'NF',
    phone: '+94 71 889 4482',
    maskedPhone: '+94 ••• ••• 482',
    email: 'nimali.f@gmail.com',
    sendUpdatesByEmail: true,
    jobsCount: 3,
  },
  {
    id: 'cust-3',
    name: 'Nimal Jayasuriya',
    initials: 'NJ',
    phone: '+94 76 512 9482',
    maskedPhone: '+94 ••• ••• 482',
    email: 'nimal.j@yahoo.com',
    sendUpdatesByEmail: false,
    jobsCount: 3,
  },
  {
    id: 'cust-4',
    name: 'Ashan Wickramasinghe',
    initials: 'AW',
    phone: '+94 77 234 1001',
    maskedPhone: '+94 ••• ••• 001',
    email: 'ashan.w@gmail.com',
    sendUpdatesByEmail: true,
    jobsCount: 5,
  },
  {
    id: 'cust-5',
    name: 'Kavindi Ratnayake',
    initials: 'KR',
    phone: '+94 77 654 2009',
    maskedPhone: '+94 ••• ••• 009',
    email: 'kavindi.r@gmail.com',
    sendUpdatesByEmail: true,
    jobsCount: 2,
  },
];

export const DEVICE_BRANDS = [
  'Apple',
  'Samsung',
  'Xiaomi',
  'Huawei',
  'Oppo',
  'Vivo',
  'OnePlus',
  'Google',
  'Nokia',
  'Realme',
  'Dell',
  'HP',
  'Lenovo',
  'Asus',
  'Acer',
  'Other',
];

export const DEVICE_COLOURS = ['Black', 'White', 'Silver', 'Gold', 'Blue', 'Red', 'Other'];

export const LEFT_WITH_DEVICE_OPTIONS = [
  'SIM card',
  'Memory card',
  'Case',
  'Charger',
  'Battery',
  'None',
];

export const COMMON_FAULTS = [
  'Screen',
  'Battery',
  'Charging port',
  'Water damage',
  'Software',
  'Camera',
  'Speaker',
  'Other',
];

export const CONDITION_ROWS: { key: keyof ConditionChecklist; label: string }[] = [
  { key: 'powersOn', label: 'Powers on' },
  { key: 'screenCracked', label: 'Screen cracked' },
  { key: 'bodyDamage', label: 'Body damage (dents or scratches)' },
  { key: 'waterMarks', label: 'Water marks or corrosion' },
  { key: 'buttonsWorking', label: 'Buttons working' },
];

export const TECHNICIANS: TechnicianOption[] = [
  { id: 'tech-1', initials: 'KF', name: 'Kasun Fernando', openJobs: 2, dueToday: 1, leastBusy: true },
  { id: 'tech-2', initials: 'DS', name: 'Dilani Silva', openJobs: 4, dueToday: 2 },
  { id: 'tech-3', initials: 'RJ', name: 'Ruwan Jayasinghe', openJobs: 5, dueToday: 3 },
  { id: 'tech-4', initials: 'TP', name: 'Tharindu Perera', openJobs: 0, dueToday: 0, onLeave: true },
];

export const PRICE_LIST: PriceListItem[] = [
  { id: 'pl-1', label: 'OLED Screen Replacement (iPhone 13/14)', category: 'Screen', price: 45000 },
  { id: 'pl-2', label: 'AMOLED Display Assembly (Samsung A54/S23)', category: 'Screen', price: 28500 },
  { id: 'pl-3', label: 'Battery Replacement (Original Grade)', category: 'Battery', price: 8500 },
  { id: 'pl-4', label: 'USB-C Charging Port Repair', category: 'Charging port', price: 6500 },
  { id: 'pl-5', label: 'Water Damage Ultrasonic Cleaning & Diagnostic', category: 'Water damage', price: 9000 },
  { id: 'pl-6', label: 'Software Restore & OS Update', category: 'Software', price: 3500 },
  { id: 'pl-7', label: 'Rear Camera Module Swap', category: 'Camera', price: 18500 },
  { id: 'pl-8', label: 'Speaker / Earpiece Cleaning & Replacement', category: 'Speaker', price: 5500 },
];

export function formatLkrExact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `LKR ${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatLkrCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `LKR ${safe.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function getTomorrowDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function formatPromisedLabel(dateStr: string, timeStr: string): string {
  if (!dateStr) return 'Not set';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  const dateLabel = dateObj.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  if (!timeStr) return dateLabel;
  const [hh, mm] = timeStr.split(':').map(Number);
  const period = (hh ?? 0) >= 12 ? 'PM' : 'AM';
  const h12 = (hh ?? 0) % 12 || 12;
  return `${dateLabel} · ${h12}:${String(mm ?? 0).padStart(2, '0')} ${period}`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const tail = digits.slice(-3) || '000';
  return `+94 ••• ••• ${tail}`;
}

export function createInitialJobDraft(branch = 'Colombo'): NewJobDraft {
  return {
    branch,
    customer: null,
    deviceType: 'Phone',
    brand: '',
    model: '',
    imei: '',
    imei2: '',
    showSecondImei: false,
    noImeiFound: false,
    colour: '',
    accessories: [],
    screenLock: 'none',
    commonFaults: [],
    faultDescription: '',
    condition: {
      powersOn: null,
      screenCracked: null,
      bodyDamage: null,
      waterMarks: null,
      buttonsWorking: null,
    },
    photos: [],
    photosDeclined: false,
    customerNotes: '',
    quotedPrice: 0,
    advancePayment: 0,
    paymentMethod: 'Card',
    paymentReference: '',
    promisedDate: getTomorrowDateStr(),
    promisedTime: '17:00',
    priority: 'Normal',
    technicianId: 'tech-1',
    internalNote: '',
    secureNote: '',
    signatureDataUrl: null,
    typedSignature: '',
    termsAccepted: false,
    customerAbsent: false,
    signedAt: null,
    createdJobId: null,
    createdAt: null,
  };
}

export function generateJobId(branch: string): string {
  const prefixMap: Record<string, string> = {
    Colombo: 'CMB',
    Kandy: 'KDY',
    Galle: 'GAL',
    Negombo: 'NEG',
    Jaffna: 'JFN',
  };
  const prefix = prefixMap[branch] || 'CMB';
  const year = new Date().getFullYear();
  const seq = String(Math.floor(400 + Math.random() * 599)).padStart(5, '0');
  return `${prefix}-${year}-${seq}`;
}
