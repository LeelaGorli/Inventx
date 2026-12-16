'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, ListFilter, Plus, Receipt, ShoppingBag, ShoppingCart } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';

export default function PriceListsPage() {
  const { priceLists } = useAppStore();

  return (
    <AppShell>
      <PageHeader
        title="All Price Lists"
        extraButtons={
          <Link
            href="/items/price-lists/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New</span>
          </Link>
        }
      />

      <div className="p-6 space-y-8 max-w-5xl mx-auto">
        {priceLists.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Transaction Type</th>
                  <th className="text-left px-4 py-3">Price List Type</th>
                  <th className="text-left px-4 py-3">Percentage</th>
                  <th className="text-left px-4 py-3">Round Off To</th>
                  <th className="text-right px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {priceLists.map((pl) => (
                  <tr key={pl.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-blue-600">{pl.name}</td>
                    <td className="px-4 py-3 text-slate-700">{pl.transactionType}</td>
                    <td className="px-4 py-3 text-slate-600">{pl.priceListType}</td>
                    <td className="px-4 py-3 font-medium">
                      {pl.percentage}% {pl.adjustmentType}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{pl.roundOffTo}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={pl.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Zoho Books Hero + Life Cycle Flowchart (Matches Screenshot 6) */}
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4 shadow-2xs">
          <h2 className="text-xl font-semibold text-slate-900">
            Customize Your Item Pricing with Flexibility
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Create and manage multiple pricelists tailored to different customer segments.
          </p>
          <div className="pt-2">
            <Link
              href="/items/price-lists/new"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-bold tracking-wide uppercase shadow-xs"
            >
              Create Price List
            </Link>
          </div>
        </div>

        {/* Life cycle of Price Lists Flowchart */}
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 shadow-2xs">
          <h3 className="text-center text-sm font-semibold text-slate-700">Life cycle of Price Lists</h3>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-xs">
            <div className="px-4 py-2.5 rounded-md border border-slate-200 bg-slate-50 font-medium text-slate-800 inline-flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" /> Create Price List
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="px-3.5 py-2 rounded-md border border-slate-200 bg-white font-medium text-slate-800 inline-flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-blue-600" /> Sales Price List
                </div>
                <div className="space-y-2">
                  <div className="px-3 py-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] flex items-center gap-1.5">
                    <ListFilter className="w-3.5 h-3.5 text-slate-500" /> All Items
                  </div>
                  <div className="px-3 py-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] flex items-center gap-1.5">
                    <ListFilter className="w-3.5 h-3.5 text-slate-500" /> Individual Items
                  </div>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  Apply to Items &rarr;
                </span>
                <div className="px-3.5 py-2 rounded-md border border-emerald-200 bg-emerald-50 font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                  <Receipt className="w-4 h-4" /> Invoice
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="px-3.5 py-2 rounded-md border border-slate-200 bg-white font-medium text-slate-800 inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-blue-600" /> Purchase Price List
                </div>
                <div className="space-y-2">
                  <div className="px-3 py-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] flex items-center gap-1.5">
                    <ListFilter className="w-3.5 h-3.5 text-slate-500" /> All Items
                  </div>
                  <div className="px-3 py-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] flex items-center gap-1.5">
                    <ListFilter className="w-3.5 h-3.5 text-slate-500" /> Individual Items
                  </div>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  Apply to Items &rarr;
                </span>
                <div className="px-3.5 py-2 rounded-md border border-emerald-200 bg-emerald-50 font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                  <Receipt className="w-4 h-4" /> Bill
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
