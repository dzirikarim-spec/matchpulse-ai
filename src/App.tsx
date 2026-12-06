import { useRef, useState } from 'react';
import { analyzeMatch } from './groq';
import { downloadReport } from './report';
import { extractTextFromPdf } from './pdf';
import { buildJobText } from './remotive';
import type { RemoteJob } from './remotive';
import { useTheme } from './hooks/useTheme';
import { ThemeToggle } from './components/ThemeToggle';
import { ScoreRing } from './components/ScoreRing';
import { CopyButton } from './components/CopyButton';
import { ResultsDashboard } from './components/ResultsDashboard';
import { JobsBrowser } from './components/JobsBrowser';
import { SAMPLE_CV, SAMPLE_JOB } from './sampleData';
import type { MatchAnalysis } from './types';
import {
  Activity,
  AlertCircle,
  Briefcase,
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  FileText,
  FilePlus2,
  FileUp,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';

function TextArea({
  value,
  onChange,
  label,
  icon,
  placeholder,
  onLoadSample,
  sampleLabel,
  extraAction,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  onLoadSample: () => void;
  sampleLabel: string;
  extraAction?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
          {icon}
          {label}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {extraAction}
          <button
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            {sampleLabel}
          </button>
        </div>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        className="h-72 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:placeholder:text-slate-500"
      />
      <div className="mt-2 flex justify-between text-xs text-slate-400 dark:text-slate-500">
        <span>{value.trim() ? 'Ready' : 'Waiting for input'}</span>
        <span>{value.length.toLocaleString()} chars</span>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const builtInKey = (import.meta.env.VITE_GROQ_API_KEY ?? '').trim();
  const [cv, setCv] = useState('');
  const [job, setJob] = useState('');
  const [customKey, setCustomKey] = useState(() => sessionStorage.getItem('mp-groq-key') ?? '');
  const [showKey, setShowKey] = useState(false);
  const [remember, setRemember] = useState(false);
  const [useCustomKey, setUseCustomKey] = useState(() => !builtInKey || !!sessionStorage.getItem('mp-groq-key'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<MatchAnalysis | null>(null);
  const [jobsOpen, setJobsOpen] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(() => !builtInKey || !!sessionStorage.getItem('mp-groq-key'));
  const fileRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handlePdfUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Please choose a .pdf file.');
      return;
    }
    setPdfBusy(true);
    setPdfError(null);
    try {
      const text = await extractTextFromPdf(file);
      setCv(text);
    } catch (e) {
      setPdfError(e instanceof Error ? e.message : 'Could not read this PDF. Please paste the text manually.');
    } finally {
      setPdfBusy(false);
    }
  };

  const handleSelectJob = (job: RemoteJob) => {
    setJob(buildJobText(job));
    setError(null);
  };

  const activeKey = (useCustomKey ? customKey : builtInKey).trim();
  const ready = cv.trim().length > 50 && job.trim().length > 50 && activeKey.length > 10;

  const handleAnalyze = async () => {
    if (!ready || loading) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setAnalysis(null);

    if (useCustomKey && remember) sessionStorage.setItem('mp-groq-key', customKey.trim());
    else sessionStorage.removeItem('mp-groq-key');

    try {
      const result = await analyzeMatch(cv, job, activeKey, controller.signal);
      setAnalysis(result);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200 transition-colors duration-300 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/70 backdrop-blur-md dark:border-slate-800/60 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                MatchPulse <span className="text-emerald-500">AI</span>
              </span>
              <span className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                CV &amp; Job Match Analyzer
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero data stored — runs in your browser
            </span>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <section className="py-12 text-center sm:py-16">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            Powered by GPT-OSS 120B via Groq Cloud
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Does your CV actually match{' '}
            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              the job?
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
            Paste your resume and any job description. Get an instant match score, skill gap
            analysis, rewritten high-impact bullets, and the interview questions you're most
            likely to face — all in seconds.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <TextArea
            value={cv}
            onChange={setCv}
            label="Paste Your CV / Resume Text"
            icon={<FileText className="h-4 w-4 text-emerald-500" />}
            placeholder="Paste your full CV or resume text here, or upload a PDF... (min. 50 characters)"
            onLoadSample={() => setCv(SAMPLE_CV)}
            sampleLabel="Load Sample CV"
            extraAction={
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    handlePdfUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={pdfBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition-all hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-400"
                >
                  {pdfBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileUp className="h-3.5 w-3.5" />
                  )}
                  {pdfBusy ? 'Reading PDF...' : 'Upload PDF CV'}
                </button>
              </>
            }
          />
          <TextArea
            value={job}
            onChange={setJob}
            label="Paste Target Job Description"
            icon={<Wand2 className="h-4 w-4 text-teal-500" />}
            placeholder="Paste the full job description here, or pick a live job... (min. 50 characters)"
            onLoadSample={() => setJob(SAMPLE_JOB)}
            sampleLabel="Load Sample Job"
            extraAction={
              <button
                onClick={() => setJobsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-teal-500/10 px-2.5 py-1.5 text-xs font-medium text-teal-700 transition-all hover:bg-teal-500/20 dark:text-teal-400"
              >
                <Briefcase className="h-3.5 w-3.5" />
                Find Real Jobs
              </button>
            }
          />
        </section>

        {pdfError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            {pdfError}
          </div>
        )}

        <JobsBrowser open={jobsOpen} onClose={() => setJobsOpen(false)} onSelect={handleSelectJob} />

        <section className="card mt-6 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex-1">
              <button
                onClick={() => setAdvancedOpen((o) => !o)}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
              >
                <KeyRound className="h-4 w-4" />
                Advanced: Custom API Key
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${advancedOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {advancedOpen && (
                <div className="mt-3">
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Groq Cloud API Key
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      Get a free key
                    </a>
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={customKey}
                      onChange={(e) => {
                        setCustomKey(e.target.value);
                        setUseCustomKey(true);
                      }}
                      placeholder={useCustomKey ? 'gsk_...' : 'Leave empty to use the built-in key'}
                      autoComplete="off"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                    />
                    <button
                      onClick={() => setShowKey((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-300"
                      aria-label={showKey ? 'Hide API key' : 'Show API key'}
                    >
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-emerald-500"
                    />
                    Remember key for this browser session only (cleared when you close the tab)
                  </label>
                </div>
              )}
            </div>
            <button
              onClick={handleAnalyze}
              disabled={!ready || loading}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-xl hover:shadow-emerald-500/30 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Match
                </>
              )}
            </button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400 dark:text-slate-500">
            {useCustomKey && customKey.trim()
              ? 'Your key is used only in your browser to call Groq directly. It is never sent to our servers, and nothing you paste is saved anywhere.'
              : 'Ready to go — no setup needed. Nothing you paste is saved anywhere.'}
          </p>
        </section>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-700 dark:text-red-400">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Analysis failed</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {loading && (
          <div className="mt-10 flex flex-col items-center gap-4 text-slate-500 dark:text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            <p className="animate-pulse-soft text-sm font-medium">
              Analyzing your CV against the job description...
            </p>
          </div>
        )}

        {analysis && !loading && (
          <div ref={resultsRef} className="mt-12 scroll-mt-20">
            <div className="mb-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Your Match Report
              </h2>
              <button
                onClick={() => downloadReport(cv, job, analysis)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-emerald-500 hover:text-emerald-600 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
              >
                <Download className="h-4 w-4" />
                Download Analysis Report
              </button>
            </div>

            <div className="card mb-6 flex flex-col items-center gap-6 p-8 sm:flex-row sm:justify-around">
              <ScoreRing score={analysis.match_score} />
              <div className="max-w-md text-center sm:text-left">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {analysis.match_score >= 75
                    ? 'Strong match — apply with confidence'
                    : analysis.match_score >= 50
                      ? 'Decent match — close the gaps first'
                      : 'Weak match — tailor your CV before applying'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  The score weighs matched skills against missing requirements. Focus on the
                  missing keywords below and adapt your bullet points before you apply.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-4 sm:justify-start">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-emerald-500">{analysis.matched_skills.length}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">matched skills</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-amber-500">{analysis.missing_keywords.length}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">missing keywords</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-emerald-500">3</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">new bullets</p>
                  </div>
                </div>
              </div>
            </div>

            <ResultsDashboard analysis={analysis} />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/60 py-6 dark:border-slate-800/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-400 dark:text-slate-500 sm:flex-row sm:px-6">
          <span>
            Built with <Heart /> by{' '}
            <a
              href="https://bolt.new"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
            >
              Karim Dziri
            </a>
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            No accounts. No storage. Just analysis.
          </span>
        </div>
      </footer>
    </div>
  );
}

function Heart() {
  return (
    <span className="mx-1 inline-block text-red-500" aria-hidden>
      &lt;/&gt;
    </span>
  );
}
