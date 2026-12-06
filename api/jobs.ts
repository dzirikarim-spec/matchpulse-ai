export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('search') || '').trim().toLowerCase();

  const headers = {
    'User-Agent': 'MatchPulseAI/1.0',
    Accept: 'application/json',
  };

  const [jobicyRes, arbeitnowRes, remotiveRes] = await Promise.allSettled([
    fetch(
      query
        ? `https://jobicy.com{encodeURIComponent(query)}`
        : 'https://jobicy.com',
      { headers }
    ),
    fetch('https://arbeitnow.com', { headers }),
    fetch(
      query
        ? `https://remotive.com{encodeURIComponent(query)}&limit=50`
        : 'https://remotive.com',
      { headers }
    ),
  ]);

  const combined: any[] = [];

  if (jobicyRes.status === 'fulfilled' && jobicyRes.value.ok) {
    try {
      const jData = await jobicyRes.value.json();
      if (Array.isArray(jData.jobs)) {
        for (const j of jData.jobs) {
          combined.push({
            id: Number(j.id) || Math.floor(Math.random() * 1000000),
            title: j.jobTitle || 'Untitled Role',
            company_name: j.companyName || 'Company',
            description: j.jobDescription || j.jobExcerpt || '',
            url: j.url || 'https://jobicy.com',
            location: j.jobGeo || 'Remote',
            category: Array.isArray(j.jobIndustry) && j.jobIndustry[0] ? j.jobIndustry[0] : 'Remote',
            job_type: Array.isArray(j.jobType) && j.jobType[0] ? j.jobType[0] : 'Full-time',
          });
        }
      }
    } catch {}
  }

  if (arbeitnowRes.status === 'fulfilled' && arbeitnowRes.value.ok) {
    try {
      const aData = await arbeitnowRes.value.json();
      if (Array.isArray(aData.data)) {
        for (let i = 0; i < aData.data.length; i++) {
          const a = aData.data[i];
          const matchesQuery =
            !query ||
            (a.title || '').toLowerCase().includes(query) ||
            (a.company_name || '').toLowerCase().includes(query) ||
            (a.description || '').toLowerCase().includes(query) ||
            (Array.isArray(a.tags) && a.tags.some((t: string) => t.toLowerCase().includes(query)));

          if (matchesQuery) {
            combined.push({
              id: 900000 + i,
              title: a.title || 'Untitled Role',
              company_name: a.company_name || 'Company',
              description: a.description || '',
              url: a.url || 'https://arbeitnow.com',
              location: a.remote ? `Remote (${a.location})` : a.location || 'Europe / Remote',
              category: Array.isArray(a.tags) && a.tags[0] ? a.tags[0] : 'General',
              job_type: Array.isArray(a.job_types) && a.job_types[0] ? a.job_types[0] : 'Full-time',
            });
          }
        }
      }
    } catch {}
  }

  if (remotiveRes.status === 'fulfilled' && remotiveRes.value.ok) {
    try {
      const rData = await remotiveRes.value.json();
      if (Array.isArray(rData.jobs)) {
        for (const r of rData.jobs) {
          combined.push({
            id: Number(r.id) || Math.floor(Math.random() * 1000000),
            title: r.title || 'Untitled Role',
            company_name: r.company_name || 'Company',
            description: r.description || '',
            url: r.url || 'https://remotive.com',
            location: r.candidate_required_location || 'Remote',
            category: r.category || 'Remote',
            job_type: r.job_type || 'Full-time',
          });
        }
      }
    } catch {}
  }

  return new Response(JSON.stringify({ jobs: combined }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 's-maxage=300, stale-while-revalidate',
    },
  });
}
