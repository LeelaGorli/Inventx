'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function ShipmentsPage() {
  const { shipments } = useAppStore();
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      shipments.filter((s) => {
        if (typeFilter === 'Delivered' && s.status !== 'DELIVERED') return false;
        return true;
      }),
    [shipments, typeFilter]
  );

  const selected = useMemo(
    () => shipments.find((s) => s.id === selectedId) || null,
    [selectedId, shipments]
  );

  const listView = (
    <>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All">All Shipments</option>
          <option value="Delivered">Delivered Shipments</option>
        </select>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-blue-600 font-medium">
            View EasyPost Usage <strong className="text-slate-900">easypost.</strong>
          </span>
          <Link
            href="/inventory/shipments/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> New
          </Link>
          <button
            type="button"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200 px-5 py-2 flex items-center gap-2 text-xs">
        <span className="text-slate-500">Filter By :</span>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-7 px-2 border border-slate-200 rounded bg-slate-50 text-slate-700"
        >
          <option value="All">Type: All</option>
          <option value="Delivered">Status: Delivered</option>
        </select>
      </div>

      <div className="p-0 md:p-4">
        <div className="bg-white border border-slate-200 md:rounded-lg shadow-2xs overflow-x-auto">
          <table className="w-full text-[12.5px] min-w-[980px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Shipment Order#</th>
                <th className="py-3 px-3 text-left">Customer Name</th>
                <th className="py-3 px-3 text-left">Sales Order#</th>
                <th className="py-3 px-3 text-left">Package#</th>
                <th className="py-3 px-3 text-left">Carrier</th>
                <th className="py-3 px-3 text-left">Tracking#</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-4 text-right">Shipping Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{s.date}</td>
                  <td className="py-3.5 px-3 font-medium text-blue-600 hover:underline">
                    {s.shipmentOrderNumber}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-800">{s.customerName}</td>
                  <td className="py-3.5 px-3 font-mono text-xs text-slate-700">{s.salesOrderNumber}</td>
                  <td className="py-3.5 px-3 font-mono text-xs text-slate-700">{s.packageNumber}</td>
                  <td className="py-3.5 px-3 text-xs text-slate-700 max-w-[260px]">{s.carrier}</td>
                  <td className="py-3.5 px-3 font-mono text-xs text-slate-600">{s.trackingNumber || '—'}</td>
                  <td className="py-3.5 px-3">
                    <span className="text-[11px] font-semibold text-emerald-600">{s.status}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-slate-900">
                    {formatINR(s.shippingRate)}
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
        onSelectItem={(s) => setSelectedId(s.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(s) => s.id}
        listTitle="All Shipments"
        filterOptions={['All', 'Delivered']}
        selectedFilter={typeFilter}
        onFilterChange={setTypeFilter}
        newHref="/inventory/shipments/new"
        supportsPdfToggle
        defaultPdfView
        mapItem={(s) => ({
          id: s.id,
          title: `SHP-${s.shipmentOrderNumber}`,
          rightPrimary: formatINR(s.shippingRate),
          statusText: s.status,
          statusTone: s.status === 'DELIVERED' ? 'emerald' : 'sky',
          rightSecondary: s.date,
          subtitle: s.customerName,
        })}
        detailTitle={(s) => `Shipment Order #${s.shipmentOrderNumber}`}
        detailBadge={(s) => <StatusBadge status={s.status === 'DELIVERED' ? 'Delivered' : 'In Progress'} />}
        renderDetail={(s, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={s.status}
              ribbonTone="emerald"
              documentTitle="SHIPMENT ORDER"
              documentNumber={`Shipment# ${s.shipmentOrderNumber}`}
              metaRows={[
                { label: 'Shipment Date', value: s.date },
                { label: 'Sales Order#', value: s.salesOrderNumber },
                { label: 'Package#', value: s.packageNumber },
                { label: 'Shipping Rate', value: formatINR(s.shippingRate) },
              ]}
              leftBlockTitle="Customer"
              leftBlockLines={[s.customerName]}
              rightBlockTitle="Carrier & Tracking"
              rightBlockLines={[s.carrier, `Tracking#: ${s.trackingNumber || 'Direct Site Delivery'}`]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50">
                <p>
                  <strong>Delivery Notes:</strong> {s.carrier}
                </p>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Shipment Order #</span>
                  <strong className="text-slate-900">{s.shipmentOrderNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Sales Order #</span>
                  <strong className="font-mono text-slate-900">{s.salesOrderNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Package #</span>
                  <strong className="font-mono text-slate-900">{s.packageNumber}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{s.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Shipping Rate</span>
                  <strong className="text-slate-900">{formatINR(s.shippingRate)}</strong>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <span className="text-slate-400 block mb-1">Carrier / Logistics</span>
                <p className="text-slate-700">{s.carrier}</p>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
