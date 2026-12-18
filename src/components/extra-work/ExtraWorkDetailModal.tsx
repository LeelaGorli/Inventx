'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Hammer,
  MapPin,
  Paperclip,
  Send,
  Sparkles,
  Tag,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { ExtraWorkRequest } from '@/types';
import { calculateGstTotals, formatDateTime, formatINR } from '@/lib/format';
import { ExtraWorkStatusBadge } from '@/components/ui/StatusBadge';

interface ExtraWorkDetailBodyProps {
  request: ExtraWorkRequest;
  onClose?: () => void;
  onOpenInvoiceGenerator: (req: ExtraWorkRequest) => void;
  onOpenInvoicePreview: (invoiceId: string) => void;
}

export function ExtraWorkDetailContent({
  request,
  onClose,
  onOpenInvoiceGenerator,
  onOpenInvoicePreview,
}: ExtraWorkDetailBodyProps) {
  const {
    currentUser,
    items: catalogItems,
    managerDecisionExtraWork,
    salesPriceExtraWorkRequest,
    customerDecisionExtraWork,
  } = useAppStore();

  const [managerNote, setManagerNote] = useState('');
  const [decisionNote, setDecisionNote] = useState('');
  const [salesNotes, setSalesNotes] = useState('');
  const [pricingRows, setPricingRows] = useState<
    Record<string, { rate: number; gstPercent: number }>
  >(() =>
    Object.fromEntries(
      request.items.map((it) => [it.id, { rate: it.rate, gstPercent: it.gstPercent }])
    )
  );

  const isFieldEngineer = currentUser?.role === 'field_engineer';
  const canManagerAct = currentUser?.role === 'manager' && request.status === 'pending_manager';
  const canSalesPrice = currentUser?.role === 'sales_team' && request.status === 'pending_sales';
  const canCustomerAct = currentUser?.role === 'customer' && request.status === 'pending_customer';
  const canFinanceInvoice = currentUser?.role === 'finance' && request.status === 'customer_approved';
  const isUnpriced = request.status === 'pending_manager' || request.status === 'manager_rejected' || request.status === 'pending_sales';

  const pricedItemsPreview = useMemo(() => {
    return request.items.map((it) => {
      const edit = pricingRows[it.id];
      return {
        ...it,
        rate: edit ? edit.rate : it.rate,
        gstPercent: edit ? edit.gstPercent : it.gstPercent,
      };
    });
  }, [pricingRows, request.items]);

  const liveSalesTotals = useMemo(
    () => calculateGstTotals(pricedItemsPreview),
    [pricedItemsPreview]
  );

  const stepIndex =
    request.status === 'pending_manager'
      ? 1
      : request.status === 'manager_rejected'
      ? 1
      : request.status === 'pending_sales'
      ? 2
      : request.status === 'pending_customer'
      ? 3
      : request.status === 'customer_approved'
      ? 4
      : request.status === 'invoiced_sent'
      ? 6
      : 3;

  const steps = [
    { label: 'Field Submitted', sub: request.requestedByName, done: true },
    {
      label: request.status === 'manager_rejected' ? 'Manager Declined' : 'Manager Approval',
      sub: request.managerDecisionBy || 'Awaiting Manager',
      done:
        request.status !== 'pending_manager' &&
        request.status !== 'manager_rejected',
      rejected: request.status === 'manager_rejected',
    },
    {
      label: 'Sales Pricing',
      sub: request.salesPricedBy || 'Awaiting Sales Team',
      done:
        request.status !== 'pending_manager' &&
        request.status !== 'manager_rejected' &&
        request.status !== 'pending_sales',
    },
    {
      label: request.status === 'customer_rejected' ? 'Customer Declined' : 'Customer Approval',
      sub: request.customerDecisionBy || 'Awaiting Customer',
      done: request.status === 'customer_approved' || request.status === 'invoiced_sent',
      rejected: request.status === 'customer_rejected',
    },
    {
      label: 'Finance Invoice',
      sub: request.linkedInvoiceNumber || 'Pending Finance',
      done: request.status === 'invoiced_sent',
    },
    {
      label: 'Sent to Customer',
      sub: request.sentToCustomerAt ? 'Delivered' : 'Pending',
      done: request.status === 'invoiced_sent',
    },
  ];

  const handleAutoFillCatalogRates = () => {
    const next: Record<string, { rate: number; gstPercent: number }> = {};
    request.items.forEach((it) => {
      const cat =
        (it.itemId && catalogItems.find((c) => c.id === it.itemId)) ||
        catalogItems.find((c) => c.name.toLowerCase() === it.name.toLowerCase());
      next[it.id] = {
        rate: cat && cat.sellingPrice > 0 ? cat.sellingPrice : pricingRows[it.id]?.rate || 5000,
        gstPercent: cat ? cat.gstPercent : pricingRows[it.id]?.gstPercent ?? 18,
      };
    });
    setPricingRows(next);
  };

  const handleSalesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = request.items.map((it) => ({
      id: it.id,
      rate: Number(pricingRows[it.id]?.rate ?? it.rate) || 0,
      gstPercent: Number(pricingRows[it.id]?.gstPercent ?? it.gstPercent) || 0,
    }));
    salesPriceExtraWorkRequest(request.id, payload, salesNotes);
    onClose?.();
  };

  const totalQty = request.items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);

  return (
    <div className="space-y-5">
      {/* 6-Step Workflow Progress Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {steps.map((s, idx) => (
            <div key={idx} className="flex items-start gap-2.5">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  s.rejected
                    ? 'bg-rose-100 text-rose-700 border border-rose-300'
                    : s.done
                    ? 'bg-[#18b277] text-white'
                    : idx === stepIndex
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {s.done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{s.label}</p>
                <p className="text-[11px] text-slate-500 truncate">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Metadata & Reason */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="border border-slate-200 rounded-lg p-3.5 space-y-1.5 bg-white">
          <p className="text-[11px] font-semibold uppercase text-slate-400">Field Submission Details</p>
          <p className="text-slate-700">
            <Hammer className="w-3.5 h-3.5 inline mr-1.5 text-sky-600" />
            Submitted by <strong>{request.requestedByName}</strong> on {formatDateTime(request.requestedAt)}
          </p>
          <p className="text-slate-700">
            <MapPin className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
            Site: {request.siteLocation}
          </p>
          <p className="text-slate-600 pt-1 border-t border-slate-100">{request.reason}</p>
        </div>

        <div className="border border-slate-200 rounded-lg p-3.5 space-y-1.5 bg-white">
          <p className="text-[11px] font-semibold uppercase text-slate-400">Manager, Sales &amp; Billing Status</p>
          {request.status === 'pending_manager' ? (
            <p className="text-cyan-700 font-medium">
              <ClipboardCheck className="w-3.5 h-3.5 inline mr-1.5" />
              Waiting for Project Manager review &amp; approval before routing to Sales Team.
            </p>
          ) : request.status === 'manager_rejected' ? (
            <p className="text-rose-700 font-medium">
              <ThumbsDown className="w-3.5 h-3.5 inline mr-1.5" />
              Declined by Manager <strong>{request.managerDecisionBy}</strong>
              {request.managerNotes ? `: "${request.managerNotes}"` : ''}
            </p>
          ) : request.managerDecisionBy ? (
            <p className="text-slate-700">
              <ClipboardCheck className="w-3.5 h-3.5 inline mr-1.5 text-cyan-600" />
              Manager Approved by <strong>{request.managerDecisionBy}</strong>
              {request.managerDecisionAt ? ` (${formatDateTime(request.managerDecisionAt)})` : ''}
            </p>
          ) : null}

          {request.status === 'pending_sales' ? (
            <p className="text-sky-700 font-medium">
              <Tag className="w-3.5 h-3.5 inline mr-1.5" />
              Waiting for Sales Team to add item rates &amp; amounts.
            </p>
          ) : request.salesPricedBy ? (
            <p className="text-slate-700">
              <Tag className="w-3.5 h-3.5 inline mr-1.5 text-amber-600" />
              Priced by <strong>{request.salesPricedBy}</strong>
              {request.salesPricedAt ? ` (${formatDateTime(request.salesPricedAt)})` : ''}
            </p>
          ) : null}

          {request.customerDecisionAt ? (
            <p className="text-slate-700">
              <UserCheck className="w-3.5 h-3.5 inline mr-1.5 text-violet-600" />
              {request.status === 'customer_rejected' ? 'Declined' : 'Accepted'} by{' '}
              <strong>{request.customerDecisionBy}</strong> ({formatDateTime(request.customerDecisionAt)})
            </p>
          ) : (
            !isUnpriced && (
              <p className="text-amber-700 font-medium">
                <Clock className="w-3.5 h-3.5 inline mr-1.5" />
                Waiting for Customer review and acceptance.
              </p>
            )
          )}

          {request.customerNotes && (
            <p className="text-slate-600 italic bg-slate-50 p-2 rounded">&ldquo;{request.customerNotes}&rdquo;</p>
          )}
          {request.linkedInvoiceNumber && request.linkedInvoiceId && (
            <div className="pt-1.5 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded p-2">
              <span className="text-emerald-800 font-medium">
                <FileCheck2 className="w-3.5 h-3.5 inline mr-1" />
                Invoice: <strong>{request.linkedInvoiceNumber}</strong>
              </span>
              {!isFieldEngineer && (
                <button
                  type="button"
                  onClick={() => onOpenInvoicePreview(request.linkedInvoiceId!)}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  View Tax Invoice &rarr;
                </button>
              )}
            </div>
          )}
          {request.attachments.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {request.attachments.map((att, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]"
                >
                  <Paperclip className="w-3 h-3" /> {att}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MANAGER APPROVAL ACTION PANEL (when status === 'pending_manager') */}
      {canManagerAct && (
        <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl p-4 space-y-3">
          <div>
            <h4 className="text-xs font-bold text-cyan-950 flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-cyan-700" />
              Manager Action Required: Approve or Decline Field Extra Work
            </h4>
            <p className="text-[11px] text-cyan-800 mt-0.5">
              Verify technical scope &amp; item quantities submitted by {request.requestedByName}. Approving will immediately route this request to the <strong>Sales Team</strong> for commercial pricing.
            </p>
          </div>
          <textarea
            rows={2}
            value={managerNote}
            onChange={(e) => setManagerNote(e.target.value)}
            placeholder="Optional manager technical remarks or instructions for Sales Team / Field Engineer..."
            className="w-full p-2.5 text-xs bg-white border border-cyan-200 rounded-md focus:outline-none focus:border-cyan-500"
          />
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                managerDecisionExtraWork(
                  request.id,
                  false,
                  managerNote || 'Please verify quantities & site scope before resubmitting.'
                );
                onClose?.();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-rose-300 bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
            >
              <ThumbsDown className="w-3.5 h-3.5" /> Decline / Return to Field
            </button>
            <button
              type="button"
              onClick={() => {
                managerDecisionExtraWork(
                  request.id,
                  true,
                  managerNote || 'Technical scope approved. Forwarded to Sales Team for pricing.'
                );
                onClose?.();
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <ThumbsUp className="w-3.5 h-3.5" /> Approve &amp; Redirect to Sales Team
            </button>
          </div>
        </div>
      )}

      {/* SALES TEAM PRICING FORM (when status === 'pending_sales') */}
      {canSalesPrice ? (
        <form
          onSubmit={handleSalesSubmit}
          className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-600" />
                Sales Team Action: Add Unit Rates &amp; Amounts for Extra Items
              </h4>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Field Engineer submitted items &amp; quantities only. Enter unit prices and GST %, then forward to {request.customerName}.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutoFillCatalogRates}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-[11px] font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Auto-Fill Catalog Rates
            </button>
          </div>

          <div className="bg-white border border-amber-200 rounded-lg overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                <tr>
                  <th className="text-left px-3 py-2">#</th>
                  <th className="text-left px-3 py-2">Extra Work / Delivery Item</th>
                  <th className="text-right px-3 py-2">Qty</th>
                  <th className="text-right px-3 py-2 w-32">Unit Rate (₹) *</th>
                  <th className="text-right px-3 py-2 w-24">GST %</th>
                  <th className="text-right px-3 py-2 w-28">Line Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pricedItemsPreview.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-500">{item.description}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0.01}
                        step="any"
                        required
                        value={pricingRows[item.id]?.rate ?? 0}
                        onChange={(e) =>
                          setPricingRows((prev) => ({
                            ...prev,
                            [item.id]: {
                              rate: Number(e.target.value) || 0,
                              gstPercent: prev[item.id]?.gstPercent ?? item.gstPercent,
                            },
                          }))
                        }
                        className="w-full h-8 px-2 text-xs text-right border border-amber-300 rounded focus:outline-none focus:border-[#18b277]"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={pricingRows[item.id]?.gstPercent ?? item.gstPercent}
                        onChange={(e) =>
                          setPricingRows((prev) => ({
                            ...prev,
                            [item.id]: {
                              rate: prev[item.id]?.rate ?? item.rate,
                              gstPercent: Number(e.target.value),
                            },
                          }))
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
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                      {formatINR(item.quantity * item.rate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-amber-900 mb-1">
                Sales Notes / Commercial Remarks
              </label>
              <input
                type="text"
                value={salesNotes}
                onChange={(e) => setSalesNotes(e.target.value)}
                placeholder="e.g., Applied standard contract rate card + 18% GST"
                className="w-full h-9 px-3 text-xs bg-white border border-amber-200 rounded-md focus:outline-none focus:border-[#18b277]"
              />
            </div>

            <div className="min-w-[240px] bg-white border border-amber-200 rounded-lg p-3 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(liveSalesTotals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (CGST + SGST)</span>
                <span>{formatINR(liveSalesTotals.gstAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-100">
                <span>Customer Quote Total</span>
                <span className="text-[#18b277]">{formatINR(liveSalesTotals.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Save Amounts &amp; Send to Customer
            </button>
          </div>
        </form>
      ) : (
        /* Line Items Read-Only Table */
        <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
              <tr>
                <th className="text-left px-3 py-2">#</th>
                <th className="text-left px-3 py-2">Extra Work / Delivery Item</th>
                <th className="text-left px-3 py-2">Category</th>
                <th className="text-left px-3 py-2">HSN/SAC</th>
                <th className="text-right px-3 py-2">Qty</th>
                {!isFieldEngineer && (
                  <>
                    <th className="text-right px-3 py-2">Rate</th>
                    <th className="text-right px-3 py-2">GST</th>
                    <th className="text-right px-3 py-2">Amount</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {request.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-slate-800">{item.name}</p>
                    <p className="text-[11px] text-slate-500">{item.description}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                      {item.workType}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-600">{item.hsnSac}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap font-medium">
                    {item.quantity} {item.unit}
                  </td>
                  {!isFieldEngineer && (
                    <>
                      <td className="px-3 py-2.5 text-right">
                        {isUnpriced && item.rate === 0 ? 'Pending' : formatINR(item.rate)}
                      </td>
                      <td className="px-3 py-2.5 text-right">{item.gstPercent}%</td>
                      <td className="px-3 py-2.5 text-right font-semibold text-slate-800">
                        {isUnpriced && item.rate === 0
                          ? 'Pending'
                          : formatINR(item.quantity * item.rate)}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-end">
            {isFieldEngineer ? (
              <div className="w-64 space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total Line Items</span>
                  <span className="font-semibold text-slate-900">{request.items.length}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Quantity</span>
                  <span className="font-semibold text-slate-900">{totalQty}</span>
                </div>
              </div>
            ) : (
              <div className="w-64 space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>
                    {request.status === 'pending_manager'
                      ? 'Awaiting Manager'
                      : request.status === 'pending_sales'
                      ? 'Awaiting Sales'
                      : formatINR(request.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (CGST + SGST)</span>
                  <span>
                    {request.status === 'pending_manager'
                      ? 'Awaiting Manager'
                      : request.status === 'pending_sales'
                      ? 'Awaiting Sales'
                      : formatINR(request.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>Total Change Value</span>
                  <span className="text-[#18b277]">
                    {request.status === 'pending_manager'
                      ? 'Pending Manager'
                      : request.status === 'pending_sales'
                      ? 'Pending Sales'
                      : formatINR(request.totalAmount)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CUSTOMER ACTION PANEL */}
      {canCustomerAct && (
        <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-violet-950">
                Customer Action Required: Accept or Decline Extra Work
              </h4>
              <p className="text-[11px] text-violet-700">
                Accepting will immediately notify the NEXSYS Finance Team to generate and send the invoice for this {request.workType}.
              </p>
            </div>
          </div>
          <textarea
            rows={2}
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
            placeholder="Optional customer sign-off remarks or PO reference..."
            className="w-full p-2.5 text-xs bg-white border border-violet-200 rounded-md focus:outline-none focus:border-violet-500"
          />
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                customerDecisionExtraWork(
                  request.id,
                  false,
                  decisionNote || 'Please revise quantities/pricing.'
                );
                onClose?.();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-rose-300 bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
            >
              <ThumbsDown className="w-3.5 h-3.5" /> Decline / Request Revision
            </button>
            <button
              type="button"
              onClick={() => {
                customerDecisionExtraWork(
                  request.id,
                  true,
                  decisionNote || 'Approved on-site extra work & delivery.'
                );
                onClose?.();
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <ThumbsUp className="w-3.5 h-3.5" /> Accept &amp; Approve Extra Work
            </button>
          </div>
        </div>
      )}

      {/* FINANCE ACTION PANEL */}
      {canFinanceInvoice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-emerald-950">
              Customer Accepted — Ready for Finance Invoicing
            </h4>
            <p className="text-[11px] text-emerald-800 mt-0.5">
              Generate the GST Tax Invoice for {request.workType} ({formatINR(request.totalAmount)}) and send it directly to {request.customerName}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onOpenInvoiceGenerator(request);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Generate Invoice &amp; Send to Customer
          </button>
        </div>
      )}

      {/* Audit Timeline */}
      <div>
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
          Activity Timeline
        </h4>
        <div className="space-y-2 border-l-2 border-slate-200 ml-2 pl-4">
          {request.timeline.map((ev) => (
            <div key={ev.id} className="relative">
              <span className="w-2.5 h-2.5 rounded-full bg-[#18b277] absolute -left-[21px] top-1 ring-4 ring-white" />
              <p className="text-xs font-semibold text-slate-800">{ev.action}</p>
              <p className="text-[11px] text-slate-500">
                {ev.actorName} · {formatDateTime(ev.timestamp)}
              </p>
              {ev.note && !isFieldEngineer && (
                <p className="text-xs text-slate-600 mt-0.5">{ev.note}</p>
              )}
              {ev.note && isFieldEngineer && !ev.note.includes('₹') && (
                <p className="text-xs text-slate-600 mt-0.5">{ev.note}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ExtraWorkDetailModalProps {
  request: ExtraWorkRequest | null;
  onClose: () => void;
  onOpenInvoiceGenerator: (req: ExtraWorkRequest) => void;
  onOpenInvoicePreview: (invoiceId: string) => void;
}

export function ExtraWorkDetailModal({
  request,
  onClose,
  onOpenInvoiceGenerator,
  onOpenInvoicePreview,
}: ExtraWorkDetailModalProps) {
  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1e233a] text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-bold">{request.requestNumber}</span>
              <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-medium">{request.workType}</span>
              <ExtraWorkStatusBadge status={request.status} />
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Project: <strong>{request.projectName}</strong> · Customer: <strong>{request.customerName}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          <ExtraWorkDetailContent
            key={request.id}
            request={request}
            onClose={onClose}
            onOpenInvoiceGenerator={onOpenInvoiceGenerator}
            onOpenInvoicePreview={onOpenInvoicePreview}
          />
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
