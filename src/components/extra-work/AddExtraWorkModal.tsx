'use client';

import React, { useMemo, useState } from 'react';
import { Hammer, MapPin, Paperclip, Plus, Trash2, X } from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { calculateGstTotals, formatINR } from '@/lib/format';
import { ExtraWorkItem, WorkChangeType } from '@/types';

interface AddExtraWorkModalProps {
  open: boolean;
  onClose: () => void;
  defaultProjectId?: string;
}

export function AddExtraWorkModal({ open, onClose, defaultProjectId }: AddExtraWorkModalProps) {
  const { projects, items, currentUser, submitExtraWorkRequest } = useAppStore();
  const isFieldEngineer = !currentUser || currentUser.role === 'field_engineer';
  const isManager = currentUser?.role === 'manager';
  const hidePricingFields = isFieldEngineer || isManager;

  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [workType, setWorkType] = useState<WorkChangeType>('New Work');
  const [siteLocation, setSiteLocation] = useState('');
  const [reason, setReason] = useState('');
  const [attachmentName, setAttachmentName] = useState('Site_Customer_Change_Note.pdf');
  const [lineItems, setLineItems] = useState<Omit<ExtraWorkItem, 'id'>[]>([
    {
      itemId: items[0]?.id,
      name: items[0]?.name || 'Extra Field Work Item',
      description: items[0]?.description || '',
      hsnSac: items[0]?.hsnSac || '998719',
      quantity: 1,
      unit: items[0]?.unit || 'Nos',
      rate: items[0]?.sellingPrice || 9500,
      gstPercent: items[0]?.gstPercent ?? 18,
      workType: 'New Work',
    },
  ]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === (projectId || projects[0]?.id)),
    [projectId, projects]
  );

  const totals = useMemo(() => calculateGstTotals(lineItems), [lineItems]);

  if (!open) return null;

  const handleCatalogSelect = (idx: number, catalogId: string) => {
    if (catalogId === 'custom') {
      setLineItems((prev) =>
        prev.map((row, i) =>
          i === idx
            ? {
                ...row,
                itemId: undefined,
                name: '',
                description: '',
                hsnSac: '998719',
                unit: 'Nos',
                rate: 0,
                gstPercent: 18,
              }
            : row
        )
      );
      return;
    }
    const found = items.find((it) => it.id === catalogId);
    if (!found) return;
    setLineItems((prev) =>
      prev.map((row, i) =>
        i === idx
          ? {
              ...row,
              itemId: found.id,
              name: found.name,
              description: found.description,
              hsnSac: found.hsnSac,
              unit: found.unit,
              rate: found.sellingPrice,
              gstPercent: found.gstPercent,
            }
          : row
      )
    );
  };

  const addRow = () => {
    setLineItems((prev) => [
      ...prev,
      {
        name: '',
        description: '',
        hsnSac: '998719',
        quantity: 1,
        unit: 'Nos',
        rate: 0,
        gstPercent: 18,
        workType,
      },
    ]);
  };

  const removeRow = (idx: number) => {
    if (lineItems.length <= 1) return;
    setLineItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProjectId = projectId || projects[0]?.id;
    if (!targetProjectId) return;
    const validItems = lineItems.filter((it) => it.name.trim() && it.quantity > 0);
    if (validItems.length === 0) return;

    submitExtraWorkRequest({
      projectId: targetProjectId,
      siteLocation: siteLocation.trim() || selectedProject?.siteAddress || 'Customer Site',
      reason:
        reason.trim() ||
        'Customer requested on-site modification / extra material delivery during project execution.',
      workType,
      items: validItems,
      attachmentNames: attachmentName.trim() ? [attachmentName.trim()] : [],
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1e233a] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#18b277]/20 text-[#18b277] flex items-center justify-center">
              <Hammer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Add Field Extra Work / Change Request</h2>
              <p className="text-[11px] text-slate-300">
                {isFieldEngineer
                  ? 'Add extra items or new deliveries requested on-site. Project Manager will approve before Sales Team adds amounts.'
                  : isManager
                  ? 'Add extra items or new deliveries for the project. Sales Team will add item amounts before sending to the customer.'
                  : 'Add extra items or new deliveries requested by the customer on-site. Customer will be notified to accept before Finance invoices.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Project & Change Context */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project *</label>
              <select
                value={projectId || projects[0]?.id}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#18b277]"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.customerName}
                  </option>
                ))}
              </select>
              {selectedProject && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Customer: <strong className="text-slate-700">{selectedProject.customerName}</strong>
                  {!hidePricingFields && (
                    <>
                      {' '}· Base Cost: {formatINR(selectedProject.rate)}
                    </>
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work / Delivery Type *</label>
              <select
                value={workType}
                onChange={(e) => setWorkType(e.target.value as WorkChangeType)}
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#18b277]"
              >
                <option value="New Work">New Work</option>
                <option value="New Delivery">New Delivery</option>
                <option value="Scope Change">Scope Change</option>
                <option value="Emergency Repair">Emergency Repair</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                <MapPin className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                Site Location / Unit
              </label>
              <input
                type="text"
                value={siteLocation}
                onChange={(e) => setSiteLocation(e.target.value)}
                placeholder={selectedProject?.siteAddress || 'e.g., Reactor Bay 3, Unit-II'}
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                <Paperclip className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                Site Photo / Signed Slip Attachment
              </label>
              <input
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g., Site_Sketch_04.pdf"
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Customer Change Request Notes / Reason *
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe what extra work or material delivery the customer requested on-site..."
              className="w-full p-2.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
            />
          </div>

          {/* Extra Work Items Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Extra Work / Delivery Items
              </h3>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#18b277] hover:text-[#139b66] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another Item
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                  <tr>
                    <th className="text-left px-3 py-2 w-44">Catalog / Custom</th>
                    <th className="text-left px-3 py-2 min-w-[180px]">Item &amp; Description</th>
                    <th className="text-left px-3 py-2 w-24">Type</th>
                    <th className="text-right px-3 py-2 w-20">Qty</th>
                    <th className="text-left px-3 py-2 w-20">Unit</th>
                    {!hidePricingFields && (
                      <>
                        <th className="text-right px-3 py-2 w-28">Rate (₹)</th>
                        <th className="text-right px-3 py-2 w-20">GST %</th>
                        <th className="text-right px-3 py-2 w-28">Amount</th>
                      </>
                    )}
                    <th className="w-9" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lineItems.map((row, idx) => {
                    const lineAmount = (row.quantity || 0) * (row.rate || 0);
                    return (
                      <tr key={idx} className="align-top">
                        <td className="p-2">
                          <select
                            value={row.itemId || 'custom'}
                            onChange={(e) => handleCatalogSelect(idx, e.target.value)}
                            className="w-full h-8 px-2 text-xs border border-slate-200 rounded bg-white"
                          >
                            <option value="custom">-- Custom Item --</option>
                            {items.map((it) => (
                              <option key={it.id} value={it.id}>
                                {it.sku} · {it.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2 space-y-1">
                          <input
                            type="text"
                            required
                            value={row.name}
                            onChange={(e) =>
                              setLineItems((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                              )
                            }
                            placeholder="Item or service name"
                            className="w-full h-8 px-2 text-xs border border-slate-200 rounded"
                          />
                          <input
                            type="text"
                            value={row.description}
                            onChange={(e) =>
                              setLineItems((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r))
                              )
                            }
                            placeholder="Site specification / details"
                            className="w-full h-7 px-2 text-[11px] text-slate-600 border border-slate-100 rounded bg-slate-50/50"
                          />
                        </td>
                        <td className="p-2">
                          <select
                            value={row.workType}
                            onChange={(e) =>
                              setLineItems((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, workType: e.target.value as WorkChangeType } : r
                                )
                              )
                            }
                            className="w-full h-8 px-1.5 text-[11px] border border-slate-200 rounded bg-white"
                          >
                            <option value="New Work">New Work</option>
                            <option value="New Delivery">New Delivery</option>
                            <option value="Scope Change">Scope Change</option>
                            <option value="Emergency Repair">Repair</option>
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min={1}
                            step="any"
                            value={row.quantity}
                            onChange={(e) =>
                              setLineItems((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, quantity: Number(e.target.value) || 0 } : r
                                )
                              )
                            }
                            className="w-full h-8 px-2 text-xs text-right border border-slate-200 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.unit}
                            onChange={(e) =>
                              setLineItems((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r))
                              )
                            }
                            placeholder="Nos"
                            className="w-full h-8 px-2 text-xs border border-slate-200 rounded"
                          />
                        </td>
                        {!hidePricingFields && (
                          <>
                            <td className="p-2">
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={row.rate}
                                onChange={(e) =>
                                  setLineItems((prev) =>
                                    prev.map((r, i) =>
                                      i === idx ? { ...r, rate: Number(e.target.value) || 0 } : r
                                    )
                                  )
                                }
                                className="w-full h-8 px-2 text-xs text-right border border-slate-200 rounded"
                              />
                            </td>
                            <td className="p-2">
                              <select
                                value={row.gstPercent}
                                onChange={(e) =>
                                  setLineItems((prev) =>
                                    prev.map((r, i) =>
                                      i === idx ? { ...r, gstPercent: Number(e.target.value) } : r
                                    )
                                  )
                                }
                                className="w-full h-8 px-1.5 text-xs text-right border border-slate-200 rounded bg-white"
                              >
                                <option value={0}>0%</option>
                                <option value={5}>5%</option>
                                <option value={12}>12%</option>
                                <option value={18}>18%</option>
                                <option value={28}>28%</option>
                              </select>
                            </td>
                            <td className="p-2 text-right font-semibold text-slate-800 pt-3.5">
                              {formatINR(lineAmount)}
                            </td>
                          </>
                        )}
                        <td className="p-2 pt-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeRow(idx)}
                            disabled={lineItems.length <= 1}
                            className="text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary Box */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">Next Step After Submission:</p>
              {isFieldEngineer ? (
                <>
                  <p>
                    &bull; Status becomes <strong className="text-cyan-700">Pending Manager Approval</strong>.
                  </p>
                  <p>
                    &bull; <strong>Project Manager</strong> receives an alert to review &amp; approve, then it routes to <strong>Sales Team</strong> for pricing.
                  </p>
                </>
              ) : isManager ? (
                <>
                  <p>
                    &bull; Status becomes <strong className="text-sky-700">Pending Sales Pricing</strong>.
                  </p>
                  <p>
                    &bull; <strong>Sales Team</strong> receives an alert to add item amounts and forward to the customer.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    &bull; Status becomes <strong className="text-amber-700">Pending Customer Approval</strong>.
                  </p>
                  <p>
                    &bull; Customer receives an alert to inspect and <strong>Accept</strong> before Finance invoices.
                  </p>
                </>
              )}
            </div>
            {hidePricingFields ? (
              <div className="min-w-[200px] space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total Line Items</span>
                  <span className="font-semibold text-slate-900">{lineItems.length}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Quantity</span>
                  <span className="font-semibold text-slate-900">
                    {lineItems.reduce((s, r) => s + (Number(r.quantity) || 0), 0)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="min-w-[240px] space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatINR(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total GST (CGST + SGST)</span>
                  <span>{formatINR(totals.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                  <span>Extra Work Total</span>
                  <span className="text-[#18b277]">{formatINR(totals.total)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-[#18b277] hover:bg-[#139b66] rounded-md shadow-xs cursor-pointer"
            >
              {isFieldEngineer
                ? 'Submit to Manager for Approval'
                : isManager
                ? 'Approve & Send to Sales Team'
                : 'Submit & Notify Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
