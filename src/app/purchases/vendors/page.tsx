'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function VendorsPage() {
  const { vendors, bills } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => vendors.find((v) => v.id === selectedId) || null,
    [selectedId, vendors]
  );

  const listView = (
    <>
      <PageHeader title="Vendors" subtitle="OEM instrumentation suppliers, GSTIN records & accounts payable" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Company Name</th>
                <th className="text-left px-4 py-3">Email &amp; Phone</th>
                <th className="text-left px-4 py-3">GSTIN</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Payables</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => setSelectedId(v.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{v.name}</td>
                  <td className="px-4 py-3 text-slate-700">{v.companyName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p>{v.email}</p>
                    <p className="text-slate-400">{v.phone}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{v.gstin}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">{formatINR(v.payables)}</td>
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
        onSelectItem={(v) => setSelectedId(v.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={vendors}
        getId={(v) => v.id}
        listTitle="All Vendors"
        mapItem={(v) => ({
          id: v.id,
          title: v.companyName,
          rightPrimary: formatINR(v.payables),
          statusText: v.status.toUpperCase(),
          statusTone: v.status === 'Active' ? 'emerald' : 'slate',
          rightSecondary: v.city,
          subtitle: v.name,
        })}
        detailTitle={(v) => v.companyName}
        detailBadge={(v) => <StatusBadge status={v.status} />}
        renderDetail={(v) => {
          const vendorBills = bills.filter((b) => b.vendorName === v.companyName);
          return (
            <div className="max-w-4xl space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Outstanding Payables</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">{formatINR(v.payables)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Unused Credits</p>
                  <p className="text-lg font-bold text-[#18b277] mt-1">{formatINR(v.unusedCredits)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">GSTIN</p>
                  <p className="text-sm font-mono font-bold text-slate-900 mt-1">{v.gstin}</p>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 shadow-2xs">
                <p>
                  <strong>Primary Contact:</strong> {v.name} · {v.email} · {v.phone}
                </p>
                <p>
                  <strong>City:</strong> {v.city}
                </p>
                <p className="pt-2 border-t border-slate-100 text-slate-500">
                  Linked Vendor Bills: <strong>{vendorBills.length}</strong>
                </p>
              </div>
            </div>
          );
        }}
      />
    </AppShell>
  );
}
