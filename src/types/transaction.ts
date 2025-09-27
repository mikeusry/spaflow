export interface Transaction {
  id: number;
  rb_transaction_id: number;
  rb_cust_id: string;
  transaction_date: string;
  transaction_close_date?: string;
  transaction_total: number;
  sales_rep_name?: string;
  store_location_name?: string;
  transaction_type?: string;
  department?: string;
  subtotal?: number;
  tax_amount?: number;
  discounts?: number;
  balance_due?: number;
  special_comments?: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionItem {
  id: number;
  rb_transaction_id: number;
  part_number: string;
  description: string;
  quantity: number;
  vendor: string;
  price: number;
  department: string;
  category: string;
  created_at: string;
}

export interface TransactionType {
  id: number;
  type_code: string;
  type_name: string;
  description: string;
  active: boolean;
}

export interface Customer {
  id: number;
  cust_id: string;
  first_name: string;
  last_name: string;
  city: string;
  state: string;
  zip_code: string;
}

export interface TransactionWithDetails extends Transaction {
  items?: TransactionItem[];
  customer?: Customer;
  type_details?: TransactionType;
}