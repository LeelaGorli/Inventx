'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function NewCompositeItemPage() {
  const router = useRouter();
  const { items, compositeItems, addCompositeItem } = useAppStore();

  const [name, setName] = useState('');
  const [itemType, setItemType] = useState<'Assembly Item' | 'Kit Item'>('Assembly Item');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('Nos');
  const [category, setCategory] = useState('Instrumentation Assemblies');
  const [returnable, setReturnable] = useState(true);
  const [hsnCode, setHsnCode] = useState('90278090');
  const [taxPref, setTaxPref] = useState('Taxable');

  const [rows, setRows] = useState([
    {
      itemName: items[0]?.name || '',
      quantity: 1,
      sellingPrice: items[0]?.sellingPrice || 0,
      costPrice: items[0]?.purchasePrice || 0,
    },
  ]);

  const totalSelling = rows.reduce((s, r) => s + r.quantity * r.sellingPrice, 0);
  const totalCost = rows.reduce((s, r) => s + r.quantity * r.costPrice, 0);

  const handleSelectItem = (idx: number, itemName: string) => {
    const found = items.find((i) => i.name === itemName);
    setRows((prev) =>
      prev.map((r, i) =>
        i === idx
          ? {
              ...r,
              itemName,
              sellingPrice: found?.sellingPrice ?? r.sellingPrice,
              costPrice: found?.purchasePrice ?? r.costPrice,
            }
          : r
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCompositeItem({
      sku: sku.trim() || `NX-CMP-${10 + compositeItems.length}`,
      name: name.trim(),
      itemType,
      unit,
      category,
      hsnCode,
      returnable,
      components: rows.filter((r) => r.itemName),
      sellingPrice: totalSelling,
      stock: 1,
      status: 'Active',
    });
    router.push('/items/composite');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Composite Item</h1>
          <button
            type="button"
            onClick={() => router.push('/items/composite')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-6xl space-y-6 flex-1 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Name*</label>
                <div className="col-span-12 sm:col-span-9">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter composite item name"
                    className="w-full h-9 px-3 border border-blue-400 rounded-md focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-start gap-3">
                <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium pt-1">Item Type*</label>
                <div className="col-span-12 sm:col-span-9 space-y-2.5">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={itemType === 'Assembly Item'}
                      onChange={() => setItemType('Assembly Item')}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="font-semibold text-slate-800">Assembly Item</p>
                      <p className="text-[11px] text-slate-500">
                        A group of items combined together to be tracked and managed as a single item.
                      </p>
                    </div>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={itemType === 'Kit Item'}
                      onChange={() => setItemType('Kit Item')}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="font-semibold text-slate-800">Kit Item</p>
                      <p className="text-[11px] text-slate-500">
                        Individual items sold together as one kit.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">SKU</label>
                <div className="col-span-12 sm:col-span-9">
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Unit*</label>
                <div className="col-span-12 sm:col-span-9">
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Nos">Nos</option>
                    <option value="Kit">Kit</option>
                    <option value="Set">Set</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">Category</label>
                <div className="col-span-12 sm:col-span-9">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Instrumentation Assemblies">Instrumentation Assemblies</option>
                    <option value="Pneumatics">Pneumatics</option>
                    <option value="PLC Panels">PLC Panels</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-12 sm:col-span-3" />
                <div className="col-span-12 sm:col-span-9">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={returnable}
                      onChange={(e) => setReturnable(e.target.checked)}
                    />
                    <span>Returnable Item</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">HSN Code</label>
                <div className="col-span-12 sm:col-span-9">
                  <input
                    type="text"
                    value={hsnCode}
                    onChange={(e) => setHsnCode(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Tax Preference*</label>
                <div className="col-span-12 sm:col-span-9">
                  <select
                    value={taxPref}
                    onChange={(e) => setTaxPref(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Taxable">Taxable</option>
                    <option value="Non-Taxable">Non-Taxable</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center bg-slate-50/40">
                <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-600">Drag image(s) here or</p>
                <label className="text-blue-600 font-semibold hover:underline cursor-pointer">
                  Browse images
                  <input type="file" className="hidden" />
                </label>
                <p className="text-[10px] text-slate-400 mt-2">
                  You can add up to 15 images, each not exceeding 5 MB in size.
                </p>
              </div>
            </div>
          </div>

          {/* Associate Items Table matching Screenshot 5 */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-sm font-semibold text-rose-600">Associate Items*</h2>
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-2.5">Item Details</th>
                    <th className="text-right px-3 py-2.5 w-28">Quantity</th>
                    <th className="text-right px-3 py-2.5 w-32">Selling Price</th>
                    <th className="text-right px-3 py-2.5 w-32">Cost Price</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5">
                        <select
                          value={r.itemName}
                          onChange={(e) => handleSelectItem(idx, e.target.value)}
                          className="w-full h-8 px-2 border border-slate-200 rounded bg-white"
                        >
                          {items.map((it) => (
                            <option key={it.id} value={it.name}>
                              {it.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min={1}
                          value={r.quantity}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, quantity: Number(e.target.value) || 1 } : row
                              )
                            )
                          }
                          className="w-full h-8 px-2 text-right border border-slate-200 rounded"
                        />
                      </td>
                      <td className="p-2.5 text-right font-medium">{formatINR(r.sellingPrice * r.quantity)}</td>
                      <td className="p-2.5 text-right font-medium">{formatINR(r.costPrice * r.quantity)}</td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => rows.length > 1 && setRows((p) => p.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setRows((p) => [
                    ...p,
                    {
                      itemName: items[0]?.name || '',
                      quantity: 1,
                      sellingPrice: items[0]?.sellingPrice || 0,
                      costPrice: items[0]?.purchasePrice || 0,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Row
              </button>
              <div className="flex gap-6 font-semibold text-slate-800">
                <span>Total Selling: {formatINR(totalSelling)}</span>
                <span>Total Cost: {formatINR(totalCost)}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/items/composite')}
              className="px-5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
