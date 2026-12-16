'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { formatINR } from '@/lib/format';

export default function RecurringBillsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const rows = useMemo(
    () => [
    {
      id: 'rb-1',
      profileName: 'Balanagar Warehouse Lease',
      vendor: 'Technocrat Industrial Estates',
      frequency: 'Monthly',
      nextDate: '01 Jan 2027',
      amount: 85000,
      status: 'Active',
    },
    {
      id: 'rb-2',
      profileName: 'Siemens TIA Portal Cloud License',
      vendor: 'Siemens Industry Software',
      frequency: 'Quarterly',
      nextDate: '15 Jan 2027',
      amount: 64000,
      status: 'Active',
    },
  ],
    []
  );

  const selected = useMemo(() => rows.find((r) => r.id === selectedId) || null, [rows, selectedId]);

  const listView = (
    <>
      <PageHeader title="Recurring Bills" subtitle="Scheduled vendor bills & lease obligations" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Profile Name</th>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Frequency</th>
                <th className="text-left px-4 py-3">Next Bill Date</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{r.profileName}</td>
                  <td className="px-4 py-3 text-slate-800">{r.vendor}</td>
                  <td className="px-4 py-3 text-slate-600">{r.frequency}</td>
                  <td className="px-4 py-3 text-slate-600">{r.nextDate}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(r.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    <StatusBadge status={r.status} />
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
        onSelectItem={(r) => setSelectedId(r.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={rows}
        getId={(r) => r.id}
        listTitle="Recurring Bills"
        mapItem={(r) => ({
          id: r.id,
          title: r.profileName,
          rightPrimary: formatINR(r.amount),
          statusText: r.status.toUpperCase(),
          statusTone: 'emerald',
          rightSecondary: r.frequency,
          subtitle: r.vendor,
        })}
        detailTitle={(r) => r.profileName}
        detailBadge={(r) => <StatusBadge status={r.status} />}
        renderDetail={(r) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-slate-400 block">Vendor</span>
                <strong className="text-slate-900">{r.vendor}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Frequency</span>
                <strong className="text-slate-900">{r.frequency}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Next Bill Date</span>
                <strong className="text-slate-900">{r.nextDate}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Amount</span>
                <strong className="text-[#18b277]">{formatINR(r.amount)}</strong>
              </div>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
