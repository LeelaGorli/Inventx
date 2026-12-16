'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { CatalogItem } from '@/types';

export default function NewItemPage() {
  const router = useRouter();
  const { addItem } = useAppStore();

  const [name, setName] = useState('');
  const [type, setType] = useState<CatalogItem['type']>('Goods');
  const [category, setCategory] = useState('Instrumentation');
  const [brand, setBrand] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [hsnSac, setHsnSac] = useState('');
  const [taxPref, setTaxPref] = useState('Taxable');
  const [itemMode, setItemMode] = useState<'single' | 'variants'>('single');
  const [unit, setUnit] = useState('Nos');
  const [sku, setSku] = useState('');
  const [sellingPrice, setSellingPrice] = useState('0');
  const [purchasePrice, setPurchasePrice] = useState('0');
  const [description, setDescription] = useState('');
  const [purchaseDescription, setPurchaseDescription] = useState('');
  const [stockOnHand, setStockOnHand] = useState('0');
  const [frontImage, setFrontImage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addItem({
      sku: sku.trim() || `NX-${Math.floor(100 + Math.random() * 900)}`,
      name: name.trim(),
      type,
      description: description.trim() || purchaseDescription.trim() || name.trim(),
      unit,
      hsnSac: hsnSac.trim() || '84818030',
      sellingPrice: Number(sellingPrice) || 0,
      purchasePrice: Number(purchasePrice) || 0,
      gstPercent: taxPref === 'Taxable' ? 18 : 0,
      stockOnHand: Number(stockOnHand) || 0,
      reorderLevel: 5,
      warehouse: 'NexSys Warehouse',
      category,
      status: 'Active',
    });
    router.push('/items');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        {/* Zoho Top Title Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Item</h1>
          <button
            type="button"
            onClick={() => router.push('/items')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-6xl space-y-6 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Form Fields */}
            <div className="lg:col-span-7 space-y-4 text-xs">
              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Name*</label>
                <div className="col-span-12 sm:col-span-8">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter item name"
                    className="w-full h-9 px-3 border border-blue-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Type</label>
                <div className="col-span-12 sm:col-span-8 flex items-center gap-6">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={type === 'Goods'}
                      onChange={() => setType('Goods')}
                    />
                    <span>Goods</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={type === 'Service'}
                      onChange={() => setType('Service')}
                    />
                    <span>Service</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Category</label>
                <div className="col-span-12 sm:col-span-8">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Instrumentation">Instrumentation</option>
                    <option value="Cables & Accessories">Cables &amp; Accessories</option>
                    <option value="Valves & Fittings">Valves &amp; Fittings</option>
                    <option value="Pneumatics">Pneumatics</option>
                    <option value="Electrical Terminals">Electrical Terminals</option>
                    <option value="Engineering Services">Engineering Services</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Brand</label>
                <div className="col-span-12 sm:col-span-8">
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Select or Add Brand (e.g., Emerson, Siemens)"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Manufacturer</label>
                <div className="col-span-12 sm:col-span-8">
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="Select or Add Manufacturer"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">HSN Code</label>
                <div className="col-span-12 sm:col-span-8">
                  <input
                    type="text"
                    value={hsnSac}
                    onChange={(e) => setHsnSac(e.target.value)}
                    placeholder="Type to add or search (e.g., 85444999)"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Tax Preference*</label>
                <div className="col-span-12 sm:col-span-8">
                  <select
                    value={taxPref}
                    onChange={(e) => setTaxPref(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Taxable">Taxable (GST 18%)</option>
                    <option value="Non-Taxable">Non-Taxable</option>
                    <option value="Out of Scope">Out of Scope</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Image Upload Boxes matching Zoho Screenshot 4 */}
            <div className="lg:col-span-5">
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/40 grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-slate-600 mb-1">Front View</p>
                    <label className="h-20 border border-dashed border-slate-300 rounded-lg bg-white flex items-center justify-center text-slate-500 hover:border-[#18b277] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 mr-1.5" />
                      <span>{frontImage ? frontImage : 'Upload Front Image'}</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setFrontImage(e.target.files?.[0]?.name || 'front.jpg')}
                      />
                    </label>
                  </div>
                  <div>
                    <p className="font-medium text-slate-600 mb-1">Rear View</p>
                    <label className="h-20 border border-dashed border-slate-300 rounded-lg bg-white flex items-center justify-center text-slate-500 hover:border-[#18b277] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 mr-1.5" />
                      <span>Upload Rear Image</span>
                      <input type="file" className="hidden" />
                    </label>
                  </div>
                </div>
                <div>
                  <p className="font-medium text-slate-600 mb-1">Other Images</p>
                  <label className="h-[184px] border border-dashed border-slate-300 rounded-lg bg-white flex flex-col items-center justify-center p-3 text-center text-slate-500 hover:border-[#18b277] cursor-pointer">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
                      <Upload className="w-3.5 h-3.5" />
                    </div>
                    <p className="font-semibold text-slate-700">Drag &amp; Drop Images</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      You can add up to 15 images each not exceeding 5 MB.
                    </p>
                    <input type="file" className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Item Details Section */}
          <div className="pt-4 border-t border-slate-200 space-y-4 text-xs">
            <h2 className="text-sm font-semibold text-slate-800">Item Details</h2>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Item Type</label>
                <div className="col-span-12 sm:col-span-8 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setItemMode('single')}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                      itemMode === 'single'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Single Item
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemMode('variants')}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                      itemMode === 'variants'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Contains Variants
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Unit*</label>
                <div className="col-span-12 sm:col-span-8">
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Nos">Nos</option>
                    <option value="Mtrs">Mtrs</option>
                    <option value="Set">Set</option>
                    <option value="Lot">Lot</option>
                    <option value="Days">Days</option>
                    <option value="Kg">Kg</option>
                  </select>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">SKU</label>
                <div className="col-span-12 sm:col-span-8">
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g., NX-CBL-20"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sales & Purchase Information */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-8 text-xs">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-800">Sales Information</h3>
              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Selling Price*</label>
                <div className="col-span-12 sm:col-span-8 flex">
                  <span className="h-9 px-2.5 bg-slate-100 border border-r-0 border-slate-200 rounded-l-md flex items-center text-slate-600">
                    INR
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-r-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 items-start gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium pt-2">Description</label>
                <div className="col-span-12 sm:col-span-8">
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-800">Purchase &amp; Inventory Information</h3>
              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Cost Price*</label>
                <div className="col-span-12 sm:col-span-8 flex">
                  <span className="h-9 px-2.5 bg-slate-100 border border-r-0 border-slate-200 rounded-l-md flex items-center text-slate-600">
                    INR
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-r-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Opening Stock</label>
                <div className="col-span-12 sm:col-span-8">
                  <input
                    type="number"
                    value={stockOnHand}
                    onChange={(e) => setStockOnHand(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 items-start gap-3">
                <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium pt-2">Purchase Description</label>
                <div className="col-span-12 sm:col-span-8">
                  <textarea
                    rows={2}
                    value={purchaseDescription}
                    onChange={(e) => setPurchaseDescription(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/items')}
              className="px-5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
