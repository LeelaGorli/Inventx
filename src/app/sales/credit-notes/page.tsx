'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function CreditNotesPage() {
  const { creditNotes } = useAppStore();

  return (
    <AppShell>
      <PageHeader title="Credit Notes" subtitle="Customer returns, GST credit adjustments & unused credit balances" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Credit Note #</th>
                <th className="text-left px-4 py-3">Customer Name</th>
                <th className="text-left px-4 py-3">Invoice #</th>
                <th className="text-left px-4 py-3">Reason</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {creditNotes.map((cn) => (
                <tr key={cn.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{formatDate(cn.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{cn.creditNoteNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{cn.customerName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{cn.invoiceNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{cn.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={cn.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(cn.amount)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(cn.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
