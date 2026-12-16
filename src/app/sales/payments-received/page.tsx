'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function PaymentsReceivedPage() {
  const { paymentsReceived } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => paymentsReceived.find((p) => p.id === selectedId) || null,
    [paymentsReceived, selectedId]
  );

  const listView = (
    <>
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
                <tr
                  key={pay.id}
                  onClick={() => setSelectedId(pay.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{formatDate(pay.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{pay.paymentNumber}</td>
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(p) => setSelectedId(p.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={paymentsReceived}
        getId={(p) => p.id}
        listTitle="Payments Received"
        supportsPdfToggle
        defaultPdfView
        mapItem={(p) => ({
          id: p.id,
          title: p.paymentNumber,
          rightPrimary: formatINR(p.amount),
          statusText: p.mode,
          statusTone: 'emerald',
          rightSecondary: formatDate(p.date),
          subtitle: `${p.customerName} · ${p.invoiceNumber}`,
        })}
        detailTitle={(p) => p.paymentNumber}
        renderDetail={(p, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel="PAID"
              ribbonTone="emerald"
              documentTitle="PAYMENT RECEIPT"
              documentNumber={`Receipt# ${p.paymentNumber}`}
              metaRows={[
                { label: 'Payment Date', value: formatDate(p.date) },
                { label: 'Payment Mode', value: p.mode },
                { label: 'Reference#', value: p.reference },
              ]}
              leftBlockTitle="Received From"
              leftBlockLines={[p.customerName]}
            >
              <div className="border border-slate-200 rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-[#1e233a] text-white text-[11px]">
                    <tr>
                      <th className="text-left px-3 py-2">Invoice Number</th>
                      <th className="text-left px-3 py-2">Payment Date</th>
                      <th className="text-right px-3 py-2">Amount Paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-3 py-3 font-mono font-semibold text-blue-600">{p.invoiceNumber}</td>
                      <td className="px-3 py-3 text-slate-600">{formatDate(p.date)}</td>
                      <td className="px-3 py-3 text-right font-bold text-[#18b277]">{formatINR(p.amount)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Payment #</span>
                  <strong className="text-slate-900">{p.paymentNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Invoice #</span>
                  <strong className="font-mono text-blue-600">{p.invoiceNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Amount Received</span>
                  <strong className="text-[#18b277]">{formatINR(p.amount)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Mode</span>
                  <strong className="text-slate-800">{p.mode}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Reference</span>
                  <strong className="font-mono text-slate-800">{p.reference}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Date</span>
                  <strong className="text-slate-800">{formatDate(p.date)}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
