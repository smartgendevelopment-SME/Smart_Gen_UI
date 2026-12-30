export type StockStatus = 'in_stock' | 'low' | 'out';

export interface InventoryItemRow {
  id: string;
  name: string;
  sku: string;
  category: 'Phone screens' | 'Batteries' | 'Chargers' | 'Cases' | 'Tools';
  frequent?: boolean;
  branch: string;
  qty: number;
  status: StockStatus;
  price: number;
  needsCount?: boolean;
  visual: 'screen' | 'battery' | 'charger' | 'glass' | 'tools' | 'case';
}

export interface StockMovementRow {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: 'intake' | 'sale' | 'transfer' | 'adjustment';
}

export interface LowStockAlertRow {
  id: string;
  name: string;
  reorderLevel: number;
  qty: number;
  critical?: boolean;
}

export const INVENTORY_CATEGORIES = [
  'All',
  'Frequent',
  'Phone screens',
  'Batteries',
  'Chargers',
  'Cases',
  'Tools',
] as const;

export const INVENTORY_ITEMS: InventoryItemRow[] = [
  {
    id: 'inv-1',
    name: 'iPhone 13 Screen OLED',
    sku: 'SCR-IP13-OLED',
    category: 'Phone screens',
    frequent: true,
    branch: 'Colombo',
    qty: 24,
    status: 'in_stock',
    price: 28500,
    visual: 'screen',
  },
  {
    id: 'inv-2',
    name: 'Samsung A52 Battery',
    sku: 'BAT-SA52',
    category: 'Batteries',
    frequent: true,
    branch: 'Kandy',
    qty: 3,
    status: 'low',
    price: 4500,
    visual: 'battery',
  },
  {
    id: 'inv-3',
    name: 'USB-C Fast Charger 20W',
    sku: 'CHG-USBC-20',
    category: 'Chargers',
    frequent: true,
    branch: 'Colombo',
    qty: 58,
    status: 'in_stock',
    price: 3200,
    visual: 'charger',
  },
  {
    id: 'inv-4',
    name: 'Tempered Glass Universal',
    sku: 'TG-UNI-01',
    category: 'Cases',
    branch: 'Galle',
    qty: 0,
    status: 'out',
    price: 800,
    visual: 'glass',
  },
  {
    id: 'inv-5',
    name: 'Screwdriver Precision Set',
    sku: 'TL-SD-PRC',
    category: 'Tools',
    branch: 'Colombo',
    qty: 12,
    status: 'in_stock',
    price: 2750,
    needsCount: true,
    visual: 'tools',
  },
  {
    id: 'inv-6',
    name: 'Phone Case Silicone',
    sku: 'CS-SIL-02',
    category: 'Cases',
    frequent: true,
    branch: 'Kandy',
    qty: 41,
    status: 'in_stock',
    price: 1200,
    visual: 'case',
  },
];

export const STOCK_MOVEMENTS: StockMovementRow[] = [
  { id: 'sm-1', title: 'USB-C Fast Charger 20W', subtitle: '+10 intake · Colombo', time: '12 min ago', icon: 'intake' },
  { id: 'sm-2', title: 'iPhone 13 Screen OLED', subtitle: '-1 sale · Colombo', time: '38 min ago', icon: 'sale' },
  { id: 'sm-3', title: 'Samsung A52 Battery', subtitle: '-5 transfer out · Colombo → Kandy', time: '1 hr ago', icon: 'transfer' },
  { id: 'sm-4', title: 'Phone Case Silicone', subtitle: '-2 adjustment · Kandy · Damaged', time: '3 hr ago', icon: 'adjustment' },
  { id: 'sm-5', title: 'Screwdriver Precision Set', subtitle: '+12 intake · Colombo', time: 'Yesterday', icon: 'intake' },
];

export const LOW_STOCK_ALERTS: LowStockAlertRow[] = [
  { id: 'ls-1', name: 'Samsung A52 Battery', reorderLevel: 10, qty: 3 },
  { id: 'ls-2', name: 'Tempered Glass Universal', reorderLevel: 30, qty: 0, critical: true },
  { id: 'ls-3', name: 'Lightning Cable 1m', reorderLevel: 15, qty: 4 },
  { id: 'ls-4', name: 'Oppo A57 Screen', reorderLevel: 6, qty: 2 },
];

export function formatInvLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
