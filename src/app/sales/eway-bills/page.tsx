'use client';

import React, { useState } from 'react';
import { Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function SalesEwayBillsPage() {
  const { invoices, pushToast } = useAppStore();
  const [generated, setGenerated] = useState<string[]>(['inv-101', 'inv-104']);

  return (
    <AppShell>
      <PageHeader
        title="e-Way Bills"
        subtitle="Generate & track NIC GST e-Way Bills for Invoices and Delivery Challans"
      />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Transaction#</th>
                <th className="text-left px-4 py-3">Customer Name</th>
                <th className="text-left px-4 py-3">e-Way Bill#</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Total Value</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => {
                const isDone = generated.includes(inv.id);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{formatDate(inv.date)}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{inv.customerName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {isDone ? `EWB-36190${inv.invoiceNumber.slice(-3)}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={isDone ? 'Delivered' : 'Open'} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(inv.total)}</td>
                    <td className="px-4 py-3 text-right">
                      {!isDone && (
                        <button
                          type="button"
                          onClick={() => {
                            setGenerated((p) => [...p, inv.id]);
                            pushToast({
                              title: `e-Way Bill Generated for ${inv.invoiceNumber}`,
                              variant: 'success',
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                        >
                          <Truck className="w-3 h-3" /> Generate e-Way Bill
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
