'use client';

import React from 'react';
import { MapPin, Warehouse } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function WarehousesPage() {
  const { items } = useAppStore();

  const hubs = [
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
  ];

  return (
    <AppShell>
      <PageHeader title="Warehouses" subtitle="Stock locations, regional depots & mobile field stock" />
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {hubs.map((hub) => {
          const hubItems = items.filter((i) => i.warehouse === hub.name);
          const value = hubItems.reduce((s, i) => s + i.stockOnHand * i.purchasePrice, 0);
          return (
            <div key={hub.name} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-2xs">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#18b277] flex items-center justify-center">
                  <Warehouse className="w-5 h-5" />
                </div>
                <StatusBadge status="Active" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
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
                <div className="text-right">
                  <span className="text-slate-400 block">Stock Value</span>
                  <strong className="text-slate-900">{formatINR(value)}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
