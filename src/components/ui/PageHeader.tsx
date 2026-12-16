'use client';

import React from 'react';
import { ChevronDown, LayoutGrid, List, MoreHorizontal, Plus } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  filterOptions?: string[];
  selectedFilter?: string;
  onFilterChange?: (val: string) => void;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryAction?: React.ReactNode;
  viewMode?: 'list' | 'grid';
  onViewModeChange?: (mode: 'list' | 'grid') => void;
  extraButtons?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  filterOptions,
  selectedFilter,
  onFilterChange,
  primaryActionLabel,
  onPrimaryAction,
  secondaryAction,
  viewMode,
  onViewModeChange,
  extraButtons,
}: PageHeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {filterOptions && onFilterChange ? (
          <div className="relative inline-flex items-center">
            <select
              value={selectedFilter}
              onChange={(e) => onFilterChange(e.target.value)}
              className="appearance-none bg-transparent pr-6 py-1 text-[17px] font-semibold text-slate-800 cursor-pointer focus:outline-none"
            >
              {filterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-blue-600 -ml-5 pointer-events-none" />
          </div>
        ) : (
          <div>
            <h1 className="text-[17px] font-semibold text-slate-800 leading-tight">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {viewMode && onViewModeChange && (
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              title="List View"
              className={`p-1.5 rounded ${
                viewMode === 'list' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              title="Card / Kanban View"
              className={`p-1.5 rounded ${
                viewMode === 'grid' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        )}

        {secondaryAction}
        {extraButtons}

        {primaryActionLabel && onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{primaryActionLabel}</span>
          </button>
        )}

        <button
          type="button"
          title="More options"
          className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
