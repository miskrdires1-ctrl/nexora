'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

export default function TimesheetsPage() {
  const [timesheets, setTimesheets] = useState<any[]>([]);

  useEffect(() => {
    apiFetch<any[]>('/timesheets')
      .then(setTimesheets)
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Timesheets</h1>
        <p className="text-sm text-slate-500">Weekly time tracking, overtime, and approval workflows</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Employee</th>
              <th className="px-4 py-3 font-medium">Week</th>
              <th className="px-4 py-3 font-medium">Total Hours</th>
              <th className="px-4 py-3 font-medium">Overtime</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {timesheets.map((ts) => (
              <tr key={ts.id}>
                <td className="px-4 py-3 font-medium text-navy-900">
                  {ts.employee?.firstName} {ts.employee?.lastName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {new Date(ts.weekStart).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">{ts.totalHours}h</td>
                <td className="px-4 py-3">{ts.overtimeHours}h</td>
                <td className="px-4 py-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    {ts.status}
                  </span>
                </td>
              </tr>
            ))}
            {timesheets.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No timesheets submitted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
