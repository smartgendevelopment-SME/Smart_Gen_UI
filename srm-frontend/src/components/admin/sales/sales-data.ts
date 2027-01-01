export type SalesTabKey = 'new-sale' | 'held' | 'dashboard';

export interface PosProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  branch?: string;
  frequent?: boolean;
  price: number;
  stock: number;
  visual:
    | 'oled'
    | 'charger'
    | 'cable'
    | 'battery'
    | 'glass'
    | 'case'
    | 'toolkit'
    | 'earbuds'
    | 'powerbank'
    | 'simtray'
    | 'holder'
    | 'lcd';
}

export interface CartItem {
  product: PosProduct;
  quantity: number;
  discountMode?: '%' | 'LKR';
  discountValue?: number;
}

export function computeItemDiscount(item: CartItem): number {
  const lineGross = item.product.price * item.quantity;
  const val = Number(item.discountValue ?? 0);
  if (!val || val <= 0) return 0;
  if (item.discountMode === '%') {
    return Math.min(lineGross, Math.round((lineGross * Math.min(100, val)) / 100));
  }
  return Math.min(lineGross, val);
}

export interface PosCustomerSelection {
  id: string | null;
  name: string;
  phone?: string;
  repairId?: string | null;
  repairRef?: string | null;
}

export interface PosReceiptData {
  invoiceRef: string;
  issuedAt: string;
  branchName: string;
  branchAddress: string;
  branchPhone: string;
  cashierName: string;
  customer: { id: string | null; name: string; phoneSuffix?: string };
  items: Array<{
    partId: string;
    name: string;
    sku: string;
    qty: number;
    unitPrice: number;
    discountAmount: number;
  }>;
  subtotal: number;
  itemDiscounts: number;
  orderDiscount: number;
  vatAmount: number;
  total: number;
  totalPaid: number;
  changeGiven: number;
  notes: string;
  payments: Array<{
    id: string;
    reference: string;
    method: 'CASH' | 'CARD' | 'BANK_TRANSFER';
    tendered: number;
    applied: number;
    bankName: string | null;
    referenceLast4: string | null;
  }>;
}

export const SRI_LANKAN_BANKS = [
  'Sampath Bank',
  'Commercial Bank',
  'HNB',
  'Bank of Ceylon',
  "People's Bank",
  'Seylan Bank',
  'Nations Trust Bank',
  'DFCC Bank',
  'NDB Bank',
  'HSBC',
  'FriMi',
] as const;

export interface HeldSaleItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  icon: 'screen' | 'battery' | 'charger' | 'case';
}

export interface HeldSale {
  id: string;
  customerName: string;
  customerInitials?: string;
  customerPhone?: string;
  isWalkIn: boolean;
  isMine: boolean;
  heldAt: string;
  expiresLabel: string;
  expiresUrgent?: boolean;
  expired?: boolean;
  needsApproval?: boolean;
  heldBy?: string;
  jobCode?: string;
  note?: string;
  discount: number;
  vatRate: number;
  items: HeldSaleItem[];
}

export interface SalesInvoiceRow {
  id: string;
  customer: string;
  phoneSuffix?: string;
  total: number;
  status: 'Paid' | 'Part-paid' | 'Unpaid' | 'Overdue' | 'Voided';
  method: string;
  cashier: string;
  time: string;
}

export const POS_CATEGORIES = [
  'All',
  'Frequent',
  'Screens',
  'Batteries',
  'Chargers',
  'Cases',
  'Cables',
] as const;

export const POS_PRODUCTS: PosProduct[] = [
  {
    id: 'p-1',
    name: 'OLED Display Assembly iPhone 13',
    sku: 'SG-SCR-0142',
    category: 'Screens',
    frequent: true,
    price: 28500,
    stock: 14,
    visual: 'oled',
  },
  {
    id: 'p-2',
    name: 'USB-C Fast Charger 20W',
    sku: 'SG-CHG-0220',
    category: 'Chargers',
    frequent: true,
    price: 3800,
    stock: 42,
    visual: 'charger',
  },
  {
    id: 'p-3',
    name: 'Lightning Cable 1m',
    sku: 'SG-CBL-0031',
    category: 'Cables',
    frequent: true,
    price: 1450,
    stock: 56,
    visual: 'cable',
  },
  {
    id: 'p-4',
    name: 'Battery Samsung A52',
    sku: 'SG-BAT-0087',
    category: 'Batteries',
    price: 6200,
    stock: 3,
    visual: 'battery',
  },
  {
    id: 'p-5',
    name: 'Tempered Glass Protector',
    sku: 'SG-ACC-0310',
    category: 'Accessories',
    frequent: true,
    price: 1200,
    stock: 120,
    visual: 'glass',
  },
  {
    id: 'p-6',
    name: 'Silicone Case Black',
    sku: 'SG-CSE-0412',
    category: 'Cases',
    frequent: true,
    price: 1800,
    stock: 24,
    visual: 'case',
  },
  {
    id: 'p-7',
    name: 'Precision Screwdriver Toolkit 24pc',
    sku: 'SG-TLS-0009',
    category: 'Accessories',
    price: 4900,
    stock: 18,
    visual: 'toolkit',
  },
  {
    id: 'p-8',
    name: 'Wireless Earbuds Pro',
    sku: 'SG-AUD-0054',
    category: 'Accessories',
    price: 7900,
    stock: 2,
    visual: 'earbuds',
  },
  {
    id: 'p-9',
    name: 'Power Bank 10000mAh',
    sku: 'SG-PWR-0016',
    category: 'Accessories',
    price: 5600,
    stock: 0,
    visual: 'powerbank',
  },
  {
    id: 'p-10',
    name: 'SIM Tray iPhone 12',
    sku: 'SG-SPR-0203',
    category: 'Accessories',
    price: 650,
    stock: 33,
    visual: 'simtray',
  },
  {
    id: 'p-11',
    name: 'Car Phone Holder Magnetic',
    sku: 'SG-ACC-0522',
    category: 'Accessories',
    price: 2300,
    stock: 9,
    visual: 'holder',
  },
  {
    id: 'p-12',
    name: 'LCD Screen Samsung A12',
    sku: 'SG-SCR-0178',
    category: 'Screens',
    price: 9750,
    stock: 11,
    visual: 'lcd',
  },
];

export const INITIAL_HELD_SALES: HeldSale[] = [
  {
    id: 'h-1',
    customerName: 'Kasun Perera',
    customerInitials: 'KP',
    customerPhone: '+94 77 ••• •• 482',
    isWalkIn: false,
    isMine: true,
    heldAt: '10:42 AM',
    expiresLabel: 'Expires in 18h',
    jobCode: 'J-0042',
    note: 'Customer will collect after 4 PM',
    discount: 1600,
    vatRate: 0.08,
    items: [
      { id: 'hi-1', name: 'Screen replacement', qty: 1, unitPrice: 8500, icon: 'screen' },
      { id: 'hi-2', name: 'Battery', qty: 1, unitPrice: 4200, icon: 'battery' },
      { id: 'hi-3', name: 'Fast charger 25W', qty: 1, unitPrice: 1800, icon: 'charger' },
      { id: 'hi-4', name: 'Phone case', qty: 2, unitPrice: 750, icon: 'case' },
    ],
  },
  {
    id: 'h-2',
    customerName: 'Walk-in',
    isWalkIn: true,
    isMine: true,
    heldAt: '10:15 AM',
    expiresLabel: 'Expires in under 2h',
    expiresUrgent: true,
    note: 'Price check',
    discount: 0,
    vatRate: 0,
    items: [
      { id: 'hi-5', name: 'Silicone Case Black', qty: 1, unitPrice: 1800, icon: 'case' },
      { id: 'hi-6', name: 'Lightning Cable 1m', qty: 1, unitPrice: 1400, icon: 'charger' },
    ],
  },
  {
    id: 'h-3',
    customerName: 'Dilani Fernando',
    customerInitials: 'DF',
    customerPhone: '+94 71 ••• •• 305',
    isWalkIn: false,
    isMine: false,
    heldAt: '9:50 AM',
    expiresLabel: 'Expires in 21h',
    needsApproval: true,
    heldBy: 'Nimal',
    note: 'Discount above limit',
    discount: 0,
    vatRate: 0,
    items: [
      { id: 'hi-7', name: 'OLED Display iPhone 13', qty: 1, unitPrice: 16600, icon: 'screen' },
      { id: 'hi-8', name: 'Battery Samsung A52', qty: 1, unitPrice: 6200, icon: 'battery' },
    ],
  },
  {
    id: 'h-4',
    customerName: 'Walk-in',
    isWalkIn: true,
    isMine: true,
    heldAt: '8:30 AM',
    expiresLabel: 'Expires in 6h',
    note: 'Will return after lunch',
    discount: 0,
    vatRate: 0,
    items: [
      { id: 'hi-9', name: 'USB-C Fast Charger 20W', qty: 1, unitPrice: 3800, icon: 'charger' },
      { id: 'hi-10', name: 'Lightning Cable 1m', qty: 1, unitPrice: 1450, icon: 'charger' },
      { id: 'hi-11', name: 'Tempered Glass Protector', qty: 1, unitPrice: 1200, icon: 'case' },
    ],
  },
  {
    id: 'h-5',
    customerName: 'Sanduni Jayasinghe',
    customerInitials: 'SJ',
    customerPhone: '+94 76 ••• •• 914',
    isWalkIn: false,
    isMine: true,
    heldAt: 'Yesterday',
    expiresLabel: 'Expires in 7h',
    jobCode: 'J-0039',
    note: 'Repair parts add-on',
    discount: 0,
    vatRate: 0,
    items: [
      { id: 'hi-12', name: 'LCD Screen Samsung A12', qty: 1, unitPrice: 12700, icon: 'screen' },
      { id: 'hi-13', name: 'Battery Samsung A52', qty: 1, unitPrice: 6200, icon: 'battery' },
    ],
  },
  {
    id: 'h-6',
    customerName: 'Walk-in',
    isWalkIn: true,
    isMine: false,
    heldAt: '2 days ago',
    expiresLabel: 'Expired',
    expired: true,
    note: 'Phone case and charger',
    discount: 0,
    vatRate: 0,
    items: [
      { id: 'hi-14', name: 'Silicone Case Black', qty: 1, unitPrice: 1500, icon: 'case' },
      { id: 'hi-15', name: 'Lightning Cable 1m', qty: 1, unitPrice: 1250, icon: 'charger' },
    ],
  },
];

export const SALES_TREND_DATA = [
  { day: 'Mon', invoices: 24, sales: 255000 },
  { day: 'Tue', invoices: 29, sales: 290000 },
  { day: 'Wed', invoices: 26, sales: 265000 },
  { day: 'Thu', invoices: 31, sales: 315000 },
  { day: 'Fri', invoices: 38, sales: 412800 },
  { day: 'Sat', invoices: 33, sales: 345000 },
  { day: 'Sun', invoices: 22, sales: 210000 },
];

export const PAYMENT_METHODS_DATA = [
  { name: 'Cash', pct: 56, amount: 135000, color: '#03A6B4' },
  { name: 'Card', pct: 29, amount: 69900, color: '#F5921E' },
  { name: 'Transfer', pct: 15, amount: 36100, color: '#037E8C' },
];

export const TOP_SELLING_ITEMS = [
  { name: 'Phone screens', units: 38, amount: 142000, icon: 'screen' as const },
  { name: 'Batteries', units: 52, amount: 98500, icon: 'battery' as const },
  { name: 'Chargers', units: 61, amount: 76250, icon: 'charger' as const },
  { name: 'Cases', units: 84, amount: 54600, icon: 'case' as const },
  { name: 'Earphones', units: 47, amount: 41300, icon: 'audio' as const },
];

export const SALES_BY_BRANCH = [
  { name: 'Colombo', amount: 812400, max: 812400 },
  { name: 'Kandy', amount: 468900, max: 812400 },
  { name: 'Galle', amount: 331200, max: 812400 },
  { name: 'Negombo', amount: 229800, max: 812400 },
];

export const RECENT_INVOICES: SalesInvoiceRow[] = [
  { id: 'INV-20418', customer: 'Nimal Perera', phoneSuffix: '482', total: 18500, status: 'Paid', method: 'Card', cashier: 'Sanduni K.', time: '10:42 AM' },
  { id: 'INV-20417', customer: 'Walk-in', total: 4200, status: 'Paid', method: 'Cash', cashier: 'Ruwan D.', time: '10:28 AM' },
  { id: 'INV-20416', customer: 'Kasun Silva', phoneSuffix: '719', total: 42000, status: 'Part-paid', method: 'Transfer', cashier: 'Sanduni K.', time: '09:55 AM' },
  { id: 'INV-20415', customer: 'Amali Fernando', phoneSuffix: '305', total: 27800, status: 'Unpaid', method: '—', cashier: 'Dilani M.', time: '09:31 AM' },
  { id: 'INV-20398', customer: 'Tharindu Jayasuriya', phoneSuffix: '164', total: 64500, status: 'Overdue', method: '—', cashier: 'Ruwan D.', time: 'Yesterday' },
  { id: 'INV-20412', customer: 'Walk-in', total: 3500, status: 'Voided', method: 'Cash', cashier: 'Dilani M.', time: 'Yesterday' },
];

export function formatSaleLkr(amount: number | undefined | null): string {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `LKR ${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
