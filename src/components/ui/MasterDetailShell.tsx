'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronDown,
  List,
  MoreHorizontal,
  Plus,
  Printer,
  Search,
  X,
} from 'lucide-react';

export interface MasterListItem {
  id: string;
  title: string;
  rightPrimary?: React.ReactNode;
  statusText?: string;
  statusTone?: 'emerald' | 'amber' | 'sky' | 'indigo' | 'rose' | 'slate';
  rightSecondary?: React.ReactNode;
  subtitle?: React.ReactNode;
}

interface MasterDetailShellProps<T> {
  /** Full-page header + list/grid view rendered when no item is selected */
  listView: React.ReactNode;
  /** Currently selected item; when non-null, activates the Zoho Books split-pane view */
  selectedItem: T | null;
  onSelectItem: (item: T) => void;
  onCloseDetail: () => void;
  items: T[];
  mapItem: (item: T) => MasterListItem;
  getId: (item: T) => string;

  /** Left pane controls */
  listTitle: string;
  filterOptions?: string[];
  selectedFilter?: string;
  onFilterChange?: (val: string) => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  newHref?: string;
  onNewClick?: () => void;

  /** Right pane header & toolbar */
  detailTitle: (item: T) => string;
  detailBadge?: (item: T) => React.ReactNode;
  detailActions?: (item: T) => React.ReactNode;
  detailSubMeta?: (item: T) => React.ReactNode;
  supportsPdfToggle?: boolean;
  defaultPdfView?: boolean;
  renderDetail: (item: T, isPdfView: boolean) => React.ReactNode;
}

const TONE_CLASS: Record<NonNullable<MasterListItem['statusTone']>, string> = {
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
  sky: 'text-sky-600',
  indigo: 'text-indigo-600',
  rose: 'text-rose-600',
  slate: 'text-slate-500',
};

export function MasterDetailShell<T>({
  listView,
  selectedItem,
  onSelectItem,
  onCloseDetail,
  items,
  mapItem,
  getId,
  listTitle,
  filterOptions,
  selectedFilter,
  onFilterChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Filter...',
  newHref,
  onNewClick,
  detailTitle,
  detailBadge,
  detailActions,
  detailSubMeta,
  supportsPdfToggle = false,
  defaultPdfView = false,
  renderDetail,
}: MasterDetailShellProps<T>) {
  const [pdfView, setPdfView] = useState(defaultPdfView);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [mobileListOpen, setMobileListOpen] = useState(false);

  if (!selectedItem) {
    return <>{listView}</>;
  }

  const selectedId = getId(selectedItem);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const renderMasterListContent = (isMobileDrawer = false) => (
    <>
      {/* Top bar */}
      <div className="h-[50px] px-3 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0 flex-1">
          {filterOptions && onFilterChange ? (
            <div className="relative inline-flex items-center max-w-full">
              <select
                value={selectedFilter}
                onChange={(e) => onFilterChange(e.target.value)}
                className="appearance-none bg-transparent pr-5 py-1 text-[13.5px] font-semibold text-slate-800 cursor-pointer focus:outline-none truncate max-w-[185px]"
              >
                {filterOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-blue-600 -ml-4 pointer-events-none shrink-0" />
            </div>
          ) : (
            <h2 className="text-[13.5px] font-semibold text-slate-800 truncate">{listTitle}</h2>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {newHref ? (
            <Link
              href={newHref}
              onClick={() => isMobileDrawer && setMobileListOpen(false)}
              title="Create New"
              className="w-7 h-7 rounded bg-[#18b277] hover:bg-[#139b66] text-white flex items-center justify-center shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </Link>
          ) : (
            onNewClick && (
              <button
                type="button"
                onClick={() => {
                  if (isMobileDrawer) setMobileListOpen(false);
                  onNewClick();
                }}
                title="Create New"
                className="w-7 h-7 rounded bg-[#18b277] hover:bg-[#139b66] text-white flex items-center justify-center shadow-2xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            )
          )}
          <button
            type="button"
            onClick={() => {
              if (isMobileDrawer) {
                setMobileListOpen(false);
              } else {
                onCloseDetail();
              }
            }}
            title={isMobileDrawer ? 'Close Drawer' : 'Back to Full Table View'}
            className="w-7 h-7 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
          >
            {isMobileDrawer ? <X className="w-3.5 h-3.5" /> : <MoreHorizontal className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Optional compact search */}
      {onSearchChange && (
        <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div className="relative">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchValue ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-7 pl-7 pr-2.5 text-[11.5px] bg-white border border-slate-200 rounded focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* Scrollable Items List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">No records match filter</div>
        ) : (
          items.map((item) => {
            const id = getId(item);
            const meta = mapItem(item);
            const isSelected = id === selectedId;
            const toneClass = TONE_CLASS[meta.statusTone || 'slate'];

            return (
              <div
                key={id}
                onClick={() => {
                  onSelectItem(item);
                  if (isMobileDrawer) setMobileListOpen(false);
                }}
                className={`px-3.5 py-3 cursor-pointer transition flex items-start gap-2.5 border-l-[3px] ${
                  isSelected
                    ? 'bg-[#edf2fb] border-l-blue-600'
                    : 'bg-white hover:bg-slate-50 border-l-transparent'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checkedIds.includes(id)}
                  onChange={() => toggleCheck(id)}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-1 rounded border-slate-300 cursor-pointer shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12.5px] font-medium text-slate-900 truncate">{meta.title}</p>
                    {meta.rightPrimary !== undefined && (
                      <span className="text-[12.5px] font-semibold text-slate-800 shrink-0 tabular-nums">
                        {meta.rightPrimary}
                      </span>
                    )}
                  </div>
                  {(meta.statusText || meta.rightSecondary) && (
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      {meta.statusText ? (
                        <span className={`text-[10px] font-semibold uppercase tracking-wide truncate ${toneClass}`}>
                          {meta.statusText}
                        </span>
                      ) : (
                        <span />
                      )}
                      {meta.rightSecondary !== undefined && (
                        <span className="text-[11px] text-slate-500 shrink-0">{meta.rightSecondary}</span>
                      )}
                    </div>
                  )}
                  {meta.subtitle && (
                    <p className="text-[11px] text-slate-500 truncate mt-1">{meta.subtitle}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );

  return (
    <div className="h-full flex overflow-hidden bg-white relative">
      {/* DESKTOP LEFT MASTER LIST PANE (Zoho Books Split View Sidebar) */}
      <aside className="hidden md:flex w-[290px] lg:w-[325px] shrink-0 border-r border-slate-200 bg-white flex-col h-full">
        {renderMasterListContent(false)}
      </aside>

      {/* MOBILE MASTER LIST DRAWER */}
      {mobileListOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={() => setMobileListOpen(false)}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
          />
          <aside className="relative w-[300px] max-w-[85vw] bg-white flex flex-col h-full shadow-2xl z-10 border-r border-slate-200">
            {renderMasterListContent(true)}
          </aside>
        </div>
      )}

      {/* RIGHT DETAIL PANE */}
      <section className="flex-1 flex flex-col min-w-0 bg-[#f7f8fa] h-full overflow-hidden">
        {/* Detail Top Bar */}
        <div className="h-[50px] px-3 sm:px-5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onCloseDetail}
              title="Back to list"
              className="md:hidden p-1.5 rounded hover:bg-slate-100 text-slate-600 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileListOpen(true)}
              title="Switch Item"
              className="md:hidden inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-700 shrink-0 cursor-pointer"
            >
              <List className="w-3.5 h-3.5" />
              <span>{items.length}</span>
            </button>
            <h1 className="text-[14px] sm:text-[16px] font-semibold text-slate-900 truncate">
              {detailTitle(selectedItem)}
            </h1>
            {detailBadge && <div className="hidden sm:block shrink-0">{detailBadge(selectedItem)}</div>}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              title="Print View"
              className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onCloseDetail}
              title="Close Detail View"
              className="p-1.5 rounded hover:bg-rose-50 text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action Toolbar */}
        {(detailActions || supportsPdfToggle) && (
          <div className="px-4 md:px-5 py-2 bg-[#f7f8fa] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {detailActions && detailActions(selectedItem)}
            </div>

            {supportsPdfToggle && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 font-medium cursor-pointer select-none ml-auto">
                <span>Show PDF View</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pdfView}
                  onClick={() => setPdfView((v) => !v)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition cursor-pointer ${
                    pdfView ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                      pdfView ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            )}
          </div>
        )}

        {/* Optional Sub-meta bar (like Submitted by / Approved by in Screenshot 1) */}
        {detailSubMeta && (
          <div className="px-5 py-2.5 bg-white border-b border-slate-200/70 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2 shrink-0">
            {detailSubMeta(selectedItem)}
          </div>
        )}

        {/* Scrollable Detail Canvas */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">{renderDetail(selectedItem, pdfView)}</div>
      </section>
    </div>
  );
}

interface ZohoDocumentSheetProps {
  ribbonLabel: string;
  ribbonTone?: 'emerald' | 'amber' | 'sky' | 'indigo' | 'rose' | 'slate';
  documentTitle: string;
  documentNumber: string;
  metaRows: { label: string; value: React.ReactNode }[];
  leftBlockTitle?: string;
  leftBlockLines?: React.ReactNode[];
  rightBlockTitle?: string;
  rightBlockLines?: React.ReactNode[];
  children: React.ReactNode;
}

const RIBBON_BG: Record<NonNullable<ZohoDocumentSheetProps['ribbonTone']>, string> = {
  emerald: 'bg-[#18b277]',
  amber: 'bg-amber-500',
  sky: 'bg-sky-500',
  indigo: 'bg-indigo-600',
  rose: 'bg-rose-600',
  slate: 'bg-slate-600',
};

export function ZohoDocumentSheet({
  ribbonLabel,
  ribbonTone = 'emerald',
  documentTitle,
  documentNumber,
  metaRows,
  leftBlockTitle,
  leftBlockLines,
  rightBlockTitle,
  rightBlockLines,
  children,
}: ZohoDocumentSheetProps) {
  return (
    <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-md shadow-sm relative overflow-hidden">
      {/* Corner Status Ribbon matching Screenshot 1 */}
      <div className="absolute top-0 left-0 w-28 h-28 overflow-hidden pointer-events-none">
        <div
          className={`${RIBBON_BG[ribbonTone]} text-white text-[10px] font-bold uppercase tracking-wider text-center py-1 w-36 -rotate-45 -translate-x-9 translate-y-5 shadow-xs`}
        >
          {ribbonLabel}
        </div>
      </div>

      <div className="p-4 sm:p-8 md:p-10 space-y-6 sm:space-y-7">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between gap-5 sm:gap-6 pt-8 sm:pt-3">
          <div className="space-y-1.5 pl-0 sm:pl-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-fuchsia-500 flex items-center justify-center text-white font-extrabold text-lg shadow-sm mb-3">
              NX
            </div>
            <p className="text-xs font-bold text-slate-900">NEXSYS PROCESS SYSTEMS PRIVATE LIMITED</p>
            <p className="text-[11px] text-slate-600 leading-relaxed max-w-xs">
              Plot 14, Technocrat Industrial Estate, Balanagar, Hyderabad, Telangana 500037, India
            </p>
            <p className="text-[11px] text-slate-600">GSTIN: 36AABCN8841L1Z4</p>
            <p className="text-[11px] text-slate-600">finance@nexsys.in</p>
          </div>

          <div className="sm:text-right space-y-3">
            <div>
              <h2 className="text-2xl font-serif font-semibold tracking-wide text-slate-900 uppercase">
                {documentTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">{documentNumber}</p>
            </div>
            <div className="space-y-1 text-xs pt-2">
              {metaRows.map((m, i) => (
                <div key={i} className="flex sm:justify-end gap-4">
                  <span className="text-slate-500 min-w-[100px]">{m.label}</span>
                  <span className="font-semibold text-slate-900 min-w-[90px]">{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Party / Warehouse Dual Columns */}
        {(leftBlockTitle || rightBlockTitle) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
            {leftBlockTitle && (
              <div>
                <p className="font-bold text-slate-800 mb-1">{leftBlockTitle}</p>
                <div className="space-y-0.5 text-slate-600">
                  {leftBlockLines?.map((line, i) => <div key={i}>{line}</div>)}
                </div>
              </div>
            )}
            {rightBlockTitle && (
              <div>
                <p className="font-bold text-slate-800 mb-1">{rightBlockTitle}</p>
                <div className="space-y-0.5 text-slate-600">
                  {rightBlockLines?.map((line, i) => <div key={i}>{line}</div>)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Body Content */}
        <div className="overflow-x-auto">{children}</div>
      </div>
    </div>
  );
}
