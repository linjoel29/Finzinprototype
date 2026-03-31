/* eslint-disable no-undef */
const axios = require('axios');

module.exports = async function handler(req, res) {
  // CORS setup
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Deep API Server Logs for incoming requests
  console.log("➡️ [AI Request Received]:", req.body);

  // Fallback defaults to strictly prevent any 'undefined' output mapping
  const monthly_budget = Number(req.body.monthly_budget) || 0;
  const spent_this_week = Number(req.body.spent_this_week) || 0;
  const remaining_balance = Number(req.body.remaining_balance) || 0;
  const categories = req.body.categories || 'various items';
  const user_name = req.body.user_name || 'Student';
  const custom_question = (req.body.custom_question || '').trim();

  // Local fallback response generation strictly following user template mapping rules
  const percentageUsed = monthly_budget > 0 ? ((monthly_budget - remaining_balance) / monthly_budget) * 100 : 0;
  
  let fallbackAdvice = `You spent ₹${spent_this_week} this week. Try to reduce spending in ${categories}.`;
  
  if (custom_question) {
    fallbackAdvice = `Hi ${user_name}! You asked: "${custom_question}". The AI is experiencing high load, but maintaining your ₹${remaining_balance} balance is a smart move! 💡`;
  } else if (percentageUsed > 80) {
    fallbackAdvice = `⚠️ Whoa ${user_name}! You've burned through over 80% of your budget! You spent ₹${spent_this_week} this week across ${categories}. Time to freeze non-essential spending.`;
  } else if (percentageUsed < 30 && spent_this_week === 0) {
    fallbackAdvice = `You're doing great! You haven't recorded any major expenses this week. Your balance of ₹${remaining_balance} is safe! 🎉`;
  }

  // Cache functionality forcibly stripped away. Calls are purely real-time directly to Mistral.

  // We are putting a hard 2500ms timeout on Mistral. If it doesn't reply fast enough to the Vercel function, we abort and return the smart fallback!
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  const apiKey = process.env.MISTRAL_API_KEY;

  if (!apiKey) {
    console.warn("MISTRAL_API_KEY is not defined in environment variables. Returning fallback.");
    return res.status(200).json({ advice: fallbackAdvice, notifications: [] });
  }

  try {
    let promptText = `You are a finance assistant. The user has ₹${remaining_balance}, spent ₹${spent_this_week} this week across ${categories}. Give short personalized advice. Do not exceed 2 sentences. Include an emoji. Output slightly varied answers every time.`;
    
    if (custom_question) {
      promptText += `\nThe user asked a specific question: "${custom_question}"`;
    }

    const start = Date.now();
    const mistralRes = await axios.post(
      'https://api.mistral.ai/v1/chat/completions',
      {
        model: 'mistral-tiny', // fastest
        messages: [{ role: 'user', content: promptText }],
        max_tokens: 60,
        temperature: 0.8 // Boosted from 0.7 to increase syntax variation / randomness
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      }
    );
    clearTimeout(timeoutId);

    const advice = mistralRes.data?.choices?.[0]?.message?.content?.trim() || fallbackAdvice;
    // Strict Response Server Logging 
    console.log(`✅ [Mistral Response in ${Date.now() - start}ms]:`, advice);

    const result = { advice, notifications: [] };
    return res.status(200).json(result);

  } catch (error) {
    clearTimeout(timeoutId);
    console.warn("Mistral AI call failed or timed out. Delivering Fallback.", error.message);
    return res.status(200).json({ advice: fallbackAdvice, notifications: [] });
  }
};
