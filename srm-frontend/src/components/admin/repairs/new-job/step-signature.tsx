'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Smartphone, X } from 'lucide-react';
import type { NewJobDraft } from './new-job-types';

interface StepSignatureProps {
  draft: NewJobDraft;
  onChange: (patch: Partial<NewJobDraft>) => void;
  onEditCustomer: () => void;
  error?: string;
}

export const StepSignature: React.FC<StepSignatureProps> = ({
  draft,
  onChange,
  onEditCustomer,
  error,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [showTypeFallback, setShowTypeFallback] = useState(Boolean(draft.typedSignature));
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [handMode, setHandMode] = useState(false);

  // Restore saved signature onto canvas if returning to step
  useEffect(() => {
    if (!draft.signatureDataUrl || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = draft.signatureDataUrl;
  }, [draft.signatureDataUrl, handMode]);

  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const t = e.touches[0];
      return { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.strokeStyle = '#038593';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawingRef.current || !canvasRef.current) return;
    drawingRef.current = false;
    onChange({
      signatureDataUrl: canvasRef.current.toDataURL('image/png'),
      customerAbsent: false,
      signedAt: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
  };

  const clearCanvas = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    onChange({ signatureDataUrl: null, signedAt: null });
  };

  return (
    <div className="space-y-5">
      {/* Context Bar */}
      {draft.customer && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E4ECEE] bg-[#F5F9FA] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11px] font-bold text-[#038593]">
              {draft.customer.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#1F2937]">
                {draft.customer.name}{' '}
                <span className="font-normal text-[#6B7280]">{draft.customer.maskedPhone}</span>
              </p>
              <p className="truncate text-[11.5px] text-[#6B7280]">
                {draft.brand} {draft.model}
                {draft.imei ? ` · IMEI ...${draft.imei.replace(/\D/g, '').slice(-6)}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditCustomer}
            className="shrink-0 text-[12.5px] font-semibold text-[#038593] hover:underline"
          >
            Edit
          </button>
        </div>
      )}

      <div>
        <h1 className="text-[24px] font-bold leading-tight tracking-[-0.015em] text-[#038593] sm:text-[26px]">
          Customer signature
        </h1>
        <p className="mt-1 text-[13.5px] text-[#656062]">
          Hand the device to the customer. They read the points below, then sign with a finger or stylus.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setHandMode(true)}
        className="inline-flex h-[40px] items-center gap-2 rounded-[10px] border border-[#038593] bg-white px-4 text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
      >
        <Smartphone className="h-4 w-4" />
        <span>Hand to customer</span>
      </button>

      {/* Terms Card */}
      <div className="rounded-[16px] border border-[#D4ECEE] bg-[#EBF7F8] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13.5px] font-bold text-[#038593]">Please read before signing</h2>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
            Terms v3
          </span>
        </div>

        <ol className="mt-3 space-y-2 text-[12.5px] leading-[19px] text-[#4B5563]">
          <li className="flex gap-2.5">
            <span className="font-bold text-[#038593]">1</span>
            <span>We have recorded the device and fault shown on this job, and the photos taken today.</span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-bold text-[#038593]">2</span>
            <span>We are not responsible for data on the device. Please back up before repair.</span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-bold text-[#038593]">3</span>
            <span>Devices not collected within 30 days of the ready notice may be handled under our uncollected devices policy.</span>
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowFullTerms(true)}
          className="mt-3 text-[12.5px] font-semibold text-[#038593] hover:underline"
        >
          Read full terms
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Signature Pad */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
          <span className="font-semibold text-[#038593]">Customer signature (required)</span>
          <button
            type="button"
            onClick={clearCanvas}
            className="font-semibold text-[#6B7280] hover:text-[#DC2626]"
          >
            Clear
          </button>
        </div>

        <div className="relative overflow-hidden rounded-[16px] border border-dashed border-[#BFD4D6] bg-white">
          <canvas
            ref={canvasRef}
            width={620}
            height={190}
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={moveDraw}
            onTouchEnd={endDraw}
            className="h-[190px] w-full touch-none cursor-crosshair"
          />
          <span className="pointer-events-none absolute bottom-10 left-5 right-5 border-b border-[#DCE6E8] text-[12px] text-[#0297A5]">
            x
          </span>
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[11.5px] text-[#6B7280]">
            Sign here
          </span>
        </div>
      </div>

      {/* Type name fallback */}
      <div>
        <button
          type="button"
          onClick={() => setShowTypeFallback((p) => !p)}
          className="text-[12.5px] font-semibold text-[#038593] hover:underline"
        >
          Can&apos;t sign? Type name instead
        </button>

        {showTypeFallback && (
          <input
            type="text"
            value={draft.typedSignature}
            onChange={(e) =>
              onChange({
                typedSignature: e.target.value,
                customerAbsent: false,
                signedAt: e.target.value.trim()
                  ? new Date().toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : null,
              })
            }
            placeholder="Type customer full name"
            className="mt-2 h-[44px] w-full rounded-[11px] border border-[#DCE6E8] bg-white px-3.5 font-serif text-[16px] italic text-[#038593] focus:border-[#038593] focus:outline-none"
          />
        )}
      </div>

      {/* Terms checkbox */}
      <label className="flex items-start gap-3 rounded-[12px] border border-[#DCE6E8] bg-white px-4 py-3 text-[12.5px] text-[#4B5563]">
        <input
          type="checkbox"
          checked={draft.termsAccepted}
          onChange={(e) => onChange({ termsAccepted: e.target.checked, customerAbsent: false })}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#B9C8CC] accent-[#038593]"
        />
        <span>I agree to the terms above and confirm the details of my device are correct.</span>
      </label>

      <div className="flex flex-col gap-1 text-[11.5px] text-[#6B7280]">
        <span>
          {draft.signedAt
            ? `Signed by ${draft.customer?.name || 'Customer'} on ${draft.signedAt}`
            : `Signed by ${draft.customer?.name || 'Customer'} on {date and time} appears after signing`}
        </span>
        <button
          type="button"
          onClick={() =>
            onChange({
              customerAbsent: !draft.customerAbsent,
              signatureDataUrl: null,
              typedSignature: '',
              termsAccepted: false,
              signedAt: null,
            })
          }
          className="w-fit font-semibold text-[#038593] hover:underline"
        >
          {draft.customerAbsent
            ? '✓ Marked as unsigned intake (customer signs at collection)'
            : "Customer isn't here"}
        </button>
      </div>

      {/* Full Terms Modal */}
      {showFullTerms && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF3F4]">
              <h3 className="text-[16px] font-bold text-[#038593]">Repair Intake Terms (v3)</h3>
              <button
                type="button"
                onClick={() => setShowFullTerms(false)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F6F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-[#4B5563]">
              <p>1. All visible conditions and faults are recorded upon intake along with optional reference photos.</p>
              <p>2. Customers are advised to back up personal data before repair. SmartGen is not liable for data loss during diagnostic or repair procedures.</p>
              <p>3. Advance payments are deducted from the final invoice upon collection.</p>
              <p>4. Devices uncollected 30 days after ready notification are handled under the shop&apos;s uncollected items policy.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowFullTerms(false)}
              className="mt-5 h-[42px] w-full rounded-[12px] bg-[#038593] text-[13.5px] font-semibold text-white hover:bg-[#02717D]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Hand to Customer Modal */}
      {handMode && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#023940]/85 p-4"
        >
          <div className="w-full max-w-[560px] rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#038593]">
                Please sign to confirm intake
              </h3>
              <button
                type="button"
                onClick={() => setHandMode(false)}
                className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F6F7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              {draft.brand} {draft.model} · {draft.faultDescription || 'Repair intake'}
            </p>
            <div className="mt-4 overflow-hidden rounded-[16px] border border-dashed border-[#0297A5] bg-[#FBFDFE]">
              <canvas
                ref={canvasRef}
                width={620}
                height={220}
                onMouseDown={startDraw}
                onMouseMove={moveDraw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={moveDraw}
                onTouchEnd={endDraw}
                className="h-[220px] w-full touch-none cursor-crosshair"
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={clearCanvas}
                className="rounded-[12px] border border-[#DCE6E8] px-4 py-2.5 text-[13px] font-semibold text-[#4B5563]"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setHandMode(false)}
                className="rounded-[12px] bg-[#038593] px-6 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#02717D]"
              >
                Done signing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
