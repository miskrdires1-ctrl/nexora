const API_BASE = process.env.NEXT_PUBLIC_API_URL;

const SEED_DATA = {
  dashboard: {
    totalEmployees: 48,
    activeProjects: 12,
    completedProjects: 27,
    pendingTasks: 34,
    totalRevenue: 482900,
    outstandingAmount: 64500,
    outstandingInvoicesCount: 5,
    monthlyRevenue: [
      { month: 'Jul', revenue: 62000, expenses: 38000 },
      { month: 'Aug', revenue: 71500, expenses: 41000 },
      { month: 'Sep', revenue: 68900, expenses: 39500 },
      { month: 'Oct', revenue: 84200, expenses: 44000 },
      { month: 'Nov', revenue: 91800, expenses: 46200 },
      { month: 'Dec', revenue: 104500, expenses: 49000 },
    ],
  },
  employees: [
    { id: '1', employeeCode: 'EMP-0001', firstName: 'Elena', lastName: 'Rostova', email: 'elena@nexora.io', jobTitle: 'VP of Engineering', status: 'ACTIVE', department: { name: 'Engineering' } },
    { id: '2', employeeCode: 'EMP-0002', firstName: 'Marcus', lastName: 'Vance', email: 'marcus@nexora.io', jobTitle: 'Lead Product Designer', status: 'ACTIVE', department: { name: 'Design' } },
    { id: '3', employeeCode: 'EMP-0003', firstName: 'Sophia', lastName: 'Chen', email: 'sophia@nexora.io', jobTitle: 'Finance Director', status: 'ACTIVE', department: { name: 'Finance' } },
    { id: '4', employeeCode: 'EMP-0004', firstName: 'Liam', lastName: 'O’Connor', email: 'liam@nexora.io', jobTitle: 'Senior Backend Engineer', status: 'ACTIVE', department: { name: 'Engineering' } },
    { id: '5', employeeCode: 'EMP-0005', firstName: 'Amara', lastName: 'Okafor', email: 'amara@nexora.io', jobTitle: 'HR Manager', status: 'ON_LEAVE', department: { name: 'People & HR' } },
  ],
  projects: [
    { id: 'p1', name: 'Cloud Migration Phase II', status: 'ACTIVE', progress: 72, client: { name: 'Acme Global' } },
    { id: 'p2', name: 'Enterprise Billing Portal', status: 'ACTIVE', progress: 45, client: { name: 'Vanguard Corp' } },
    { id: 'p3', name: 'SOC2 Compliance Automation', status: 'COMPLETED', progress: 100, client: { name: 'Internal' } },
    { id: 'p4', name: 'Mobile Workforce Companion', status: 'PLANNING', progress: 15, client: { name: 'Horizon Logistics' } },
  ],
  timesheets: [
    { id: 't1', employee: { firstName: 'Elena', lastName: 'Rostova' }, weekStart: '2026-12-14', totalHours: 40, overtimeHours: 4, status: 'APPROVED' },
    { id: 't2', employee: { firstName: 'Liam', lastName: 'O’Connor' }, weekStart: '2026-12-14', totalHours: 38.5, overtimeHours: 0, status: 'SUBMITTED' },
    { id: 't3', employee: { firstName: 'Marcus', lastName: 'Vance' }, weekStart: '2026-12-14', totalHours: 42, overtimeHours: 2, status: 'APPROVED' },
  ],
  invoices: [
    { id: 'i1', invoiceNumber: 'INV-2026-0041', client: { name: 'Acme Global' }, totalAmount: 48500, dueDate: '2026-12-30', status: 'PAID' },
    { id: 'i2', invoiceNumber: 'INV-2026-0042', client: { name: 'Vanguard Corp' }, totalAmount: 32000, dueDate: '2027-01-15', status: 'SENT' },
    { id: 'i3', invoiceNumber: 'INV-2026-0043', client: { name: 'Horizon Logistics' }, totalAmount: 19500, dueDate: '2026-12-10', status: 'OVERDUE' },
  ],
  me: {
    firstName: 'Alex',
    lastName: 'Mercer',
    email: 'alex.mercer@nexora.io',
    role: { name: 'ORG_OWNER' },
    organization: { name: 'Nexora Enterprise', slug: 'nexora-enterprise', subscriptionPlan: 'ENTERPRISE' },
  },
};

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_BASE) {
    if (path.startsWith('/finance/dashboard')) return SEED_DATA.dashboard as T;
    if (path.startsWith('/employees')) return { items: SEED_DATA.employees, total: SEED_DATA.employees.length } as T;
    if (path.startsWith('/projects')) return { items: SEED_DATA.projects, total: SEED_DATA.projects.length } as T;
    if (path.startsWith('/timesheets')) return SEED_DATA.timesheets as T;
    if (path.startsWith('/finance/invoices')) return SEED_DATA.invoices as T;
    if (path.startsWith('/auth/me')) return SEED_DATA.me as T;
  }

  const base = API_BASE || 'http://localhost:4000/api/v1';
  const token = typeof window !== 'undefined' ? localStorage.getItem('nexora_access_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res = await fetch(`${base}${path}`, { ...options, headers });

  if (res.status === 401 && typeof window !== 'undefined') {
    const refreshToken = localStorage.getItem('nexora_refresh_token');
    if (refreshToken) {
      const refreshRes = await fetch(`${base}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        localStorage.setItem('nexora_access_token', data.accessToken);
        localStorage.setItem('nexora_refresh_token', data.refreshToken);
        headers['Authorization'] = `Bearer ${data.accessToken}`;
        res = await fetch(`${base}${path}`, { ...options, headers });
      }
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'API request failed');
  }

  return res.json();
}
