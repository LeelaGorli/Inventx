'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { formatINR } from '@/lib/format';

export default function TdsSummaryPage() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const tdsRows = useMemo(
    () => [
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
  ],
    []
  );

  const selected = useMemo(
    () => tdsRows.find((r) => r.section === selectedSection) || null,
    [selectedSection, tdsRows]
  );

  const listView = (
    <>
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
              {tdsRows.map((row) => (
                <tr
                  key={row.section}
                  onClick={() => setSelectedSection(row.section)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{row.section}</td>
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(r) => setSelectedSection(r.section)}
        onCloseDetail={() => setSelectedSection(null)}
        items={tdsRows}
        getId={(r) => r.section}
        listTitle="TDS Summary"
        mapItem={(r) => ({
          id: r.section,
          title: r.section,
          rightPrimary: formatINR(r.tdsDeducted),
          statusText: r.status.toUpperCase(),
          statusTone: r.status === 'Paid' ? 'emerald' : 'amber',
          rightSecondary: r.rate,
          subtitle: r.deductee,
        })}
        detailTitle={(r) => r.section}
        detailBadge={(r) => <StatusBadge status={r.status} />}
        renderDetail={(r) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-slate-400 block">Deductee</span>
                <strong className="text-slate-900">{r.deductee}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">PAN</span>
                <strong className="font-mono text-slate-900">{r.pan}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Gross Amount</span>
                <strong className="text-slate-900">{formatINR(r.grossAmount)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">TDS Rate</span>
                <strong className="text-slate-900">{r.rate}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">TDS Deducted</span>
                <strong className="text-[#18b277]">{formatINR(r.tdsDeducted)}</strong>
              </div>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
