'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function DeliveryChallansPage() {
  const { deliveryChallans } = useAppStore();

  return (
    <AppShell>
      <PageHeader
        title="Delivery Challans"
        subtitle="Track material dispatches including Extra Work New Delivery challans"
      />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Challan #</th>
                <th className="text-left px-4 py-3">Customer &amp; Project</th>
                <th className="text-left px-4 py-3">Challan Type</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveryChallans.map((dc) => (
                <tr key={dc.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{formatDate(dc.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{dc.challanNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{dc.customerName}</p>
                    {dc.projectName && <p className="text-[11px] text-slate-500">{dc.projectName}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-medium">
                      {dc.challanType}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={dc.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(dc.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
