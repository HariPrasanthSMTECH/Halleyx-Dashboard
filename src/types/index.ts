export interface Order {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  product: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: string;
  createdBy: string;
  createdAt: string;
}

export type WidgetType = 'kpi' | 'bar' | 'line' | 'pie' | 'area' | 'scatter' | 'table';

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  description?: string;
  w: number;
  h: number;
  x: number;
  y: number;
  // KPI specific
  metric?: string;
  aggregation?: 'sum' | 'average' | 'count';
  dataFormat?: 'number' | 'currency';
  decimalPrecision?: number;
  // Chart specific
  xAxis?: string;
  yAxis?: string;
  chartColor?: string;
  showDataLabels?: boolean;
  showLegend?: boolean;
  chartData?: string;
  // Table specific
  columns?: string[];
  sorting?: boolean;
  pagination?: boolean;
  filters?: boolean;
  fontSize?: number;
  headerBgColor?: string;
}

export interface DashboardLayout {
  widgets: WidgetConfig[];
}

export const COUNTRIES = [
  'United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'
];

export const PRODUCTS: { name: string; price: number }[] = [
  { name: 'Fiber Internet 300 Mbps', price: 3499 },
  { name: '5G Unlimited Mobile Plan', price: 5999 },
  { name: 'Fiber Internet 1 Gbps', price: 7499 },
  { name: 'Business Internet 500 Mbps', price: 9999 },
  { name: 'VoIP Corporate Package', price: 14999 },
  { name: 'Premium Cloud Storage 1TB', price: 1999 },
  { name: 'Enterprise Email Suite', price: 4999 },
  { name: 'Advanced Security Package', price: 8999 },
  { name: 'Dedicated Server Hosting', price: 19999 },
  { name: 'Smart WiFi 6 Router', price: 6499 },
  { name: 'Managed Network Support', price: 12999 },
];

export const STATUSES = ['Pending', 'In Progress', 'Completed'];

export const CREATED_BY = [
  'Mr. Michael Harris',
  'Mr. Ryan Cooper',
  'Ms. Olivia Carter',
  'Mr. Lucas Martin',
];

export const ORDER_FIELDS = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'product', label: 'Product' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'unitPrice', label: 'Unit Price' },
  { key: 'totalAmount', label: 'Total Amount' },
  { key: 'status', label: 'Status' },
  { key: 'createdBy', label: 'Created By' },
  { key: 'city', label: 'City' },
  { key: 'country', label: 'Country' },
  { key: 'createdAt', label: 'Created At' },
];

export const DATE_FILTERS = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'Last 7 Days', value: '7days' },
  { label: 'Last 30 Days', value: '30days' },
  { label: 'Last 90 Days', value: '90days' },
];
