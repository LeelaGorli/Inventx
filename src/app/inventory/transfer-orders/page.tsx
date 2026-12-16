'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { FileText, MoreHorizontal, Pencil, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';

export default function TransferOrdersPage() {
  const { transferOrders } = useAppStore();
  const [filter, setFilter] = useState('All Transfer Orders');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      transferOrders.filter((t) => {
        if (filter === 'Transferred' && t.status !== 'Transferred') return false;
        if (filter === 'Draft' && t.status !== 'Draft') return false;
        return true;
      }),
    [filter, transferOrders]
  );

  const selected = useMemo(
    () => transferOrders.find((t) => t.id === selectedId) || null,
    [selectedId, transferOrders]
  );

  const listView = (
    <>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Transfer Orders">All Transfer Orders</option>
          <option value="Transferred">Transferred</option>
          <option value="Draft">Draft</option>
        </select>
        <div className="flex items-center gap-2">
          <Link
            href="/inventory/transfer-orders/new"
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

      <div className="p-3 md:p-4">
        {/* Mobile Card List */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-1.5 cursor-pointer active:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-blue-600">{t.transferOrderNumber}</span>
                <span className="text-xs font-bold text-slate-900">
                  {t.quantity.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-slate-700">
                {t.sourceWarehouse} &rarr; {t.destinationWarehouse}
              </p>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                <span className="font-semibold text-emerald-600">{t.status}</span>
                <span className="text-slate-500">{t.date}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-slate-200 rounded-lg shadow-2xs overflow-x-auto">
          <table className="w-full text-[12.5px] min-w-[1160px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Transfer Order#</th>
                <th className="py-3 px-3 text-left">Reason</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-3 text-right">Quantity</th>
                <th className="py-3 px-3 text-left">Source Warehouse</th>
                <th className="py-3 px-3 text-left">Destination Warehouse</th>
                <th className="py-3 px-3 text-left">Created By</th>
                <th className="py-3 px-3 text-left">Created Time</th>
                <th className="py-3 px-3 text-left">Last Modified By</th>
                <th className="py-3 px-4 text-left">Last Modified Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{t.date}</td>
                  <td className="py-3.5 px-3 font-medium text-blue-600 hover:underline">
                    {t.transferOrderNumber}
                  </td>
                  <td className="py-3.5 px-3 text-slate-600">{t.reason}</td>
                  <td className="py-3.5 px-3">
                    <span className="text-[11px] font-medium text-emerald-600">{t.status}</span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-medium text-slate-900">
                    {t.quantity.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{t.sourceWarehouse}</td>
                  <td className="py-3.5 px-3 text-slate-700">{t.destinationWarehouse}</td>
                  <td className="py-3.5 px-3 text-slate-700">{t.createdBy}</td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{t.createdTime}</td>
                  <td className="py-3.5 px-3 text-slate-700">{t.lastModifiedBy}</td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{t.lastModifiedTime}</td>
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
        onSelectItem={(t) => setSelectedId(t.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(t) => t.id}
        listTitle="All Transfer Orders"
        filterOptions={['All Transfer Orders', 'Transferred', 'Draft']}
        selectedFilter={filter}
        onFilterChange={setFilter}
        newHref="/inventory/transfer-orders/new"
        supportsPdfToggle
        defaultPdfView
        mapItem={(t) => ({
          id: t.id,
          title: t.transferOrderNumber,
          rightPrimary: t.quantity.toLocaleString('en-IN'),
          statusText: t.status.toUpperCase(),
          statusTone: t.status === 'Transferred' ? 'emerald' : t.status === 'In Transit' ? 'sky' : 'slate',
          rightSecondary: t.date,
          subtitle: `${t.sourceWarehouse} → ${t.destinationWarehouse}`,
        })}
        detailTitle={(t) => t.transferOrderNumber}
        detailBadge={(t) => <StatusBadge status={t.status === 'Transferred' ? 'Completed' : t.status} />}
        detailActions={() => (
          <>
            <Link
              href="/inventory/transfer-orders/new"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium"
            >
              <Pencil className="w-3 h-3" /> Edit
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
            >
              <FileText className="w-3 h-3" /> PDF/Print
            </button>
          </>
        )}
        detailSubMeta={(t) => (
          <div className="flex flex-wrap items-center gap-5">
            <span>
              Submitted by: <strong className="text-slate-800">{t.createdBy}</strong>
            </span>
            <span>
              Approved by: <strong className="text-slate-800">{t.lastModifiedBy}</strong>
            </span>
            <span className="text-slate-400">Created: {t.createdTime}</span>
          </div>
        )}
        renderDetail={(t, isPdfView) =>
          isPdfView ? (
            <ZohoDocumentSheet
              ribbonLabel={t.status}
              ribbonTone={t.status === 'Transferred' ? 'emerald' : 'slate'}
              documentTitle="TRANSFER ORDER"
              documentNumber={`TransferOrder# ${t.transferOrderNumber}`}
              metaRows={[
                { label: 'Date', value: t.date },
                { label: 'Date of Transfer', value: t.date },
                { label: 'Created By', value: t.createdBy },
              ]}
              leftBlockTitle="Source Warehouse"
              leftBlockLines={[t.sourceWarehouse, 'Plot 14, Technocrat Industrial Estate, Hyderabad']}
              rightBlockTitle="Destination Warehouse"
              rightBlockLines={[t.destinationWarehouse, '#654, Mallik Reddy Nagar, Phase-2, Hyderabad']}
            >
              <div className="border border-slate-200 rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-[#1e233a] text-white text-[11px]">
                    <tr>
                      <th className="text-left px-3 py-2">#</th>
                      <th className="text-left px-3 py-2">Item &amp; Description</th>
                      <th className="text-left px-3 py-2">Reason</th>
                      <th className="text-right px-3 py-2">Transferred Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-3 py-3 text-slate-500">1</td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-800">Warehouse Stock Transfer Lot</p>
                        <p className="text-[11px] text-slate-500">
                          {t.sourceWarehouse} &rarr; {t.destinationWarehouse}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{t.reason || 'Inter-warehouse replenishment'}</td>
                      <td className="px-3 py-3 text-right font-bold text-slate-900">
                        {t.quantity.toLocaleString('en-IN')} Units
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Transfer Order #</span>
                  <strong className="text-slate-900">{t.transferOrderNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Transfer Date</span>
                  <strong className="text-slate-900">{t.date}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Quantity</span>
                  <strong className="text-[#18b277]">{t.quantity.toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Source Warehouse</span>
                  <strong className="text-slate-800">{t.sourceWarehouse}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Destination Warehouse</span>
                  <strong className="text-slate-800">{t.destinationWarehouse}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Reason</span>
                  <strong className="text-slate-800">{t.reason || 'Standard Transfer'}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
