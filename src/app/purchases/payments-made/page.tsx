'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { formatINR } from '@/lib/format';

export default function PaymentsMadePage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const payments = useMemo(
    () => [
    {
      id: 'pm-1',
      date: '05 Dec 2026',
      paymentNumber: 'PM-2026-044',
      vendorName: 'Lapp India Pvt Ltd',
      billNumber: 'BILL-LP-108',
      mode: 'NEFT',
      amount: 112400,
    },
  ],
    []
  );

  const selected = useMemo(() => payments.find((p) => p.id === selectedId) || null, [payments, selectedId]);

  const listView = (
    <>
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
                <tr
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{p.date}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{p.paymentNumber}</td>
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(p) => setSelectedId(p.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={payments}
        getId={(p) => p.id}
        listTitle="Payments Made"
        supportsPdfToggle
        defaultPdfView
        mapItem={(p) => ({
          id: p.id,
          title: p.paymentNumber,
          rightPrimary: formatINR(p.amount),
          statusText: p.mode,
          statusTone: 'emerald',
          rightSecondary: p.date,
          subtitle: `${p.vendorName} · ${p.billNumber}`,
        })}
        detailTitle={(p) => p.paymentNumber}
        renderDetail={(p, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel="PAID"
              ribbonTone="emerald"
              documentTitle="PAYMENT MADE"
              documentNumber={`Payment# ${p.paymentNumber}`}
              metaRows={[
                { label: 'Payment Date', value: p.date },
                { label: 'Mode', value: p.mode },
                { label: 'Bill #', value: p.billNumber },
              ]}
              leftBlockTitle="Paid To"
              leftBlockLines={[p.vendorName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 flex justify-between items-center">
                <span>Settlement for {p.billNumber}</span>
                <strong className="text-base text-[#18b277]">{formatINR(p.amount)}</strong>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-400 block">Payment #</span>
                  <strong className="text-slate-900">{p.paymentNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Vendor</span>
                  <strong className="text-slate-900">{p.vendorName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Bill #</span>
                  <strong className="font-mono text-slate-900">{p.billNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Amount</span>
                  <strong className="text-[#18b277]">{formatINR(p.amount)}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
