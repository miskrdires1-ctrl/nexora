'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface Project {
  id: string;
  name: string;
  status: string;
  progress: number;
  client?: { name: string };
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    apiFetch<{ items: Project[] }>('/projects')
      .then((res) => setProjects(res.items))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Projects & Kanban</h1>
        <p className="text-sm text-slate-500">Track active deliverables, budgets, and task boards</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-navy-900">{p.name}</h3>
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-electric-500/10 text-electric-600">
                {p.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">Client: {p.client?.name ?? 'Internal'}</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-electric-600 h-full" style={{ width: `${p.progress}%` }} />
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400">
            No projects yet.
          </div>
        )}
      </div>
    </div>
  );
}
