'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, CheckCircle2 } from 'lucide-react';
import { Button, Card } from '@/components/ui/primitives';
import type { Booking } from '@/lib/types';

export function ContractSignaturePad({
  booking,
  onSaveSignature,
}: {
  booking: Booking;
  onSaveSignature: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0B1F4B';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [booking.id]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    setHasStroke(true);
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    onSaveSignature(canvas.toDataURL('image/png'));
  };

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-bold text-[#1D5BFF]">{booking.id}</p>
          <h3 className="text-sm font-bold text-[#0F172A]">
            Rental Agreement · {booking.vehicleName}
          </h3>
          <p className="text-xs text-[#64748B]">Renter: {booking.customerName}</p>
        </div>
        {booking.contractSigned && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#10B981]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Signed
          </span>
        )}
      </div>

      <div className="rounded-xl bg-[#F8FAFC] p-3 text-[11px] leading-relaxed text-[#475569]">
        This Digital Rental Agreement authorizes <strong>{booking.customerName}</strong> to operate{' '}
        <strong>{booking.vehicleName}</strong> from {booking.pickupDate} to {booking.returnDate} at{' '}
        {booking.pickupLocation}. Renter agrees to return the vehicle in recorded inspection condition.
      </div>

      {booking.contractSigned && booking.contractSignatureDataUrl ? (
        <div className="rounded-xl border border-[#10B981]/40 bg-[#ECFDF5]/40 p-3">
          <p className="mb-1 text-[10px] font-semibold text-[#047857]">Captured E-Signature</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={booking.contractSignatureDataUrl}
            alt="Customer signature"
            className="h-20 w-full rounded-lg bg-white object-contain border border-[#E6ECF5]"
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
              <PenTool className="h-3.5 w-3.5 text-[#1D5BFF]" />
              Sign below
            </span>
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] hover:text-[#EF4444]"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={420}
            height={140}
            data-testid="signature-canvas"
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerLeave={handleUp}
            className="h-32 w-full touch-none rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white cursor-crosshair"
          />
          <Button size="sm" className="w-full" disabled={!hasStroke} onClick={handleSave}>
            Save Digital Signature
          </Button>
        </div>
      )}
    </Card>
  );
}
