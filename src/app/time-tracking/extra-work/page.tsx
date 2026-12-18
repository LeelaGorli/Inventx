'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Hammer,
  Plus,
  Send,
  Tag,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { ExtraWorkRequest, ExtraWorkStatus } from '@/types';
import { formatDateTime, formatINR } from '@/lib/format';
import { ExtraWorkStatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { AddExtraWorkModal } from '@/components/extra-work/AddExtraWorkModal';
import { ExtraWorkDetailContent } from '@/components/extra-work/ExtraWorkDetailModal';
import { ExtraWorkInvoiceModal } from '@/components/extra-work/ExtraWorkInvoiceModal';
import { InvoicePreviewModal } from '@/components/invoices/InvoicePreviewModal';

export default function ExtraWorkHubPage() {
  const {
    extraWorkRequests,
    invoices,
    currentUser,
    customerDemoScope,
    setCustomerDemoScope,
    managerDecisionExtraWork,
    customerDecisionExtraWork,
  } = useAppStore();

  const isFieldEngineer = currentUser?.role === 'field_engineer';

  const [statusFilter, setStatusFilter] = useState<'all' | ExtraWorkStatus>('all');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [invoiceGenReq, setInvoiceGenReq] = useState<ExtraWorkRequest | null>(null);
  const [previewInvoiceId, setPreviewInvoiceId] = useState<string | null>(null);

  const scopedRequests = useMemo(() => {
    return extraWorkRequests.filter((req) => {
      if (currentUser?.role === 'customer' && customerDemoScope === 'own' && currentUser.customerId) {
        if (req.customerId !== currentUser.customerId) return false;
      }
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (q) {
        return (
          req.requestNumber.toLowerCase().includes(q) ||
          req.projectName.toLowerCase().includes(q) ||
          req.customerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [currentUser, customerDemoScope, extraWorkRequests, search, statusFilter]);

  const counts = useMemo(() => {
    const base =
      currentUser?.role === 'customer' && customerDemoScope === 'own' && currentUser.customerId
        ? extraWorkRequests.filter((r) => r.customerId === currentUser.customerId)
        : extraWorkRequests;
    return {
      all: base.length,
      pending_manager: base.filter((r) => r.status === 'pending_manager').length,
      manager_rejected: base.filter((r) => r.status === 'manager_rejected').length,
      pending_sales: base.filter((r) => r.status === 'pending_sales').length,
      pending_customer: base.filter((r) => r.status === 'pending_customer').length,
      customer_approved: base.filter((r) => r.status === 'customer_approved').length,
      invoiced_sent: base.filter((r) => r.status === 'invoiced_sent').length,
      customer_rejected: base.filter((r) => r.status === 'customer_rejected').length,
    };
  }, [currentUser, customerDemoScope, extraWorkRequests]);

  const selectedReq = useMemo(
    () => extraWorkRequests.find((r) => r.id === selectedReqId) || null,
    [extraWorkRequests, selectedReqId]
  );

  const previewInvoice = useMemo(
    () => invoices.find((i) => i.id === previewInvoiceId) || null,
    [invoices, previewInvoiceId]
  );

  const filterLabelMap: Record<'all' | ExtraWorkStatus, string> = {
    all: 'All Requests',
    pending_manager: 'Pending Manager Approval',
    manager_rejected: 'Declined by Manager',
    pending_sales: 'Pending Sales Pricing',
    pending_customer: 'Pending Customer Approval',
    customer_approved: 'Approved — Ready to Invoice',
    invoiced_sent: 'Invoiced & Sent',
    customer_rejected: 'Declined by Customer',
  };

  const labelToStatus = (label: string): 'all' | ExtraWorkStatus => {
    const entry = Object.entries(filterLabelMap).find(([, v]) => v === label);
    return (entry?.[0] as 'all' | ExtraWorkStatus) || 'all';
  };

  const listView = (
    <>
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900">
            {currentUser?.role === 'customer'
              ? 'Extra Work & Delivery Approvals'
              : currentUser?.role === 'manager'
              ? 'Manager Extra Work Approval Queue'
              : currentUser?.role === 'sales_team'
              ? 'Extra Work Commercial Pricing Queue'
              : 'Field Extra Work & Change Request Center'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Field Engineer adds extra items &rarr; Manager approves &rarr; Sales Team adds item amounts &rarr; Customer accepts &rarr; Finance generates GST Invoice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser?.role === 'customer' && (
            <div className="inline-flex items-center bg-slate-100 rounded-md p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCustomerDemoScope('all')}
                className={`px-2.5 py-1 rounded cursor-pointer font-medium ${
                  customerDemoScope === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                All Customers (Demo)
              </button>
              <button
                type="button"
                onClick={() => setCustomerDemoScope('own')}
                className={`px-2.5 py-1 rounded cursor-pointer font-medium ${
                  customerDemoScope === 'own' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Honour Synthesis Only
              </button>
            </div>
          )}

          {currentUser?.role !== 'customer' && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Add Extra Work Request
            </button>
          )}
        </div>
      </div>

      <div className="p-5 md:p-6 space-y-5 max-w-[1380px] mx-auto">
        {/* 5-Stage Process KPI Pipeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <button
            type="button"
            onClick={() => setStatusFilter('pending_manager')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'pending_manager'
                ? 'bg-cyan-50 border-cyan-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-cyan-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-cyan-700">
                Stage 1 · Manager Approval
              </span>
              <ClipboardCheck className="w-4 h-4 text-cyan-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.pending_manager}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Submitted by Field Engineer, awaiting Manager sign-off
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('pending_sales')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'pending_sales'
                ? 'bg-sky-50 border-sky-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-sky-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-sky-700">
                Stage 2 · Sales Pricing
              </span>
              <Tag className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.pending_sales}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Manager approved, awaiting Sales Team item rates
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('pending_customer')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'pending_customer'
                ? 'bg-amber-50 border-amber-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-amber-700">
                Stage 3 · Awaiting Customer
              </span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.pending_customer}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Priced by Sales Team, pending customer acceptance
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('customer_approved')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'customer_approved'
                ? 'bg-indigo-50 border-indigo-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-indigo-700">
                Stage 4 · Ready for Finance
              </span>
              <UserCheck className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.customer_approved}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Accepted by Customer &amp; Finance notified to invoice
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('invoiced_sent')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'invoiced_sent'
                ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-emerald-700">
                Stage 5 · Invoiced &amp; Sent
              </span>
              <CheckCircle2 className="w-4 h-4 text-[#18b277]" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.invoiced_sent}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Tax Invoice generated &amp; delivered to Customer
            </p>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {[
              { key: 'all', label: `All (${counts.all})` },
              { key: 'pending_manager', label: `Pending Manager (${counts.pending_manager})` },
              { key: 'pending_sales', label: `Pending Sales (${counts.pending_sales})` },
              { key: 'pending_customer', label: `Pending Customer (${counts.pending_customer})` },
              { key: 'customer_approved', label: `Ready to Invoice (${counts.customer_approved})` },
              { key: 'invoiced_sent', label: `Invoiced & Sent (${counts.invoiced_sent})` },
              {
                key: 'customer_rejected',
                label: `Declined (${counts.customer_rejected + counts.manager_rejected})`,
              },
            ].map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStatusFilter(pill.key as typeof statusFilter)}
                className={`px-3 py-1.5 rounded-full font-medium transition cursor-pointer ${
                  statusFilter === pill.key
                    ? 'bg-[#1e233a] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Requests List */}
        <div className="space-y-3">
          {scopedRequests.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
              <Hammer className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No Extra Work Requests match this filter</p>
              <p className="text-xs text-slate-500">
                Switch filter or add a new Extra Work request from the Field Engineer view.
              </p>
            </div>
          ) : (
            scopedRequests.map((req) => {
              const totalQty = req.items.reduce((s, it) => s + it.quantity, 0);
              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedReqId(req.id)}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs hover:border-blue-300 transition cursor-pointer"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-blue-600 hover:underline">
                          {req.requestNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                          {req.workType}
                        </span>
                        <ExtraWorkStatusBadge status={req.status} />
                        <Link
                          href={`/time-tracking/projects/${req.projectId}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          {req.projectName}
                        </Link>
                      </div>

                      <p className="text-xs font-semibold text-slate-700">{req.customerName}</p>
                      <p className="text-xs text-slate-600">{req.reason}</p>

                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                        <span>
                          Field Engineer: <strong>{req.requestedByName}</strong>
                        </span>
                        <span>Submitted: {formatDateTime(req.requestedAt)}</span>
                        <span>
                          Items: <strong>{req.items.length}</strong> (Total Qty: <strong>{totalQty}</strong> ·{' '}
                          {req.items.map((i) => i.name).join(', ')})
                        </span>
                      </div>
                    </div>

                    <div
                      className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-2 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isFieldEngineer && (
                        <div className="lg:text-right">
                          {req.status === 'pending_manager' ? (
                            <p className="text-xs font-semibold text-cyan-700">Awaiting Manager Approval</p>
                          ) : req.status === 'manager_rejected' ? (
                            <p className="text-xs font-semibold text-rose-700">Declined by Manager</p>
                          ) : req.status === 'pending_sales' ? (
                            <p className="text-xs font-semibold text-sky-700">Awaiting Sales Pricing</p>
                          ) : (
                            <>
                              <p className="text-[11px] text-slate-400">
                                Incl. GST ({formatINR(req.gstAmount)})
                              </p>
                              <p className="text-lg font-bold text-slate-900">{formatINR(req.totalAmount)}</p>
                            </>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReqId(req.id)}
                          className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          {currentUser?.role === 'manager' && req.status === 'pending_manager'
                            ? 'Review & Approve'
                            : currentUser?.role === 'sales_team' && req.status === 'pending_sales'
                            ? 'Add Pricing & Send'
                            : 'View Items & Timeline'}
                        </button>

                        {/* MANAGER QUICK APPROVE -> REDIRECT TO SALES TEAM */}
                        {currentUser?.role === 'manager' && req.status === 'pending_manager' && (
                          <button
                            type="button"
                            onClick={() =>
                              managerDecisionExtraWork(
                                req.id,
                                true,
                                'Approved by Project Manager. Routed to Sales Team for pricing.'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" /> Approve &rarr; Sales Team
                          </button>
                        )}

                        {/* CUSTOMER QUICK ACCEPT */}
                        {currentUser?.role === 'customer' && req.status === 'pending_customer' && (
                          <button
                            type="button"
                            onClick={() =>
                              customerDecisionExtraWork(req.id, true, 'Accepted by customer via portal.')
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" /> Accept Extra Work
                          </button>
                        )}

                        {/* FINANCE QUICK GENERATE INVOICE */}
                        {currentUser?.role === 'finance' && req.status === 'customer_approved' && (
                          <button
                            type="button"
                            onClick={() => setInvoiceGenReq(req)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" /> Generate &amp; Send Invoice
                          </button>
                        )}

                        {!isFieldEngineer && req.linkedInvoiceId && (
                          <button
                            type="button"
                            onClick={() => setPreviewInvoiceId(req.linkedInvoiceId!)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" /> {req.linkedInvoiceNumber}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selectedReq}
        onSelectItem={(req) => setSelectedReqId(req.id)}
        onCloseDetail={() => setSelectedReqId(null)}
        items={scopedRequests}
        getId={(r) => r.id}
        listTitle="Extra Work Requests"
        filterOptions={Object.values(filterLabelMap)}
        selectedFilter={filterLabelMap[statusFilter]}
        onFilterChange={(val) => setStatusFilter(labelToStatus(val))}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search EWR# or project..."
        onNewClick={currentUser?.role !== 'customer' ? () => setAddOpen(true) : undefined}
        mapItem={(r) => {
          const qtySum = r.items.reduce((s, it) => s + it.quantity, 0);
          return {
            id: r.id,
            title: r.requestNumber,
            rightPrimary: isFieldEngineer
              ? `${r.items.length} item(s) · ${qtySum} qty`
              : r.status === 'pending_manager' || r.status === 'pending_sales' || r.status === 'manager_rejected'
              ? 'Unpriced'
              : formatINR(r.totalAmount),
            statusText: r.status.replace('_', ' ').toUpperCase(),
            statusTone:
              r.status === 'invoiced_sent'
                ? 'emerald'
                : r.status === 'pending_manager'
                ? 'sky'
                : r.status === 'pending_sales'
                ? 'sky'
                : r.status === 'pending_customer'
                ? 'amber'
                : r.status === 'customer_approved'
                ? 'indigo'
                : 'rose',
            rightSecondary: r.workType,
            subtitle: `${r.projectName} · ${r.customerName}`,
          };
        }}
        detailTitle={(r) => `${r.requestNumber} · ${r.projectName}`}
        detailBadge={(r) => <ExtraWorkStatusBadge status={r.status} />}
        detailActions={(r) => (
          <>
            <Link
              href={`/time-tracking/projects/${r.projectId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium"
            >
              Open Project
            </Link>
            {!isFieldEngineer && r.linkedInvoiceId && (
              <button
                type="button"
                onClick={() => setPreviewInvoiceId(r.linkedInvoiceId!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold hover:bg-blue-100 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> View {r.linkedInvoiceNumber}
              </button>
            )}
          </>
        )}
        renderDetail={(req) => (
          <div className="max-w-4xl">
            <ExtraWorkDetailContent
              key={req.id}
              request={req}
              onOpenInvoiceGenerator={(r) => setInvoiceGenReq(r)}
              onOpenInvoicePreview={(invId) => setPreviewInvoiceId(invId)}
            />
          </div>
        )}
      />

      <AddExtraWorkModal open={addOpen} onClose={() => setAddOpen(false)} />

      <ExtraWorkInvoiceModal
        request={invoiceGenReq}
        onClose={() => setInvoiceGenReq(null)}
        onInvoiceCreated={(invId) => setPreviewInvoiceId(invId)}
      />

      <InvoicePreviewModal
        invoice={previewInvoice}
        onClose={() => setPreviewInvoiceId(null)}
      />
    </AppShell>
  );
}
