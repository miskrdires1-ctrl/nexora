'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

export default function SettingsPage() {
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    apiFetch('/auth/me')
      .then(setMe)
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Organization & RBAC Settings</h1>
        <p className="text-sm text-slate-500">Workspace profile, security, and role-based access control</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4 max-w-2xl">
        <h2 className="text-base font-semibold text-navy-900">Active Tenant Profile</h2>
        {me ? (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-500 block">Organization</span>
              <span className="font-medium text-navy-900">{me.organization?.name}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Plan</span>
              <span className="font-medium text-electric-600">{me.organization?.subscriptionPlan}</span>
            </div>
            <div>
              <span className="text-slate-500 block">User</span>
              <span className="font-medium text-navy-900">
                {me.firstName} {me.lastName}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Role</span>
              <span className="font-medium text-navy-900">{me.role?.name}</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400">Sign in to view organization settings.</p>
        )}
      </div>
    </div>
  );
}
