'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function DeliveryChallansPage() {
  const { deliveryChallans } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => deliveryChallans.find((d) => d.id === selectedId) || null,
    [deliveryChallans, selectedId]
  );

  const listView = (
    <>
      <PageHeader
        title="Delivery Challans"
        subtitle="Track material dispatches including Extra Work New Delivery challans"
      />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Challan #</th>
                <th className="text-left px-4 py-3">Customer &amp; Project</th>
                <th className="text-left px-4 py-3">Challan Type</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveryChallans.map((dc) => (
                <tr
                  key={dc.id}
                  onClick={() => setSelectedId(dc.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{formatDate(dc.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{dc.challanNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{dc.customerName}</p>
                    {dc.projectName && <p className="text-[11px] text-slate-500">{dc.projectName}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-medium">
                      {dc.challanType}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={dc.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(dc.total)}</td>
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
        onSelectItem={(d) => setSelectedId(d.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={deliveryChallans}
        getId={(d) => d.id}
        listTitle="All Delivery Challans"
        supportsPdfToggle
        defaultPdfView
        mapItem={(d) => ({
          id: d.id,
          title: d.challanNumber,
          rightPrimary: formatINR(d.total),
          statusText: d.status.toUpperCase(),
          statusTone: d.status === 'Delivered' || d.status === 'Invoiced' ? 'emerald' : 'amber',
          rightSecondary: formatDate(d.date),
          subtitle: d.customerName,
        })}
        detailTitle={(d) => d.challanNumber}
        detailBadge={(d) => <StatusBadge status={d.status} />}
        renderDetail={(d, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={d.status}
              ribbonTone={d.status === 'Delivered' || d.status === 'Invoiced' ? 'emerald' : 'amber'}
              documentTitle="DELIVERY CHALLAN"
              documentNumber={`Challan# ${d.challanNumber}`}
              metaRows={[
                { label: 'Challan Date', value: formatDate(d.date) },
                { label: 'Challan Type', value: d.challanType },
                ...(d.projectName ? [{ label: 'Project', value: d.projectName }] : []),
              ]}
              leftBlockTitle="Deliver To"
              leftBlockLines={[d.customerName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 flex justify-between items-center">
                <span>Consignment Value ({d.challanType})</span>
                <strong className="text-base text-slate-900">{formatINR(d.total)}</strong>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block">Challan #</span>
                  <strong className="text-slate-900">{d.challanNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Type</span>
                  <strong className="text-slate-900">{d.challanType}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Total Value</span>
                  <strong className="text-[#18b277]">{formatINR(d.total)}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Customer</span>
                  <strong className="text-slate-900">{d.customerName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Date</span>
                  <strong className="text-slate-900">{formatDate(d.date)}</strong>
                </div>
              </div>
            </div>
          )
        }
      />
    </AppShell>
  );
}
