import client from './client';
import type {
  LoginResponse, RegisterResponse, User, Organization,
  Property, Unit, TenantProfile, Lease, Payment,
  MaintenanceTicket, Notification, Document, DashboardAnalytics,
  PaginatedResponse, OrganizationMembership,
} from '../types';

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    client.post<LoginResponse>('/auth/login/', { email, password }),

  register: (data: { email: string; first_name: string; last_name: string; password: string; password_confirm: string }) =>
    client.post<RegisterResponse>('/auth/register/', data),

  getProfile: () =>
    client.get<User>('/auth/profile/'),

  updateProfile: (data: Partial<User>) =>
    client.patch<User>('/auth/profile/', data),

  changePassword: (data: { old_password: string; new_password: string; new_password_confirm: string }) =>
    client.post('/auth/change-password/', data),
};

// ── Organizations ─────────────────────────────────────
export const orgAPI = {
  list: () =>
    client.get<PaginatedResponse<Organization>>('/organizations/'),

  get: (id: string) =>
    client.get<Organization>(`/organizations/${id}/`),

  create: (data: Partial<Organization>) =>
    client.post<Organization>('/organizations/', data),

  update: (id: string, data: Partial<Organization>) =>
    client.patch<Organization>(`/organizations/${id}/`, data),

  members: (id: string) =>
    client.get<OrganizationMembership[]>(`/organizations/${id}/members/`),

  invite: (id: string, email: string, role: string) =>
    client.post(`/organizations/${id}/invite/`, { email, role }),

  removeMember: (id: string, userId: string) =>
    client.post(`/organizations/${id}/remove-member/`, { user_id: userId }),
};

// ── Properties ────────────────────────────────────────
export const propertiesAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Property>>('/properties/', { params }),

  get: (id: string) =>
    client.get<Property>(`/properties/${id}/`),

  create: (data: Partial<Property>) =>
    client.post<Property>('/properties/', data),

  update: (id: string, data: Partial<Property>) =>
    client.patch<Property>(`/properties/${id}/`, data),

  delete: (id: string) =>
    client.delete(`/properties/${id}/`),
};

// ── Units ─────────────────────────────────────────────
export const unitsAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Unit>>('/properties/units/', { params }),

  get: (id: string) =>
    client.get<Unit>(`/properties/units/${id}/`),

  create: (data: Partial<Unit>) =>
    client.post<Unit>('/properties/units/', data),

  update: (id: string, data: Partial<Unit>) =>
    client.patch<Unit>(`/properties/units/${id}/`, data),

  delete: (id: string) =>
    client.delete(`/properties/units/${id}/`),
};

// ── Tenants ───────────────────────────────────────────
export const tenantsAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<TenantProfile>>('/tenants/', { params }),

  get: (id: string) =>
    client.get<TenantProfile>(`/tenants/${id}/`),

  create: (data: Partial<TenantProfile>) =>
    client.post<TenantProfile>('/tenants/', data),

  update: (id: string, data: Partial<TenantProfile>) =>
    client.patch<TenantProfile>(`/tenants/${id}/`, data),

  delete: (id: string) =>
    client.delete(`/tenants/${id}/`),
};

// ── Leases ────────────────────────────────────────────
export const leasesAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Lease>>('/leases/', { params }),

  get: (id: string) =>
    client.get<Lease>(`/leases/${id}/`),

  create: (data: Partial<Lease>) =>
    client.post<Lease>('/leases/', data),

  update: (id: string, data: Partial<Lease>) =>
    client.patch<Lease>(`/leases/${id}/`, data),

  delete: (id: string) =>
    client.delete(`/leases/${id}/`),
};

// ── Payments ──────────────────────────────────────────
export const paymentsAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Payment>>('/payments/', { params }),

  get: (id: string) =>
    client.get<Payment>(`/payments/${id}/`),

  create: (data: Partial<Payment>) =>
    client.post<Payment>('/payments/', data),

  update: (id: string, data: Partial<Payment>) =>
    client.patch<Payment>(`/payments/${id}/`, data),

  summary: () =>
    client.get('/payments/summary/'),
};

// ── Maintenance ───────────────────────────────────────
export const maintenanceAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<MaintenanceTicket>>('/maintenance/', { params }),

  get: (id: string) =>
    client.get<MaintenanceTicket>(`/maintenance/${id}/`),

  create: (data: Partial<MaintenanceTicket>) =>
    client.post<MaintenanceTicket>('/maintenance/', data),

  update: (id: string, data: Partial<MaintenanceTicket>) =>
    client.patch<MaintenanceTicket>(`/maintenance/${id}/`, data),
};

// ── Notifications ─────────────────────────────────────
export const notificationsAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Notification>>('/notifications/', { params }),

  markRead: (id: string) =>
    client.post(`/notifications/${id}/mark-read/`),

  markAllRead: () =>
    client.post('/notifications/mark-all-read/'),

  unreadCount: () =>
    client.get<{ unread_count: number }>('/notifications/unread-count/'),
};

// ── Documents ─────────────────────────────────────────
export const documentsAPI = {
  list: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Document>>('/documents/', { params }),

  upload: (formData: FormData) =>
    client.post<Document>('/documents/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  delete: (id: string) =>
    client.delete(`/documents/${id}/`),
};

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  analytics: () =>
    client.get<DashboardAnalytics>('/dashboard/analytics/'),
};
