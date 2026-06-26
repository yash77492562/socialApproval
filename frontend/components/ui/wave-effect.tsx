'use client';

import { useRef, useEffect } from 'react';

interface WaveEffectProps {
  isActive: boolean;
  analyzerRef?: React.MutableRefObject<AnalyserNode | null>;
  mode?: 'record' | 'playback' | 'idle';
  playbackProgress?: number; // 0–1
  className?: string;
}

const BARS = 48;
const GAP = 3;

// Color stops per mode: [top, mid, bottom]
const PALETTE = {
  record:   ['#f87171', '#e11d48', '#fda4af'],
  playback: ['#a78bfa', '#7c3aed', '#c4b5fd'],
  idle:     ['#94a3b8', '#64748b', '#cbd5e1'],
} as const;

function fakeFreq(t: number, phase: number): number {
  let v = Math.sin(t * Math.PI * 2  + phase)        * 0.50;
  v    += Math.sin(t * Math.PI * 5  + phase * 1.3)  * 0.25;
  v    += Math.sin(t * Math.PI * 11 + phase * 0.7)  * 0.15;
  v    += Math.sin(t * Math.PI * 19 + phase * 1.9)  * 0.08;
  const envelope = Math.pow(Math.sin(t * Math.PI), 0.6);
  return Math.max(0, (v * 0.5 + 0.5) * envelope);
}

/**
 * Liquid Bars wave effect.
 *
 * Reads AnalyserNode data every RAF frame when analyzerRef is provided.
 * Falls back to a layered sine idle animation when no audio is present,
 * so it never goes completely flat.
 *
 * Props
 * ─────
 * isActive        — mount/unmount the animation loop
 * analyzerRef     — ref to a Web Audio AnalyserNode (mic or speaker)
 * mode            — 'record' | 'playback' | 'idle'  (controls palette)
 * playbackProgress — 0–1, draws a scrub line in playback mode
 * className       — extra Tailwind classes for the <canvas>
 */
export function WaveEffect({
  isActive,
  analyzerRef,
  mode = 'idle',
  playbackProgress = 0,
  className = '',
}: WaveEffectProps) {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const rafRef       = useRef<number>(0);
  const phaseRef     = useRef(0);
  const progressRef  = useRef(playbackProgress);

  // Keep progressRef current without restarting the draw loop
  useEffect(() => {
    progressRef.current = playbackProgress;
  }, [playbackProgress]);

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [topColor, midColor, botColor] = PALETTE[mode];

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      phaseRef.current += 0.038;
      const phase = phaseRef.current;

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Sample real frequency data if an analyzer is connected
      const analyzer = analyzerRef?.current ?? null;
      let freqData: Uint8Array | null = null;
      if (analyzer) {
        freqData = new Uint8Array(analyzer.frequencyBinCount);
        analyzer.getByteFrequencyData(freqData as Uint8Array<ArrayBuffer>);
      }

      const barW = W / BARS;

      for (let i = 0; i < BARS; i++) {
        const t = i / (BARS - 1);

        let amp: number;
        if (freqData) {
          // Bias index toward lower bins — musical energy concentrates there
          const binIdx = Math.floor(Math.pow(t, 1.4) * (freqData.length - 1));
          const real = freqData[binIdx] / 255;
          // Blend a small idle wave so bars never snap to zero between sounds
          const idle = fakeFreq(t, phase) * 0.12;
          amp = real * 0.88 + idle;
        } else {
          amp = fakeFreq(t, phase);
        }

        const barH = Math.max(4, amp * H * 0.88);
        const x    = i * barW + GAP / 2;
        const y    = (H - barH) / 2;
        const w    = barW - GAP;
        const r    = Math.min(w / 2, barH / 2, 6);

        // Vertical gradient: bright top → saturated mid → soft bottom
        const grad = ctx.createLinearGradient(0, y, 0, y + barH);
        grad.addColorStop(0,   topColor);
        grad.addColorStop(0.5, midColor);
        grad.addColorStop(1,   botColor);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, w, barH, r);
        ctx.fill();

        // Faint glow cap at the tip of each bar
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = topColor;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + Math.min(w / 2, 5), Math.min(w / 2, 5), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Dashed scrub line for playback progress
      const prog = progressRef.current;
      if (mode === 'playback' && prog > 0 && prog < 1) {
        const px = prog * W;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(px, 6);
        ctx.lineTo(px, H - 6);
        ctx.stroke();
        ctx.restore();
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, mode, analyzerRef]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={64}
      className={`w-full ${className}`}
      style={{ display: 'block', height: '4rem' }}
      aria-hidden="true"
    />
  );
}