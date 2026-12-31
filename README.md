# 🛒 Shopping List Assistant

A mobile app for managing shopping lists with AI-powered recommendations using Groq.

## Features

- 🛒 Create and manage shopping lists (**no login needed!**)
- ✅ Check/uncheck items with progress bar ("3/10 nabili")
- 🍳 **Built-in Filipino recipe library** — ingredients + cooking steps inside the app, with one-tap **"Gumawa ng Listahan ng Sangkap"**
- 📅 **Weekly Menu (Lunes–Linggo)** — a different ulam every day, each opens its own recipe
- ⚡ **Quick templates** — Monggo Set, Pancit Party, Spaghetti, Party Kit, Lingguhan, Gulay Set (one tap, list is ready)
- 🍽️ **"Anong ulam ngayon?"** — daily ulam pick with shuffle
- 🤖 **Optional Groq AI** — extra AI recipes, weekly menu variety, and missing-ingredient suggestions; the app **fully works without a key** using built-in content
- 💾 Local storage (no cloud needed)
- 📴 Works offline
- 🎨 Fresh "Palengke" green theme with Tagalog labels

## Setup Instructions

### 1. Prerequisites

- **Node.js 20 LTS** recommended (very new versions like Node 26 have a known issue with older Expo on Windows — the included `postinstall` script patches this automatically)
- npm or yarn
- Groq API key (free tier, **optional**)

### 2. Get Your Own Groq API Key (OPTIONAL)

**⚠️ Groq API key is OPTIONAL!** The app works without it, but AI suggestions will use fallback suggestions instead.

**To enable full AI features:**

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up with your email (free, no credit card needed)
3. Click "API Keys" → "Create API Key"
4. Copy your API key

### 3. Setup Environment Variables (OPTIONAL)

**If you want AI features, create a `.env` file:**

```bash
# Copy the example file
cp .env.example .env
```

**Then edit `.env` and add YOUR API key:**

```env
# Groq API Configuration
EXPO_PUBLIC_GROQ_API_KEY=gsk_your_actual_key_here
```

**⚠️ NEVER commit your `.env` file to GitHub!** It's already in `.gitignore`.

**Without a Groq key:**
- ✅ Basic shopping list features work perfectly
- ✅ Fallback suggestions for common occasions (Pancit, Spaghetti, Monggo, Party, etc.)
- ❌ No full AI-powered suggestions

### 4. Install Dependencies

```bash
npm install
```

### 5. Run Development Server

```bash
npm start
```

### 6. Test on Your Phone

1. Install **Expo Go** app (iOS/Android)
2. Scan QR code from terminal
3. App loads automatically!

## How It Works

### Local Storage
- All data is stored locally on your phone using AsyncStorage
- No cloud sync, no accounts needed
- Data persists even if you close the app

### AI Integration
The app uses Groq's Llama3 model to suggest missing ingredients based on:
- List name (e.g., "Weekly Grocery")
- Occasion (e.g., "Pancit", "Party", "Sunday Lunch")
- Current items in the list

### Occasion-Based Suggestions
- **Pancit**: Noodles, Chicken, Shrimp, Vegetables, Soy sauce
- **Spaghetti**: Pasta, Tomato sauce, Ground beef, Garlic, Cheese
- **Monggo**: Mung beans, Pork, Spinach, Garlic, Fish sauce
- **Party**: Chips, Soda, Cups, Napkins, Candles
- **Birthday**: Cake, Balloons, Candles, Party hats

## Architecture

- **Frontend**: React Native + Expo + React Native Paper
- **State Management**: React Context (Auth)
- **Storage**: AsyncStorage (local phone storage)
- **AI**: Groq API (Llama3-8b-8192)
- **Navigation**: React Navigation (Native Stack)

## Troubleshooting

### "Groq API key not found"
- Make sure `.env` file exists in the root directory
- Check that `EXPO_PUBLIC_GROQ_API_KEY` is set correctly
- Restart the Expo dev server after changing `.env`

### "AI suggestions not working"
- Check your internet connection
- Verify your Groq API key is valid
- Check Groq console for API usage limits

### Data not saving
- Make sure AsyncStorage is installed
- Check phone storage space
- Try clearing app data and restarting

## For Developers

### Project Structure
```
shopping-list-app/
├── App.js                 # Main app component
├── src/
│   ├── screens/          # All app screens
│   ├── services/         # Groq AI & storage services
│   ├── navigation/       # App navigation
│   ├── context/          # Auth context
│   └── utils/            # Helper functions
├── assets/               # Images, icons
├── .env.example          # Example environment variables
└── package.json          # Dependencies
```

### Adding New Features
1. Create new screen in `src/screens/`
2. Add navigation in `src/navigation/`
3. Update `App.js` to include new screen

## License

MIT

## Contributing

Feel free to fork, modify, and distribute! Just remember:
- **Always use your own API keys**
- **Never commit `.env` files**
- **Test on real devices before deploying**