'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function CreditNotesPage() {
  const { creditNotes } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => creditNotes.find((c) => c.id === selectedId) || null,
    [creditNotes, selectedId]
  );

  const listView = (
    <>
      <PageHeader title="Credit Notes" subtitle="Customer returns, GST credit adjustments & unused credit balances" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Credit Note #</th>
                <th className="text-left px-4 py-3">Customer Name</th>
                <th className="text-left px-4 py-3">Invoice #</th>
                <th className="text-left px-4 py-3">Reason</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {creditNotes.map((cn) => (
                <tr
                  key={cn.id}
                  onClick={() => setSelectedId(cn.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{formatDate(cn.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{cn.creditNoteNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{cn.customerName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{cn.invoiceNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{cn.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={cn.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(cn.amount)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(cn.balance)}</td>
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
        onSelectItem={(c) => setSelectedId(c.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={creditNotes}
        getId={(c) => c.id}
        listTitle="All Credit Notes"
        supportsPdfToggle
        defaultPdfView
        mapItem={(c) => ({
          id: c.id,
          title: c.creditNoteNumber,
          rightPrimary: formatINR(c.amount),
          statusText: c.status.toUpperCase(),
          statusTone: c.status === 'Open' ? 'amber' : 'emerald',
          rightSecondary: formatDate(c.date),
          subtitle: c.customerName,
        })}
        detailTitle={(c) => c.creditNoteNumber}
        detailBadge={(c) => <StatusBadge status={c.status} />}
        renderDetail={(cn, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={cn.status}
              ribbonTone={cn.status === 'Open' ? 'amber' : 'emerald'}
              documentTitle="CREDIT NOTE"
              documentNumber={`CreditNote# ${cn.creditNoteNumber}`}
              metaRows={[
                { label: 'Credit Date', value: formatDate(cn.date) },
                { label: 'Invoice#', value: cn.invoiceNumber },
                { label: 'Credits Remaining', value: formatINR(cn.balance) },
              ]}
              leftBlockTitle="Customer"
              leftBlockLines={[cn.customerName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 space-y-1.5">
                <p>
                  <strong>Reason:</strong> {cn.reason}
                </p>
                <p>
                  <strong>Credit Amount:</strong> {formatINR(cn.amount)} (Remaining: {formatINR(cn.balance)})
                </p>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-400 block">Credit Note #</span>
                  <strong className="text-slate-900">{cn.creditNoteNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Invoice #</span>
                  <strong className="font-mono text-blue-600">{cn.invoiceNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Amount</span>
                  <strong className="text-slate-900">{formatINR(cn.amount)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Balance</span>
                  <strong className="text-[#18b277]">{formatINR(cn.balance)}</strong>
                </div>
              </div>
              <p className="text-slate-600 pt-2 border-t border-slate-100">{cn.reason}</p>
            </div>
          )
        }
      />
    </AppShell>
  );
}
