export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('search') || '').trim();

  const combined: any[] = [];

  // Source 1: The Muse Public Jobs API (No key needed, works from Vercel, Marketing/Business/Tech/Data)
  try {
    const museUrl = query
      ? `https://themuse.com{encodeURIComponent(
          query.charAt(0).toUpperCase() + query.slice(1).toLowerCase()
        )}`
      : 'https://themuse.com';

    const museRes = await fetch(museUrl);
    if (museRes.ok) {
      const mData = await museRes.json();
      if (Array.isArray(mData.results)) {
        for (const j of mData.results) {
          combined.push({
            id: Number(j.id) || Math.floor(Math.random() * 1000000),
            title: j.name || 'Untitled Role',
            company_name: j.company?.name || 'Company',
            description: j.contents || '',
            url: j.refs?.landing_page || 'https://themuse.com',
            location: Array.isArray(j.locations) && j.locations[0] ? j.locations[0].name : 'Flexible / Remote',
            category: Array.isArray(j.categories) && j.categories[0] ? j.categories[0].name : 'General',
            job_type: Array.isArray(j.levels) && j.levels[0] ? j.levels[0].name : 'Full-time',
          });
        }
      }
    }

    // Also fetch general page 1 & 2 and filter by keyword if category didn't match
    if (query && combined.length < 10) {
      const [p1, p2] = await Promise.all([
        fetch('https://themuse.com'),
        fetch('https://themuse.com'),
      ]);
      const qLower = query.toLowerCase();
      for (const r of [p1, p2]) {
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.results)) {
            for (const j of d.results) {
              const hay = `${j.name || ''} ${j.company?.name || ''} ${j.contents || ''}`.toLowerCase();
              if (hay.includes(qLower) && !combined.some((c) => c.id === j.id)) {
                combined.push({
                  id: Number(j.id) || Math.floor(Math.random() * 1000000),
                  title: j.name || 'Untitled Role',
                  company_name: j.company?.name || 'Company',
                  description: j.contents || '',
                  url: j.refs?.landing_page || 'https://themuse.com',
                  location: Array.isArray(j.locations) && j.locations[0] ? j.locations[0].name : 'Flexible',
                  category: Array.isArray(j.categories) && j.categories[0] ? j.categories[0].name : 'General',
                  job_type: Array.isArray(j.levels) && j.levels[0] ? j.levels[0].name : 'Full-time',
                });
              }
            }
          }
        }
      }
    }
  } catch {}

  // Source 2: Hacker News Hiring / Startup Jobs via Algolia (Thousands of real startup jobs)
  try {
    const hnQuery = query ? `${query} hiring` : 'hiring remote';
    const hnRes = await fetch(
      `https://algolia.com{encodeURIComponent(hnQuery)}&tags=comment&hitsPerPage=30`
    );
    if (hnRes.ok) {
      const hnData = await hnRes.json();
      if (Array.isArray(hnData.hits)) {
        for (let i = 0; i < hnData.hits.length; i++) {
          const h = hnData.hits[i];
          const text: string = h.comment_text || '';
          if (text.length > 120) {
            const firstLine = text.replace(/<[^>]+>/g, ' ').split('|')[0].slice(0, 70).trim();
            combined.push({
              id: 800000 + i,
              title: firstLine || `${query || 'Startup'} Opportunity`,
              company_name: 'YC / Startup Hiring',
              description: text,
              url: `https://ycombinator.com{h.objectID}`,
              location: 'Remote / Global',
              category: 'Startup',
              job_type: 'Full-time',
            });
          }
        }
      }
    }
  } catch {}

  return new Response(JSON.stringify({ jobs: combined }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 's-maxage=300, stale-while-revalidate',
    },
  });
}
