'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function SalesOrdersPage() {
  const { salesOrders } = useAppStore();
  const [filter, setFilter] = useState('All Sales Orders');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      salesOrders.filter((so) => {
        if (filter === 'Pending Approval' && so.status !== 'PENDING APPROVAL') return false;
        if (filter === 'Approved' && so.status !== 'APPROVED') return false;
        if (filter === 'Draft' && so.status !== 'DRAFT') return false;
        return true;
      }),
    [filter, salesOrders]
  );

  const selected = useMemo(
    () => salesOrders.find((so) => so.id === selectedId) || null,
    [salesOrders, selectedId]
  );

  const listView = (
    <>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Sales Orders">All Sales Orders</option>
          <option value="Pending Approval">Pending Approval</option>
          <option value="Approved">Approved</option>
          <option value="Draft">Draft</option>
        </select>

        <div className="flex items-center gap-2">
          <Link
            href="/sales/sales-orders/new"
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
          {filtered.map((so) => (
            <div
              key={so.id}
              onClick={() => setSelectedId(so.id)}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-1.5 cursor-pointer active:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-blue-600">{so.orderNumber}</span>
                <span className="text-xs font-bold text-slate-900">{formatINR(so.total)}</span>
              </div>
              <p className="text-xs font-medium text-slate-800 truncate">{so.customerName}</p>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                <span className="font-semibold text-sky-700">{so.status}</span>
                <span className="text-slate-500">{formatDate(so.date)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-slate-200 rounded-lg shadow-2xs overflow-x-auto">
          <table className="w-full text-[12.5px] min-w-[1060px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Sales Order#</th>
                <th className="py-3 px-3 text-left">Reference#</th>
                <th className="py-3 px-3 text-left">Customer Name</th>
                <th className="py-3 px-3 text-left">Order Status</th>
                <th className="py-3 px-2 text-center">Invoiced</th>
                <th className="py-3 px-2 text-center">Payment</th>
                <th className="py-3 px-2 text-center">Packed</th>
                <th className="py-3 px-2 text-center">Shipped</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((so) => {
                const statusColor =
                  so.status === 'PENDING APPROVAL'
                    ? 'text-orange-600'
                    : so.status === 'APPROVED' || so.status === 'Confirmed'
                    ? 'text-sky-600'
                    : 'text-slate-500';
                return (
                  <tr
                    key={so.id}
                    onClick={() => setSelectedId(so.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className="rounded border-slate-300" />
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{formatDate(so.date)}</td>
                    <td className="py-3.5 px-3 font-medium text-blue-600 hover:underline">{so.orderNumber}</td>
                    <td className="py-3.5 px-3 text-slate-600 font-mono text-xs">
                      {so.referenceNumber || ''}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-800 max-w-[230px]">
                      {so.customerName}
                    </td>
                    <td className={`py-3.5 px-3 text-[11px] font-semibold ${statusColor}`}>
                      {so.status}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                      {formatINR(so.total)}
                    </td>
                  </tr>
                );
              })}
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
        onSelectItem={(so) => setSelectedId(so.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(so) => so.id}
        listTitle="All Sales Orders"
        filterOptions={['All Sales Orders', 'Pending Approval', 'Approved', 'Draft']}
        selectedFilter={filter}
        onFilterChange={setFilter}
        newHref="/sales/sales-orders/new"
        supportsPdfToggle
        defaultPdfView
        mapItem={(so) => ({
          id: so.id,
          title: so.orderNumber,
          rightPrimary: formatINR(so.total),
          statusText: so.status,
          statusTone:
            so.status === 'APPROVED' || so.status === 'Confirmed' || so.status === 'Invoiced'
              ? 'emerald'
              : so.status === 'PENDING APPROVAL'
              ? 'amber'
              : 'slate',
          rightSecondary: formatDate(so.date),
          subtitle: so.customerName,
        })}
        detailTitle={(so) => so.orderNumber}
        detailBadge={(so) => <StatusBadge status={so.status === 'APPROVED' ? 'Approved' : so.status} />}
        detailActions={() => (
          <Link
            href="/inventory/packages/new"
            className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66]"
          >
            Create Package
          </Link>
        )}
        renderDetail={(so, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={so.status}
              ribbonTone={so.status === 'APPROVED' || so.status === 'Confirmed' ? 'emerald' : 'amber'}
              documentTitle="SALES ORDER"
              documentNumber={`SalesOrder# ${so.orderNumber}`}
              metaRows={[
                { label: 'Order Date', value: formatDate(so.date) },
                { label: 'Shipment Date', value: formatDate(so.shipmentDate) },
                { label: 'Reference#', value: so.referenceNumber || '—' },
              ]}
              leftBlockTitle="Customer"
              leftBlockLines={[so.customerName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 flex justify-between items-center">
                <span>Sales Order Total Value (Incl. GST)</span>
                <strong className="text-base text-slate-900">{formatINR(so.total)}</strong>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Sales Order #</span>
                  <strong className="text-slate-900">{so.orderNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{so.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Order Total</span>
                  <strong className="text-[#18b277]">{formatINR(so.total)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Order Date</span>
                  <strong className="text-slate-800">{formatDate(so.date)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Expected Shipment</span>
                  <strong className="text-slate-800">{formatDate(so.shipmentDate)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Reference #</span>
                  <strong className="font-mono text-slate-800">{so.referenceNumber || '—'}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
