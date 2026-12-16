'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function PaymentsReceivedPage() {
  const { paymentsReceived } = useAppStore();

  return (
    <AppShell>
      <PageHeader title="Payments Received" subtitle="Customer collections via NEFT, RTGS, UPI & Bank Transfers" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Payment #</th>
                <th className="text-left px-4 py-3">Customer Name</th>
                <th className="text-left px-4 py-3">Invoice #</th>
                <th className="text-left px-4 py-3">Mode</th>
                <th className="text-left px-4 py-3">Reference</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paymentsReceived.map((pay) => (
                <tr key={pay.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{formatDate(pay.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{pay.paymentNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{pay.customerName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{pay.invoiceNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{pay.mode}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{pay.reference}</td>
                  <td className="px-4 py-3 text-right font-bold text-[#18b277]">{formatINR(pay.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
