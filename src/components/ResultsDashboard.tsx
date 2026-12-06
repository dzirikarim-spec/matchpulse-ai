import { useState } from 'react';
import type { MatchAnalysis } from '../types';
import { CopyButton } from './CopyButton';
import { Sparkles, HelpCircle, PenLine, Plus, Minus, Check } from 'lucide-react';

function Badge({ text, tone }: { text: string; tone: 'match' | 'missing' }) {
  const styles =
    tone === 'match'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
      : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${styles}`}
    >
      {tone === 'match' ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
      {text}
    </span>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
      {icon}
      {children}
    </h3>
  );
}

export function ResultsDashboard({ analysis }: { analysis: MatchAnalysis }) {
  return (
    <div className="animate-fade-up space-y-6">
      {analysis.summary && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle icon={<Sparkles className="h-4 w-4" />}>Overall Assessment</SectionTitle>
          <p className="mt-3 leading-relaxed text-slate-700 dark:text-slate-300">{analysis.summary}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle icon={<Check className="h-4 w-4 text-emerald-500" />}>
            Matched Skills
          </SectionTitle>
          <div className="mt-4 flex flex-wrap gap-2">
            {analysis.matched_skills.length ? (
              analysis.matched_skills.map((s) => <Badge key={s} text={s} tone="match" />)
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">No matched skills detected.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <SectionTitle icon={<Minus className="h-4 w-4 text-amber-500" />}>
            Missing Keywords
          </SectionTitle>
          <div className="mt-4 flex flex-wrap gap-2">
            {analysis.missing_keywords.length ? (
              analysis.missing_keywords.map((s) => <Badge key={s} text={s} tone="missing" />)
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">No gaps detected. Strong fit!</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <SectionTitle icon={<PenLine className="h-4 w-4" />}>
          Rewritten High-Impact Bullets
        </SectionTitle>
        <ul className="mt-4 space-y-3">
          {analysis.rewritten_bullets.map((b, i) => (
            <li
              key={i}
              className="flex items-start justify-between gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"
            >
              <p className="leading-relaxed text-slate-800 dark:text-slate-200">
                <span className="mr-2 font-bold text-emerald-600 dark:text-emerald-400">{i + 1}.</span>
                {b}
              </p>
              <CopyButton text={b} />
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <SectionTitle icon={<HelpCircle className="h-4 w-4" />}>
          Likely Interview Questions
        </SectionTitle>
        <ol className="mt-4 space-y-4">
          {analysis.interview_questions.map((q, i) => (
            <li key={i} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <p className="font-semibold text-slate-900 dark:text-white">
                <span className="mr-2 text-emerald-600 dark:text-emerald-400">Q{i + 1}.</span>
                {q.question}
              </p>
              <p className="mt-2 border-l-2 border-emerald-500/50 pl-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Answer tip: </span>
                {q.answer_tip}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
