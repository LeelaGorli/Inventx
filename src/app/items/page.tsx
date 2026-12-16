'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpDown,
  ImageIcon,
  LayoutGrid,
  List,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';
import { CatalogItem } from '@/types';

export default function ItemsPage() {
  const { items, addItem } = useAppStore();
  const [filter, setFilter] = useState('All Items');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeItem, setActiveItem] = useState<CatalogItem | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [type, setType] = useState<CatalogItem['type']>('Goods');
  const [unit, setUnit] = useState('Nos');
  const [hsnSac, setHsnSac] = useState('90278090');
  const [sellingPrice, setSellingPrice] = useState('12000');
  const [purchasePrice, setPurchasePrice] = useState('8500');
  const [gstPercent, setGstPercent] = useState('18');
  const [stockOnHand, setStockOnHand] = useState('10');
  const [description, setDescription] = useState('');

  const filtered = useMemo(() => {
    const base = items.filter((it) => {
      if (filter === 'Goods' && it.type !== 'Goods') return false;
      if (filter === 'Services' && it.type !== 'Service') return false;
      if (filter === 'Low Stock' && it.stockOnHand > it.reorderLevel) return false;
      const q = search.trim().toLowerCase();
      if (q) {
        return (
          it.name.toLowerCase().includes(q) ||
          it.sku.toLowerCase().includes(q) ||
          it.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return [...base].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [filter, items, search, sortAsc]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addItem({
      sku: sku.trim() || `NX-${Math.floor(100 + Math.random() * 900)}`,
      name: name.trim(),
      type,
      description: description.trim() || name.trim(),
      unit,
      hsnSac,
      sellingPrice: Number(sellingPrice) || 0,
      purchasePrice: Number(purchasePrice) || 0,
      gstPercent: Number(gstPercent) || 18,
      stockOnHand: Number(stockOnHand) || 0,
      reorderLevel: 5,
      warehouse: 'Hyderabad Main Hub',
      category: type === 'Service' ? 'Engineering Services' : 'Instrumentation',
      status: 'Active',
    });
    setName('');
    setSku('');
    setDescription('');
    setNewOpen(false);
  };

  return (
    <AppShell>
      {/* ZOHO BOOKS ITEMS HEADER BAR */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-[17px] font-semibold text-slate-800 bg-transparent pr-2 py-0.5 focus:outline-none cursor-pointer"
          >
            <option value="All Items">All Items</option>
            <option value="Goods">Goods</option>
            <option value="Services">Services</option>
            <option value="Low Stock">Low Stock Items</option>
          </select>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
            {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items or SKU..."
              className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md w-44 focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortAsc((s) => !s)}
            title="Sort by Name"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-600 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sortAsc ? 'A-Z' : 'Z-A'}</span>
          </button>

          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/items/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New</span>
          </Link>

          <button
            type="button"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-0 md:p-4">
        {viewMode === 'list' ? (
          <div className="bg-white border border-slate-200 md:rounded-lg shadow-2xs overflow-x-auto">
            <table className="w-full text-[13px] border-collapse min-w-[1020px]">
              <thead>
                <tr className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-4 pr-2 w-12 text-left">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-blue-500" />
                      <input
                        type="checkbox"
                        checked={filtered.length > 0 && selectedIds.length === filtered.length}
                        onChange={() =>
                          setSelectedIds(
                            selectedIds.length === filtered.length ? [] : filtered.map((i) => i.id)
                          )
                        }
                        className="rounded border-slate-300 cursor-pointer"
                      />
                    </div>
                  </th>
                  <th className="py-3 px-3 text-left w-64">
                    <button
                      type="button"
                      onClick={() => setSortAsc((s) => !s)}
                      className="inline-flex items-center gap-1 uppercase hover:text-slate-800 cursor-pointer"
                    >
                      Name <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 text-left">SKU</th>
                  <th className="py-3 px-3 text-left">Purchase Description</th>
                  <th className="py-3 px-3 text-right">Purchase Rate</th>
                  <th className="py-3 px-3 text-left">Description</th>
                  <th className="py-3 px-3 text-right">Selling Rate</th>
                  <th className="py-3 px-3 text-center">Usage Unit</th>
                  <th className="py-3 px-4 text-right">Stock on Hand</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 pl-4 pr-2 align-top">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                          )
                        }
                        className="rounded border-slate-300 cursor-pointer ml-5 mt-2"
                      />
                    </td>
                    <td className="py-3.5 px-3 align-top">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => setActiveItem(item)}
                            className="text-left font-medium text-blue-600 hover:underline cursor-pointer leading-snug"
                          >
                            {item.name}
                          </button>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            HSN: {item.hsnSac} · GST {item.gstPercent}%
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top font-mono text-xs text-slate-600">{item.sku}</td>
                    <td className="py-3.5 px-3 align-top text-xs text-slate-600 max-w-[220px]">
                      {item.description}
                    </td>
                    <td className="py-3.5 px-3 align-top text-right text-slate-800">
                      {formatINR(item.purchasePrice)}
                    </td>
                    <td className="py-3.5 px-3 align-top text-xs text-slate-600 max-w-[200px]">
                      {item.description}
                    </td>
                    <td className="py-3.5 px-3 align-top text-right font-semibold text-slate-900">
                      {formatINR(item.sellingPrice)}
                    </td>
                    <td className="py-3.5 px-3 align-top text-center text-slate-600">{item.unit}</td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <span
                        className={`font-semibold ${
                          item.stockOnHand <= item.reorderLevel ? 'text-rose-600' : 'text-slate-800'
                        }`}
                      >
                        {item.stockOnHand} {item.unit}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 px-4 md:px-0">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveItem(item)}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      <Package className="w-5 h-5" />
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="text-sm font-bold text-blue-600 mt-3">{item.name}</h3>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">{item.sku}</p>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">{item.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 block">Selling Rate</span>
                    <strong className="text-slate-900">{formatINR(item.sellingPrice)}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">Stock</span>
                    <strong className="text-slate-800">
                      {item.stockOnHand} {item.unit}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ITEM DETAIL DRAWER */}
      {activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 bg-[#1e233a] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">{activeItem.name}</h3>
                <p className="text-[11px] text-slate-300">
                  SKU: {activeItem.sku} · {activeItem.type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="p-1.5 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-5 overflow-y-auto text-xs flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">Selling Price</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {formatINR(activeItem.sellingPrice)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">Purchase Cost</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {formatINR(activeItem.purchasePrice)}
                  </p>
                </div>
              </div>
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <h4 className="font-bold uppercase text-[11px] text-slate-400">Item Specification</h4>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Category</span>
                  <span className="font-medium text-slate-800">{activeItem.category}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">HSN / SAC Code</span>
                  <span className="font-mono text-slate-800">{activeItem.hsnSac}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Tax Rate (GST)</span>
                  <span className="font-medium text-slate-800">{activeItem.gstPercent}%</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Primary Warehouse</span>
                  <span className="font-medium text-slate-800">{activeItem.warehouse}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Stock on Hand</span>
                  <span className="font-bold text-[#18b277]">
                    {activeItem.stockOnHand} {activeItem.unit}
                  </span>
                </div>
                <div className="pt-2">
                  <span className="text-slate-500 block mb-1">Description</span>
                  <p className="text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-200">
                    {activeItem.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEW ITEM MODAL */}
      {newOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">New Item</h3>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as CatalogItem['type'])}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Goods">Goods</option>
                    <option value="Service">Service</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SKU</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="NX-NEW-01"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Purchase Price (₹)</label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GST %</label>
                  <select
                    value={gstPercent}
                    onChange={(e) => setGstPercent(e.target.value)}
                    className="w-full h-9 px-2 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="28">28%</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">HSN/SAC</label>
                  <input
                    type="text"
                    value={hsnSac}
                    onChange={(e) => setHsnSac(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Opening Stock</label>
                  <input
                    type="number"
                    value={stockOnHand}
                    onChange={(e) => setStockOnHand(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
