
export enum BillCategory {
  ELECTRICITY = 'Electricity',
  WATER = 'Water',
  GAS = 'Gas',
  INTERNET = 'Internet',
  TRASH = 'Trash',
  OTHERS = 'Others'
}

export enum BillStatus {
  PAID = 'Paid',
  UNPAID = 'Unpaid',
  OVERDUE = 'Overdue'
}

export interface Folder {
  id: string;
  name: string;
  created_at: string;
  parent_id?: string | null;
}

export interface Bill {
  id: string;
  created_at: string;
  amount: number;
  category: BillCategory;
  due_date: string;
  status: BillStatus;
  description: string;
  provider: string;
  folder_id?: string | null;
}

export interface SpendingSummary {
  category: string;
  total: number;
}

export interface MonthlyTrend {
  month: string;
  total: number;
}
