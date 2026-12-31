// Groq API endpoint
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Helper to get the Groq API key from env
const getGroqApiKey = () => {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('Groq API key not found. Please set EXPO_PUBLIC_GROQ_API_KEY');
  }
  return apiKey;
};

export const callGroqAI = async (listName, occasion, items) => {
  try {
    const apiKey = getGroqApiKey();

    // Build the prompt based on the list context
    const prompt = buildPrompt(listName, occasion, items);

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192', // Free tier model from Groq
        messages: [
          {
            role: 'system',
            content: 'You are a helpful shopping assistant. You suggest missing ingredients or items based on the user\'s shopping list and occasion. Be concise and practical.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 200,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'API request failed');
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    // Parse the response to extract suggestions
    const suggestions = parseSuggestions(content);
    return suggestions;
  } catch (error) {
    console.error('Groq AI error:', error);
    throw error;
  }
};

const buildPrompt = (listName, occasion, items) => {
  const itemNames = items.map(item => item.name).join(', ');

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
  // Split by commas and clean up
  const suggestions = content
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .slice(0, 5); // Limit to 5 suggestions

  return suggestions;
};

// Fallback suggestions for when AI is not available
export const getFallbackSuggestions = (occasion) => {
  const fallbackMap = {
    'pancit': ['Noodles', 'Chicken', 'Shrimp', 'Vegetables', 'Soy sauce', 'Garlic', 'Onion'],
    'spaghetti': ['Spaghetti pasta', 'Tomato sauce', 'Ground beef', 'Garlic', 'Onion', 'Cheese'],
    'monggo': ['Mung beans', 'Pork', 'Spinach', 'Garlic', 'Onion', 'Tomato', 'Fish sauce'],
    'party': ['Chips', 'Soda', 'Plastic cups', 'Napkins', 'Candles'],
    'birthday': ['Cake', 'Balloons', 'Candles', 'Party hats', 'Candy'],
    'sunday lunch': ['Rice', 'Chicken', 'Vegetables', 'Soup', 'Fruit'],
  };

  return fallbackMap[occasion?.toLowerCase()] || ['Rice', 'Chicken', 'Vegetables', 'Eggs', 'Milk'];
};