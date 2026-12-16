'use client';

import React from 'react';
import { formatINR } from '@/lib/format';

export function CashFlowSvgChart() {
  const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const values = [4.2, 5.8, 5.1, 7.4, 8.2, 9.6, 8.9, 11.4, 13.8]; // in Lakhs
  const max = 16;
  const width = 620;
  const height = 190;
  const padX = 36;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const points = values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * plotW;
    const y = padY + plotH - (v / max) * plotH;
    return { x, y, v, m: months[i] };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padY + plotH} L ${points[0].x} ${padY + plotH} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full h-52 min-w-[440px]">
        <defs>
          <linearGradient id="cashflowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#18b277" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#18b277" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 4, 8, 12, 16].map((tick) => {
          const y = padY + plotH - (tick / max) * plotH;
          return (
            <g key={tick}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#eef2f7" strokeWidth="1" />
              <text x={4} y={y + 4} fontSize="10" fill="#94a3b8">
                ₹{tick}L
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#cashflowGrad)" />
        <path d={linePath} fill="none" stroke="#18b277" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p) => (
          <g key={p.m}>
            <circle cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#18b277" strokeWidth="2.2" />
            <text x={p.x} y={height + 12} textAnchor="middle" fontSize="10.5" fill="#64748b">
              {p.m}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function IncomeExpenseBarChart() {
  const data = [
    { month: 'Jul', income: 11.2, expense: 6.4 },
    { month: 'Aug', income: 14.5, expense: 7.9 },
    { month: 'Sep', income: 12.8, expense: 8.1 },
    { month: 'Oct', income: 16.4, expense: 9.2 },
    { month: 'Nov', income: 15.1, expense: 8.5 },
    { month: 'Dec', income: 19.2, expense: 10.1 },
  ];
  const max = 22;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-6 gap-3 items-end h-40 pt-4 px-2 border-b border-slate-100">
        {data.map((d) => {
          const incH = Math.round((d.income / max) * 124);
          const expH = Math.round((d.expense / max) * 124);
          return (
            <div key={d.month} className="flex flex-col items-center gap-1.5">
              <div className="flex items-end gap-1.5 h-[128px]">
                <div
                  title={`Income: ${formatINR(d.income * 100000, false)}`}
                  style={{ height: `${incH}px` }}
                  className="w-4 rounded-t bg-[#18b277] transition-all hover:opacity-85"
                />
                <div
                  title={`Expense: ${formatINR(d.expense * 100000, false)}`}
                  style={{ height: `${expH}px` }}
                  className="w-4 rounded-t bg-[#f97316] transition-all hover:opacity-85"
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{d.month}</span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-6 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#18b277]" /> Income
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#f97316]" /> Expense
        </span>
      </div>
    </div>
  );
}

export function BankingBalanceTrendChart({
  range = 'Last 30 days',
}: {
  range?: 'Last 30 days' | 'Last 90 days' | 'This Fiscal Year';
}) {
  const series30 = [
    { label: '17 Nov', bank: 0.92, cash: 0.02 },
    { label: '19 Nov', bank: 0.92, cash: 0.02 },
    { label: '21 Nov', bank: 0.92, cash: 0.02 },
    { label: '23 Nov', bank: 0.92, cash: 0.02 },
    { label: '25 Nov', bank: 0.92, cash: 0.01 },
    { label: '27 Nov', bank: 3.92, cash: 0.01 },
    { label: '29 Nov', bank: 3.81, cash: 0.01 },
    { label: '01 Dec', bank: 4.55, cash: 0.01 },
    { label: '03 Dec', bank: 4.52, cash: 0.0 },
    { label: '05 Dec', bank: 4.62, cash: 0.0 },
    { label: '07 Dec', bank: 2.95, cash: -0.01 },
    { label: '09 Dec', bank: 2.98, cash: -0.01 },
    { label: '11 Dec', bank: 2.97, cash: -0.01 },
    { label: '13 Dec', bank: 2.97, cash: -0.01 },
    { label: '15 Dec', bank: 2.97, cash: -0.01 },
  ];

  const series90 = [
    { label: '20 Sep', bank: 1.4, cash: 0.05 },
    { label: '05 Oct', bank: 1.85, cash: 0.04 },
    { label: '20 Oct', bank: 2.1, cash: 0.03 },
    { label: '05 Nov', bank: 1.15, cash: 0.02 },
    { label: '20 Nov', bank: 0.92, cash: 0.02 },
    { label: '01 Dec', bank: 4.55, cash: 0.01 },
    { label: '15 Dec', bank: 2.97, cash: -0.01 },
  ];

  const data = range === 'Last 30 days' ? series30 : series90;
  const max = 5;
  const width = 820;
  const height = 210;
  const padL = 36;
  const padR = 20;
  const padT = 14;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toPoints = (key: 'bank' | 'cash') =>
    data.map((d, i) => {
      const x = padL + (i / (data.length - 1)) * plotW;
      const clamped = Math.max(0, d[key]);
      const y = padT + plotH - (clamped / max) * plotH;
      return { x, y, label: d.label, val: d[key] };
    });

  const bankPts = toPoints('bank');
  const cashPts = toPoints('cash');

  const smoothPath = (pts: { x: number; y: number }[]) =>
    pts
      .map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = pts[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      })
      .join(' ');

  return (
    <div className="space-y-2">
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 min-w-[520px]">
          {[0, 1, 2, 3, 4].map((tick) => {
            const y = padT + plotH - (tick / max) * plotH;
            return (
              <g key={tick}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#eef2f7" strokeWidth="1" />
                <text x={4} y={y + 4} fontSize="10" fill="#94a3b8">
                  {tick === 0 ? '0' : `${tick} M`}
                </text>
              </g>
            );
          })}

          <path d={smoothPath(cashPts)} fill="none" stroke="#94a3b8" strokeWidth="1.4" />
          <path d={smoothPath(bankPts)} fill="none" stroke="#18b277" strokeWidth="1.8" />

          {bankPts.map((p) => (
            <text
              key={p.label}
              x={p.x}
              y={height - 8}
              textAnchor="middle"
              fontSize="10"
              fill="#64748b"
            >
              {p.label}
            </text>
          ))}
        </svg>
      </div>
      <div className="flex items-center gap-5 px-2 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-xs bg-slate-400" /> Cash In Hand
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-xs bg-[#18b277]" /> Bank Balance
        </span>
      </div>
    </div>
  );
}
