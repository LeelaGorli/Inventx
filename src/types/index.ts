export type UserRole = 'field_engineer' | 'manager' | 'sales_team' | 'customer' | 'finance';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  title: string;
  organization: string;
  customerId?: string;
  avatarInitials: string;
  badgeColor: string;
}

export type ExtraWorkStatus =
  | 'pending_manager'
  | 'manager_rejected'
  | 'pending_sales'
  | 'pending_customer'
  | 'customer_approved'
  | 'customer_rejected'
  | 'invoiced_sent';

export type WorkChangeType = 'New Work' | 'New Delivery' | 'Scope Change' | 'Emergency Repair';

export interface ExtraWorkItem {
  id: string;
  itemId?: string;
  name: string;
  description: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  gstPercent: number;
  workType: WorkChangeType;
}

export interface ExtraWorkTimelineEvent {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole | 'system';
  action: string;
  note?: string;
}

export interface ExtraWorkRequest {
  id: string;
  requestNumber: string;
  projectId: string;
  projectName: string;
  customerId: string;
  customerName: string;
  requestedById: string;
  requestedByName: string;
  requestedAt: string;
  siteLocation: string;
  reason: string;
  workType: WorkChangeType;
  items: ExtraWorkItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  status: ExtraWorkStatus;
  managerDecisionAt?: string;
  managerDecisionBy?: string;
  managerNotes?: string;
  salesPricedAt?: string;
  salesPricedBy?: string;
  salesNotes?: string;
  customerDecisionAt?: string;
  customerDecisionBy?: string;
  customerNotes?: string;
  linkedInvoiceId?: string;
  linkedInvoiceNumber?: string;
  invoicedAt?: string;
  invoicedBy?: string;
  sentToCustomerAt?: string;
  attachments: string[];
  timeline: ExtraWorkTimelineEvent[];
}

export type ProjectStatus = 'Active' | 'In Progress' | 'On Hold' | 'Completed';

export interface ProjectTask {
  id: string;
  title: string;
  assignee: string;
  billable: boolean;
  loggedHours: number;
  estimatedHours: number;
  status: 'Open' | 'In Progress' | 'Completed';
}

export interface Project {
  id: string;
  code: string;
  name: string;
  customerId: string;
  customerName: string;
  billingMethod: 'Fixed Cost for Project' | 'Based on Project Hours' | 'Based on Task Hours';
  rate: number;
  budgetHours: number;
  loggedHours: number;
  status: ProjectStatus;
  startDate: string;
  dueDate: string;
  assignedEngineer: string;
  siteAddress: string;
  description: string;
  tasks: ProjectTask[];
}

export interface TimesheetEntry {
  id: string;
  date: string;
  projectId: string;
  projectName: string;
  customerName: string;
  taskName: string;
  userName: string;
  hours: number;
  billable: boolean;
  status: 'Logged' | 'Invoiced' | 'Approved';
  notes: string;
}

export interface WorkProgressImage {
  id: string;
  name: string;
  dataUrl: string;
  sizeLabel?: string;
}

export type WorkProgressStatus = 'Submitted' | 'Reviewed' | 'Needs Attention';

export interface WorkProgressEntry {
  id: string;
  projectId: string;
  projectName: string;
  customerName: string;
  date: string;
  taskTitle: string;
  workCompleted: string;
  completionPercent: number;
  areaOrLocation?: string;
  hoursSpent?: number;
  blockers?: string;
  images: WorkProgressImage[];
  loggedById: string;
  loggedByName: string;
  createdAt: string;
  status: WorkProgressStatus;
  managerRemark?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface CatalogItem {
  id: string;
  sku: string;
  name: string;
  type: 'Goods' | 'Service';
  description: string;
  unit: string;
  hsnSac: string;
  sellingPrice: number;
  purchasePrice: number;
  gstPercent: number;
  stockOnHand: number;
  reorderLevel: number;
  warehouse: string;
  category: string;
  status: 'Active' | 'Inactive';
}

export interface Customer {
  id: string;
  name: string;
  displayName: string;
  email: string;
  phone: string;
  gstin: string;
  pan: string;
  billingAddress: string;
  city: string;
  state: string;
  paymentTerms: string;
  receivables: number;
  unusedCredits: number;
  portalEnabled: boolean;
  status: 'Active' | 'Inactive';
}

export interface Vendor {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  gstin: string;
  city: string;
  payables: number;
  unusedCredits: number;
  status: 'Active' | 'Inactive';
}

export interface InvoiceLineItem {
  id: string;
  name: string;
  description: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  gstPercent: number;
  amount: number;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Viewed' | 'Partially Paid' | 'Paid' | 'Overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  projectId?: string;
  projectName?: string;
  extraWorkRequestId?: string;
  extraWorkNumber?: string;
  workCategory?: 'Standard Project' | 'Extra Work' | 'New Delivery';
  date: string;
  dueDate: string;
  paymentTerms: string;
  status: InvoiceStatus;
  items: InvoiceLineItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  balanceDue: number;
  notes: string;
  sentToCustomer: boolean;
  sentAt?: string;
}

export interface Quote {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  expiryDate: string;
  reference: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Invoiced' | 'Declined';
  total: number;
  items: InvoiceLineItem[];
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  referenceNumber?: string;
  customerName: string;
  date: string;
  shipmentDate: string;
  status: 'Confirmed' | 'In Progress' | 'Shipped' | 'Invoiced' | 'PENDING APPROVAL' | 'DRAFT' | 'APPROVED';
  total: number;
}

export interface DeliveryChallan {
  id: string;
  challanNumber: string;
  customerName: string;
  projectName?: string;
  date: string;
  challanType: 'Supply on Approval' | 'Job Work' | 'Extra Work Delivery' | 'Supply of Liquid Gas';
  status: 'Open' | 'Delivered' | 'Invoiced';
  total: number;
}

export interface PaymentReceived {
  id: string;
  paymentNumber: string;
  customerName: string;
  invoiceNumber: string;
  date: string;
  mode: 'NEFT' | 'RTGS' | 'UPI' | 'Cheque' | 'Bank Transfer';
  reference: string;
  amount: number;
}

export interface CreditNote {
  id: string;
  creditNoteNumber: string;
  customerName: string;
  date: string;
  invoiceNumber: string;
  reason: string;
  status: 'Open' | 'Closed';
  amount: number;
  balance: number;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  vendorName: string;
  projectName?: string;
  reference: string;
  amount: number;
  gstAmount: number;
  status: 'Non-Billable' | 'Billable' | 'Reimbursed' | 'Invoiced';
  paidThrough: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorName: string;
  date: string;
  expectedDelivery: string;
  status: 'Issued' | 'Received' | 'Billed' | 'Draft';
  total: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  vendorName: string;
  date: string;
  dueDate: string;
  status: 'Open' | 'Overdue' | 'Paid';
  amount: number;
  balanceDue: number;
}

export interface BankAccount {
  id: string;
  accountName: string;
  accountType: 'Bank' | 'Credit Card';
  accountCode: string;
  bankName: string;
  accountNumberMasked: string;
  balanceInBooks: number;
  balanceInBank: number;
  uncategorizedCount: number;
  lastSynced: string;
}

export interface BankTransaction {
  id: string;
  bankAccountId: string;
  date: string;
  description: string;
  reference: string;
  type: 'Deposit' | 'Withdrawal';
  amount: number;
  status: 'Uncategorized' | 'Matched' | 'Categorized';
  matchedWith?: string;
}

export interface JournalEntry {
  id: string;
  journalNumber: string;
  date: string;
  reference: string;
  notes: string;
  status: 'Published' | 'Draft';
  amount: number;
  lines: { account: string; debit: number; credit: number }[];
}

export interface AccountHead {
  id: string;
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Income' | 'Expense';
  balance: number;
  status: 'Active';
}

export interface PriceList {
  id: string;
  name: string;
  transactionType: 'Sales' | 'Purchase';
  priceListType: 'All Items' | 'Individual Items';
  description: string;
  adjustmentType: 'Markup' | 'Markdown';
  percentage: number;
  roundOffTo: string;
  status: 'Active';
}

export interface CompositeItem {
  id: string;
  sku: string;
  name: string;
  itemType: 'Assembly Item' | 'Kit Item';
  unit: string;
  category: string;
  hsnCode: string;
  returnable: boolean;
  components: { itemName: string; quantity: number; sellingPrice: number; costPrice: number }[];
  sellingPrice: number;
  stock: number;
  status: 'Active';
}

export interface AssemblyRecord {
  id: string;
  assemblyNumber: string;
  compositeItemName: string;
  description: string;
  assembledDate: string;
  quantity: number;
  warehouse: string;
  projectName?: string;
  status: 'Assembled' | 'Draft';
}

export interface InventoryAdjustmentRecord {
  id: string;
  date: string;
  mode: 'Quantity Adjustment' | 'Value Adjustment';
  reason: string;
  description: string;
  status: 'ADJUSTED' | 'DRAFT';
  referenceNumber: string;
  type: 'Quantity' | 'Value';
  createdBy: string;
  createdTime: string;
  lastModifiedBy: string;
  lastModifiedTime: string;
  warehouseName: string;
  itemsCount: number;
}

export interface PackageRecord {
  id: string;
  packageSlip: string;
  date: string;
  salesOrderNumber: string;
  customerName: string;
  itemCount: number;
  status: 'not_shipped' | 'shipped' | 'delivered';
  notes?: string;
}

export interface ShipmentRecord {
  id: string;
  date: string;
  shipmentOrderNumber: string;
  customerName: string;
  salesOrderNumber: string;
  packageNumber: string;
  carrier: string;
  trackingNumber: string;
  status: 'DELIVERED' | 'IN TRANSIT' | 'PACKED';
  shippingRate: number;
}

export interface TransferOrderRecord {
  id: string;
  date: string;
  transferOrderNumber: string;
  reason: string;
  status: 'Transferred' | 'In Transit' | 'Draft';
  quantity: number;
  sourceWarehouse: string;
  destinationWarehouse: string;
  createdBy: string;
  createdTime: string;
  lastModifiedBy: string;
  lastModifiedTime: string;
}

export interface MoveOrderRecord {
  id: string;
  moveOrderNumber: string;
  date: string;
  warehouseName: string;
  assignee: string;
  notes: string;
  quantity: number;
  status: 'Completed' | 'Draft';
}

export interface PutawayRecord {
  id: string;
  putawayNumber: string;
  date: string;
  warehouseName: string;
  assignee: string;
  notes: string;
  quantity: number;
  status: 'Completed' | 'Draft';
}

export interface SalesReturnRecord {
  id: string;
  date: string;
  rmaNumber: string;
  salesOrderNumber: string;
  customerName: string;
  reason: string;
  status: 'Approved' | 'Pending' | 'Closed';
  refundStatus: 'Pending' | 'Refunded';
  amount: number;
}

export interface DocumentFile {
  id: string;
  name: string;
  folder: 'Site Photos' | 'Extra Work Approvals' | 'Customer POs' | 'Invoices' | 'Vendor Bills';
  relatedTo: string;
  uploadedBy: string;
  uploadedAt: string;
  size: string;
  fileType: 'PDF' | 'IMG' | 'XLSX';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  targetRoles: UserRole[];
  targetCustomerId?: string;
  type:
    | 'extra_work_submitted'
    | 'extra_work_approved'
    | 'extra_work_rejected'
    | 'invoice_sent'
    | 'work_progress_logged'
    | 'info';
  linkPath: string;
  relatedId?: string;
  createdAt: string;
  readByRoles: UserRole[];
}

export interface ActiveTimer {
  projectId: string;
  projectName: string;
  taskName: string;
  startedAt: number;
  elapsedSeconds: number;
  running: boolean;
}
