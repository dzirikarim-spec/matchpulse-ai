import { useEffect, useRef, useState } from 'react';
import { searchRemoteJobs, stripHtml } from '../remotive';
import type { RemoteJob } from '../remotive';
import {
  Briefcase,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  X,
  XCircle,
} from 'lucide-react';

export function JobsBrowser({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (job: RemoteJob) => void;
}) {
  const [query, setQuery] = useState('');
  const [jobs, setJobs] = useState<RemoteJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  const runSearch = async (q: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const results = await searchRemoteJobs(q, controller.signal);
      setJobs(results);
      setLoaded(true);
      if (!results.length) setError('No jobs matched that search. Try a broader term like "developer" or "sales".');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && !loaded && !loading) runSearch('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Briefcase className="h-5 w-5 text-emerald-500" />
              Find Real Jobs
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live remote listings from Remotive — pick one to analyze against your CV
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            aria-label="Close job browser"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          className="flex gap-2 border-b border-slate-200 p-4 dark:border-slate-800"
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs, e.g. frontend developer, marketing..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-600 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-4">
          {loading && !jobs.length && (
            <div className="flex flex-col items-center gap-3 py-12 text-slate-500 dark:text-slate-400">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
              <p className="text-sm">Loading live jobs from Remotive...</p>
            </div>
          )}

          {error && !loading && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-400">
              <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {!loading && !error && (
            <ul className="space-y-3">
              {jobs.map((job) => (
                <li
                  key={job.id}
                  className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-emerald-500/50 dark:border-slate-800"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900 dark:text-white">{job.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{job.company_name}</p>
                      {job.location && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-500">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </p>
                      )}
                      <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {stripHtml(job.description)}
                      </p>
                    </div>
                    <div className="flex flex-shrink-0 flex-col items-end gap-2">
                      <button
                        onClick={() => {
                          onSelect(job);
                          onClose();
                        }}
                        className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-emerald-600 active:scale-95"
                      >
                        Select Job
                      </button>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-slate-400 transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
                      >
                        Original
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
