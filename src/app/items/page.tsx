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
  Warehouse,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function ItemsPage() {
  const { items, currentUser } = useAppStore();
  const isFieldEngineer = currentUser?.role === 'field_engineer';

  const [filter, setFilter] = useState('All Items');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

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

  const activeItem = useMemo(
    () => items.find((i) => i.id === activeItemId) || null,
    [activeItemId, items]
  );

  const listView = (
    <>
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

          {!isFieldEngineer && (
            <Link
              href="/items/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New</span>
            </Link>
          )}

          <button
            type="button"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-3 md:p-4">
        {viewMode === 'list' ? (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-2.5">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveItemId(item.id)}
                  className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-1.5 cursor-pointer active:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-blue-600 line-clamp-2">{item.name}</p>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {item.sku} · HSN {item.hsnSac}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        item.stockOnHand <= item.reorderLevel ? 'text-rose-600' : 'text-slate-800'
                      }`}
                    >
                      {item.stockOnHand} {item.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>{item.warehouse}</span>
                    {!isFieldEngineer && (
                      <span className="font-bold text-slate-900">{formatINR(item.sellingPrice)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white border border-slate-200 rounded-lg shadow-2xs overflow-x-auto">
            <table className="w-full text-[13px] border-collapse min-w-[900px]">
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
                  <th className="py-3 px-3 text-left">Description</th>
                  {!isFieldEngineer && <th className="py-3 px-3 text-right">Purchase Rate</th>}
                  {!isFieldEngineer && <th className="py-3 px-3 text-right">Selling Rate</th>}
                  <th className="py-3 px-3 text-center">Usage Unit</th>
                  <th className="py-3 px-4 text-right">Stock on Hand</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setActiveItemId(item.id)}
                    className="hover:bg-slate-50/90 transition cursor-pointer group"
                  >
                    <td
                      className="py-3.5 pl-4 pr-2 align-top"
                      onClick={(e) => e.stopPropagation()}
                    >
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
                          <span className="text-left font-medium text-blue-600 group-hover:underline leading-snug">
                            {item.name}
                          </span>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            HSN: {item.hsnSac}{!isFieldEngineer ? ` · GST ${item.gstPercent}%` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top font-mono text-xs text-slate-600">{item.sku}</td>
                    <td className="py-3.5 px-3 align-top text-xs text-slate-600 max-w-[260px]">
                      {item.description}
                    </td>
                    {!isFieldEngineer && (
                      <td className="py-3.5 px-3 align-top text-right text-slate-800">
                        {formatINR(item.purchasePrice)}
                      </td>
                    )}
                    {!isFieldEngineer && (
                      <td className="py-3.5 px-3 align-top text-right font-semibold text-slate-900">
                        {formatINR(item.sellingPrice)}
                      </td>
                    )}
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
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 px-4 md:px-0">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveItemId(item.id)}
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
                  {!isFieldEngineer ? (
                    <div>
                      <span className="text-slate-400 block">Selling Rate</span>
                      <strong className="text-slate-900">{formatINR(item.sellingPrice)}</strong>
                    </div>
                  ) : (
                    <div>
                      <span className="text-slate-400 block">Type</span>
                      <strong className="text-slate-800">{item.type}</strong>
                    </div>
                  )}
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={activeItem}
        onSelectItem={(it) => setActiveItemId(it.id)}
        onCloseDetail={() => setActiveItemId(null)}
        items={filtered}
        getId={(it) => it.id}
        listTitle="All Items"
        filterOptions={['All Items', 'Goods', 'Services', 'Low Stock']}
        selectedFilter={filter}
        onFilterChange={setFilter}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search items..."
        newHref={!isFieldEngineer ? '/items/new' : undefined}
        mapItem={(it) => ({
          id: it.id,
          title: it.name,
          rightPrimary: isFieldEngineer ? `${it.stockOnHand} ${it.unit}` : formatINR(it.sellingPrice),
          statusText: it.stockOnHand <= it.reorderLevel ? 'LOW STOCK' : it.type.toUpperCase(),
          statusTone: it.stockOnHand <= it.reorderLevel ? 'rose' : 'emerald',
          rightSecondary: `${it.stockOnHand} ${it.unit}`,
          subtitle: `${it.sku} · ${it.warehouse}`,
        })}
        detailTitle={(it) => it.name}
        detailBadge={(it) => <StatusBadge status={it.status} />}
        detailActions={(it) => (
          <>
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-600 font-mono">
              SKU: {it.sku}
            </span>
            <Link
              href="/inventory/adjustments/new"
              className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66]"
            >
              Adjust Stock
            </Link>
          </>
        )}
        renderDetail={(it) => (
          <div className="max-w-4xl space-y-5 text-xs">
            {!isFieldEngineer && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <p className="text-slate-500">Selling Price</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">{formatINR(it.sellingPrice)}</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <p className="text-slate-500">Purchase Cost</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">{formatINR(it.purchasePrice)}</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <p className="text-slate-500">Stock on Hand</p>
                  <p className="text-lg font-bold text-[#18b277] mt-1">
                    {it.stockOnHand} {it.unit}
                  </p>
                </div>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-2xs">
              <div className="flex items-start gap-4 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                  <Package className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{it.name}</h3>
                  <p className="text-slate-500 mt-1">{it.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <h4 className="font-bold uppercase text-[11px] text-slate-400">Primary Details</h4>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Item Type</span>
                    <span className="font-medium text-slate-800">{it.type}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Unit</span>
                    <span className="font-medium text-slate-800">{it.unit}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Category</span>
                    <span className="font-medium text-slate-800">{it.category}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">HSN / SAC Code</span>
                    <span className="font-mono text-slate-800">{it.hsnSac}</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-bold uppercase text-[11px] text-slate-400">Stock &amp; Location</h4>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Primary Warehouse</span>
                    <span className="font-medium text-slate-800 inline-flex items-center gap-1">
                      <Warehouse className="w-3.5 h-3.5 text-slate-400" /> {it.warehouse}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Available Stock</span>
                    <span className="font-bold text-[#18b277]">
                      {it.stockOnHand} {it.unit}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Reorder Level</span>
                    <span className="font-medium text-slate-800">
                      {it.reorderLevel} {it.unit}
                    </span>
                  </div>
                  {!isFieldEngineer && (
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Tax Preference (GST)</span>
                      <span className="font-medium text-slate-800">{it.gstPercent}%</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
