import axios from 'axios';
import * as cheerio from 'cheerio';

async function testScrape() {
  console.log("=== Testing Buddy4Study API / Scraper ===");
  try {
    const { data } = await axios.post('https://b4s-api.buddy4study.com/api/v1/scholarship/search', {
      "pageIndex": 1,
      "pageSize": 5,
      "query": "scholarships"
    });
    console.log("API response:", typeof data, data?.status);
    console.log("First item:", data?.data?.scholarships?.[0]?.scholarshipName || data?.data?.[0]);
  } catch(e) { console.error("API call failed:", e.message); }

  try {
    const { data } = await axios.get('https://www.buddy4study.com/scholarships', {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html'
        }
    });
    const $ = cheerio.load(data);
    const arr = [];
    $('.scholarship-list-item').each((i, el) => {
        arr.push($(el).text().substring(0, 50).trim());
    });
    console.log("Cheerio scrape Buddy4Study found items length:", arr.length);
  } catch(e) { console.error("Scrape failed:", e.message); }

  console.log("\n=== Testing Offers / Grabon ===");
  try {
    const { data } = await axios.get('https://www.grabon.in/student-discount/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    });
    console.log("GrabOn response size:", data.length);
    const $ = cheerio.load(data);
    console.log("Grabon coupons found length:", $('.go-coupon-card').length || $('.gc-coup').length);
  } catch(e) { console.error("Grabon failed:", e.message); }
  
  try {
    const { data } = await axios.get('https://www.reddit.com/r/StudentDiscounts/new.json?limit=5', {
      headers: { 'User-Agent': 'Finzin Deals Fetcher' }
    });
    console.log("Reddit StudentDiscounts posts:", data?.data?.children?.length);
  } catch(e) { console.error("Reddit failed:", e.message); }
}

testScrape();
