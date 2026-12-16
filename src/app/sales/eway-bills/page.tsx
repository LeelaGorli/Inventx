'use client';

import React, { useMemo, useState } from 'react';
import { Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function SalesEwayBillsPage() {
  const { invoices, pushToast } = useAppStore();
  const [generated, setGenerated] = useState<string[]>(['inv-101', 'inv-104']);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => invoices.find((i) => i.id === selectedId) || null,
    [invoices, selectedId]
  );

  const listView = (
    <>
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
                  <tr
                    key={inv.id}
                    onClick={() => setSelectedId(inv.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-600">{formatDate(inv.date)}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">{inv.customerName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {isDone ? `EWB-36190${inv.invoiceNumber.slice(-3)}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={isDone ? 'Delivered' : 'Open'} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(inv.total)}</td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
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
        listTitle="e-Way Bills"
        mapItem={(i) => {
          const isDone = generated.includes(i.id);
          return {
            id: i.id,
            title: isDone ? `EWB-36190${i.invoiceNumber.slice(-3)}` : i.invoiceNumber,
            rightPrimary: formatINR(i.total),
            statusText: isDone ? 'GENERATED' : 'PENDING',
            statusTone: isDone ? 'emerald' : 'amber',
            rightSecondary: formatDate(i.date),
            subtitle: i.customerName,
          };
        }}
        detailTitle={(i) =>
          generated.includes(i.id)
            ? `EWB-36190${i.invoiceNumber.slice(-3)}`
            : `e-Way Bill · ${i.invoiceNumber}`
        }
        detailBadge={(i) => (
          <StatusBadge status={generated.includes(i.id) ? 'Delivered' : 'Open'} />
        )}
        detailActions={(i) =>
          !generated.includes(i.id) ? (
            <button
              type="button"
              onClick={() => {
                setGenerated((p) => [...p, i.id]);
                pushToast({ title: `e-Way Bill Generated for ${i.invoiceNumber}`, variant: 'success' });
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" /> Generate e-Way Bill
            </button>
          ) : null
        }
        renderDetail={(i) => {
          const isDone = generated.includes(i.id);
          return (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Transaction #</span>
                  <strong className="text-slate-900">{i.invoiceNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">e-Way Bill #</span>
                  <strong className="font-mono text-blue-600">
                    {isDone ? `EWB-36190${i.invoiceNumber.slice(-3)}` : 'Not Generated'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Consignment Value</span>
                  <strong className="text-[#18b277]">{formatINR(i.total)}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{i.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Document Date</span>
                  <strong className="text-slate-900">{formatDate(i.date)}</strong>
                </div>
              </div>
            </div>
          );
        }}
      />
    </AppShell>
  );
}
