export default async function handler(req: any, res: any) {
  const query = typeof req.query?.search === 'string' ? req.query.search.trim().toLowerCase() : '';

  try {
    const [jobicyRes, arbeitnowRes] = await Promise.allSettled([
      fetch(
        query
          ? `https://jobicy.com{encodeURIComponent(query)}`
          : 'https://jobicy.com'
      ),
      fetch('https://arbeitnow.com'),
    ]);

    const combined: any[] = [];

    if (jobicyRes.status === 'fulfilled' && jobicyRes.value.ok) {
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
    }

    if (arbeitnowRes.status === 'fulfilled' && arbeitnowRes.value.ok) {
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
    }

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate');
    return res.status(200).json({ jobs: combined });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch jobs' });
  }
}
