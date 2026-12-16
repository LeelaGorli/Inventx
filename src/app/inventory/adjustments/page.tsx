'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BarChart2, FileText, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate } from '@/lib/format';

export default function InventoryAdjustmentsFullPage() {
  const { adjustments } = useAppStore();
  const [typeFilter, setTypeFilter] = useState('All');
  const [periodFilter, setPeriodFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      adjustments.filter((a) => {
        if (typeFilter !== 'All' && a.type !== typeFilter) return false;
        return true;
      }),
    [adjustments, typeFilter]
  );

  const selected = useMemo(
    () => adjustments.find((a) => a.id === selectedId) || null,
    [adjustments, selectedId]
  );

  const listView = (
    <>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[17px] font-semibold text-slate-900">Inventory Adjustments</h1>
        <div className="flex items-center gap-3">
          <Link
            href="/reports"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline"
          >
            <BarChart2 className="w-3.5 h-3.5" /> FIFO Cost Lot Tracking Report
          </Link>
          <Link
            href="/inventory/adjustments/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> New
          </Link>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center gap-3 text-xs">
        <span className="text-slate-500 font-medium">Filter By :</span>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-7 px-2.5 border border-slate-200 rounded bg-slate-50 text-slate-700"
        >
          <option value="All">Type: All</option>
          <option value="Quantity">Type: Quantity</option>
          <option value="Value">Type: Value</option>
        </select>
        <select
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
          className="h-7 px-2.5 border border-slate-200 rounded bg-slate-50 text-slate-700"
        >
          <option value="All">Period: All</option>
          <option value="This Month">Period: This Month</option>
        </select>
      </div>

      <div className="p-0 md:p-4">
        <div className="bg-white border border-slate-200 md:rounded-lg shadow-2xs overflow-x-auto">
          <table className="w-full text-[12.5px] min-w-[1150px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Reason</th>
                <th className="py-3 px-3 text-left">Description</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-3 text-left">Reference Number</th>
                <th className="py-3 px-3 text-left">Type</th>
                <th className="py-3 px-3 text-left">Created By</th>
                <th className="py-3 px-3 text-left">Created Time</th>
                <th className="py-3 px-3 text-left">Last Modified By</th>
                <th className="py-3 px-3 text-left">Last Modified Time</th>
                <th className="py-3 px-4 text-left">Warehouse Name</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedId(row.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">{formatDate(row.date)}</td>
                  <td className="py-3.5 px-3 font-medium text-slate-800">{row.reason}</td>
                  <td className="py-3.5 px-3 text-slate-500">
                    {row.description ? <FileText className="w-3.5 h-3.5 inline text-slate-500" /> : ''}
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="text-[11px] font-semibold text-blue-600">{row.status}</span>
                  </td>
                  <td className="py-3.5 px-3 font-medium text-blue-600 hover:underline">
                    {row.referenceNumber}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{row.type}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.createdBy}</td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{row.createdTime}</td>
                  <td className="py-3.5 px-3 text-slate-700">{row.lastModifiedBy}</td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{row.lastModifiedTime}</td>
                  <td className="py-3.5 px-4 text-slate-700">{row.warehouseName}</td>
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
        onSelectItem={(a) => setSelectedId(a.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(a) => a.id}
        listTitle="Inventory Adjustments"
        filterOptions={['All', 'Quantity', 'Value']}
        selectedFilter={typeFilter}
        onFilterChange={setTypeFilter}
        newHref="/inventory/adjustments/new"
        supportsPdfToggle
        defaultPdfView
        mapItem={(a) => ({
          id: a.id,
          title: a.referenceNumber,
          rightPrimary: `${a.itemsCount} items`,
          statusText: a.status,
          statusTone: a.status === 'ADJUSTED' ? 'sky' : 'slate',
          rightSecondary: formatDate(a.date),
          subtitle: `${a.reason} · ${a.warehouseName}`,
        })}
        detailTitle={(a) => `Adjustment · ${a.referenceNumber}`}
        detailSubMeta={(a) => (
          <div className="flex flex-wrap gap-4">
            <span>
              Created by: <strong className="text-slate-800">{a.createdBy}</strong>
            </span>
            <span>Warehouse: <strong className="text-slate-800">{a.warehouseName}</strong></span>
            <span className="text-slate-400">{a.createdTime}</span>
          </div>
        )}
        renderDetail={(a, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={a.status}
              ribbonTone="sky"
              documentTitle="INVENTORY ADJUSTMENT"
              documentNumber={`Ref# ${a.referenceNumber}`}
              metaRows={[
                { label: 'Date', value: formatDate(a.date) },
                { label: 'Mode', value: a.mode },
                { label: 'Reason', value: a.reason },
                { label: 'Created By', value: a.createdBy },
              ]}
              leftBlockTitle="Warehouse"
              leftBlockLines={[a.warehouseName, 'Hyderabad Logistics Hub']}
            >
              <div className="border border-slate-200 rounded p-4 text-xs space-y-2 bg-slate-50">
                <p>
                  <strong>Adjustment Type:</strong> {a.type}
                </p>
                <p>
                  <strong>Items Adjusted:</strong> {a.itemsCount} SKU line(s)
                </p>
                <p>
                  <strong>Description:</strong> {a.description || a.reason}
                </p>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Reference #</span>
                  <strong className="text-slate-900">{a.referenceNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Mode</span>
                  <strong className="text-slate-900">{a.mode}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Items Adjusted</span>
                  <strong className="text-[#18b277]">{a.itemsCount}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Reason</span>
                  <strong className="text-slate-800">{a.reason}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Warehouse</span>
                  <strong className="text-slate-800">{a.warehouseName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Last Modified</span>
                  <strong className="text-slate-800">{a.lastModifiedTime}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
