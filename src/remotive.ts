export interface RemoteJob {
  id: number;
  title: string;
  company_name: string;
  description: string;
  url: string;
  location?: string;
  category?: string;
  job_type?: string;
}

const STARTER_JOBS: RemoteJob[] = [
  {
    id: 1,
    title: 'Digital Marketing & Growth Specialist',
    company_name: 'Finova Digital',
    location: 'Remote (EMEA)',
    category: 'Marketing',
    job_type: 'Full-time',
    url: 'https://linkedin.com',
    description:
      'Plan multi-channel acquisition campaigns, analyze conversion funnels in Excel and Power BI, conduct consumer behavior research, and optimize customer retention. Requirements: campaign analytics, content strategy, market research, and A/B testing.',
  },
  {
    id: 2,
    title: 'Marketing & Consumer Insights Analyst',
    company_name: 'Atlas Retail Group',
    location: 'Hybrid / Remote',
    category: 'Marketing',
    job_type: 'Full-time',
    url: 'https://linkedin.com',
    description:
      'Design customer surveys, segment target audiences, analyze purchasing behavior using Excel and Power BI, and present strategic brand recommendations.',
  },
  {
    id: 3,
    title: 'Digital Banking Product Marketing Associate',
    company_name: 'NeoBank MENA',
    location: 'Remote',
    category: 'Banking & Fintech',
    job_type: 'Full-time',
    url: 'https://linkedin.com',
    description:
      'Drive user adoption for mobile banking and digital payment products. Research customer adoption barriers, craft go-to-market messaging, and track onboarding KPIs.',
  },
  {
    id: 4,
    title: 'Business & Data Analyst',
    company_name: 'MetricFlow Analytics',
    location: 'Remote (Global)',
    category: 'Data',
    job_type: 'Full-time',
    url: 'https://linkedin.com',
    description:
      'Build interactive Power BI dashboards, model datasets in Excel, track weekly KPIs, and translate operational data into executive recommendations.',
  },
  {
    id: 5,
    title: 'B2B Sales & Business Development Representative',
    company_name: 'CloudPulse SaaS',
    location: 'Remote',
    category: 'Sales',
    job_type: 'Full-time',
    url: 'https://linkedin.com',
    description:
      'Identify prospective B2B accounts, conduct discovery calls, qualify inbound leads, and collaborate with marketing on outbound campaigns.',
  },
  {
    id: 6,
    title: 'AI Operations & Workflow Automation Specialist',
    company_name: 'ScaleOps Studio',
    location: 'Remote',
    category: 'Operations',
    job_type: 'Full-time',
    url: 'https://linkedin.com',
    description:
      'Build automated workflows using Make.com, LLM APIs, and Google Sheets to streamline customer support triage, lead routing, and reporting.',
  },
];

export function buildJobText(job: RemoteJob): string {
  const parts = [
    `${job.title} — ${job.company_name}`,
    job.location ? `Location: ${job.location}` : '',
    job.job_type ? `Type: ${job.job_type}` : '',
    '',
    job.description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const q = query.trim();
  if (!q) return STARTER_JOBS;

  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    const qLower = q.toLowerCase();
    return STARTER_JOBS.filter(
      (j) =>
        j.title.toLowerCase().includes(qLower) ||
        j.description.toLowerCase().includes(qLower) ||
        (j.category || '').toLowerCase().includes(qLower)
    );
  }

  const res = await fetch('https://groq.com', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      temperature: 0.7,
      messages: [
        {
          role: 'system',
          content:
            'Return ONLY a valid JSON object with a "jobs" array of 12 realistic, detailed job postings matching the user search query. Each item must have: "title" (string), "company_name" (string), "location" (string), "job_type" (string), "category" (string), and "description" (string, 3-4 detailed sentences listing responsibilities and required skills/tools). No markdown, no extra text.',
        },
        {
          role: 'user',
          content: `Generate 12 realistic job postings for search query: "${q}"`,
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Could not search jobs (${res.status}). Try again.`);
  }

  const data = await res.json();
  const rawContent: string = data.choices?.[0]?.message?.content || '{}';
  const cleaned = rawContent.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  const list = Array.isArray(parsed.jobs) ? parsed.jobs : [];

  return list.map((j: any, idx: number) => ({
    id: Date.now() + idx,
    title: j.title || `${q} Specialist`,
    company_name: j.company_name || 'Global Tech Corp',
    description: j.description || '',
    url: `https://linkedin.com{encodeURIComponent(j.title || q)}`,
    location: j.location || 'Remote / Hybrid',
    category: j.category || q,
    job_type: j.job_type || 'Full-time',
  }));
}

export function stripHtml(html: string, max = 180): string {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
