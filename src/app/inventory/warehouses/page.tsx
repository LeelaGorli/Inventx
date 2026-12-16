'use client';

import React, { useMemo, useState } from 'react';
import { MapPin, Warehouse } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function WarehousesPage() {
  const { items, currentUser } = useAppStore();
  const isFieldEngineer = currentUser?.role === 'field_engineer';
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const hubs = useMemo(
    () => [
      {
        name: 'Hyderabad Main Hub',
        city: 'Balanagar, Hyderabad, Telangana',
        manager: 'Suresh Reddy',
        primary: true,
      },
      {
        name: 'Bengaluru Depot',
        city: 'Peenya Phase II, Bengaluru, Karnataka',
        manager: 'Karthik Rao',
        primary: false,
      },
      {
        name: 'Service Division',
        city: 'Field Engineering Mobile Vans & Calibration Kits',
        manager: 'Rajesh Kumar',
        primary: false,
      },
    ],
    []
  );

  const selected = useMemo(
    () => hubs.find((h) => h.name === selectedName) || null,
    [hubs, selectedName]
  );

  const listView = (
    <>
      <PageHeader title="Warehouses" subtitle="Stock locations, regional depots & mobile field stock" />
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {hubs.map((hub) => {
          const hubItems = items.filter((i) => i.warehouse === hub.name);
          const value = hubItems.reduce((s, i) => s + i.stockOnHand * i.purchasePrice, 0);
          return (
            <div
              key={hub.name}
              onClick={() => setSelectedName(hub.name)}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-2xs hover:border-blue-300 transition cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#18b277] flex items-center justify-center">
                  <Warehouse className="w-5 h-5" />
                </div>
                <StatusBadge status="Active" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-blue-600 hover:underline">
                  {hub.name}
                  {hub.primary && (
                    <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
                      Primary
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> {hub.city}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between text-xs">
                <div>
                  <span className="text-slate-400 block">SKUs Assigned</span>
                  <strong className="text-slate-800">{hubItems.length} Items</strong>
                </div>
                {!isFieldEngineer && (
                  <div className="text-right">
                    <span className="text-slate-400 block">Stock Value</span>
                    <strong className="text-slate-900">{formatINR(value)}</strong>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(h) => setSelectedName(h.name)}
        onCloseDetail={() => setSelectedName(null)}
        items={hubs}
        getId={(h) => h.name}
        listTitle="All Warehouses"
        mapItem={(h) => {
          const count = items.filter((i) => i.warehouse === h.name).length;
          return {
            id: h.name,
            title: h.name,
            rightPrimary: `${count} SKUs`,
            statusText: h.primary ? 'PRIMARY HUB' : 'ACTIVE',
            statusTone: 'emerald',
            subtitle: h.city,
          };
        }}
        detailTitle={(h) => h.name}
        detailBadge={() => <StatusBadge status="Active" />}
        renderDetail={(hub) => {
          const hubItems = items.filter((i) => i.warehouse === hub.name);
          return (
            <div className="max-w-4xl space-y-4 text-xs">
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap justify-between gap-4 shadow-2xs">
                <div>
                  <p className="font-bold text-slate-900 text-sm">{hub.name}</p>
                  <p className="text-slate-500 mt-0.5">{hub.city}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Warehouse Manager</span>
                  <strong className="text-slate-800">{hub.manager}</strong>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-3 border-b border-slate-200 font-bold text-slate-700 uppercase text-[11px]">
                  Stocked Items ({hubItems.length})
                </div>
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-4 py-2.5">SKU</th>
                      <th className="text-left px-4 py-2.5">Item Name</th>
                      <th className="text-right px-4 py-2.5">Stock on Hand</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {hubItems.map((it) => (
                      <tr key={it.id}>
                        <td className="px-4 py-2.5 font-mono text-slate-600">{it.sku}</td>
                        <td className="px-4 py-2.5 font-medium text-slate-800">{it.name}</td>
                        <td className="px-4 py-2.5 text-right font-semibold">
                          {it.stockOnHand} {it.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }}
      />
    </AppShell>
  );
}
