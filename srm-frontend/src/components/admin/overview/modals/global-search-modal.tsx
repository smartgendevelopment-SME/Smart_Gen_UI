'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Check,
  ChevronRight,
  FileText,
  MapPin,
  Package,
  Search,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { SEARCH_DATASET, type SearchResultItem } from './modal-data';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  onShowAllBranches: () => void;
}

type CategoryKey = 'all' | SearchResultItem['category'];

const CATEGORY_LABELS: Record<CategoryKey, string> = {
  all: 'All',
  jobs: 'Jobs',
  customers: 'Customers',
  invoices: 'Invoices',
  items: 'Items',
  suppliers: 'Suppliers',
};

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="rounded-[3px] bg-[#D9F0F2] px-0.5 font-semibold text-[#026A75]"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

function ResultIcon({ category }: { category: SearchResultItem['category'] }) {
  switch (category) {
    case 'jobs':
      return <Wrench className="h-4 w-4 text-[#038593]" />;
    case 'customers':
      return <User className="h-4 w-4 text-[#038593]" />;
    case 'invoices':
      return <FileText className="h-4 w-4 text-[#038593]" />;
    case 'items':
      return <Package className="h-4 w-4 text-[#D97706]" />;
    case 'suppliers':
      return <Building2 className="h-4 w-4 text-[#038593]" />;
  }
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  selectedBranch,
  onShowAllBranches,
}) => {
  const [query, setQuery] = useState('ama');
  const [category, setCategory] = useState<CategoryKey>('all');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const branchFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEARCH_DATASET.filter((item) => {
      const matchesBranch =
        selectedBranch === 'All branches' || item.branch === selectedBranch;
      if (!matchesBranch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, selectedBranch]);

  const counts = useMemo(() => {
    const map: Record<CategoryKey, number> = {
      all: branchFiltered.length,
      jobs: 0,
      customers: 0,
      invoices: 0,
      items: 0,
      suppliers: 0,
    };
    for (const item of branchFiltered) {
      map[item.category] += 1;
    }
    return map;
  }, [branchFiltered]);

  const grouped = useMemo(() => {
    const list =
      category === 'all'
        ? branchFiltered
        : branchFiltered.filter((i) => i.category === category);
    const groups: Partial<Record<SearchResultItem['category'], SearchResultItem[]>> = {};
    for (const item of list) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category]!.push(item);
    }
    return groups;
  }, [branchFiltered, category]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white lg:items-center lg:justify-start lg:bg-black/35 lg:pt-[76px] lg:backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full flex-col bg-white lg:h-auto lg:max-h-[78vh] lg:w-full lg:max-w-[600px] lg:overflow-hidden lg:rounded-[22px] lg:border lg:border-[#E2ECEE] lg:shadow-[0_24px_60px_rgba(3,133,147,0.2)]">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 pb-3 pt-4 lg:px-5 lg:pt-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs, customers, invoices, stock..."
              className="h-[46px] w-full rounded-[14px] border-[1.5px] border-[#0297A5] bg-white pl-10 pr-16 text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] ring-[3px] ring-[#93DCE1]/35 focus:outline-none"
            />
            <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F8F8]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <kbd className="hidden rounded-[5px] border border-[#DCE6E8] bg-[#F8FBFC] px-1.5 py-0.5 text-[10.5px] font-medium text-[#6B7280] lg:inline-block">
                Esc
              </kbd>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 text-[14px] font-semibold text-[#038593] lg:hidden"
          >
            Cancel
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto px-4 pb-3 lg:px-5">
          {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((key) => {
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'border-[#0297A5] bg-[#E8F6F7] text-[#038593]'
                    : 'border-[#DDE7E9] bg-white text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]'
                }`}
              >
                {active && <Check className="h-3 w-3" strokeWidth={2.6} />}
                <span>
                  {CATEGORY_LABELS[key]} {counts[key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scope Banner */}
        {selectedBranch !== 'All branches' && (
          <div className="mx-4 mb-2 flex items-center justify-between rounded-[10px] bg-[#E5EFF1] px-3 py-2 text-[11.5px] lg:mx-5">
            <span className="inline-flex items-center gap-1.5 text-[#4B5563]">
              <MapPin className="h-3.5 w-3.5" />
              Searching {selectedBranch} only.
            </span>
            <button
              type="button"
              onClick={onShowAllBranches}
              className="font-semibold text-[#038593] hover:underline"
            >
              Search all branches
            </button>
          </div>
        )}

        {/* Grouped Results */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 lg:px-5">
          {Object.keys(grouped).length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-[#6B7280]">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            (Object.entries(grouped) as [SearchResultItem['category'], SearchResultItem[]][]).map(
              ([cat, items]) => (
                <div key={cat} className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                      {CATEGORY_LABELS[cat]}
                    </span>
                    <span className="text-[11.5px] font-semibold text-[#038593]">
                      See all {items.length}
                    </span>
                  </div>

                  <ul className="space-y-1">
                    {items.map((item, idx) => {
                      const highlighted = idx === 0 && cat === 'jobs';
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            onClick={onClose}
                            className={`flex items-center justify-between gap-3 rounded-[14px] px-3 py-2.5 transition-colors ${
                              highlighted
                                ? 'border-l-[3px] border-[#038593] bg-[#EEF8F9]'
                                : 'hover:bg-[#F5FAFA]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                                  item.category === 'items'
                                    ? 'bg-[#FDF1E0]'
                                    : 'bg-[#E6F6F7]'
                                }`}
                              >
                                <ResultIcon category={item.category} />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-[13.5px] font-semibold text-[#038593]">
                                  <HighlightText text={item.title} query={query} />
                                </p>
                                <p className="truncate text-[11.5px] text-[#6B7280]">
                                  <HighlightText text={item.subtitle} query={query} />
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {item.badge && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                    item.badge.tone === 'amber'
                                      ? 'bg-[#FDF1E0] text-[#B45309]'
                                      : item.badge.tone === 'red'
                                        ? 'bg-[#FDECEC] text-[#DC2626]'
                                        : 'bg-[#E6F6F7] text-[#038593]'
                                  }`}
                                >
                                  {item.badge.tone === 'red' ? '• ' : ''}
                                  {item.badge.label}
                                </span>
                              )}
                              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ),
            )
          )}
        </div>

        {/* Desktop Keyboard Hints Footer */}
        <div className="hidden items-center gap-4 border-t border-[#EEF3F4] bg-[#FAFDFE] px-5 py-2.5 text-[11px] text-[#6B7280] lg:flex">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#DCE6E8] bg-white px-1 py-0.5 text-[10px]">↑↓</kbd>
            to move
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#DCE6E8] bg-white px-1 py-0.5 text-[10px]">↵</kbd>
            to open
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#DCE6E8] bg-white px-1.5 py-0.5 text-[10px]">Tab</kbd>
            to switch type
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#DCE6E8] bg-white px-1.5 py-0.5 text-[10px]">Esc</kbd>
            to close
          </span>
        </div>
      </div>
    </div>
  );
};
