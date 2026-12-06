export default async function handler(req: any, res: any) {
  const query = typeof req.query?.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const combined: any[] = [];

  try {
    const [him1, him2, jobicy, arbeit] = await Promise.allSettled([
      fetch('https://himalayas.app'),
      fetch('https://himalayas.app'),
      fetch(
        query
          ? `https://jobicy.com{encodeURIComponent(query)}`
          : 'https://jobicy.com'
      ),
      fetch('https://arbeitnow.com'),
    ]);

    for (const r of [him1, him2]) {
      if (r.status === 'fulfilled' && r.value.ok) {
        const d = await r.value.json();
        if (Array.isArray(d.jobs)) {
          for (let i = 0; i < d.jobs.length; i++) {
            const j = d.jobs[i];
            const hay = `${j.title || ''} ${j.companyName || ''} ${j.excerpt || ''}`.toLowerCase();
            if (!query || hay.includes(query)) {
              combined.push({
                id: 100000 + combined.length,
                title: j.title || 'Untitled Role',
                company_name: j.companyName || 'Company',
                description: j.description || j.excerpt || '',
                url: j.applicationLink || j.guid || 'https://himalayas.app',
                location: 'Remote (Worldwide)',
                category: Array.isArray(j.categories) && j.categories[0] ? j.categories[0] : 'Remote',
                job_type: j.employmentType || 'Full-time',
              });
            }
          }
        }
      }
    }

    if (jobicy.status === 'fulfilled' && jobicy.value.ok) {
      const d = await jobicy.value.json();
      if (Array.isArray(d.jobs)) {
        for (const j of d.jobs) {
          combined.push({
            id: 200000 + combined.length,
            title: j.jobTitle || 'Untitled Role',
            company_name: j.companyName || 'Company',
            description: j.jobDescription || j.jobExcerpt || '',
            url: j.url || 'https://jobicy.com',
            location: j.jobGeo || 'Remote',
            category: 'Remote',
            job_type: 'Full-time',
          });
        }
      }
    }

    if (arbeit.status === 'fulfilled' && arbeit.value.ok) {
      const d = await arbeit.value.json();
      if (Array.isArray(d.data)) {
        for (const a of d.data) {
          const hay = `${a.title || ''} ${a.company_name || ''} ${a.description || ''}`.toLowerCase();
          if (!query || hay.includes(query)) {
            combined.push({
              id: 300000 + combined.length,
              title: a.title || 'Untitled Role',
              company_name: a.company_name || 'Company',
              description: a.description || '',
              url: a.url || 'https://arbeitnow.com',
              location: a.remote ? `Remote (${a.location})` : a.location || 'Remote',
              category: 'General',
              job_type: 'Full-time',
            });
          }
        }
      }
    }
  } catch {}

  res.status(200).json({ jobs: combined });
}
