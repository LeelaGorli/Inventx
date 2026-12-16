'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatINR } from '@/lib/format';

export default function CurrencyAdjustmentsPage() {
  const rates = [
    { code: 'INR', name: 'Indian Rupee (Base Currency)', rate: '1.0000', gainLoss: 0 },
    { code: 'USD', name: 'United States Dollar', rate: '84.6500', gainLoss: 14250 },
    { code: 'EUR', name: 'Euro', rate: '89.1000', gainLoss: -3800 },
  ];

  return (
    <AppShell>
      <PageHeader title="Currency Adjustments" subtitle="Multi-currency exchange rates & unrealized forex adjustments" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Currency</th>
                <th className="text-left px-4 py-3">Description</th>
                <th className="text-right px-4 py-3">Exchange Rate (vs INR)</th>
                <th className="text-right px-4 py-3">Net Gain / Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rates.map((r) => (
                <tr key={r.code} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-slate-900">{r.code}</td>
                  <td className="px-4 py-3 text-slate-700">{r.name}</td>
                  <td className="px-4 py-3 text-right font-mono">{r.rate}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(r.gainLoss)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
