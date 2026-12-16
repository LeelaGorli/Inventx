'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function PurchaseOrdersPage() {
  const { purchaseOrders } = useAppStore();

  return (
    <AppShell>
      <PageHeader title="Purchase Orders" subtitle="Vendor procurement orders for instrumentation & valves" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Purchase Order #</th>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Expected Delivery</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseOrders.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{formatDate(po.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{po.poNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{po.vendorName}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(po.expectedDelivery)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={po.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(po.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
