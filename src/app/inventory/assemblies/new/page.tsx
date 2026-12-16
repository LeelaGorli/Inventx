'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewAssemblyPage() {
  const router = useRouter();
  const { compositeItems, projects, assemblies, addAssembly } = useAppStore();

  const [compositeName, setCompositeName] = useState(compositeItems[0]?.name || '');
  const [assemblyNumber, setAssemblyNumber] = useState(() => `ASM-2026-00${assemblies.length + 11}`);
  const [description, setDescription] = useState('');
  const [assembledDate, setAssembledDate] = useState(new Date().toISOString().slice(0, 10));
  const [quantity, setQuantity] = useState('1');
  const [warehouse, setWarehouse] = useState('NexSys Warehouse');
  const [projectName, setProjectName] = useState(projects[0]?.name || '');

  const selectedComposite = compositeItems.find((c) => c.name === compositeName);

  const handleSave = (status: 'Assembled' | 'Draft') => {
    addAssembly({
      assemblyNumber,
      compositeItemName: compositeName || 'Custom Skid Assembly',
      description,
      assembledDate,
      quantity: Number(quantity) || 1,
      warehouse,
      projectName,
      status,
    });
    router.push('/inventory/assemblies');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Assembly</h1>
          <button
            type="button"
            onClick={() => router.push('/inventory/assemblies')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-w-4xl space-y-5 text-xs flex-1">
          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Composite Item*</label>
            <div className="col-span-6">
              <select
                value={compositeName}
                onChange={(e) => setCompositeName(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                {compositeItems.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Assembly#*</label>
            <div className="col-span-6">
              <input
                type="text"
                value={assemblyNumber}
                onChange={(e) => setAssemblyNumber(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-start gap-3">
            <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium pt-2">Description</label>
            <div className="col-span-6">
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Assembled Date*</label>
            <div className="col-span-6">
              <input
                type="date"
                value={assembledDate}
                onChange={(e) => setAssembledDate(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Quantity to Assemble*</label>
            <div className="col-span-6">
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Warehouse Name*</label>
            <div className="col-span-6">
              <select
                value={warehouse}
                onChange={(e) => setWarehouse(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                <option value="NexSys Warehouse">NexSys Warehouse</option>
                <option value="Hyderabad Main Hub">Hyderabad Main Hub</option>
                <option value="Bengaluru Depot">Bengaluru Depot</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">Project</label>
            <div className="col-span-6">
              <select
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Associated Items Table */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h3 className="text-sm font-semibold text-rose-600">Associated Items*</h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-2">Item Details</th>
                    <th className="text-right px-3 py-2">Quantity Required</th>
                    <th className="text-right px-3 py-2">Total Qty Required</th>
                    <th className="text-right px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedComposite?.components.map((comp, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2.5 font-medium text-slate-800">{comp.itemName}</td>
                      <td className="px-3 py-2.5 text-right">{comp.quantity}</td>
                      <td className="px-3 py-2.5 text-right font-semibold">
                        {comp.quantity * (Number(quantity) || 1)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-emerald-700 font-medium">In Stock</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave('Draft')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('Assembled')}
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Assemble
            </button>
            <button
              type="button"
              onClick={() => router.push('/inventory/assemblies')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
