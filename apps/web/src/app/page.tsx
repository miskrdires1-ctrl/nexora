'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Users, FolderKanban, CheckCircle2, DollarSign, FileWarning } from 'lucide-react';

interface DashboardMetrics {
  totalEmployees: number;
  activeProjects: number;
  completedProjects: number;
  pendingTasks: number;
  totalRevenue: number;
  outstandingAmount: number;
  outstandingInvoicesCount: number;
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DashboardMetrics>('/finance/dashboard')
      .then(setMetrics)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Executive Dashboard</h1>
        <p className="text-sm text-slate-500">Real-time organization operations & financial overview</p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          Connect to the Nexora API and sign in to view live tenant metrics ({error}).
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Employees"
          value={metrics?.totalEmployees ?? '—'}
          icon={<Users className="text-electric-600" size={20} />}
        />
        <StatCard
          title="Active Projects"
          value={metrics?.activeProjects ?? '—'}
          icon={<FolderKanban className="text-electric-600" size={20} />}
        />
        <StatCard
          title="Total Revenue"
          value={metrics ? `$${metrics.totalRevenue.toLocaleString()}` : '—'}
          icon={<DollarSign className="text-emerald-600" size={20} />}
        />
        <StatCard
          title="Outstanding Invoices"
          value={metrics ? `$${metrics.outstandingAmount.toLocaleString()}` : '—'}
          subtitle={metrics ? `${metrics.outstandingInvoicesCount} pending` : undefined}
          icon={<FileWarning className="text-amber-600" size={20} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-navy-900 mb-2">Project Completion</h2>
          <div className="flex items-center gap-3 text-3xl font-bold text-navy-900">
            <CheckCircle2 className="text-emerald-500" size={28} />
            <span>{metrics?.completedProjects ?? 0}</span>
            <span className="text-sm font-normal text-slate-500">completed projects</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-navy-900 mb-2">Pending Tasks</h2>
          <div className="text-3xl font-bold text-navy-900">
            {metrics?.pendingTasks ?? 0}{' '}
            <span className="text-sm font-normal text-slate-500">tasks in progress or todo</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-navy-900 mt-1">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>
      <div className="p-2.5 rounded-lg bg-slate-50">{icon}</div>
    </div>
  );
}
