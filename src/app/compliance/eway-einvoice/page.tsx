'use client';

import React, { useMemo, useState } from 'react';
import { QrCode, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function EWayEinvoicePage() {
  const { invoices, pushToast } = useAppStore();
  const [generatedIds, setGeneratedIds] = useState<string[]>(['inv-101', 'inv-104']);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => invoices.find((i) => i.id === selectedId) || null,
    [invoices, selectedId]
  );

  const listView = (
    <>
      <PageHeader
        title="e-Way Bills & e-Invoicing"
        subtitle="NIC IRP IRN generation & e-Way Bill dispatch tracking for GST Invoices"
      />
      <div className="p-5 space-y-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 text-xs text-emerald-900">
          <ShieldCheck className="w-5 h-5 text-[#18b277] shrink-0" />
          <div>
            <p className="font-bold">NIC e-Invoice &amp; e-Way Bill Portal Connected (GSTIN: 36AABCN8841L1Z4)</p>
            <p className="text-emerald-800 mt-0.5">
              Invoices above ₹50,000 or B2B Extra Work / New Delivery dispatches can generate IRN &amp; e-Way Bill numbers in 1 click.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Invoice #</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">IRN / e-Way Bill</th>
                <th className="text-right px-4 py-3">Total Value</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => {
                const hasIrn = generatedIds.includes(inv.id);
                return (
                  <tr
                    key={inv.id}
                    onClick={() => setSelectedId(inv.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-600">{formatDate(inv.date)}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{inv.customerName}</td>
                    <td className="px-4 py-3 text-xs">
                      {hasIrn ? (
                        <div className="inline-flex items-center gap-1.5 text-emerald-700 font-mono">
                          <QrCode className="w-3.5 h-3.5" />
                          IRN-{inv.invoiceNumber.slice(-4)}98A7F2 · EWB-36190441
                        </div>
                      ) : (
                        <StatusBadge status="Open" />
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(inv.total)}</td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      {!hasIrn ? (
                        <button
                          type="button"
                          onClick={() => {
                            setGeneratedIds((prev) => [...prev, inv.id]);
                            pushToast({
                              title: `IRN & e-Way Bill Generated for ${inv.invoiceNumber}`,
                              variant: 'success',
                            });
                          }}
                          className="px-2.5 py-1 rounded bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                        >
                          Generate IRN
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-700">Synced</span>
                      )}
                    </td>
                  </tr>
                );
              })}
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
        onSelectItem={(i) => setSelectedId(i.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={invoices}
        getId={(i) => i.id}
        listTitle="e-Invoicing & e-Way"
        mapItem={(i) => {
          const hasIrn = generatedIds.includes(i.id);
          return {
            id: i.id,
            title: i.invoiceNumber,
            rightPrimary: formatINR(i.total),
            statusText: hasIrn ? 'IRN SYNCED' : 'PENDING IRN',
            statusTone: hasIrn ? 'emerald' : 'amber',
            rightSecondary: formatDate(i.date),
            subtitle: i.customerName,
          };
        }}
        detailTitle={(i) => i.invoiceNumber}
        detailBadge={(i) => (
          <StatusBadge status={generatedIds.includes(i.id) ? 'Delivered' : 'Open'} />
        )}
        renderDetail={(i) => {
          const hasIrn = generatedIds.includes(i.id);
          return (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Invoice #</span>
                  <strong className="text-slate-900">{i.invoiceNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{i.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Total Value</span>
                  <strong className="text-[#18b277]">{formatINR(i.total)}</strong>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <span className="text-slate-400 block">IRN / e-Way Status</span>
                  <strong className="font-mono text-slate-800">
                    {hasIrn ? `IRN-${i.invoiceNumber.slice(-4)}98A7F2 · EWB-36190441` : 'Not Generated Yet'}
                  </strong>
                </div>
              </div>
            </div>
          );
        }}
      />
    </AppShell>
  );
}
