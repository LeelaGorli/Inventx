'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function VendorsPage() {
  const { vendors } = useAppStore();

  return (
    <AppShell>
      <PageHeader title="Vendors" subtitle="OEM instrumentation suppliers, GSTIN records & accounts payable" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Company Name</th>
                <th className="text-left px-4 py-3">Email &amp; Phone</th>
                <th className="text-left px-4 py-3">GSTIN</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Payables</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-blue-600">{v.name}</td>
                  <td className="px-4 py-3 text-slate-700">{v.companyName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p>{v.email}</p>
                    <p className="text-slate-400">{v.phone}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{v.gstin}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">{formatINR(v.payables)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
