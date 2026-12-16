'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function CompositeItemsListPage() {
  const { compositeItems, currentUser } = useAppStore();
  const isFieldEngineer = currentUser?.role === 'field_engineer';
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => compositeItems.find((c) => c.id === selectedId) || null,
    [compositeItems, selectedId]
  );

  const listView = (
    <>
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
                {!isFieldEngineer && <th className="text-right px-4 py-3">Selling Price</th>}
                <th className="text-right px-4 py-3">Stock</th>
                <th className="text-right px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {compositeItems.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{c.sku}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{c.name}</td>
                  <td className="px-4 py-3 text-slate-700">{c.itemType}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {c.components.map((comp) => `${comp.itemName} (${comp.quantity})`).join(', ')}
                  </td>
                  {!isFieldEngineer && (
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(c.sellingPrice)}</td>
                  )}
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(c) => setSelectedId(c.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={compositeItems}
        getId={(c) => c.id}
        listTitle="Composite Items"
        newHref="/items/composite/new"
        mapItem={(c) => ({
          id: c.id,
          title: c.name,
          rightPrimary: isFieldEngineer ? `${c.stock} ${c.unit}` : formatINR(c.sellingPrice),
          statusText: c.itemType.toUpperCase(),
          statusTone: 'emerald',
          rightSecondary: `${c.stock} ${c.unit}`,
          subtitle: c.sku,
        })}
        detailTitle={(c) => c.name}
        detailBadge={(c) => <StatusBadge status={c.status} />}
        detailActions={(c) => (
          <Link
            href="/inventory/assemblies/new"
            className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66]"
          >
            Assemble {c.sku}
          </Link>
        )}
        renderDetail={(c) => (
          <div className="max-w-4xl space-y-5 text-xs">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-400 block">SKU</span>
                  <strong className="font-mono text-slate-900">{c.sku}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Item Type</span>
                  <strong className="text-slate-900">{c.itemType}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Stock</span>
                  <strong className="text-[#18b277]">
                    {c.stock} {c.unit}
                  </strong>
                </div>
                {!isFieldEngineer && (
                  <div>
                    <span className="text-slate-400 block">Selling Price</span>
                    <strong className="text-slate-900">{formatINR(c.sellingPrice)}</strong>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <h4 className="font-bold uppercase text-[11px] text-slate-400 mb-2">
                  Bill of Materials / Associated Components
                </h4>
                <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2">Component Item</th>
                      <th className="text-right px-3 py-2">Qty Required</th>
                      {!isFieldEngineer && <th className="text-right px-3 py-2">Cost Price</th>}
                      {!isFieldEngineer && <th className="text-right px-3 py-2">Selling Price</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {c.components.map((comp, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2.5 font-medium text-slate-800">{comp.itemName}</td>
                        <td className="px-3 py-2.5 text-right">{comp.quantity}</td>
                        {!isFieldEngineer && (
                          <td className="px-3 py-2.5 text-right">{formatINR(comp.costPrice)}</td>
                        )}
                        {!isFieldEngineer && (
                          <td className="px-3 py-2.5 text-right font-semibold">{formatINR(comp.sellingPrice)}</td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
