'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Boxes, AlertTriangle, Warehouse } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function InventorySummaryPage() {
  const { items, currentUser } = useAppStore();
  const isFieldEngineer = currentUser?.role === 'field_engineer';
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const goods = useMemo(() => items.filter((i) => i.type === 'Goods'), [items]);
  const totalValuation = goods.reduce((s, i) => s + i.stockOnHand * i.purchasePrice, 0);
  const lowStock = goods.filter((i) => i.stockOnHand <= i.reorderLevel);
  const selected = useMemo(() => goods.find((g) => g.id === selectedId) || null, [goods, selectedId]);

  const listView = (
    <>
      <PageHeader
        title="Inventory Summary"
        subtitle="Multi-warehouse stock valuation, reorder alerts & field dispatch readiness"
      />
      <div className="p-5 space-y-5">
        <div className={`grid grid-cols-1 ${isFieldEngineer ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-4`}>
          {!isFieldEngineer && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#18b277] flex items-center justify-center">
                <Boxes className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Stock Valuation (Cost)</p>
                <p className="text-lg font-bold text-slate-900">{formatINR(totalValuation)}</p>
              </div>
            </div>
          )}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Active Warehouses</p>
              <p className="text-lg font-bold text-slate-900">2 Hubs (HYD · BLR)</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Items Near Reorder Point</p>
              <p className="text-lg font-bold text-amber-700">{lowStock.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">SKU</th>
                <th className="text-left px-4 py-3">Item Name</th>
                <th className="text-left px-4 py-3">Warehouse</th>
                <th className="text-right px-4 py-3">Stock on Hand</th>
                <th className="text-right px-4 py-3">Reorder Level</th>
                {!isFieldEngineer && <th className="text-right px-4 py-3">Stock Value</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {goods.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.sku}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{item.name}</td>
                  <td className="px-4 py-3 text-slate-600">{item.warehouse}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {item.stockOnHand} {item.unit}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    {item.reorderLevel} {item.unit}
                  </td>
                  {!isFieldEngineer && (
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      {formatINR(item.stockOnHand * item.purchasePrice)}
                    </td>
                  )}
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
        onSelectItem={(g) => setSelectedId(g.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={goods}
        getId={(g) => g.id}
        listTitle="Inventory Items"
        mapItem={(g) => ({
          id: g.id,
          title: g.name,
          rightPrimary: `${g.stockOnHand} ${g.unit}`,
          statusText: g.stockOnHand <= g.reorderLevel ? 'LOW STOCK' : 'IN STOCK',
          statusTone: g.stockOnHand <= g.reorderLevel ? 'rose' : 'emerald',
          rightSecondary: g.sku,
          subtitle: g.warehouse,
        })}
        detailTitle={(g) => g.name}
        detailBadge={(g) => (
          <StatusBadge status={g.stockOnHand <= g.reorderLevel ? 'Overdue' : 'Active'} />
        )}
        detailActions={() => (
          <Link
            href="/inventory/adjustments/new"
            className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66]"
          >
            New Stock Adjustment
          </Link>
        )}
        renderDetail={(g) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-slate-400 block">SKU</span>
                <strong className="font-mono text-slate-900">{g.sku}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Warehouse</span>
                <strong className="text-slate-900">{g.warehouse}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Stock on Hand</span>
                <strong className="text-[#18b277]">
                  {g.stockOnHand} {g.unit}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Reorder Level</span>
                <strong className="text-slate-900">
                  {g.reorderLevel} {g.unit}
                </strong>
              </div>
              {!isFieldEngineer && (
                <div>
                  <span className="text-slate-400 block">Stock Valuation</span>
                  <strong className="text-slate-900">{formatINR(g.stockOnHand * g.purchasePrice)}</strong>
                </div>
              )}
            </div>
            <div className="pt-3 border-t border-slate-100">
              <span className="text-slate-400 block mb-1">Description</span>
              <p className="text-slate-700">{g.description}</p>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
