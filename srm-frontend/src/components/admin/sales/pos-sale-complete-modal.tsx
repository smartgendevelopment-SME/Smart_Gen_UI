'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Plus,
  Printer,
  Share2,
  Tag,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatSaleLkr, type PosReceiptData } from './sales-data';

interface PosSaleCompleteModalProps {
  receipt: PosReceiptData | null;
  onClose: () => void;
  onViewInvoices: () => void;
  onNewSale: () => void;
}

function buildThermalReceiptHtml(r: PosReceiptData): string {
  const issued = new Date(r.issuedAt).toLocaleString('en-GB', {
    timeZone: 'Asia/Colombo',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const rows = r.items
    .map((it) => {
      const net = it.unitPrice * it.qty - it.discountAmount;
      return `
        <tr>
          <td colspan="2" style="padding-top:4px;font-weight:700;">${it.name}</td>
        </tr>
        <tr>
          <td style="color:#444;font-size:11px;">${it.qty} × ${it.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}${
            it.discountAmount > 0 ? ` (-${it.discountAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })})` : ''
          }</td>
          <td style="text-align:right;font-weight:600;">${net.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
        </tr>`;
    })
    .join('');

  const paymentRows = r.payments
    .map((p) => {
      const methodName =
        p.method === 'CASH'
          ? 'Cash'
          : p.method === 'CARD'
            ? `Card${p.bankName ? ` (${p.bankName})` : ''}${p.referenceLast4 ? ` ···· ${p.referenceLast4}` : ''}`
            : `Transfer${p.bankName ? ` (${p.bankName})` : ''}${p.referenceLast4 ? ` #${p.referenceLast4}` : ''}`;
      return `
        <tr>
          <td>Paid · ${methodName}</td>
          <td style="text-align:right;">LKR ${p.tendered.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
        </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${r.invoiceRef}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; font-family: 'Courier New', Courier, monospace; }
    body { width: 72mm; margin: 0 auto; padding: 6px 2px; color: #111; font-size: 12px; line-height: 1.4; }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #333; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    .bold { font-weight: 700; }
  </style>
</head>
<body>
  <div class="center">
    <div style="font-size:16px;font-weight:700;letter-spacing:0.5px;">SMARTGEN LANKA</div>
    <div style="font-size:11px;">${r.branchName} Branch</div>
    <div style="font-size:10.5px;">${r.branchAddress}</div>
    <div style="font-size:10.5px;">Tel: ${r.branchPhone}</div>
  </div>
  <div class="divider"></div>
  <div style="font-size:11px;">
    <div><span class="bold">Invoice:</span> ${r.invoiceRef}</div>
    <div><span class="bold">Date:</span> ${issued}</div>
    <div><span class="bold">Cashier:</span> ${r.cashierName}</div>
    <div><span class="bold">Customer:</span> ${r.customer.name}${r.customer.phoneSuffix ? ` (•••• ${r.customer.phoneSuffix})` : ''}</div>
  </div>
  <div class="divider"></div>
  <table>${rows}</table>
  <div class="divider"></div>
  <table style="font-size:11.5px;">
    <tr><td>Subtotal</td><td style="text-align:right;">LKR ${r.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>
    ${r.itemDiscounts + r.orderDiscount > 0 ? `<tr><td>Discounts</td><td style="text-align:right;">- LKR ${(r.itemDiscounts + r.orderDiscount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>` : ''}
    <tr><td>VAT 0%</td><td style="text-align:right;">LKR ${r.vatAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>
    <tr style="font-size:13.5px;font-weight:700;">
      <td style="padding-top:4px;">TOTAL</td>
      <td style="text-align:right;padding-top:4px;">LKR ${r.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
    </tr>
  </table>
  <div class="divider"></div>
  <table style="font-size:11px;">
    ${paymentRows}
    ${r.changeGiven > 0 ? `<tr class="bold"><td>Change given</td><td style="text-align:right;">LKR ${r.changeGiven.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>` : ''}
  </table>
  ${r.notes ? `<div class="divider"></div><div style="font-size:10.5px;">Note: ${r.notes}</div>` : ''}
  <div class="divider"></div>
  <div class="center" style="font-size:10.5px;">
    <div class="bold">Thank you for choosing SmartGen!</div>
    <div>Smart. Connected. Reliable.</div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;
}

function buildThermalLabelHtml(r: PosReceiptData): string {
  const labels = r.items
    .map(
      (it) => `
      <div class="label">
        <div class="shop">SMARTGEN · ${r.branchName.toUpperCase()}</div>
        <div class="name">${it.name}</div>
        <div class="meta">SKU: ${it.sku} · Qty ${it.qty}</div>
        <div class="price">LKR ${it.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        <div class="ref">${r.invoiceRef}</div>
      </div>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Labels ${r.invoiceRef}</title>
  <style>
    @page { size: 50mm 25mm; margin: 1.5mm; }
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body { margin: 0; padding: 0; }
    .label { width: 47mm; height: 22mm; padding: 1.5mm; page-break-after: always; display: flex; flex-direction: column; justify-content: space-between; border: 0.5pt dashed #ccc; }
    .shop { font-size: 7pt; font-weight: 700; letter-spacing: 0.4px; }
    .name { font-size: 8.5pt; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta { font-size: 7pt; color: #333; }
    .price { font-size: 9pt; font-weight: 700; }
    .ref { font-size: 6.5pt; font-family: 'Courier New', monospace; color: #555; }
  </style>
</head>
<body>
  ${labels}
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;
}

export const PosSaleCompleteModal: React.FC<PosSaleCompleteModalProps> = ({
  receipt,
  onClose,
  onViewInvoices,
  onNewSale,
}) => {
  const [copied, setCopied] = useState(false);

  if (!receipt) return null;

  const issuedTime = new Date(receipt.issuedAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const handleCopy = () => {
    navigator.clipboard?.writeText(receipt.invoiceRef);
    setCopied(true);
    toast.success(`Copied ${receipt.invoiceRef}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintThermalReceipt = () => {
    const win = window.open('', '_blank', 'width=420,height=640');
    if (!win) {
      toast.error('Please allow pop-ups to print thermal receipt');
      return;
    }
    win.document.write(buildThermalReceiptHtml(receipt));
    win.document.close();
  };

  const handlePrintThermalLabel = () => {
    const win = window.open('', '_blank', 'width=360,height=320');
    if (!win) {
      toast.error('Please allow pop-ups to print thermal labels');
      return;
    }
    win.document.write(buildThermalLabelHtml(receipt));
    win.document.close();
  };

  const handleShare = () => {
    const summary = `SmartGen Receipt ${receipt.invoiceRef} · Total ${formatSaleLkr(receipt.total)} · ${receipt.branchName}`;
    navigator.clipboard?.writeText(summary);
    toast.success('Receipt summary copied to clipboard');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2C30]/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sale complete"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[480px] rounded-[24px] border border-[#DCE6E8] bg-white p-6 text-center shadow-[0_24px_60px_rgba(3,53,61,0.24)] sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F8F8] hover:text-[#038593]"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Celebration Check */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#038593] text-white ring-8 ring-[#E6F6F7]">
          <Check className="h-8 w-8" strokeWidth={2.8} />
        </div>

        <h2 className="mt-4 text-[22px] font-bold text-[#038593]">Sale complete</h2>
        <p className="mt-1 text-[12px] text-[#6B7280]">
          Invoice issued at {issuedTime} · {receipt.branchName} Branch
        </p>

        {/* Invoice Reference */}
        <div className="mt-3 flex items-center justify-center gap-2">
          <span className="font-mono text-[20px] font-bold tracking-tight text-[#038593]">
            {receipt.invoiceRef}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] bg-[#F8FBFC] text-[#038593] hover:bg-[#E6F6F7]"
            aria-label="Copy invoice number"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          {copied && (
            <span className="text-[11.5px] font-semibold text-[#038593]">✓ Copied</span>
          )}
        </div>

        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-3 py-0.5 text-[11px] font-semibold text-[#038593]">
          <Check className="h-3 w-3" strokeWidth={2.6} />
          Paid
        </span>

        {/* Payment Summary Box */}
        <div className="mt-4 space-y-2 rounded-[16px] bg-[#EFF8F9] p-4 text-left text-[12.5px]">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#4B5563]">Total</span>
            <span className="text-[16px] font-bold text-[#038593]">
              {formatSaleLkr(receipt.total)}
            </span>
          </div>

          {receipt.payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between text-[#374151]">
              <span>
                Paid · {p.method === 'CASH' ? 'Cash' : p.method === 'CARD' ? 'Card' : 'Transfer'}
                {p.bankName ? ` (${p.bankName})` : ''}
                {p.referenceLast4 ? ` ···· ${p.referenceLast4}` : ''}
              </span>
              <span className="font-semibold">{formatSaleLkr(p.tendered)}</span>
            </div>
          ))}

          {receipt.changeGiven > 0 && (
            <div className="flex items-center justify-between border-t border-[#D6ECEE] pt-2">
              <span className="font-semibold text-[#4B5563]">Change given</span>
              <span className="text-[15px] font-bold text-[#038593]">
                {formatSaleLkr(receipt.changeGiven)}
              </span>
            </div>
          )}
        </div>

        {/* Customer */}
        <div className="mt-3.5 flex items-center justify-center gap-2 text-[12.5px] text-[#374151]">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F6F7] text-[10px] font-bold text-[#038593]">
            {receipt.customer.name
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase() || '')
              .join('')}
          </span>
          <span className="font-semibold">{receipt.customer.name}</span>
          {receipt.customer.phoneSuffix && (
            <span className="text-[#6B7280]">•••• ••• {receipt.customer.phoneSuffix}</span>
          )}
        </div>

        {/* Print & Export Actions */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={handlePrintThermalReceipt}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#038593] text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
          >
            <Printer className="h-4 w-4" />
            <span>Print thermal receipt (80mm)</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handlePrintThermalLabel}
              className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-[10px] border border-[#DCE6E8] bg-white px-2 text-[12px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
            >
              <Tag className="h-3.5 w-3.5" />
              <span>Print label</span>
            </button>
            <button
              type="button"
              onClick={handlePrintThermalReceipt}
              className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-[10px] border border-[#DCE6E8] bg-white px-2 text-[12px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save PDF</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-[10px] border border-[#DCE6E8] bg-white px-2 text-[12px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share link</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-6 text-[12.5px] font-semibold text-[#038593]">
          <button
            type="button"
            onClick={onViewInvoices}
            className="inline-flex items-center gap-1 hover:underline"
          >
            <span>View invoice</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onNewSale}
            className="inline-flex items-center gap-1 hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New sale</span>
          </button>
        </div>

        <p className="mt-3 text-[10.5px] text-[#9CA3AF]">
          Receipt masks full phone and card numbers. Formatted for standard 80mm thermal printers.
        </p>
      </div>
    </div>
  );
};
