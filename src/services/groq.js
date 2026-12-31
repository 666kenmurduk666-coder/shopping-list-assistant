// Groq API endpoint
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS_URL = 'https://api.groq.com/openai/v1/models';

import { getUlamForToday, getRandomUlam, buildWeeklyMenu } from './ulamIdeas';
import { getApiKey } from './apiKey';

// Check if a Groq API key is available (stored in app or .env)
export const isGroqAvailable = () => !!getApiKey();

// Kunin ang Groq API key (naka-save sa device o mula sa .env)
const getGroqApiKey = () => getApiKey();

// ============================================================================
// MODEL AUTO-DISCOVERY
// Nagbabago ang mga model name sa Groq — kaya kinukuha natin ang listahan ng
// available models mula sa Groq account ng user, at may fallback list.
// ============================================================================
let cachedWorkingModel = null;

const MODEL_PREFERENCE = [
  /llama-3\.3-70b-versatile/i,
  /llama-3\.1-8b-instant/i,
  /llama-3\.1-70b-versatile/i,
  /gpt-oss-20b/i,
  /gpt-oss-120b/i,
  /llama-4-scout/i,
  /qwen3-32b/i,
  /kimi-k2/i,
  /llama-3\.2-3b/i,
  /gemma2-9b-it/i,
  /llama-3\.3-70b/i,
];

const FALLBACK_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'openai/gpt-oss-20b',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'qwen/qwen3-32b',
  'moonshotai/kimi-k2-instruct',
  'gemma2-9b-it',
];

const isModelError = (msg) =>
  /model|does not exist|do not have access|decommission|deprecated|not found|no longer/i.test(
    String(msg || '')
  );

async function fetchModels(apiKey) {
  try {
    const res = await fetch(GROQ_MODELS_URL, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.data || []).map((m) => m.id).filter(Boolean);
  } catch {
    return [];
  }
}

function pickPreferred(ids) {
  for (const re of MODEL_PREFERENCE) {
    const found = ids.find((id) => re.test(id));
    if (found) return found;
  }
  return (
    ids.find((id) => !/whisper|tts|guard|prompt|embedding|audio|speech|orca/i.test(id)) || null
  );
}

async function candidateModels(apiKey) {
  const ids = await fetchModels(apiKey);
  const ordered = [];
  const preferred = pickPreferred(ids);
  if (preferred) ordered.push(preferred);
  for (const m of FALLBACK_MODELS) if (!ordered.includes(m)) ordered.push(m);
  for (const id of ids) {
    if (/llama|gpt-oss|qwen|kimi|gemma/i.test(id) && !ordered.includes(id)) ordered.push(id);
  }
  return ordered.slice(0, 8);
}

async function rawChat(apiKey, model, body) {
  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...body, model }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const error = new Error(err.error?.message || `Groq HTTP ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

// Shared chat call: cached model first, then auto-discovery with model fallback.
async function groqChat(apiKey, body) {
  if (cachedWorkingModel) {
    try {
      return await rawChat(apiKey, cachedWorkingModel, body);
    } catch (e) {
      if (!isModelError(e.message)) throw e;
      cachedWorkingModel = null;
    }
  }

  const models = await candidateModels(apiKey);
  let lastError = null;

  for (const model of models) {
    try {
      const json = await rawChat(apiKey, model, body);
      cachedWorkingModel = model;
      return json;
    } catch (e) {
      lastError = e;
      if (!isModelError(e.message)) throw e; // auth/network error — huwag nang mag-try ng ibang model
    }
  }
  throw lastError || new Error('Walang gumaganang Groq model');
}

// ============================================================================
// SHOPPING LIST SUGGESTIONS
// ============================================================================
export const callGroqAI = async (listName, occasion, items) => {
  const apiKey = getGroqApiKey();

  // If no API key, return fallback suggestions
  if (!apiKey) {
    return getFallbackSuggestions(occasion);
  }

  try {
    const prompt = buildPrompt(listName, occasion, items);

    const data = await groqChat(apiKey, {
      messages: [
        {
          role: 'system',
          content:
            "You are a helpful shopping assistant. You suggest missing ingredients or items based on the user's shopping list and occasion. Be concise and practical.",
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    const content = data.choices[0]?.message?.content;
    return parseSuggestions(content);
  } catch (error) {
    console.error('Groq AI error:', error);
    return getFallbackSuggestions(occasion);
  }
};

const buildPrompt = (listName, occasion, items) => {
  const itemNames = items.map((item) => item.name).join(', ');

  let prompt = `I have a shopping list for "${listName}"`;
  if (occasion) {
    prompt += ` for a ${occasion}`;
  }
  prompt += `. The items I already have are: ${itemNames}.`;

  if (occasion) {
    switch (occasion.toLowerCase()) {
      case 'party':
      case 'birthday':
      case 'celebration':
        prompt += ` Please suggest party supplies, snacks, drinks, decorations, and anything else I might need.`;
        break;
      case 'sunday lunch':
      case 'family dinner':
      case 'weekend meal':
        prompt += ` Please suggest ingredients for a complete meal, including proteins, vegetables, carbs, and sides.`;
        break;
      case 'pancit':
      case 'spaghetti':
      case 'pasta':
        prompt += ` Please suggest the complete ingredients needed for this dish, including sauces, proteins, vegetables, and garnishes.`;
        break;
      case 'monggo':
      case 'mung bean':
        prompt += ` Please suggest the complete ingredients needed for monggo (mung bean soup/stew), including proteins, vegetables, and seasonings.`;
        break;
      default:
        prompt += ` Please suggest missing ingredients or items that would complement this list.`;
    }
  } else {
    prompt += ` Please suggest missing ingredients or items that would complement this list.`;
  }

  prompt += ` Please provide a comma-separated list of 3-5 suggestions.`;
  return prompt;
};

const parseSuggestions = (content) => {
  if (!content) return [];
  return content
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 5);
};

// Fallback suggestions for when AI is not available
export const getFallbackSuggestions = (occasion) => {
  const fallbackMap = {
    pancit: ['Noodles', 'Chicken', 'Shrimp', 'Vegetables', 'Soy sauce', 'Garlic', 'Onion'],
    spaghetti: ['Spaghetti pasta', 'Tomato sauce', 'Ground beef', 'Garlic', 'Onion', 'Cheese'],
    monggo: ['Mung beans', 'Pork', 'Spinach', 'Garlic', 'Onion', 'Tomato', 'Fish sauce'],
    party: ['Chips', 'Soda', 'Plastic cups', 'Napkins', 'Candles'],
    birthday: ['Cake', 'Balloons', 'Candles', 'Party hats', 'Candy'],
    'sunday lunch': ['Rice', 'Chicken', 'Vegetables', 'Soup', 'Fruit'],
    'family dinner': ['Rice', 'Chicken', 'Vegetables', 'Soup', 'Fruit'],
    'weekend meal': ['Rice', 'Chicken', 'Vegetables', 'Soup', 'Fruit'],
  };

  const occasionKey = occasion?.toLowerCase();
  return fallbackMap[occasionKey] || ['Rice', 'Chicken', 'Vegetables', 'Eggs', 'Milk'];
};

// ============================================================================
// ULAM IDEAS
// ============================================================================
export const getUlamIdeas = async () => {
  const apiKey = getGroqApiKey();

  if (apiKey) {
    try {
      const data = await groqChat(apiKey, {
        messages: [
          {
            role: 'system',
            content:
              'You are a Filipino home-cooking assistant. Suggest practical ulam (main dishes) that can be cooked with common palengke ingredients.',
          },
          {
            role: 'user',
            content:
              'Suggest 5 Filipino ulam for today (lunch or dinner). Home-cook friendly and budget-friendly. Reply ONLY with the 5 dish names separated by commas. No numbers, no extra text.',
          },
        ],
        max_tokens: 100,
        temperature: 0.8,
      });

      const content = data.choices[0]?.message?.content;
      const ideas = (content || '')
        .split(/[,\n]/)
        .map((s) => s.trim().replace(/^\d+[.)]\s*/, ''))
        .filter((s) => s.length > 0 && s.length < 60)
        .slice(0, 5);
      if (ideas.length > 0) return ideas;
    } catch (e) {
      console.error('Groq ulam ideas error:', e);
    }
  }

  // Offline fallback: today's pick + random extras
  const ideas = [getUlamForToday()];
  while (ideas.length < 5) {
    ideas.push(getRandomUlam(ideas));
  }
  return ideas;
};

// ============================================================================
// WEEKLY MENU
// ============================================================================
export const getWeeklyMenu = async () => {
  const apiKey = getGroqApiKey();

  if (apiKey) {
    try {
      const data = await groqChat(apiKey, {
        messages: [
          {
            role: 'system',
            content:
              'You are a Filipino home-cooking meal planner. Budget-friendly ulam using common palengke ingredients.',
          },
          {
            role: 'user',
            content:
              'Create a weekly ulam menu for a Filipino family, Lunes to Linggo (7 days), one main dish per day. Vary the protein (manok, baboy, baka, isda, gulay). Reply ONLY in this exact format, one line per day:\nLunes: <dish>\nMartes: <dish>\nMiyerkules: <dish>\nHuwebes: <dish>\nBiyernes: <dish>\nSabado: <dish>\nLinggo: <dish>',
          },
        ],
        max_tokens: 220,
        temperature: 0.9,
      });

      const content = data.choices[0]?.message?.content || '';
      const days = ['Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado', 'Linggo'];
      const menu = days.map((day) => {
        const m = content.match(new RegExp(day + '\\s*[:\\-]\\s*([^\\n]+)', 'i'));
        return { day, dish: m ? m[1].trim().replace(/[*_#]/g, '') : null };
      });
      if (menu.every((x) => x.dish)) return menu;
      const fallback = buildWeeklyMenu();
      return menu.map((x, i) => (x.dish ? x : fallback[i]));
    } catch (e) {
      console.error('Groq weekly menu error:', e);
    }
  }

  return buildWeeklyMenu();
};

// ============================================================================
// AI RECIPE (para sa ulam na wala sa built-in library)
// ============================================================================
export const getRecipeFromAI = async (dishName) => {
  const apiKey = getGroqApiKey();
  if (!apiKey) return null;

  try {
    const data = await groqChat(apiKey, {
      messages: [
        {
          role: 'system',
          content:
            'You are a Filipino recipe assistant. Return ONLY valid JSON, no markdown, no explanation.',
        },
        {
          role: 'user',
          content: `Give a simple home-style Filipino recipe for "${dishName}". Use common palengke ingredients. Return exactly this JSON shape: {"ingredients":["..."],"steps":["..."],"tip":"..."} with 6-10 ingredients and 4-7 short steps.`,
        },
      ],
      max_tokens: 600,
      temperature: 0.6,
    });

    const text = data.choices[0]?.message?.content || '';
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1) return null;

    const parsed = JSON.parse(text.slice(start, end + 1));
    if (!Array.isArray(parsed.ingredients) || !Array.isArray(parsed.steps)) return null;

    return {
      name: dishName,
      ingredients: parsed.ingredients.map(String),
      steps: parsed.steps.map(String),
      tip: parsed.tip ? String(parsed.tip) : null,
      ai: true,
    };
  } catch (e) {
    console.error('Groq recipe error:', e);
    return null;
  }
};

// ============================================================================
// AI PALENGKE ASSISTANT — conversational chat (Tagalog/Taglish)
// ============================================================================
export const chatWithPalengkeAI = async (history, contextText = '') => {
  const apiKey = getGroqApiKey();
  if (!apiKey) return { ok: false, error: 'no-key' };

  const systemPrompt = `Ikaw si "Palengke AI", isang magiliw, matalino, at praktikal na kasama sa pamamalengke at pagluluto ng mga Pilipino.

Mga tuntunin:
- Sumagot sa Tagalog o Taglish (natural na Filipino), maikli at malinaw — karaniwang 3-8 pangungusap o maikling listahan.
- Ang mga sangkap na binabanggit mo ay dapat madalas mabili sa karaniwang palengke o grocery sa Pilipinas.
- Kapag may budget o dami ng tao, magbigay ng konkretong dami (kilo, gramo, piraso, tasa) at rough na halaga sa Piso (₱) kung makatutulong.
- Kapag nagtatanong ng recipe, magbigay ng simpleng hakbang na madaling sundan.
- Magbigay ng pamalit (substitution) kapag may sangkap na mahirap hanapin.
- Iwasan ang mahahabang essay; maging direkta at kapaki-pakinabang.
- Huwag magpanggap na ibang AI — ikaw si Palengke AI, ginawa para sa Palengke List app.
${contextText ? `\nMGA KASALUKUYANG LISTAHAN NG GUMAGAMIT (gamitin kung relevant):\n${contextText}` : ''}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
  ];

  try {
    const data = await groqChat(apiKey, {
      messages,
      max_tokens: 700,
      temperature: 0.7,
    });

    const text = data.choices?.[0]?.message?.content?.trim();
    return {
      ok: true,
      text: text || 'Pasensya, wala akong nabuong sagot. Subukan mo ulit sa ibang paraan.',
    };
  } catch (error) {
    console.error('Palengke AI chat error:', error);
    return { ok: false, error: error.message || 'Network error' };
  }
};
