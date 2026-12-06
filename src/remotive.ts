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

const FALLBACK_JOBS: RemoteJob[] = [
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
    job.description
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim(),
  ];
  return parts.filter((p, i) => p || i === 0).join('\n');
}

export async function searchRemoteJobs(query: string, signal: AbortSignal): Promise<RemoteJob[]> {
  const q = query.trim();
  const qLower = q.toLowerCase();

  try {
    const searchTerm = q ? `${q} hiring` : 'hiring remote';
    const url = `https://algolia.com{encodeURIComponent(
      searchTerm
    )}&tags=comment&hitsPerPage=50`;

    const res = await fetch(url, { signal });
    if (res.ok) {
      const data = await res.json();
      const hits = Array.isArray(data.hits) ? data.hits : [];
      const liveJobs = hits
        .filter((h: any) => typeof h.comment_text === 'string' && h.comment_text.length > 100)
        .map((h: any, idx: number) => {
          const plain = h.comment_text
            .replace(/<[^>]+>/g, ' ')
            .replace(/&#x27;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .replace(/\s+/g, ' ')
            .trim();
          const parts = plain.split('|').map((s: string) => s.trim());
          return {
            id: Number(h.objectID) || idx + 1,
            title:
              parts[1] && parts[1].length < 70
                ? parts[1]
                : plain.slice(0, 65) + (plain.length > 65 ? '...' : ''),
            company_name: parts[0] && parts[0].length < 45 ? parts[0] : 'Tech / Growth Company',
            description: plain,
            url: `https://ycombinator.com{h.objectID}`,
            location: parts[2] && parts[2].length < 40 ? parts[2] : 'Remote / Global',
            category: q || 'Hiring',
            job_type: 'Full-time',
          };
        });

      if (liveJobs.length > 0) return liveJobs;
    }
  } catch {
    // Fallback if network or extension blocks external API calls
  }

  return qLower
    ? FALLBACK_JOBS.filter(
        (j) =>
          j.title.toLowerCase().includes(qLower) ||
          j.company_name.toLowerCase().includes(qLower) ||
          (j.category || '').toLowerCase().includes(qLower) ||
          j.description.toLowerCase().includes(qLower)
      )
    : FALLBACK_JOBS;
}

export function stripHtml(html: string, max = 180): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;
}
