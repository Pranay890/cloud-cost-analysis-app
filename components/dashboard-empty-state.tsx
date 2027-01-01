'use client';

import Papa from 'papaparse';
import { Cloud, Loader2, Sparkles, Upload } from 'lucide-react';
import { DragEvent, useRef, useState } from 'react';
import { BillingRecord } from '@/lib/types';
import { normalizeRecord } from '@/lib/utils';

interface EmptyStateProps {
  onUploadComplete: () => Promise<void>;
}

const FEATURES = [
  'Real-time cost visibility across all cloud providers',
  'Detect anomalies and unusual spending patterns',
  'AI-powered optimization recommendations',
];

const PROVIDERS = [
  {
    name: 'AWS',
    className: 'border-blue-200/80 bg-blue-50/80 text-blue-700',
  },
  {
    name: 'GCP',
    className: 'border-rose-200/80 bg-rose-50/80 text-rose-600',
  },
  {
    name: 'Azure',
    className: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700',
  },
];

const REQUIRED_COLUMNS = ['date', 'service_name', 'cost'];

export function DashboardEmptyState({ onUploadComplete }: EmptyStateProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const isBusy = loading || loadingSample;

  const handleFile = async (file: File) => {
    setLoading(true);
    setStatus(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const records = (results.data as Record<string, unknown>[])
          .map((row) => normalizeRecord(row))
          .filter(Boolean) as BillingRecord[];

        if (!records.length) {
          setStatus({
            type: 'error',
            text: 'No valid rows found. Required columns: date, service_name, cost.',
          });
          setLoading(false);
          return;
        }

        try {
          const response = await fetch('/api/billing', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ records }),
          });

          const data = await response.json();

          if (!response.ok) {
            setStatus({
              type: 'error',
              text: data.message ?? 'Upload failed. Please try again.',
            });
            setLoading(false);
            return;
          }

          setStatus({
            type: 'success',
            text: 'Data uploaded successfully. Loading dashboard...',
          });
          await onUploadComplete();
        } catch (error) {
          console.error(error);
          setStatus({ type: 'error', text: 'Upload failed. Please try again.' });
          setLoading(false);
        }
      },
      error: (error) => {
        setStatus({ type: 'error', text: error.message });
        setLoading(false);
      },
    });
  };

  const handleUseSampleDataset = async () => {
    if (isBusy) return;
    setLoadingSample(true);
    setStatus(null);

    try {
      const response = await fetch('/api/reset', { method: 'POST' });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setStatus({
          type: 'error',
          text: data.message ?? 'Unable to load sample dataset. Please try again.',
        });
        setLoadingSample(false);
        return;
      }

      setStatus({
        type: 'success',
        text: 'Sample dataset loaded. Opening dashboard...',
      });
      await onUploadComplete();
    } catch (error) {
      console.error(error);
      setStatus({
        type: 'error',
        text: 'Unable to load sample dataset. Please try again.',
      });
      setLoadingSample(false);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isBusy) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isBusy) return;

    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    const isCsv = file.type === 'text/csv' || file.name.toLowerCase().endsWith('.csv');
    if (!isCsv) {
      setStatus({ type: 'error', text: 'Please drop a valid .csv file.' });
      return;
    }

    void handleFile(file);
  };

  return (
    <div className="relative flex w-full flex-1 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-50/50 via-white to-sky-50/40 px-6 py-8 sm:px-10">
      {/* Subtle edge-faded grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(rgba(203,213,225,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(203,213,225,0.35) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 75% at 50% 50%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 75% at 50% 50%, #000 35%, transparent 100%)',
        }}
      />

      {/* Soft ambient blue & cyan glow effects (pure radial gradients — zero GPU blur cost) */}
      <div className="pointer-events-none absolute -right-24 -top-28 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.1)_0%,rgba(37,99,235,0.03)_42%,transparent_70%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/4 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.09)_0%,rgba(16,185,129,0.04)_40%,transparent_70%)]" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.1)_0%,rgba(56,189,248,0.03)_45%,transparent_72%)]" />

      <div className="relative w-full max-w-5xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
          {/* Left Hero Column */}
          <div className="space-y-6">
            <div className="flex">
              <div className="relative">
                <div className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.16)_0%,rgba(37,99,235,0.05)_45%,transparent_72%)]" />
                <div className="relative rounded-[1.35rem] bg-blue-100/50 p-1.5 shadow-[0_10px_28px_-8px_rgba(37,99,235,0.22)] ring-1 ring-blue-200/60">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-200/80 bg-gradient-to-br from-white via-blue-50/90 to-blue-100/70">
                    <Cloud className="h-8 w-8 text-primary" strokeWidth={1.9} />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-[2.6rem] font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
                Unlock your{' '}
                <span className="bg-gradient-to-r from-[#2563EB] via-[#2B7BF6] to-[#0EA5E9] bg-clip-text text-transparent">
                  cloud insights
                </span>
              </h1>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {PROVIDERS.map(({ name, className }) => (
                  <span
                    key={name}
                    className={`inline-flex items-center rounded-full border px-3.5 py-1 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <ul className="space-y-3 pt-1">
              {FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-slate-600">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-sky-400 ring-4 ring-blue-500/15" />
                  <span className="text-sm font-medium">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Upload Card (soft radial glow — zero GPU blur cost) */}
          <div className="relative">
            <div className="pointer-events-none absolute -inset-10 rounded-[2.5rem] bg-[radial-gradient(circle_at_32%_28%,rgba(59,130,246,0.11)_0%,transparent_58%),radial-gradient(circle_at_78%_80%,rgba(14,165,233,0.08)_0%,transparent_56%)]" />

            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-[0_20px_50px_-20px_rgba(37,99,235,0.16),0_4px_16px_-6px_rgba(15,23,42,0.06)] ring-1 ring-white/80 transition-shadow duration-300 hover:shadow-[0_24px_56px_-18px_rgba(37,99,235,0.22),0_6px_20px_-6px_rgba(15,23,42,0.08)]">
              <div className="space-y-6 p-7 sm:p-8">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    Upload your billing CSV
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">
                    Drag and drop or click to select your file
                  </p>
                </div>

                <div
                  role="button"
                  tabIndex={isBusy ? -1 : 0}
                  aria-disabled={isBusy}
                  onClick={() => !isBusy && inputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (isBusy) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      inputRef.current?.click();
                    }
                  }}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`group rounded-xl border-2 border-dashed p-8 text-center transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    isDragging
                      ? 'border-primary bg-blue-50/75 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.15)]'
                      : 'border-slate-300/85 bg-slate-50/65 hover:border-primary/45 hover:bg-blue-50/45'
                  } ${isBusy ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
                >
                  <div className="mb-3.5 flex justify-center">
                    <div className="rounded-xl bg-blue-100/80 p-3 shadow-sm ring-1 ring-blue-200/70 transition-transform duration-200 group-hover:-translate-y-0.5">
                      <Upload className="h-7 w-7 text-primary" />
                    </div>
                  </div>
                  <p className="font-semibold text-foreground">
                    {isDragging ? 'Drop your CSV file here' : 'Click to upload'}
                  </p>
                  <p className="mt-1 text-xs text-muted">or drag and drop your CSV file</p>
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleFile(file);
                    event.target.value = '';
                  }}
                />

                <div className="space-y-2.5 border-t border-slate-100 pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Required columns:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {REQUIRED_COLUMNS.map((col) => (
                      <code
                        key={col}
                        className="rounded-lg border border-slate-200/90 bg-slate-50/90 px-2.5 py-1 font-mono text-xs text-slate-600"
                      >
                        {col}
                      </code>
                    ))}
                  </div>
                </div>

                {status && (
                  <div
                    className={`rounded-lg border px-3.5 py-2.5 text-sm ${
                      status.type === 'error'
                        ? 'border-rose-200/90 bg-rose-50/80 text-rose-700'
                        : 'border-emerald-200/90 bg-emerald-50/80 text-emerald-700'
                    }`}
                  >
                    {status.text}
                  </div>
                )}

                {loading && (
                  <div className="flex items-center justify-center gap-2 text-primary">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm font-medium">Processing CSV...</span>
                  </div>
                )}
              </div>

              {/* Quiet Footer Strip — Sample Dataset CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-7 py-4 sm:px-8">
                <span className="text-sm text-slate-500">No dataset handy?</span>
                <button
                  type="button"
                  onClick={() => void handleUseSampleDataset()}
                  disabled={isBusy}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-200/90 bg-blue-50/75 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-100/80 hover:shadow-[0_4px_14px_-4px_rgba(37,99,235,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loadingSample ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {loadingSample ? 'Loading sample...' : 'Use Sample Dataset'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
