'use client';

import React from 'react';
import Link from 'next/link';
import { Hammer, Layers, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function CustomModulesPage() {
  const modules = [
    {
      name: 'Field Extra Work & Change Requests',
      apiName: 'cm_field_extra_work',
      records: 3,
      linkedTo: 'Projects, Customers, Invoices',
      status: 'Active',
      href: '/time-tracking/extra-work',
    },
    {
      name: 'Site Commissioning Checklists (IQ/OQ)',
      apiName: 'cm_site_commissioning',
      records: 6,
      linkedTo: 'Projects, Documents',
      status: 'Active',
      href: '/time-tracking/projects',
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Custom Modules"
        subtitle="Tailored Zoho Books business objects built for NEXSYS Field Operations"
      />
      <div className="p-5 space-y-4">
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center gap-3 text-xs text-indigo-900">
          <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
          <div>
            <p className="font-bold">Custom Module Enabled: Field Extra Work &amp; Customer Sign-off</p>
            <p className="text-indigo-800 mt-0.5">
              Connected directly to Projects, Customer Portal Approvals, and Finance GST Invoicing.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((m) => (
            <Link
              key={m.apiName}
              href={m.href}
              className="bg-white border border-slate-200 hover:border-[#18b277] rounded-xl p-5 flex items-start justify-between gap-4 transition shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#18b277] flex items-center justify-center shrink-0">
                  {m.apiName === 'cm_field_extra_work' ? (
                    <Hammer className="w-5 h-5" />
                  ) : (
                    <Layers className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{m.name}</h3>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">{m.apiName}</p>
                  <p className="text-xs text-slate-600 mt-2">Linked: {m.linkedTo}</p>
                </div>
              </div>
              <div className="text-right space-y-1.5">
                <StatusBadge status={m.status} />
                <p className="text-xs font-semibold text-slate-700">{m.records} Records</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
