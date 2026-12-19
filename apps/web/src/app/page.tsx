'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Users, FolderKanban, CheckCircle2, DollarSign, FileWarning, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface DashboardMetrics {
  totalEmployees: number;
  activeProjects: number;
  completedProjects: number;
  pendingTasks: number;
  totalRevenue: number;
  outstandingAmount: number;
  outstandingInvoicesCount: number;
  monthlyRevenue?: { month: string; revenue: number; expenses: number }[];
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    apiFetch<DashboardMetrics>('/finance/dashboard')
      .then(setMetrics)
      .catch(() => {});
  }, []);

  const chartData = metrics?.monthlyRevenue ?? [
    { month: 'Jul', revenue: 62000, expenses: 38000 },
    { month: 'Aug', revenue: 71500, expenses: 41000 },
    { month: 'Sep', revenue: 68900, expenses: 39500 },
    { month: 'Oct', revenue: 84200, expenses: 44000 },
    { month: 'Nov', revenue: 91800, expenses: 46200 },
    { month: 'Dec', revenue: 104500, expenses: 49000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Executive Dashboard</h1>
          <p className="text-sm text-slate-500">Real-time organization operations & financial overview</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <TrendingUp size={14} /> +14.2% MoM Revenue
        </span>
      </div>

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

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-navy-900 mb-4">Revenue vs. Operating Expenses</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2} fill="url(#revGrad)" />
              <Area type="monotone" dataKey="expenses" stroke="#0F172A" strokeWidth={2} fillOpacity={0} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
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
