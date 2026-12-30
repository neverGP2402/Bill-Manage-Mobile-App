export type User = {
  id: string;
  name: string;
  avatar_color?: string;
  avatar?: string;
  note?: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_at?: string;
};

export type Trip = {
  id: string;
  name: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  currency: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_at?: string;
};

export type Category = {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  sort_order?: number;
  is_active: boolean;
};

export type BillDetail = {
  id: string;
  bill_id: string;
  debtor_user_id: string;
  creditor_user_id: string;
  allocated_amount: number;
  amount_due: number;
  amount_paid: number;
  status: 'UNPAID' | 'PAID';
  note?: string;
  created_at: string;
  updated_at: string;
  paid_at?: string;
};

export type Bill = {
  id: string;
  trip_id: string;
  name: string;
  total_amount: number;
  paid_by_user_id: string;
  split_method: 'EQUAL' | 'CUSTOM';
  note?: string;
  bill_date: string;
  payment_date?: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_at?: string;
  details?: BillDetail[];
};

export type PaymentHistory = {
  id: string;
  bill_id: string;
  bill_detail_id: string;
  debtor_user_id: string;
  creditor_user_id: string;
  amount: number;
  paid_at: string;
  action_source: 'DETAIL' | 'BILL_MASTER';
  request_id: string;
  note?: string;
};

export type BillImage = {
  id: string;
  bill_id: string;
  file_name: string;
  mime_type: string;
  image_url: string;
  created_at: string;
  is_deleted: boolean;
  deleted_at?: string;
};

export type AppConfig = { webAppUrl: string; spreadsheetId: string };

