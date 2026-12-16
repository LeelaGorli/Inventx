'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, List, MoreVertical, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';

export default function PackagesPage() {
  const { packages } = useAppStore();
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const notShipped = packages.filter((p) => p.status === 'not_shipped');
  const shipped = packages.filter((p) => p.status === 'shipped');
  const delivered = packages.filter((p) => p.status === 'delivered');

  const selected = useMemo(
    () => packages.find((p) => p.id === selectedId) || null,
    [packages, selectedId]
  );

  const columns = [
    { title: 'Packages, Not Shipped', headerBg: 'bg-[#e3f2fd]', items: notShipped },
    { title: 'Shipped Packages', headerBg: 'bg-[#fff9db]', items: shipped },
    { title: 'Delivered Packages', headerBg: 'bg-[#e6f9ed]', items: delivered },
  ];

  const pkgStatusLabel = (s: string) =>
    s === 'delivered' ? 'Delivered' : s === 'shipped' ? 'In Progress' : 'Open';

  const listView = (
    <>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[17px] font-semibold text-slate-900">All Packages</h1>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="List View"
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              title="Kanban Board"
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'board' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
          <Link
            href="/inventory/packages/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> New
          </Link>
        </div>
      </div>

      <div className="p-5">
        {viewMode === 'board' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {columns.map((col) => (
              <div
                key={col.title}
                className="bg-[#f7f9fc] border border-slate-200 rounded-lg overflow-hidden min-h-[420px]"
              >
                <div className={`${col.headerBg} px-4 py-3 flex items-center justify-between border-b border-slate-200/70`}>
                  <h2 className="text-xs font-semibold text-slate-800">{col.title}</h2>
                  <span className="text-[11px] font-semibold text-slate-600">{col.items.length}</span>
                </div>

                <div className="p-3 space-y-2.5 max-h-[65vh] overflow-y-auto">
                  {col.items.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-10">No Records Found</p>
                  ) : (
                    col.items.map((pkg) => (
                      <div
                        key={pkg.id}
                        onClick={() => setSelectedId(pkg.id)}
                        className="bg-white border border-slate-200 rounded-md p-3.5 shadow-2xs hover:border-blue-300 transition cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              onClick={(e) => e.stopPropagation()}
                              className="mt-1 rounded border-slate-300"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-800 truncate">
                                {pkg.customerName}
                              </p>
                              <p className="text-[11px] mt-1">
                                <span className="text-blue-600 font-medium hover:underline">{pkg.packageSlip}</span>
                                <span className="text-slate-300 mx-1.5">|</span>
                                <span className="text-slate-600 font-mono">{pkg.salesOrderNumber}</span>
                              </p>
                              <p className="text-[11px] text-slate-500 mt-1">{pkg.date}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span className="text-xs font-bold text-slate-700">{pkg.itemCount}</span>
                            <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Package Slip#</th>
                  <th className="text-left px-4 py-3">Sales Order#</th>
                  <th className="text-left px-4 py-3">Customer Name</th>
                  <th className="text-right px-4 py-3">Items Qty</th>
                  <th className="text-right px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {packages.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-600">{p.date}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{p.packageSlip}</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.salesOrderNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{p.customerName}</td>
                    <td className="px-4 py-3 text-right font-semibold">{p.itemCount}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={pkgStatusLabel(p.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
        items={packages}
        getId={(p) => p.id}
        listTitle="All Packages"
        newHref="/inventory/packages/new"
        supportsPdfToggle
        defaultPdfView
        mapItem={(p) => ({
          id: p.id,
          title: p.packageSlip,
          rightPrimary: `${p.itemCount} items`,
          statusText: p.status.replace('_', ' ').toUpperCase(),
          statusTone: p.status === 'delivered' ? 'emerald' : p.status === 'shipped' ? 'amber' : 'sky',
          rightSecondary: p.date,
          subtitle: `${p.customerName} · ${p.salesOrderNumber}`,
        })}
        detailTitle={(p) => `Package Slip · ${p.packageSlip}`}
        detailBadge={(p) => <StatusBadge status={pkgStatusLabel(p.status)} />}
        detailActions={() => (
          <Link
            href="/inventory/shipments/new"
            className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66]"
          >
            Create Shipment
          </Link>
        )}
        renderDetail={(p, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={p.status.replace('_', ' ')}
              ribbonTone={p.status === 'delivered' ? 'emerald' : 'sky'}
              documentTitle="PACKAGE SLIP"
              documentNumber={`Package# ${p.packageSlip}`}
              metaRows={[
                { label: 'Package Date', value: p.date },
                { label: 'Sales Order#', value: p.salesOrderNumber },
                { label: 'Total Items', value: `${p.itemCount} Nos` },
              ]}
              leftBlockTitle="Ship To"
              leftBlockLines={[p.customerName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 space-y-1.5">
                <p>
                  <strong>Sales Order Reference:</strong> {p.salesOrderNumber}
                </p>
                <p>
                  <strong>Packed Quantity:</strong> {p.itemCount} unit(s) ready for dispatch
                </p>
                {p.notes && (
                  <p>
                    <strong>Notes:</strong> {p.notes}
                  </p>
                )}
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Package Slip#</span>
                  <strong className="text-slate-900">{p.packageSlip}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Sales Order#</span>
                  <strong className="font-mono text-slate-900">{p.salesOrderNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Date</span>
                  <strong className="text-slate-900">{p.date}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{p.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Items Count</span>
                  <strong className="text-[#18b277]">{p.itemCount}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
