'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function QuotesPage() {
  const { quotes, convertQuoteToInvoice, currentUser } = useAppStore();
  const [filter, setFilter] = useState('All Quotes');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      quotes.filter((q) => {
        if (filter === 'Accepted' && q.status !== 'Accepted') return false;
        if (filter === 'Draft' && q.status !== 'Draft') return false;
        return true;
      }),
    [filter, quotes]
  );

  const selected = useMemo(
    () => quotes.find((q) => q.id === selectedId) || null,
    [quotes, selectedId]
  );

  const listView = (
    <>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Quotes">All Quotes</option>
          <option value="Accepted">Accepted</option>
          <option value="Draft">Draft</option>
        </select>

        <div className="flex items-center gap-2">
          {currentUser?.role !== 'customer' && (
            <Link
              href="/sales/quotes/new"
              className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> New
            </Link>
          )}
          <button
            type="button"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-3 md:p-4">
        {/* Mobile Card List */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((q) => (
            <div
              key={q.id}
              onClick={() => setSelectedId(q.id)}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-1.5 cursor-pointer active:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-blue-600">{q.quoteNumber}</span>
                <StatusBadge status={q.status} />
              </div>
              <p className="text-xs font-medium text-slate-800 truncate">{q.customerName}</p>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-slate-500">{formatDate(q.date)}</span>
                <span className="font-bold text-slate-900">{formatINR(q.total)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-slate-200 rounded-lg shadow-2xs overflow-x-auto">
          <table className="w-full text-[12.5px] min-w-[820px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Quote Number</th>
                <th className="py-3 px-3 text-left">Reference Number</th>
                <th className="py-3 px-3 text-left">Customer Name</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((q) => (
                <tr
                  key={q.id}
                  onClick={() => setSelectedId(q.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-600">{formatDate(q.date)}</td>
                  <td className="py-3.5 px-3 font-medium text-blue-600 hover:underline">{q.quoteNumber}</td>
                  <td className="py-3.5 px-3 text-slate-600">{q.reference}</td>
                  <td className="py-3.5 px-3 font-medium text-slate-800">{q.customerName}</td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold text-slate-900">
                    {formatINR(q.total)}
                  </td>
                  <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    {q.status !== 'Invoiced' && currentUser?.role === 'finance' && (
                      <button
                        type="button"
                        onClick={() => convertQuoteToInvoice(q.id)}
                        className="px-2.5 py-1 rounded bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                      >
                        Convert to Invoice
                      </button>
                    )}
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
        onSelectItem={(q) => setSelectedId(q.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(q) => q.id}
        listTitle="All Quotes"
        filterOptions={['All Quotes', 'Accepted', 'Draft']}
        selectedFilter={filter}
        onFilterChange={setFilter}
        newHref={currentUser?.role !== 'customer' ? '/sales/quotes/new' : undefined}
        supportsPdfToggle
        defaultPdfView
        mapItem={(q) => ({
          id: q.id,
          title: q.quoteNumber,
          rightPrimary: formatINR(q.total),
          statusText: q.status.toUpperCase(),
          statusTone:
            q.status === 'Accepted' || q.status === 'Invoiced'
              ? 'emerald'
              : q.status === 'Declined'
              ? 'rose'
              : 'amber',
          rightSecondary: formatDate(q.date),
          subtitle: q.customerName,
        })}
        detailTitle={(q) => q.quoteNumber}
        detailBadge={(q) => <StatusBadge status={q.status} />}
        detailActions={(q) =>
          q.status !== 'Invoiced' && currentUser?.role === 'finance' ? (
            <button
              type="button"
              onClick={() => convertQuoteToInvoice(q.id)}
              className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
            >
              Convert to Invoice
            </button>
          ) : null
        }
        renderDetail={(q, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={q.status}
              ribbonTone={q.status === 'Accepted' || q.status === 'Invoiced' ? 'emerald' : 'amber'}
              documentTitle="QUOTE"
              documentNumber={`Quote# ${q.quoteNumber}`}
              metaRows={[
                { label: 'Quote Date', value: formatDate(q.date) },
                { label: 'Expiry Date', value: formatDate(q.expiryDate) },
                { label: 'Reference#', value: q.reference || '—' },
              ]}
              leftBlockTitle="Quote To"
              leftBlockLines={[q.customerName]}
            >
              <div className="border border-slate-200 rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-[#1e233a] text-white text-[11px]">
                    <tr>
                      <th className="text-left px-3 py-2">#</th>
                      <th className="text-left px-3 py-2">Item &amp; Description</th>
                      <th className="text-right px-3 py-2">Qty</th>
                      <th className="text-right px-3 py-2">Rate</th>
                      <th className="text-right px-3 py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {q.items.length > 0 ? (
                      q.items.map((it, idx) => (
                        <tr key={it.id}>
                          <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                          <td className="px-3 py-2.5">
                            <p className="font-semibold text-slate-800">{it.name}</p>
                            <p className="text-[11px] text-slate-500">{it.description}</p>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {it.quantity} {it.unit}
                          </td>
                          <td className="px-3 py-2.5 text-right">{formatINR(it.rate)}</td>
                          <td className="px-3 py-2.5 text-right font-semibold">{formatINR(it.amount)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="px-3 py-3 text-slate-500">1</td>
                        <td className="px-3 py-3 font-medium text-slate-800">{q.reference || 'Quoted Scope'}</td>
                        <td className="px-3 py-3 text-right">1 Lot</td>
                        <td className="px-3 py-3 text-right">{formatINR(q.total)}</td>
                        <td className="px-3 py-3 text-right font-semibold">{formatINR(q.total)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end mt-4 text-sm font-bold text-slate-900">
                Total: {formatINR(q.total)}
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-400 block">Quote #</span>
                  <strong className="text-slate-900">{q.quoteNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{q.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Expiry Date</span>
                  <strong className="text-slate-900">{formatDate(q.expiryDate)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Total Amount</span>
                  <strong className="text-[#18b277]">{formatINR(q.total)}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
