'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatINR } from '@/lib/format';

export default function PaymentsMadePage() {
  const payments = [
    {
      id: 'pm-1',
      date: '05 Dec 2026',
      paymentNumber: 'PM-2026-044',
      vendorName: 'Lapp India Pvt Ltd',
      billNumber: 'BILL-LP-108',
      mode: 'NEFT',
      amount: 112400,
    },
  ];

  return (
    <AppShell>
      <PageHeader title="Payments Made" subtitle="Vendor disbursements & settlement history" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Payment #</th>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Bill #</th>
                <th className="text-left px-4 py-3">Mode</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{p.date}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{p.paymentNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{p.vendorName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{p.billNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{p.mode}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
