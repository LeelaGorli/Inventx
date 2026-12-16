'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Layers, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function AssembliesPage() {
  const { assemblies } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(() => assemblies.find((a) => a.id === selectedId) || null, [assemblies, selectedId]);

  const listView = (
    <>
      <PageHeader
        title="All Assemblies"
        extraButtons={
          <Link
            href="/inventory/assemblies/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New</span>
          </Link>
        }
      />

      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        {assemblies.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Assembly #</th>
                  <th className="text-left px-4 py-3">Composite Item</th>
                  <th className="text-left px-4 py-3">Warehouse</th>
                  <th className="text-right px-4 py-3">Qty Assembled</th>
                  <th className="text-right px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assemblies.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => setSelectedId(a.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-600">{a.assembledDate}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{a.assemblyNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{a.compositeItemName}</td>
                    <td className="px-4 py-3 text-slate-600">{a.warehouse}</td>
                    <td className="px-4 py-3 text-right font-semibold">{a.quantity}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={a.status === 'Assembled' ? 'Completed' : 'Draft'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Hero Card matching Screenshot 8 */}
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3 shadow-2xs">
          <h2 className="text-xl font-semibold text-slate-900">Build Finished Goods from Components</h2>
          <p className="text-xs text-slate-500">
            Assemble items to make finished goods and track its activity.
          </p>
          <div className="pt-2">
            <Link
              href="/inventory/assemblies/new"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-bold uppercase tracking-wide shadow-xs"
            >
              Create Assembly
            </Link>
          </div>
        </div>

        {/* Life cycle of Assembly Flowchart */}
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 shadow-2xs">
          <h3 className="text-center text-sm font-semibold text-slate-700">Life cycle of Assembly</h3>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-[11px]">
            <div className="space-y-2 border border-slate-200 rounded-lg p-4 bg-slate-50/70">
              <p className="font-bold text-slate-500 uppercase text-[10px] mb-2">
                Composite Item (Assembly)
              </p>
              {[
                'SS316 Manifold Header',
                'pH Sensor Transmitter',
                'Tri-Clamp Diaphragm Valve',
                'FRLS Shielded Cable',
                'Assembling Cost',
              ].map((part) => (
                <div
                  key={part}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded flex items-center gap-2 text-slate-700"
                >
                  <Layers className="w-3 h-3 text-blue-500" /> {part}
                </div>
              ))}
            </div>

            <span className="text-slate-400 font-semibold">&rarr;</span>

            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/40 flex flex-col sm:flex-row items-center gap-5">
              <div className="px-4 py-2.5 bg-white border border-blue-200 rounded-md font-semibold text-slate-800 shadow-2xs">
                Finished Skid Assembly
              </div>
              <span className="text-[10px] uppercase tracking-wider text-emerald-700 font-bold">
                Create Assembly &rarr;
              </span>
              <div className="space-y-1.5">
                <p className="font-bold text-emerald-700 uppercase text-[10px]">Stock Increase</p>
                <div className="px-3 py-1 bg-white border border-emerald-200 rounded font-mono text-[10px]">
                  SKID-ASM-001 · #1
                </div>
                <div className="px-3 py-1 bg-white border border-emerald-200 rounded font-mono text-[10px]">
                  SKID-ASM-001 · #2
                </div>
                <div className="px-3 py-1 bg-white border border-emerald-200 rounded font-mono text-[10px]">
                  SKID-ASM-001 · #N
                </div>
              </div>
            </div>
          </div>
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
        items={assemblies}
        getId={(a) => a.id}
        listTitle="All Assemblies"
        newHref="/inventory/assemblies/new"
        mapItem={(a) => ({
          id: a.id,
          title: a.assemblyNumber,
          rightPrimary: `${a.quantity} Qty`,
          statusText: a.status.toUpperCase(),
          statusTone: a.status === 'Assembled' ? 'emerald' : 'slate',
          rightSecondary: a.assembledDate,
          subtitle: a.compositeItemName,
        })}
        detailTitle={(a) => `Assembly · ${a.assemblyNumber}`}
        detailBadge={(a) => <StatusBadge status={a.status === 'Assembled' ? 'Completed' : 'Draft'} />}
        renderDetail={(a) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-slate-400 block">Composite Item</span>
                <strong className="text-slate-900">{a.compositeItemName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Warehouse</span>
                <strong className="text-slate-900">{a.warehouse}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Quantity Assembled</span>
                <strong className="text-[#18b277]">{a.quantity}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Assembled Date</span>
                <strong className="text-slate-800">{a.assembledDate}</strong>
              </div>
              {a.projectName && (
                <div>
                  <span className="text-slate-400 block">Project</span>
                  <strong className="text-blue-600">{a.projectName}</strong>
                </div>
              )}
            </div>
            {a.description && (
              <div className="pt-3 border-t border-slate-100">
                <span className="text-slate-400 block mb-1">Notes</span>
                <p className="text-slate-700">{a.description}</p>
              </div>
            )}
          </div>
        )}
      />
    </AppShell>
  );
}
