'use client';

import React from 'react';
import { Boxes, AlertTriangle, Warehouse } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function InventorySummaryPage() {
  const { items } = useAppStore();

  const goods = items.filter((i) => i.type === 'Goods');
  const totalValuation = goods.reduce((s, i) => s + i.stockOnHand * i.purchasePrice, 0);
  const lowStock = goods.filter((i) => i.stockOnHand <= i.reorderLevel);

  return (
    <AppShell>
      <PageHeader
        title="Inventory Summary"
        subtitle="Multi-warehouse stock valuation, reorder alerts & field dispatch readiness"
      />
      <div className="p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#18b277] flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Stock Valuation (Cost)</p>
              <p className="text-lg font-bold text-slate-900">{formatINR(totalValuation)}</p>
            </div>
          </div>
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
                <th className="text-right px-4 py-3">Stock Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {goods.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.sku}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{item.name}</td>
                  <td className="px-4 py-3 text-slate-600">{item.warehouse}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {item.stockOnHand} {item.unit}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    {item.reorderLevel} {item.unit}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    {formatINR(item.stockOnHand * item.purchasePrice)}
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
