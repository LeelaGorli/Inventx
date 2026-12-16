'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function PurchaseOrdersPage() {
  const { purchaseOrders } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => purchaseOrders.find((p) => p.id === selectedId) || null,
    [purchaseOrders, selectedId]
  );

  const listView = (
    <>
      <PageHeader title="Purchase Orders" subtitle="Vendor procurement orders for instrumentation & valves" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Purchase Order #</th>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Expected Delivery</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseOrders.map((po) => (
                <tr
                  key={po.id}
                  onClick={() => setSelectedId(po.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{formatDate(po.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{po.poNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{po.vendorName}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(po.expectedDelivery)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={po.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(po.total)}</td>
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
        items={purchaseOrders}
        getId={(p) => p.id}
        listTitle="All Purchase Orders"
        supportsPdfToggle
        defaultPdfView
        mapItem={(p) => ({
          id: p.id,
          title: p.poNumber,
          rightPrimary: formatINR(p.total),
          statusText: p.status.toUpperCase(),
          statusTone: p.status === 'Billed' || p.status === 'Received' ? 'emerald' : 'sky',
          rightSecondary: formatDate(p.date),
          subtitle: p.vendorName,
        })}
        detailTitle={(p) => p.poNumber}
        detailBadge={(p) => <StatusBadge status={p.status} />}
        renderDetail={(po, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={po.status}
              ribbonTone={po.status === 'Billed' || po.status === 'Received' ? 'emerald' : 'sky'}
              documentTitle="PURCHASE ORDER"
              documentNumber={`PO# ${po.poNumber}`}
              metaRows={[
                { label: 'Order Date', value: formatDate(po.date) },
                { label: 'Expected Delivery', value: formatDate(po.expectedDelivery) },
              ]}
              leftBlockTitle="Vendor"
              leftBlockLines={[po.vendorName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 flex justify-between items-center">
                <span>Purchase Order Total (Incl. GST)</span>
                <strong className="text-base text-slate-900">{formatINR(po.total)}</strong>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">PO #</span>
                  <strong className="text-slate-900">{po.poNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Vendor</span>
                  <strong className="text-slate-900">{po.vendorName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Total</span>
                  <strong className="text-[#18b277]">{formatINR(po.total)}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
