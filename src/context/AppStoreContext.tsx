'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveTimer,
  AccountHead,
  AppNotification,
  AssemblyRecord,
  BankAccount,
  BankTransaction,
  Bill,
  CatalogItem,
  CompositeItem,
  CreditNote,
  Customer,
  DeliveryChallan,
  DemoUser,
  DocumentFile,
  Expense,
  ExtraWorkItem,
  ExtraWorkRequest,
  InventoryAdjustmentRecord,
  Invoice,
  InvoiceLineItem,
  JournalEntry,
  MoveOrderRecord,
  PackageRecord,
  PaymentReceived,
  PriceList,
  Project,
  PurchaseOrder,
  PutawayRecord,
  Quote,
  SalesOrder,
  SalesReturnRecord,
  ShipmentRecord,
  TimesheetEntry,
  TransferOrderRecord,
  UserRole,
  Vendor,
  WorkChangeType,
  WorkProgressEntry,
  WorkProgressImage,
  WorkProgressStatus,
} from '@/types';
import {
  DEMO_USERS,
  INITIAL_ACCOUNTS,
  INITIAL_ADJUSTMENTS,
  INITIAL_ASSEMBLIES,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_BANK_TRANSACTIONS,
  INITIAL_BILLS,
  INITIAL_COMPOSITE_ITEMS,
  INITIAL_CREDIT_NOTES,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERY_CHALLANS,
  INITIAL_DOCUMENTS,
  INITIAL_EXPENSES,
  INITIAL_EXTRA_WORK_REQUESTS,
  INITIAL_INVOICES,
  INITIAL_JOURNALS,
  INITIAL_ITEMS,
  INITIAL_MOVE_ORDERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PACKAGES,
  INITIAL_PAYMENTS_RECEIVED,
  INITIAL_PRICE_LISTS,
  INITIAL_PROJECTS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_PUTAWAYS,
  INITIAL_QUOTES,
  INITIAL_SALES_ORDERS,
  INITIAL_SALES_RETURNS,
  INITIAL_SHIPMENTS,
  INITIAL_TIMESHEETS,
  INITIAL_TRANSFER_ORDERS,
  INITIAL_VENDORS,
  INITIAL_WORK_PROGRESS,
} from '@/data/seedData';
import { calculateGstTotals, formatINR } from '@/lib/format';

const STORAGE_KEY = 'nexsys_zoho_books_demo_v1';
const AUTH_KEY = 'nexsys_zoho_books_user_v1';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface PersistedData {
  customers: Customer[];
  vendors: Vendor[];
  projects: Project[];
  items: CatalogItem[];
  extraWorkRequests: ExtraWorkRequest[];
  invoices: Invoice[];
  quotes: Quote[];
  salesOrders: SalesOrder[];
  deliveryChallans: DeliveryChallan[];
  paymentsReceived: PaymentReceived[];
  creditNotes: CreditNote[];
  expenses: Expense[];
  purchaseOrders: PurchaseOrder[];
  bills: Bill[];
  timesheets: TimesheetEntry[];
  bankAccounts: BankAccount[];
  bankTransactions: BankTransaction[];
  journals: JournalEntry[];
  accounts: AccountHead[];
  priceLists: PriceList[];
  compositeItems: CompositeItem[];
  assemblies: AssemblyRecord[];
  adjustments: InventoryAdjustmentRecord[];
  packages: PackageRecord[];
  shipments: ShipmentRecord[];
  transferOrders: TransferOrderRecord[];
  moveOrders: MoveOrderRecord[];
  putaways: PutawayRecord[];
  salesReturns: SalesReturnRecord[];
  documents: DocumentFile[];
  notifications: AppNotification[];
  workProgress: WorkProgressEntry[];
}

function getInitialPersistedData(): PersistedData {
  return {
    customers: INITIAL_CUSTOMERS,
    vendors: INITIAL_VENDORS,
    projects: INITIAL_PROJECTS,
    items: INITIAL_ITEMS,
    extraWorkRequests: INITIAL_EXTRA_WORK_REQUESTS,
    invoices: INITIAL_INVOICES,
    quotes: INITIAL_QUOTES,
    salesOrders: INITIAL_SALES_ORDERS,
    deliveryChallans: INITIAL_DELIVERY_CHALLANS,
    paymentsReceived: INITIAL_PAYMENTS_RECEIVED,
    creditNotes: INITIAL_CREDIT_NOTES,
    expenses: INITIAL_EXPENSES,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    bills: INITIAL_BILLS,
    timesheets: INITIAL_TIMESHEETS,
    bankAccounts: INITIAL_BANK_ACCOUNTS,
    bankTransactions: INITIAL_BANK_TRANSACTIONS,
    journals: INITIAL_JOURNALS,
    accounts: INITIAL_ACCOUNTS,
    priceLists: INITIAL_PRICE_LISTS,
    compositeItems: INITIAL_COMPOSITE_ITEMS,
    assemblies: INITIAL_ASSEMBLIES,
    adjustments: INITIAL_ADJUSTMENTS,
    packages: INITIAL_PACKAGES,
    shipments: INITIAL_SHIPMENTS,
    transferOrders: INITIAL_TRANSFER_ORDERS,
    moveOrders: INITIAL_MOVE_ORDERS,
    putaways: INITIAL_PUTAWAYS,
    salesReturns: INITIAL_SALES_RETURNS,
    documents: INITIAL_DOCUMENTS,
    notifications: INITIAL_NOTIFICATIONS,
    workProgress: INITIAL_WORK_PROGRESS,
  };
}

export interface SubmitExtraWorkPayload {
  projectId: string;
  siteLocation: string;
  reason: string;
  workType: WorkChangeType;
  items: Omit<ExtraWorkItem, 'id'>[];
  attachmentNames?: string[];
}

export interface AddWorkProgressPayload {
  projectId: string;
  date: string;
  taskTitle: string;
  workCompleted: string;
  completionPercent: number;
  areaOrLocation?: string;
  hoursSpent?: number;
  blockers?: string;
  images: WorkProgressImage[];
}

export interface GenerateInvoiceFromExtraWorkPayload {
  requestId: string;
  invoiceNumber?: string;
  dueDate: string;
  paymentTerms: string;
  workCategory: 'Extra Work' | 'New Delivery';
  notes: string;
  items: InvoiceLineItem[];
  createDeliveryChallan?: boolean;
}

interface AppStoreContextValue extends PersistedData {
  hydrated: boolean;
  currentUser: DemoUser | null;
  customerDemoScope: 'all' | 'own';
  setCustomerDemoScope: (scope: 'all' | 'own') => void;
  loginWithCredentials: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
  // Timer
  activeTimer: ActiveTimer | null;
  startTimer: (projectId: string, taskName?: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopAndLogTimer: (notes?: string) => void;
  // Extra Work Workflow
  submitExtraWorkRequest: (payload: SubmitExtraWorkPayload) => ExtraWorkRequest | null;
  managerDecisionExtraWork: (requestId: string, approved: boolean, notes?: string) => void;
  salesPriceExtraWorkRequest: (
    requestId: string,
    pricedItems: { id: string; rate: number; gstPercent: number }[],
    salesNotes?: string
  ) => void;
  customerDecisionExtraWork: (requestId: string, approved: boolean, notes: string) => void;
  generateAndSendExtraWorkInvoice: (payload: GenerateInvoiceFromExtraWorkPayload) => Invoice | null;
  // Work Progress
  addWorkProgress: (payload: AddWorkProgressPayload) => WorkProgressEntry | null;
  reviewWorkProgress: (entryId: string, status: WorkProgressStatus, remark?: string) => void;
  // Projects & Timesheets
  addProject: (proj: Omit<Project, 'id' | 'tasks' | 'loggedHours'>) => Project;
  addTimesheet: (entry: Omit<TimesheetEntry, 'id'>) => void;
  addProjectTask: (projectId: string, title: string, estimatedHours: number) => void;
  toggleProjectTaskStatus: (projectId: string, taskId: string) => void;
  // Sales & Catalog & Purchases & Accounting
  addItem: (item: Omit<CatalogItem, 'id'>) => void;
  addPriceList: (pl: Omit<PriceList, 'id'>) => void;
  addCompositeItem: (ci: Omit<CompositeItem, 'id'>) => void;
  addAssembly: (asm: Omit<AssemblyRecord, 'id'>) => void;
  addAdjustment: (adj: Omit<InventoryAdjustmentRecord, 'id'>) => void;
  addPackage: (pkg: Omit<PackageRecord, 'id'>) => void;
  addShipment: (shp: Omit<ShipmentRecord, 'id'>) => void;
  addTransferOrder: (to: Omit<TransferOrderRecord, 'id'>) => void;
  addMoveOrder: (mo: Omit<MoveOrderRecord, 'id'>) => void;
  addPutaway: (put: Omit<PutawayRecord, 'id'>) => void;
  addSalesOrder: (so: Omit<SalesOrder, 'id'>) => void;
  addSalesReturn: (sr: Omit<SalesReturnRecord, 'id'>) => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'receivables' | 'unusedCredits'>) => void;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Invoice;
  sendInvoiceToCustomer: (invoiceId: string) => void;
  recordInvoicePayment: (invoiceId: string, amount: number, mode: PaymentReceived['mode'], reference: string) => void;
  addQuote: (quote: Omit<Quote, 'id'>) => void;
  convertQuoteToInvoice: (quoteId: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  addBill: (bill: Omit<Bill, 'id'>) => void;
  payBill: (billId: string) => void;
  categorizeTransaction: (txId: string, matchedWith: string) => void;
  addBankAccount: (account: Omit<BankAccount, 'id'>) => void;
  addJournal: (journal: Omit<JournalEntry, 'id'>) => void;
  addDocument: (doc: Omit<DocumentFile, 'id'>) => void;
  // Notifications
  unreadNotificationsForCurrentUser: AppNotification[];
  notificationsForCurrentUser: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedData>(getInitialPersistedData);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [customerDemoScope, setCustomerDemoScope] = useState<'all' | 'own'>('all');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);

  // Hydrate from localStorage asynchronously after mount to avoid SSR mismatch
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedData>;
          setData((prev) => ({ ...prev, ...parsed }));
        }
        const rawAuth = localStorage.getItem(AUTH_KEY);
        if (rawAuth) {
          const parsedUser = JSON.parse(rawAuth) as DemoUser;
          if (parsedUser?.email) {
            setCurrentUser(parsedUser);
          }
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist data changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota
    }
  }, [data, hydrated]);

  // Cross-tab synchronization
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PersistedData;
          setData(parsed);
        } catch {
          // ignore
        }
      }
      if (e.key === AUTH_KEY) {
        try {
          setCurrentUser(e.newValue ? (JSON.parse(e.newValue) as DemoUser) : null);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Live timer ticker
  useEffect(() => {
    if (!activeTimer?.running) return;
    const interval = setInterval(() => {
      setActiveTimer((prev) => (prev && prev.running ? { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 } : prev));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimer?.running]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast]
  );

  const loginWithCredentials = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      const found = DEMO_USERS.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'No account found with this email. Use one of the demo credentials below.' };
      }
      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password. Please check the demo credentials card.' };
      }
      setCurrentUser(found);
      localStorage.setItem(AUTH_KEY, JSON.stringify(found));
      pushToast({
        title: `Signed in as ${found.name}`,
        description: `${found.title} (${found.organization})`,
        variant: 'success',
      });
      return { ok: true };
    },
    [pushToast]
  );

  const loginAsRole = useCallback(
    (role: UserRole) => {
      const found = DEMO_USERS.find((u) => u.role === role);
      if (!found) return;
      setCurrentUser(found);
      localStorage.setItem(AUTH_KEY, JSON.stringify(found));
      pushToast({
        title: `Switched to ${found.title}`,
        description: `Logged in as ${found.name}`,
        variant: 'info',
      });
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = getInitialPersistedData();
    setData(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast({
      title: 'Demo Data Reset',
      description: 'All projects, extra work requests, and invoices restored to initial state.',
      variant: 'info',
    });
  }, [pushToast]);

  // Timer actions
  const startTimer = useCallback(
    (projectId: string, taskName = 'Site Execution & Engineering') => {
      const project = data.projects.find((p) => p.id === projectId);
      if (!project) return;
      setActiveTimer({
        projectId: project.id,
        projectName: project.name,
        taskName,
        startedAt: Date.now(),
        elapsedSeconds: 0,
        running: true,
      });
      pushToast({
        title: `Timer Started: ${project.name}`,
        description: taskName,
        variant: 'info',
      });
    },
    [data.projects, pushToast]
  );

  const pauseTimer = useCallback(() => {
    setActiveTimer((prev) => (prev ? { ...prev, running: false } : null));
  }, []);

  const resumeTimer = useCallback(() => {
    setActiveTimer((prev) => (prev ? { ...prev, running: true } : null));
  }, []);

  const stopAndLogTimer = useCallback(
    (notes = 'Logged via live project timer') => {
      if (!activeTimer) return;
      const hours = Math.max(0.25, Math.round((activeTimer.elapsedSeconds / 3600) * 100) / 100);
      const project = data.projects.find((p) => p.id === activeTimer.projectId);
      const newEntry: TimesheetEntry = {
        id: `ts-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        projectId: activeTimer.projectId,
        projectName: activeTimer.projectName,
        customerName: project?.customerName || '',
        taskName: activeTimer.taskName,
        userName: currentUser?.name || 'Rajesh Kumar',
        hours,
        billable: true,
        status: 'Logged',
        notes,
      };
      setData((prev) => ({
        ...prev,
        timesheets: [newEntry, ...prev.timesheets],
        projects: prev.projects.map((p) =>
          p.id === activeTimer.projectId ? { ...p, loggedHours: Math.round((p.loggedHours + hours) * 100) / 100 } : p
        ),
      }));
      setActiveTimer(null);
      pushToast({
        title: 'Time Entry Logged',
        description: `${hours} hrs recorded for ${newEntry.projectName}`,
        variant: 'success',
      });
    },
    [activeTimer, currentUser?.name, data.projects, pushToast]
  );

  // Extra Work Step 1: Field Engineer submits extra work items (without amounts -> goes to Manager first)
  const submitExtraWorkRequest = useCallback(
    (payload: SubmitExtraWorkPayload): ExtraWorkRequest | null => {
      const project = data.projects.find((p) => p.id === payload.projectId);
      if (!project) return null;

      const isFieldEngineer = !currentUser || currentUser.role === 'field_engineer';
      const isManager = currentUser?.role === 'manager';
      const needsPricingLater = isFieldEngineer || isManager;

      const normalizedItems = payload.items.map((item, idx) => ({
        ...item,
        id: `ewi-${Date.now()}-${idx}`,
        rate: needsPricingLater ? 0 : item.rate,
      }));

      const totals = needsPricingLater
        ? { subtotal: 0, gstAmount: 0, total: 0 }
        : calculateGstTotals(normalizedItems);
      const nextNum = data.extraWorkRequests.length + 1;
      const reqNumber = `EWR-2026-${String(nextNum).padStart(3, '0')}`;
      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Rajesh Kumar';
      const nextStatus: ExtraWorkRequest['status'] = isFieldEngineer
        ? 'pending_manager'
        : isManager
        ? 'pending_sales'
        : 'pending_customer';

      const newReq: ExtraWorkRequest = {
        id: `ew-${Date.now()}`,
        requestNumber: reqNumber,
        projectId: project.id,
        projectName: project.name,
        customerId: project.customerId,
        customerName: project.customerName,
        requestedById: currentUser?.id || 'user-field-1',
        requestedByName: actor,
        requestedAt: now,
        siteLocation: payload.siteLocation,
        reason: payload.reason,
        workType: payload.workType,
        items: normalizedItems,
        subtotal: totals.subtotal,
        gstAmount: totals.gstAmount,
        totalAmount: totals.total,
        status: nextStatus,
        managerDecisionAt: isManager ? now : undefined,
        managerDecisionBy: isManager ? actor : undefined,
        salesPricedAt: needsPricingLater ? undefined : now,
        salesPricedBy: needsPricingLater ? undefined : actor,
        attachments: payload.attachmentNames?.length ? payload.attachmentNames : ['Field_Site_Change_Slip.pdf'],
        timeline: [
          {
            id: `tl-${Date.now()}`,
            timestamp: now,
            actorName: actor,
            actorRole: currentUser?.role || 'field_engineer',
            action: `Submitted Extra Work Request ${reqNumber}`,
            note: isFieldEngineer
              ? `${normalizedItems.length} item(s) added on-site. Routed to Manager for approval.`
              : isManager
              ? `${normalizedItems.length} item(s) approved by Manager and routed to Sales Team for pricing.`
              : `${normalizedItems.length} item(s) totaling ${formatINR(totals.total)} sent to ${project.customerName} for approval.`,
          },
        ],
      };

      const notifTarget: AppNotification = isFieldEngineer
        ? {
            id: `notif-${Date.now()}`,
            title: `Extra Work Pending Manager Approval (${reqNumber})`,
            message: `${actor} added ${normalizedItems.length} extra item(s) on project ${project.name}. Review & approve to forward to Sales Team.`,
            targetRoles: ['manager'],
            type: 'extra_work_submitted',
            linkPath: '/time-tracking/extra-work',
            relatedId: newReq.id,
            createdAt: now,
            readByRoles: [],
          }
        : isManager
        ? {
            id: `notif-${Date.now()}`,
            title: `Extra Work Pending Sales Pricing (${reqNumber})`,
            message: `Manager ${actor} approved ${normalizedItems.length} extra item(s) on project ${project.name}. Add item rates to forward to ${project.customerName}.`,
            targetRoles: ['sales_team'],
            type: 'extra_work_submitted',
            linkPath: '/time-tracking/extra-work',
            relatedId: newReq.id,
            createdAt: now,
            readByRoles: [],
          }
        : {
            id: `notif-${Date.now()}`,
            title: `New Extra Work Approval Needed (${reqNumber})`,
            message: `${actor} added ${normalizedItems.length} extra item(s) worth ${formatINR(totals.total)} on project ${project.name}.`,
            targetRoles: ['customer'],
            targetCustomerId: project.customerId,
            type: 'extra_work_submitted',
            linkPath: '/time-tracking/extra-work',
            relatedId: newReq.id,
            createdAt: now,
            readByRoles: [],
          };

      const newDocs: DocumentFile[] = (payload.attachmentNames || []).map((name, i) => ({
        id: `doc-${Date.now()}-${i}`,
        name,
        folder: 'Site Photos',
        relatedTo: `${reqNumber} (${project.name})`,
        uploadedBy: actor,
        uploadedAt: now.slice(0, 10),
        size: '1.1 MB',
        fileType: name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMG',
      }));

      setData((prev) => ({
        ...prev,
        extraWorkRequests: [newReq, ...prev.extraWorkRequests],
        notifications: [notifTarget, ...prev.notifications],
        documents: [...newDocs, ...prev.documents],
      }));

      pushToast({
        title: `Extra Work Submitted (${reqNumber})`,
        description: isFieldEngineer
          ? `Project Manager has been notified to review & approve before forwarding to Sales Team.`
          : isManager
          ? `Sales Team has been notified to add item amounts and forward to ${project.customerName}.`
          : `Customer ${project.customerName} has been notified to review & accept.`,
        variant: 'success',
      });

      return newReq;
    },
    [currentUser, data.extraWorkRequests.length, data.projects, pushToast]
  );

  // Extra Work Step 2: Manager Approves or Declines -> If approved, routes to Sales Team for pricing
  const managerDecisionExtraWork = useCallback(
    (requestId: string, approved: boolean, notes = '') => {
      const target = data.extraWorkRequests.find((r) => r.id === requestId);
      if (!target) return;
      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Suresh Nair';
      const trimmedNote = notes.trim();

      const nextStatus: ExtraWorkRequest['status'] = approved ? 'pending_sales' : 'manager_rejected';
      const actionLabel = approved
        ? 'Manager Approved & Forwarded to Sales Team'
        : 'Manager Declined Extra Work Request';

      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: approved
          ? `Manager Approved Extra Work — Ready for Sales Pricing (${target.requestNumber})`
          : `Extra Work Returned by Manager (${target.requestNumber})`,
        message: approved
          ? `Project Manager ${actor} approved ${target.requestNumber} on ${target.projectName}. Sales Team can now add unit rates and send to ${target.customerName}.`
          : `Project Manager ${actor} declined ${target.requestNumber}. Note: ${trimmedNote || 'Please revise scope/quantities.'}`,
        targetRoles: approved ? ['sales_team', 'field_engineer'] : ['field_engineer'],
        type: approved ? 'extra_work_approved' : 'extra_work_rejected',
        linkPath: '/time-tracking/extra-work',
        relatedId: target.id,
        createdAt: now,
        readByRoles: [],
      };

      setData((prev) => ({
        ...prev,
        extraWorkRequests: prev.extraWorkRequests.map((req) =>
          req.id === requestId
            ? {
                ...req,
                status: nextStatus,
                managerDecisionAt: now,
                managerDecisionBy: actor,
                managerNotes: trimmedNote || undefined,
                timeline: [
                  ...req.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    timestamp: now,
                    actorName: actor,
                    actorRole: 'manager',
                    action: actionLabel,
                    note:
                      trimmedNote ||
                      (approved
                        ? 'Approved on technical review. Routed to Sales Team for pricing.'
                        : 'Returned to Field Engineer for revision.'),
                  },
                ],
              }
            : req
        ),
        notifications: [notif, ...prev.notifications],
      }));

      pushToast({
        title: approved
          ? `Approved ${target.requestNumber} → Sent to Sales Team`
          : `Declined ${target.requestNumber}`,
        description: approved
          ? 'Sales Team has been notified to add item amounts.'
          : 'Field Engineer has been notified of your remarks.',
        variant: approved ? 'success' : 'warning',
      });
    },
    [currentUser?.name, data.extraWorkRequests, pushToast]
  );

  // Extra Work Step 3: Sales Team adds item amounts & sends to Customer
  const salesPriceExtraWorkRequest = useCallback(
    (
      requestId: string,
      pricedItems: { id: string; rate: number; gstPercent: number }[],
      salesNotes = ''
    ) => {
      const target = data.extraWorkRequests.find((r) => r.id === requestId);
      if (!target) return;

      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Vikram Mehta';
      const priceMap = new Map(pricedItems.map((p) => [p.id, p]));
      const updatedItems = target.items.map((item) => {
        const update = priceMap.get(item.id);
        return update
          ? { ...item, rate: Number(update.rate) || 0, gstPercent: Number(update.gstPercent) || 0 }
          : item;
      });
      const totals = calculateGstTotals(updatedItems);

      const custNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `Extra Work Approval Needed (${target.requestNumber})`,
        message: `Sales Team (${actor}) priced ${updatedItems.length} extra item(s) worth ${formatINR(totals.total)} on ${target.projectName}. Please review and accept.`,
        targetRoles: ['customer'],
        targetCustomerId: target.customerId,
        type: 'extra_work_submitted',
        linkPath: '/time-tracking/extra-work',
        relatedId: target.id,
        createdAt: now,
        readByRoles: [],
      };

      setData((prev) => ({
        ...prev,
        extraWorkRequests: prev.extraWorkRequests.map((req) =>
          req.id === requestId
            ? {
                ...req,
                items: updatedItems,
                subtotal: totals.subtotal,
                gstAmount: totals.gstAmount,
                totalAmount: totals.total,
                status: 'pending_customer',
                salesPricedAt: now,
                salesPricedBy: actor,
                salesNotes: salesNotes.trim() || undefined,
                timeline: [
                  ...req.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    timestamp: now,
                    actorName: actor,
                    actorRole: 'sales_team',
                    action: 'Sales Team Added Pricing & Sent to Customer',
                    note: `Priced ${updatedItems.length} item(s) totaling ${formatINR(totals.total)}${
                      salesNotes.trim() ? ` · "${salesNotes.trim()}"` : ''
                    }`,
                  },
                ],
              }
            : req
        ),
        notifications: [custNotif, ...prev.notifications],
      }));

      pushToast({
        title: `Sent ${target.requestNumber} to Customer`,
        description: `${target.customerName} notified with total ${formatINR(totals.total)}.`,
        variant: 'success',
      });
    },
    [currentUser?.name, data.extraWorkRequests, pushToast]
  );

  // Extra Work Step 2: Customer Accepts or Rejects -> Notifies Finance Team
  const customerDecisionExtraWork = useCallback(
    (requestId: string, approved: boolean, notes: string) => {
      const target = data.extraWorkRequests.find((r) => r.id === requestId);
      if (!target) return;
      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Anand Deshmukh';

      const newStatus = approved ? 'customer_approved' : 'customer_rejected';
      const actionLabel = approved
        ? `Customer Accepted Extra Work Request (${target.requestNumber})`
        : `Customer Declined Extra Work Request (${target.requestNumber})`;

      const financeNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: approved
          ? `Approved Extra Work Ready for Invoice (${target.requestNumber})`
          : `Extra Work Request Declined (${target.requestNumber})`,
        message: approved
          ? `${target.customerName} accepted ${target.requestNumber} on ${target.projectName}. Finance can now generate the invoice.`
          : `${target.customerName} declined ${target.requestNumber}. Reason: ${notes || 'Revision requested'}.`,
        targetRoles: approved ? ['finance', 'sales_team', 'field_engineer'] : ['sales_team', 'field_engineer', 'finance'],
        type: approved ? 'extra_work_approved' : 'extra_work_rejected',
        linkPath: '/time-tracking/extra-work',
        relatedId: target.id,
        createdAt: now,
        readByRoles: [],
      };

      setData((prev) => ({
        ...prev,
        extraWorkRequests: prev.extraWorkRequests.map((req) =>
          req.id === requestId
            ? {
                ...req,
                status: newStatus,
                customerDecisionAt: now,
                customerDecisionBy: actor,
                customerNotes: notes,
                timeline: [
                  ...req.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    timestamp: now,
                    actorName: actor,
                    actorRole: 'customer',
                    action: actionLabel,
                    note: notes || undefined,
                  },
                ],
              }
            : req
        ),
        notifications: [financeNotif, ...prev.notifications],
      }));

      pushToast({
        title: approved ? `Accepted ${target.requestNumber}` : `Declined ${target.requestNumber}`,
        description: approved
          ? 'Finance Team has been notified to generate and send the invoice.'
          : 'Field Engineer has been notified of your feedback.',
        variant: approved ? 'success' : 'warning',
      });
    },
    [currentUser?.name, data.extraWorkRequests, pushToast]
  );

  // Extra Work Step 3: Finance Team generates Invoice & sends to Customer
  const generateAndSendExtraWorkInvoice = useCallback(
    (payload: GenerateInvoiceFromExtraWorkPayload): Invoice | null => {
      const target = data.extraWorkRequests.find((r) => r.id === payload.requestId);
      if (!target) return null;

      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Priya Sharma';
      const totals = calculateGstTotals(payload.items);
      const nextInvSeq = 42 + data.invoices.length;
      const invoiceNumber = payload.invoiceNumber?.trim() || `INV-EW-2026-00${nextInvSeq}`;
      const invoiceId = `inv-${Date.now()}`;

      const newInvoice: Invoice = {
        id: invoiceId,
        invoiceNumber,
        customerId: target.customerId,
        customerName: target.customerName,
        projectId: target.projectId,
        projectName: target.projectName,
        extraWorkRequestId: target.id,
        extraWorkNumber: target.requestNumber,
        workCategory: payload.workCategory,
        date: now.slice(0, 10),
        dueDate: payload.dueDate,
        paymentTerms: payload.paymentTerms,
        status: 'Sent',
        items: payload.items.map((it) => ({
          ...it,
          amount: Math.round(it.quantity * it.rate * 100) / 100,
        })),
        subtotal: totals.subtotal,
        cgst: totals.cgst,
        sgst: totals.sgst,
        igst: 0,
        total: totals.total,
        balanceDue: totals.total,
        notes: payload.notes,
        sentToCustomer: true,
        sentAt: now,
      };

      const challan: DeliveryChallan | null = payload.createDeliveryChallan
        ? {
            id: `dc-${Date.now()}`,
            challanNumber: `DC-2026-${String(data.deliveryChallans.length + 21).padStart(3, '0')}`,
            customerName: target.customerName,
            projectName: target.projectName,
            date: now.slice(0, 10),
            challanType: 'Extra Work Delivery',
            status: 'Invoiced',
            total: totals.total,
          }
        : null;

      const custNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `Invoice ${invoiceNumber} Sent for ${target.requestNumber}`,
        message: `Finance generated GST Invoice ${invoiceNumber} (${formatINR(totals.total)}) for ${payload.workCategory} on ${target.projectName}.`,
        targetRoles: ['customer', 'field_engineer'],
        targetCustomerId: target.customerId,
        type: 'invoice_sent',
        linkPath: '/sales/invoices',
        relatedId: invoiceId,
        createdAt: now,
        readByRoles: [],
      };

      const invDoc: DocumentFile = {
        id: `doc-${Date.now()}`,
        name: `${invoiceNumber}_TaxInvoice.pdf`,
        folder: 'Invoices',
        relatedTo: `${target.customerName} (${target.requestNumber})`,
        uploadedBy: actor,
        uploadedAt: now.slice(0, 10),
        size: '645 KB',
        fileType: 'PDF',
      };

      setData((prev) => ({
        ...prev,
        invoices: [newInvoice, ...prev.invoices],
        deliveryChallans: challan ? [challan, ...prev.deliveryChallans] : prev.deliveryChallans,
        customers: prev.customers.map((c) =>
          c.id === target.customerId
            ? { ...c, receivables: Math.round((c.receivables + totals.total) * 100) / 100 }
            : c
        ),
        extraWorkRequests: prev.extraWorkRequests.map((req) =>
          req.id === target.id
            ? {
                ...req,
                status: 'invoiced_sent',
                linkedInvoiceId: invoiceId,
                linkedInvoiceNumber: invoiceNumber,
                invoicedAt: now,
                invoicedBy: actor,
                sentToCustomerAt: now,
                timeline: [
                  ...req.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    timestamp: now,
                    actorName: actor,
                    actorRole: 'finance',
                    action: `Generated & Sent Invoice ${invoiceNumber} (${formatINR(totals.total)})`,
                    note: `Billed under ${payload.workCategory}. Delivered to customer portal & email.`,
                  },
                ],
              }
            : req
        ),
        documents: [invDoc, ...prev.documents],
        notifications: [custNotif, ...prev.notifications],
      }));

      pushToast({
        title: `Invoice ${invoiceNumber} Sent to Customer`,
        description: `${target.customerName} received the invoice for ${formatINR(totals.total)}.`,
        variant: 'success',
      });

      return newInvoice;
    },
    [currentUser?.name, data.deliveryChallans.length, data.extraWorkRequests, data.invoices.length, pushToast]
  );

  // Work Progress Actions
  const addWorkProgress = useCallback(
    (payload: AddWorkProgressPayload): WorkProgressEntry | null => {
      const project = data.projects.find((p) => p.id === payload.projectId);
      if (!project) return null;

      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Rajesh Kumar';
      const entryId = `wp-${Date.now()}`;

      const newEntry: WorkProgressEntry = {
        id: entryId,
        projectId: project.id,
        projectName: project.name,
        customerName: project.customerName,
        date: payload.date,
        taskTitle: payload.taskTitle.trim() || 'Daily Site Execution',
        workCompleted: payload.workCompleted.trim(),
        completionPercent: Math.max(0, Math.min(100, Math.round(payload.completionPercent))),
        areaOrLocation: payload.areaOrLocation?.trim() || project.siteAddress,
        hoursSpent: payload.hoursSpent,
        blockers: payload.blockers?.trim() || undefined,
        images: payload.images,
        loggedById: currentUser?.id || 'user-field-1',
        loggedByName: actor,
        createdAt: now,
        status: currentUser?.role === 'manager' ? 'Reviewed' : 'Submitted',
        reviewedBy: currentUser?.role === 'manager' ? actor : undefined,
        reviewedAt: currentUser?.role === 'manager' ? now : undefined,
      };

      const newDocs: DocumentFile[] = payload.images.map((img, idx) => ({
        id: `doc-wp-${Date.now()}-${idx}`,
        name: img.name,
        folder: 'Site Photos',
        relatedTo: `${project.name} (${payload.date})`,
        uploadedBy: actor,
        uploadedAt: payload.date,
        size: img.sizeLabel || '240 KB',
        fileType: 'IMG',
      }));

      const mgrNotif: AppNotification = {
        id: `notif-wp-${Date.now()}`,
        title: `Work Progress Logged: ${project.name}`,
        message: `${actor} logged ${newEntry.completionPercent}% progress on ${payload.date} with ${payload.images.length} site photo(s).`,
        targetRoles: ['manager'],
        type: 'work_progress_logged',
        linkPath: '/time-tracking/work-progress',
        relatedId: entryId,
        createdAt: now,
        readByRoles: [],
      };

      setData((prev) => ({
        ...prev,
        workProgress: [newEntry, ...prev.workProgress],
        documents: [...newDocs, ...prev.documents],
        notifications: currentUser?.role === 'manager' ? prev.notifications : [mgrNotif, ...prev.notifications],
      }));

      pushToast({
        title: 'Work Progress Saved',
        description: `${project.name} (${payload.date}) · ${payload.images.length} photo(s) uploaded`,
        variant: 'success',
      });

      return newEntry;
    },
    [currentUser?.id, currentUser?.name, currentUser?.role, data.projects, pushToast]
  );

  const reviewWorkProgress = useCallback(
    (entryId: string, status: WorkProgressStatus, remark = '') => {
      const target = data.workProgress.find((w) => w.id === entryId);
      if (!target) return;
      const now = new Date().toISOString();
      const actor = currentUser?.name || 'Suresh Nair';
      const trimmedRemark = remark.trim();

      const notif: AppNotification = {
        id: `notif-wpr-${Date.now()}`,
        title: `Manager ${status}: ${target.projectName}`,
        message: `${actor} marked your ${target.date} progress entry as "${status}"${
          trimmedRemark ? `: "${trimmedRemark}"` : '.'
        }`,
        targetRoles: ['field_engineer'],
        type: 'info',
        linkPath: '/time-tracking/work-progress',
        relatedId: entryId,
        createdAt: now,
        readByRoles: [],
      };

      setData((prev) => ({
        ...prev,
        workProgress: prev.workProgress.map((w) =>
          w.id === entryId
            ? {
                ...w,
                status,
                managerRemark: trimmedRemark || w.managerRemark,
                reviewedBy: actor,
                reviewedAt: now,
              }
            : w
        ),
        notifications: [notif, ...prev.notifications],
      }));

      pushToast({
        title: `Progress Marked "${status}"`,
        description: `${target.projectName} · ${target.date}`,
        variant: status === 'Needs Attention' ? 'warning' : 'success',
      });
    },
    [currentUser?.name, data.workProgress, pushToast]
  );

  // Standard Module Actions
  const addProject = useCallback(
    (proj: Omit<Project, 'id' | 'tasks' | 'loggedHours'>): Project => {
      const created: Project = {
        ...proj,
        id: `proj-${Date.now()}`,
        loggedHours: 0,
        tasks: [
          {
            id: `t-${Date.now()}`,
            title: 'Kickoff & Site Mobilization',
            assignee: proj.assignedEngineer,
            billable: true,
            loggedHours: 0,
            estimatedHours: Math.round(proj.budgetHours * 0.2),
            status: 'Open',
          },
        ],
      };
      setData((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
      pushToast({ title: `Project Created: ${created.name}`, variant: 'success' });
      return created;
    },
    [pushToast]
  );

  const addTimesheet = useCallback(
    (entry: Omit<TimesheetEntry, 'id'>) => {
      const newEntry: TimesheetEntry = { ...entry, id: `ts-${Date.now()}` };
      setData((prev) => ({
        ...prev,
        timesheets: [newEntry, ...prev.timesheets],
        projects: prev.projects.map((p) =>
          p.id === entry.projectId ? { ...p, loggedHours: Math.round((p.loggedHours + entry.hours) * 100) / 100 } : p
        ),
      }));
      pushToast({ title: 'Timesheet Logged', description: `${entry.hours}h on ${entry.projectName}`, variant: 'success' });
    },
    [pushToast]
  );

  const addProjectTask = useCallback(
    (projectId: string, title: string, estimatedHours: number) => {
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                tasks: [
                  ...p.tasks,
                  {
                    id: `t-${Date.now()}`,
                    title,
                    assignee: p.assignedEngineer,
                    billable: true,
                    loggedHours: 0,
                    estimatedHours,
                    status: 'Open',
                  },
                ],
              }
            : p
        ),
      }));
      pushToast({ title: 'Task Added', description: title, variant: 'success' });
    },
    [pushToast]
  );

  const toggleProjectTaskStatus = useCallback((projectId: string, taskId: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      status: t.status === 'Open' ? 'In Progress' : t.status === 'In Progress' ? 'Completed' : 'Open',
                    }
                  : t
              ),
            }
          : p
      ),
    }));
  }, []);

  const addItem = useCallback(
    (item: Omit<CatalogItem, 'id'>) => {
      setData((prev) => ({ ...prev, items: [{ ...item, id: `item-${Date.now()}` }, ...prev.items] }));
      pushToast({ title: `Item Added: ${item.name}`, variant: 'success' });
    },
    [pushToast]
  );

  const addPriceList = useCallback(
    (pl: Omit<PriceList, 'id'>) => {
      setData((prev) => ({ ...prev, priceLists: [{ ...pl, id: `pl-${Date.now()}` }, ...prev.priceLists] }));
      pushToast({ title: `Price List Created: ${pl.name}`, variant: 'success' });
    },
    [pushToast]
  );

  const addCompositeItem = useCallback(
    (ci: Omit<CompositeItem, 'id'>) => {
      setData((prev) => ({
        ...prev,
        compositeItems: [{ ...ci, id: `cmp-${Date.now()}` }, ...prev.compositeItems],
      }));
      pushToast({ title: `Composite Item Created: ${ci.name}`, variant: 'success' });
    },
    [pushToast]
  );

  const addAssembly = useCallback(
    (asm: Omit<AssemblyRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        assemblies: [{ ...asm, id: `asm-${Date.now()}` }, ...prev.assemblies],
      }));
      pushToast({ title: `Assembly ${asm.assemblyNumber} Created`, variant: 'success' });
    },
    [pushToast]
  );

  const addAdjustment = useCallback(
    (adj: Omit<InventoryAdjustmentRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        adjustments: [{ ...adj, id: `adj-${Date.now()}` }, ...prev.adjustments],
      }));
      pushToast({ title: `Inventory Adjustment Recorded`, variant: 'success' });
    },
    [pushToast]
  );

  const addPackage = useCallback(
    (pkg: Omit<PackageRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        packages: [{ ...pkg, id: `pkg-${Date.now()}` }, ...prev.packages],
      }));
      pushToast({ title: `Package ${pkg.packageSlip} Created`, variant: 'success' });
    },
    [pushToast]
  );

  const addShipment = useCallback(
    (shp: Omit<ShipmentRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        shipments: [{ ...shp, id: `shp-${Date.now()}` }, ...prev.shipments],
      }));
      pushToast({ title: `Shipment ${shp.shipmentOrderNumber} Created`, variant: 'success' });
    },
    [pushToast]
  );

  const addTransferOrder = useCallback(
    (to: Omit<TransferOrderRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        transferOrders: [{ ...to, id: `to-${Date.now()}` }, ...prev.transferOrders],
      }));
      pushToast({ title: `Transfer Order ${to.transferOrderNumber} Initiated`, variant: 'success' });
    },
    [pushToast]
  );

  const addMoveOrder = useCallback(
    (mo: Omit<MoveOrderRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        moveOrders: [{ ...mo, id: `mo-${Date.now()}` }, ...prev.moveOrders],
      }));
      pushToast({ title: `Move Order ${mo.moveOrderNumber} Saved`, variant: 'success' });
    },
    [pushToast]
  );

  const addPutaway = useCallback(
    (put: Omit<PutawayRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        putaways: [{ ...put, id: `put-${Date.now()}` }, ...prev.putaways],
      }));
      pushToast({ title: `Putaway ${put.putawayNumber} Generated`, variant: 'success' });
    },
    [pushToast]
  );

  const addSalesOrder = useCallback(
    (so: Omit<SalesOrder, 'id'>) => {
      setData((prev) => ({
        ...prev,
        salesOrders: [{ ...so, id: `so-${Date.now()}` }, ...prev.salesOrders],
      }));
      pushToast({ title: `Sales Order ${so.orderNumber} Saved`, variant: 'success' });
    },
    [pushToast]
  );

  const addSalesReturn = useCallback(
    (sr: Omit<SalesReturnRecord, 'id'>) => {
      setData((prev) => ({
        ...prev,
        salesReturns: [{ ...sr, id: `sr-${Date.now()}` }, ...prev.salesReturns],
      }));
      pushToast({ title: `Sales Return ${sr.rmaNumber} Created`, variant: 'success' });
    },
    [pushToast]
  );

  const addCustomer = useCallback(
    (customer: Omit<Customer, 'id' | 'receivables' | 'unusedCredits'>) => {
      setData((prev) => ({
        ...prev,
        customers: [
          { ...customer, id: `cust-${Date.now()}`, receivables: 0, unusedCredits: 0 },
          ...prev.customers,
        ],
      }));
      pushToast({ title: `Customer Created: ${customer.displayName}`, variant: 'success' });
    },
    [pushToast]
  );

  const addInvoice = useCallback(
    (invoice: Omit<Invoice, 'id'>): Invoice => {
      const created: Invoice = { ...invoice, id: `inv-${Date.now()}` };
      setData((prev) => ({
        ...prev,
        invoices: [created, ...prev.invoices],
        customers: prev.customers.map((c) =>
          c.id === created.customerId ? { ...c, receivables: c.receivables + created.balanceDue } : c
        ),
      }));
      pushToast({ title: `Invoice ${created.invoiceNumber} Saved`, variant: 'success' });
      return created;
    },
    [pushToast]
  );

  const sendInvoiceToCustomer = useCallback(
    (invoiceId: string) => {
      const target = data.invoices.find((i) => i.id === invoiceId);
      if (!target) return;
      const now = new Date().toISOString();
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `Invoice ${target.invoiceNumber} Received`,
        message: `New GST Invoice for ${formatINR(target.total)} sent to ${target.customerName}.`,
        targetRoles: ['customer'],
        targetCustomerId: target.customerId,
        type: 'invoice_sent',
        linkPath: '/sales/invoices',
        relatedId: target.id,
        createdAt: now,
        readByRoles: [],
      };
      setData((prev) => ({
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId
            ? { ...inv, status: inv.status === 'Draft' ? 'Sent' : inv.status, sentToCustomer: true, sentAt: now }
            : inv
        ),
        notifications: [notif, ...prev.notifications],
      }));
      pushToast({ title: `Sent ${target.invoiceNumber} to Customer`, variant: 'success' });
    },
    [data.invoices, pushToast]
  );

  const recordInvoicePayment = useCallback(
    (invoiceId: string, amount: number, mode: PaymentReceived['mode'], reference: string) => {
      const target = data.invoices.find((i) => i.id === invoiceId);
      if (!target) return;
      const paid = Math.min(amount, target.balanceDue);
      const newBalance = Math.max(0, Math.round((target.balanceDue - paid) * 100) / 100);
      const payment: PaymentReceived = {
        id: `pr-${Date.now()}`,
        paymentNumber: `PAY-2026-${String(data.paymentsReceived.length + 79).padStart(3, '0')}`,
        customerName: target.customerName,
        invoiceNumber: target.invoiceNumber,
        date: new Date().toISOString().slice(0, 10),
        mode,
        reference: reference || `TXN${Date.now().toString().slice(-6)}`,
        amount: paid,
      };
      setData((prev) => ({
        ...prev,
        paymentsReceived: [payment, ...prev.paymentsReceived],
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId
            ? { ...inv, balanceDue: newBalance, status: newBalance === 0 ? 'Paid' : 'Partially Paid' }
            : inv
        ),
        customers: prev.customers.map((c) =>
          c.id === target.customerId ? { ...c, receivables: Math.max(0, c.receivables - paid) } : c
        ),
      }));
      pushToast({
        title: 'Payment Recorded',
        description: `${formatINR(paid)} applied to ${target.invoiceNumber}`,
        variant: 'success',
      });
    },
    [data.invoices, data.paymentsReceived.length, pushToast]
  );

  const addQuote = useCallback(
    (quote: Omit<Quote, 'id'>) => {
      setData((prev) => ({ ...prev, quotes: [{ ...quote, id: `qt-${Date.now()}` }, ...prev.quotes] }));
      pushToast({ title: `Quote ${quote.quoteNumber} Created`, variant: 'success' });
    },
    [pushToast]
  );

  const convertQuoteToInvoice = useCallback(
    (quoteId: string) => {
      const q = data.quotes.find((qt) => qt.id === quoteId);
      if (!q) return;
      const invNumber = `INV-2026-0${125 + data.invoices.length}`;
      const subtotal = Math.round((q.total / 1.18) * 100) / 100;
      const gst = Math.round((q.total - subtotal) * 100) / 100;
      const inv: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber: invNumber,
        customerId: q.customerId,
        customerName: q.customerName,
        workCategory: 'Standard Project',
        date: new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        paymentTerms: 'Net 30',
        status: 'Sent',
        items:
          q.items.length > 0
            ? q.items
            : [
                {
                  id: `ili-${Date.now()}`,
                  name: `Converted from ${q.quoteNumber}`,
                  description: q.reference || 'Quoted Engineering Scope',
                  hsnSac: '998331',
                  quantity: 1,
                  unit: 'Lot',
                  rate: subtotal,
                  gstPercent: 18,
                  amount: subtotal,
                },
              ],
        subtotal,
        cgst: Math.round((gst / 2) * 100) / 100,
        sgst: Math.round((gst - gst / 2) * 100) / 100,
        igst: 0,
        total: q.total,
        balanceDue: q.total,
        notes: `Converted from Quote ${q.quoteNumber}`,
        sentToCustomer: true,
        sentAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        quotes: prev.quotes.map((item) => (item.id === quoteId ? { ...item, status: 'Invoiced' } : item)),
        invoices: [inv, ...prev.invoices],
      }));
      pushToast({ title: `Converted to ${invNumber}`, variant: 'success' });
    },
    [data.invoices.length, data.quotes, pushToast]
  );

  const addExpense = useCallback(
    (expense: Omit<Expense, 'id'>) => {
      setData((prev) => ({ ...prev, expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...prev.expenses] }));
      pushToast({ title: 'Expense Recorded', description: formatINR(expense.amount), variant: 'success' });
    },
    [pushToast]
  );

  const addBill = useCallback(
    (bill: Omit<Bill, 'id'>) => {
      setData((prev) => ({ ...prev, bills: [{ ...bill, id: `bill-${Date.now()}` }, ...prev.bills] }));
      pushToast({ title: `Vendor Bill ${bill.billNumber} Recorded`, variant: 'success' });
    },
    [pushToast]
  );

  const payBill = useCallback(
    (billId: string) => {
      setData((prev) => ({
        ...prev,
        bills: prev.bills.map((b) => (b.id === billId ? { ...b, status: 'Paid', balanceDue: 0 } : b)),
      }));
      pushToast({ title: 'Vendor Bill Marked Paid', variant: 'success' });
    },
    [pushToast]
  );

  const categorizeTransaction = useCallback(
    (txId: string, matchedWith: string) => {
      setData((prev) => {
        const tx = prev.bankTransactions.find((t) => t.id === txId);
        return {
          ...prev,
          bankTransactions: prev.bankTransactions.map((t) =>
            t.id === txId ? { ...t, status: 'Categorized', matchedWith } : t
          ),
          bankAccounts: prev.bankAccounts.map((ba) =>
            tx && ba.id === tx.bankAccountId
              ? { ...ba, uncategorizedCount: Math.max(0, ba.uncategorizedCount - 1) }
              : ba
          ),
        };
      });
      pushToast({ title: 'Transaction Categorized', description: matchedWith, variant: 'success' });
    },
    [pushToast]
  );

  const addBankAccount = useCallback(
    (account: Omit<BankAccount, 'id'>) => {
      setData((prev) => ({
        ...prev,
        bankAccounts: [{ ...account, id: `ba-${Date.now()}` }, ...prev.bankAccounts],
      }));
      pushToast({
        title: `Bank Account Added: ${account.accountName}`,
        description: `${account.bankName} (${account.accountNumberMasked})`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const addJournal = useCallback(
    (journal: Omit<JournalEntry, 'id'>) => {
      setData((prev) => ({ ...prev, journals: [{ ...journal, id: `jrn-${Date.now()}` }, ...prev.journals] }));
      pushToast({ title: `Journal ${journal.journalNumber} Published`, variant: 'success' });
    },
    [pushToast]
  );

  const addDocument = useCallback(
    (doc: Omit<DocumentFile, 'id'>) => {
      setData((prev) => ({ ...prev, documents: [{ ...doc, id: `doc-${Date.now()}` }, ...prev.documents] }));
      pushToast({ title: `Uploaded ${doc.name}`, variant: 'success' });
    },
    [pushToast]
  );

  const notificationsForCurrentUser = useMemo(() => {
    if (!currentUser) return [];
    return data.notifications.filter((n) => {
      if (!n.targetRoles.includes(currentUser.role)) return false;
      if (currentUser.role === 'customer' && customerDemoScope === 'own' && n.targetCustomerId) {
        return n.targetCustomerId === currentUser.customerId;
      }
      return true;
    });
  }, [currentUser, customerDemoScope, data.notifications]);

  const unreadNotificationsForCurrentUser = useMemo(() => {
    if (!currentUser) return [];
    return notificationsForCurrentUser.filter((n) => !n.readByRoles.includes(currentUser.role));
  }, [currentUser, notificationsForCurrentUser]);

  const markNotificationRead = useCallback(
    (id: string) => {
      if (!currentUser) return;
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id && !n.readByRoles.includes(currentUser.role)
            ? { ...n, readByRoles: [...n.readByRoles, currentUser.role] }
            : n
        ),
      }));
    },
    [currentUser]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRoles.includes(currentUser.role) && !n.readByRoles.includes(currentUser.role)
          ? { ...n, readByRoles: [...n.readByRoles, currentUser.role] }
          : n
      ),
    }));
  }, [currentUser]);

  const value: AppStoreContextValue = {
    ...data,
    hydrated,
    currentUser,
    customerDemoScope,
    setCustomerDemoScope,
    loginWithCredentials,
    loginAsRole,
    logout,
    toasts,
    pushToast,
    dismissToast,
    resetDemoData,
    activeTimer,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopAndLogTimer,
    submitExtraWorkRequest,
    managerDecisionExtraWork,
    salesPriceExtraWorkRequest,
    customerDecisionExtraWork,
    generateAndSendExtraWorkInvoice,
    addWorkProgress,
    reviewWorkProgress,
    addProject,
    addTimesheet,
    addProjectTask,
    toggleProjectTaskStatus,
    addItem,
    addPriceList,
    addCompositeItem,
    addAssembly,
    addAdjustment,
    addPackage,
    addShipment,
    addTransferOrder,
    addMoveOrder,
    addPutaway,
    addSalesOrder,
    addSalesReturn,
    addCustomer,
    addInvoice,
    sendInvoiceToCustomer,
    recordInvoicePayment,
    addQuote,
    convertQuoteToInvoice,
    addExpense,
    addBill,
    payBill,
    categorizeTransaction,
    addBankAccount,
    addJournal,
    addDocument,
    unreadNotificationsForCurrentUser,
    notificationsForCurrentUser,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
