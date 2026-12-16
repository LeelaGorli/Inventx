'use client';

import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function CompositeItemsListPage() {
  const { compositeItems } = useAppStore();

  return (
    <AppShell>
      <PageHeader
        title="Composite Items"
        subtitle="Bundled engineering skids, Assembly Items & Kit Items"
        extraButtons={
          <Link
            href="/items/composite/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New</span>
          </Link>
        }
      />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">SKU</th>
                <th className="text-left px-4 py-3">Composite Item Name</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Associated Items</th>
                <th className="text-right px-4 py-3">Selling Price</th>
                <th className="text-right px-4 py-3">Stock</th>
                <th className="text-right px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {compositeItems.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{c.sku}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{c.name}</td>
                  <td className="px-4 py-3 text-slate-700">{c.itemType}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {c.components.map((comp) => `${comp.itemName} (${comp.quantity})`).join(', ')}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(c.sellingPrice)}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {c.stock} {c.unit}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
