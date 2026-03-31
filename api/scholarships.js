import axios from 'axios';
import NodeCache from 'node-cache';

// Cache for 30 minutes
const cache = new NodeCache({ stdTTL: 1800 });

export default async function handler(req, res) {
  // Allow CORS
  res.setHeader('Access-Control-Allow-Credentials', true)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS')
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  )
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  try {
    const cachedScholarships = cache.get('scholarships');
    if (cachedScholarships) {
      return res.status(200).json({ success: true, scholarships: cachedScholarships, source: 'cache' });
    }

    const scholarships = [];

    // Approach 1: Try Reddit r/scholarships
    try {
      const { data } = await axios.get('https://www.reddit.com/r/scholarships/new.json?limit=15', {
        headers: { 'User-Agent': 'Finzin-App/1.0' }
      });
      
      if (data && data.data && data.data.children) {
        data.data.children.forEach(post => {
          const item = post.data;
          // Only grab posts that look like actual scholarship links or announcements
          if (item.title && !item.stickied && (item.url || item.selftext)) {
            scholarships.push({
              id: `scholarship-${item.id}`,
              name: item.title.substring(0, 80) + (item.title.length > 80 ? '...' : ''),
              eligibility: 'Student / Refer to link',
              amount: deriveAmount(item.title) || 'Varies',
              deadline: extractDate(item.title) || 'Various/Rolling',
              link: item.url && item.url.startsWith('http') ? item.url : `https://reddit.com${item.permalink}`
            });
          }
        });
      }
    } catch (e) {
      console.error("Reddit Scholarships fetch failed", e.message);
    }
    
    // We can also add default/authoritative fallback live links scraped from a static source if needed
    // But Reddit provides dynamic live updates often updated by users!

    if (scholarships.length === 0) {
      console.warn("Reddit API failed or returned empty. Delivering fallback curated scholarships.");
      scholarships.push(
        { id: 'fb1', name: 'Buddy4Study Mega Scholarship', eligibility: 'Class 12 Passed / Undergraduates', amount: '₹50,000', deadline: 'Upcoming', link: 'https://www.buddy4study.com/' },
        { id: 'fb2', name: 'National Scholarship Portal (Pre/Post Matric)', eligibility: 'Category Specific / Merit Based', amount: 'Varies', deadline: 'Refer to Portal', link: 'https://scholarships.gov.in/' },
        { id: 'fb3', name: 'Reliance Foundation Undergraduate Scholarships', eligibility: '1st Year UG Students', amount: 'Up to ₹2,00,000', deadline: 'Variable', link: 'https://scholarships.reliancefoundation.org/' }
      );
    }

    cache.set('scholarships', scholarships);

    return res.status(200).json({ success: true, scholarships, source: 'api' });

  } catch (error) {
    console.error("Error fetching scholarships API:", error);
    return res.status(500).json({ success: false, error: 'Failed to fetch live data' });
  }
}

function deriveAmount(title) {
  const match = title.match(/\$(\d+,?\d*)/) || title.match(/₹(\d+,?\d*)/);
  if (match) return match[0];
  if (title.toLowerCase().includes('full ride')) return 'Full Ride';
  return null;
}

function extractDate(title) {
  // Simple crude regex for Month DD formats
  const match = title.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}/i);
  if (match) return match[0];
  return null;
}
