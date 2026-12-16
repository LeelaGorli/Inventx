'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/format';

export default function TdsSummaryPage() {
  const tdsRows = [
    {
      section: '194C — Payments to Contractors',
      deductee: 'S2 Field Fabrication Subcontractors',
      pan: 'AABCS7741M',
      grossAmount: 245000,
      rate: '2%',
      tdsDeducted: 4900,
      status: 'Paid',
    },
    {
      section: '194J — Professional & Technical Services',
      deductee: 'NABL Calibration Audit Consultants',
      pan: 'AAACN4102F',
      grossAmount: 85000,
      rate: '10%',
      tdsDeducted: 8500,
      status: 'Open',
    },
  ];

  return (
    <AppShell>
      <PageHeader title="TDS Summary" subtitle="Tax Deducted at Source (Form 26Q / Section 194C & 194J)" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">TDS Section</th>
                <th className="text-left px-4 py-3">Deductee</th>
                <th className="text-left px-4 py-3">PAN</th>
                <th className="text-right px-4 py-3">Gross Amount</th>
                <th className="text-center px-4 py-3">Rate</th>
                <th className="text-right px-4 py-3">TDS Amount</th>
                <th className="text-right px-4 py-3">Challan Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tdsRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-blue-600">{row.section}</td>
                  <td className="px-4 py-3 text-slate-800">{row.deductee}</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.pan}</td>
                  <td className="px-4 py-3 text-right">{formatINR(row.grossAmount)}</td>
                  <td className="px-4 py-3 text-center">{row.rate}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(row.tdsDeducted)}</td>
                  <td className="px-4 py-3 text-right">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
