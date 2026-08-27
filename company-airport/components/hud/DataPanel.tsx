'use client';

import { useRef, useState } from 'react';

import { Icon } from '@/components/ui/ops/Icon';
import { datasetOrigin, hasDataset } from '@/lib/data/current';
import { importFiles } from '@/lib/data/session';
import type { ImportReport } from '@/lib/data/validate';
import { buildWorkbook, downloadBlob } from '@/lib/data/workbookOut';
import { useAppStore } from '@/store';

// Import and export — where the data comes from now that there is no database.
//
// Built on the same overlay shell as the Feature Hangar (centred sheet, chrome-panel
// surface, one header row with a close button) rather than as a new kind of surface. The
// migration was not licence to introduce a visual language; this is the one control the
// product gained, and it should look like it was always there.
//
// The failure report is the part worth caring about. A workbook is hand-maintained, so it
// WILL have a mistyped enum or a project pointing at a technology somebody deleted, and the
// difference between a usable product and an infuriating one is whether it says which sheet,
// which row and which column. It never imports a partial file: see lib/data/session.ts.

const ACCEPT = '.xlsx,.xls,.csv';

export function DataPanel() {
  const open = useAppStore((state) => state.dataPanelOpen);
  const setOpen = useAppStore((state) => state.setDataPanelOpen);
  const status = useAppStore((state) => state.status);

  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imported, setImported] = useState(false);

  if (!open) return null;

  const loaded = status === 'ready' && hasDataset();
  const origin = datasetOrigin();

  const run = async (files: File[]) => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    setImported(false);
    try {
      const outcome = await importFiles(files);
      setReport(outcome.report);
      setError(outcome.error);
      setImported(outcome.ok);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Import failed.');
    } finally {
      setBusy(false);
      // Clearing the input is what allows the SAME file to be picked again after a fix —
      // a change event does not fire for an unchanged value.
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const exportWorkbook = async () => {
    downloadBlob(await buildWorkbook(), 'aerodrome-data.xlsx');
  };

  const errors = report?.issues.filter((issue) => issue.severity === 'error') ?? [];

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-start justify-center bg-black/50 px-4 pt-16 pb-16 backdrop-blur-sm">
      <div className="flex max-h-full w-full max-w-[560px] flex-col overflow-hidden rounded-xl border border-chrome-border bg-chrome-panel shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
        <header className="flex items-center justify-between gap-3 border-b border-chrome-border px-4 py-3">
          <div>
            <h2 className="text-[14px] font-semibold text-text-primary">Data</h2>
            <p className="text-[11px] text-text-muted">
              The airport is drawn from a workbook — import one to fill it, export to keep
              your changes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close data panel"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-text-muted transition-colors hover:bg-white/[0.06] hover:text-text-primary"
          >
            <Icon name="close" size={14} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            data-import-input
            className="hidden"
            onChange={(event) => void run([...(event.target.files ?? [])])}
          />

          <button
            type="button"
            disabled={busy}
            data-import-open
            onClick={() => inputRef.current?.click()}
            className="flex w-full items-center gap-2.5 rounded-md bg-brand-accent/12 px-3 py-2.5 text-[12px] text-text-primary ring-1 ring-inset ring-brand-accent/40 transition-colors hover:bg-brand-accent/20 disabled:opacity-50"
          >
            <Icon name="upload" size={14} className="shrink-0 text-brand-accent" />
            <span className="text-left">
              {busy ? 'Reading…' : loaded ? 'Import a different workbook' : 'Import a workbook or CSV files'}
              <span className="mt-0.5 block text-[10.5px] text-text-muted">
                One .xlsx with a sheet per table, or several .csv files named after them.
              </span>
            </span>
          </button>

          {loaded && (
            <div className="mt-3 rounded-md bg-chrome-inset px-3 py-2 text-[11px] text-text-secondary">
              <div className="text-text-primary">
                {origin.sourceNames.length > 0
                  ? origin.sourceNames.join(', ')
                  : 'Loaded dataset'}
              </div>
              <div className="mt-0.5 text-[10.5px] text-text-muted">
                {origin.persisted
                  ? 'Kept in this browser. Export to save it somewhere you control.'
                  : null}
              </div>
              {!origin.persisted && (
                <div className="mt-1 text-[10.5px] leading-snug text-brand-amber">
                  This browser is not storing the data — changes will be lost on reload.
                  Download the workbook to keep them.
                </div>
              )}
            </div>
          )}

          <div className="mt-3 flex flex-col gap-1.5">
            <button
              type="button"
              disabled={!loaded}
              data-export-workbook
              onClick={() => void exportWorkbook()}
              className="flex items-center gap-2 rounded px-1.5 py-[6px] text-[11.5px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Icon name="download" size={12} className="shrink-0 text-text-faint" />
              Download workbook (.xlsx)
            </button>
            <a
              href="/data/aerodrome-data-template.xlsx"
              download
              data-download-template
              className="flex items-center gap-2 rounded px-1.5 py-[6px] text-[11.5px] text-text-secondary transition-colors hover:bg-white/[0.07] hover:text-text-primary"
            >
              <Icon name="download" size={12} className="shrink-0 text-text-faint" />
              Download example workbook
            </a>
          </div>

          {error && (
            <div className="mt-3 rounded-md bg-brand-coral/15 px-2 py-1.5 text-[10.5px] text-brand-coral">
              {error}
            </div>
          )}

          {report && (
            <div className="mt-4 border-t border-chrome-border pt-3">
              <div className="mb-2 flex items-center gap-2 text-[11.5px]">
                <span
                  className={
                    imported ? 'font-medium text-brand-emerald' : 'font-medium text-brand-coral'
                  }
                  data-import-result={imported ? 'ok' : 'failed'}
                >
                  {imported ? 'Imported' : 'Import failed'}
                </span>
                {!imported && (
                  <span className="text-text-muted">
                    nothing was loaded — the file is unchanged
                  </span>
                )}
              </div>

              <ul className="flex flex-col gap-[3px]">
                {report.summaries.map((summary) => {
                  const bad = errors.some((issue) => issue.sheet === summary.sheet);
                  return (
                    <li
                      key={summary.sheet}
                      className="flex items-center justify-between gap-3 text-[11px]"
                    >
                      <span className="flex items-center gap-1.5 text-text-secondary">
                        <span className={bad ? 'text-brand-coral' : 'text-brand-emerald'}>
                          {bad ? '✗' : '✓'}
                        </span>
                        {summary.sheet}
                      </span>
                      <span className="text-text-muted">
                        {summary.present ? `${summary.accepted} records` : 'not in file'}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {errors.length > 0 && (
                <ul className="mt-2.5 flex flex-col gap-1 border-t border-chrome-border pt-2.5">
                  {errors.slice(0, 25).map((issue, index) => (
                    <li
                      key={`${issue.sheet}-${issue.row}-${issue.column}-${index}`}
                      className="text-[10.5px] leading-snug text-brand-coral"
                    >
                      <span className="text-text-muted">
                        {issue.sheet}
                        {issue.row !== null ? ` row ${issue.row}` : ''}
                        {issue.column ? ` · ${issue.column}` : ''}
                      </span>{' '}
                      {issue.message}
                    </li>
                  ))}
                  {errors.length > 25 && (
                    <li className="text-[10.5px] text-text-muted">
                      …and {errors.length - 25} more.
                    </li>
                  )}
                </ul>
              )}

              {report.unknownSheets.length > 0 && (
                <p className="mt-2 text-[10.5px] leading-snug text-text-muted">
                  Ignored: {report.unknownSheets.join(', ')}.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
