import axios from 'axios';
import NodeCache from 'node-cache';

// Cache for 30 minutes to optimize performance and avoid rate limiting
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
    const cachedOffers = cache.get('offers');
    if (cachedOffers) {
      return res.status(200).json({ success: true, offers: cachedOffers, source: 'cache' });
    }

    // Fetch from Reddit r/StudentDiscounts and r/deals
    const [redditStudResp, redditDealsResp] = await Promise.all([
      axios.get('https://www.reddit.com/r/StudentDiscounts/new.json?limit=10', {
        headers: { 'User-Agent': 'Finzin-App/1.0' }
      }).catch(() => null),
      axios.get('https://www.reddit.com/r/deals/search.json?q=student&restrict_sr=true&sort=new&limit=5', {
        headers: { 'User-Agent': 'Finzin-App/1.0' }
      }).catch(() => null)
    ]);

    const offers = [];

    // Parse Student Discounts
    if (redditStudResp && redditStudResp.data?.data?.children) {
      redditStudResp.data.data.children.forEach(post => {
        const item = post.data;
        if (item.title && !item.stickied) {
          offers.push({
            id: `reddit-${item.id}`,
            title: item.title,
            description: item.selftext ? item.selftext.substring(0, 150) + '...' : 'Student discount verified by community.',
            platform: item.domain || 'External Site',
            discount: deriveDiscount(item.title),
            expiry: 'Limited Time',
            link: item.url || `https://reddit.com${item.permalink}`,
            emoji: '🎁',
            tag: item.link_flair_text || 'Student Deal',
            color: '#FF4500' // Reddit color theme or generic
          });
        }
      });
    }

    // Parse Deals
    if (redditDealsResp && redditDealsResp.data?.data?.children) {
      redditDealsResp.data.data.children.forEach(post => {
        const item = post.data;
        if (item.title && !item.stickied) {
          offers.push({
            id: `reddit-deals-${item.id}`,
            title: item.title,
            description: item.selftext ? item.selftext.substring(0, 150) + '...' : 'Hot student deal found online.',
            platform: item.domain || 'External Site',
            discount: deriveDiscount(item.title),
            expiry: 'Limited Time',
            link: item.url || `https://reddit.com${item.permalink}`,
            emoji: '🔥',
            tag: 'Trending',
            color: '#1DA1F2'
          });
        }
      });
    }

    // Fallback if APIs returned empty or failed completely
    if (offers.length === 0) {
      console.warn("Reddit API failed or returned empty. Delivering fallback curated offers.");
      offers.push(
        { id: 'fb1', title: 'Spotify Premium Student', description: 'Get Spotify Premium flat 50% off for 4 years.', platform: 'Spotify', discount: '50%', expiry: 'Valid', link: 'https://www.spotify.com/in-en/student/', emoji: '🎧', tag: 'Entertainment', color: '#1DB954' },
        { id: 'fb2', title: 'Amazon Prime Student', description: 'Enjoy 6 months free trial and 50% off Prime.', platform: 'Amazon', discount: '50%', expiry: 'Valid', link: 'https://www.amazon.in/prime/promo/student', emoji: '📦', tag: 'Shopping', color: '#FF9900' },
        { id: 'fb3', title: 'Apple Education Pricing', description: 'Save on a new Mac or iPad with Apple education pricing.', platform: 'Apple', discount: 'Special', expiry: 'Valid', link: 'https://www.apple.com/in/shop/education-pricing', emoji: '💻', tag: 'Tech', color: '#A2AAAD' },
        { id: 'fb4', title: 'Adobe Creative Cloud', description: 'Save over 60% on 20+ Creative Cloud apps.', platform: 'Adobe', discount: '60%', expiry: 'Valid', link: 'https://www.adobe.com/in/creativecloud/buy/students.html', emoji: '🎨', tag: 'Software', color: '#FF0000' }
      );
    }

    const finalOffers = offers.slice(0, 15);
    cache.set('offers', finalOffers);

    return res.status(200).json({ success: true, offers: finalOffers, source: 'api' });

  } catch (error) {
    console.error("Error fetching offers API:", error);
    return res.status(500).json({ success: false, error: 'Failed to fetch live data' });
  }
}

// Helper to guess discount % from titles (e.g., "50% off", "Save 20%")
function deriveDiscount(title) {
  const match = title.match(/(\d+)%/);
  if (match) {
    return match[1];
  }
  return 'Special';
}
