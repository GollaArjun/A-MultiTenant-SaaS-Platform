export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  avatar: string | null;
  is_active: boolean;
  date_joined: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  phone: string;
  email: string;
  website: string;
  is_active: boolean;
  member_count: number;
  created_at: string;
}

export interface OrganizationMembership {
  id: string;
  user: User;
  organization: Organization;
  role: 'super_admin' | 'owner' | 'manager' | 'tenant';
  is_active: boolean;
  joined_at: string;
}

export interface OrgSummary {
  id: string;
  name: string;
  slug: string;
  role: string;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  property_type: 'residential' | 'commercial' | 'mixed';
  total_units: number;
  description: string;
  image: string | null;
  year_built: number | null;
  occupied_units: number;
  vacant_units: number;
  occupancy_rate: number;
  unit_count: number;
  created_at: string;
  updated_at: string;
  units?: Unit[];
}

export interface Unit {
  id: string;
  property: string;
  property_name: string;
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  square_feet: number | null;
  rent_amount: number;
  status: 'vacant' | 'occupied' | 'maintenance';
  floor: number;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface TenantProfile {
  id: string;
  user: User;
  unit: Unit | null;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_relation: string;
  move_in_date: string | null;
  move_out_date: string | null;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lease {
  id: string;
  unit: string;
  unit_details: Unit;
  tenant: string;
  tenant_details: TenantProfile;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  security_deposit: number;
  status: 'active' | 'expired' | 'terminated' | 'pending';
  terms: string;
  is_auto_renew: boolean;
  is_expired: boolean;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  lease: string;
  tenant: string;
  tenant_details: TenantProfile;
  amount: number;
  due_date: string;
  payment_date: string | null;
  status: 'pending' | 'paid' | 'overdue' | 'partial' | 'refunded';
  method: string;
  transaction_id: string;
  notes: string;
  late_fee: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceTicket {
  id: string;
  title: string;
  description: string;
  unit: string;
  unit_details: Unit;
  reported_by: string;
  reported_by_details: User;
  assigned_to: string | null;
  assigned_to_details: User | null;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  category: string;
  image: string | null;
  resolved_at: string | null;
  resolution_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  notification_type: 'info' | 'warning' | 'success' | 'payment' | 'maintenance' | 'lease';
  is_read: boolean;
  link: string;
  created_at: string;
}

export interface Document {
  id: string;
  title: string;
  file: string;
  doc_type: 'lease' | 'id' | 'insurance' | 'inspection' | 'receipt' | 'other';
  description: string;
  uploaded_by: string;
  uploaded_by_details: User;
  related_property: string | null;
  related_unit: string | null;
  file_size: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardAnalytics {
  properties: {
    total: number;
    total_units: number;
    occupied_units: number;
    vacant_units: number;
    maintenance_units: number;
    occupancy_rate: number;
  };
  revenue: {
    total: number;
    current_month: number;
    pending: number;
    overdue: number;
  };
  monthly_revenue: Array<{
    month: string;
    total: number;
    count: number;
  }>;
  maintenance: {
    open: number;
    in_progress: number;
    resolved: number;
    urgent: number;
  };
  leases: {
    active: number;
    expiring_soon: number;
  };
  tenants: {
    total: number;
  };
  recent_activity: {
    payments: Array<{ id: string; amount: number; status: string; created_at: string }>;
    tickets: Array<{ id: string; title: string; status: string; priority: string; created_at: string }>;
  };
  payment_distribution: Array<{ status: string; count: number; total: number }>;
}

export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user: User;
  organizations: OrgSummary[];
  tokens: AuthTokens;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user: User;
  tokens: AuthTokens;
}
