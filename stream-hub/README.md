# 🎬 StreamHub — Modern Ad-Free Streaming Hub

A self-hosted streaming platform with a modern, Netflix-like UI that automatically updates its catalog from TMDB. Features ultra ad-blocking, 7 streaming providers, and a clean custom player.

![Status](https://img.shields.io/badge/status-active-success)
![License](https://img.shields.io/badge/license-MIT-blue)
![UI](https://img.shields.io/badge/UI-Modern%20%7C%20Clean-blueviolet)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎨 **Modern UI** | Clean, Netflix-like interface with hero sections and smooth animations |
| 🔄 **Auto-Update Catalog** | Automatically fetches trending, new releases, and top-rated content from TMDB every 30 minutes |
| 🔗 **7 Streaming Providers** | VidSrc, VidSrc.to, SuperEmbed, Embed.su, VidLink, VixSrc, and ThugTV |
| 🛡️ **Ultra Ad Blocking** | 5-layer defense system blocking 200+ ad domains, popups, trackers, and overlays |
| 🎬 **Custom HLS Player** | Adaptive bitrate streaming with fullscreen and keyboard shortcuts |
| 🔍 **Live Search** | Real-time search across movies and TV shows |
| 📱 **Fully Responsive** | Works perfectly on desktop, tablet, and mobile |
| ⚡ **Fast & Lightweight** | Optimized for performance with lazy loading and efficient caching |

---

## 🖼️ UI Preview

The interface features:
- **Hero Section**: Large backdrop image with featured content
- **Content Rows**: Netflix-style horizontal scrolling rows for Trending, New Releases, Top Rated
- **Detail Modal**: Full movie/show details with cast, ratings, and overview
- **Stream Selector**: Choose from multiple streaming sources
- **Dark Theme**: Easy on the eyes with smooth transitions

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm

### Install & Run

```bash
# Clone the repository
git clone https://github.com/Whyaaser/StreamHubv1.git
cd StreamHubv1/stream-hub

# Install dependencies
npm install

# Start the server
npm start
```

Open **http://localhost:3000** in your browser.

---

## 📡 Connected Providers

| Provider | Movies | TV Shows | Status |
|----------|--------|----------|--------|
| VidSrc (tw) | ✅ | ✅ | Active |
| VidSrc.to | ✅ | ✅ | Active |
| SuperEmbed | ✅ | ✅ | Active |
| Embed.su | ✅ | ✅ | Active |
| VidLink | ✅ | ✅ | Active |
| VixSrc | ✅ | ✅ | Active |
| ThugTV | ✅ | ✅ | Active |

---

## 🔄 Auto-Updating Catalog

StreamHub automatically updates its content catalog from TMDB every 30 minutes:

### What Gets Updated:
- **Trending Now**: Weekly trending movies and TV shows
- **New Releases**: Currently in theaters
- **Top Rated**: Highest rated content of all time
- **Popular TV**: Most popular TV shows

### How It Works:
1. Frontend fetches data from TMDB API via backend proxy
2. Updates hero section with featured trending content
3. Refreshes content rows with latest data
4. No manual intervention required

### Manual Refresh:
The catalog auto-updates, but you can also trigger a refresh by reloading the page.

---

## 🛡️ Ultra Ad Blocking

### 5-Layer Defense System:

1. **Domain Blacklist (200+ domains)**
   - Blocks Google Ads, Facebook tracking, pop-up networks
   - Blocks crypto miners and malicious scripts

2. **Server-Side HTML Cleaning**
   - Strips ad scripts, iframes, tracking pixels
   - Removes overlay CSS and obfuscated code

3. **HLS Manifest Cleaning**
   - Removes ad segments from video streams
   - Strips SCTE35 ad markers

4. **CSP Headers**
   - Content Security Policy blocks external ad scripts
   - Prevents unauthorized resource loading

5. **Client-Side Protection**
   - Blocks `window.open` popups
   - MutationObserver removes dynamic ad elements
   - Periodic cleanup of overlays (every 200ms)

### Result:
**ZERO ads reach the user** — not one popup, not one redirect, not one tracker.

---

## 📖 API Reference

### TMDB Catalog Endpoints

```
GET /api/tmdb/trending              # Weekly trending
GET /api/tmdb/movies/popular        # Popular movies
GET /api/tmdb/movies/top-rated      # Top rated movies
GET /api/tmdb/movies/now-playing    # In theaters
GET /api/tmdb/tv/popular            # Popular TV shows
GET /api/tmdb/tv/top-rated          # Top rated TV
GET /api/tmdb/search?query=...      # Search
GET /api/tmdb/:type/:id             # Details
GET /api/tmdb/:type/:id/credits     # Cast/crew
```

### Streaming Endpoints

```
GET /api/providers                  # List all providers
GET /api/movie/:tmdbId              # Get movie streams
GET /api/tv/:tmdbId/:season/:ep     # Get TV streams
GET /proxy/embed?url=...            # Clean embed proxy
GET /proxy/stream?url=...           # Clean HLS proxy
```

---

## 🎮 Usage

### Browsing Content:
1. Hero section shows featured trending content
2. Scroll down to see Trending, New Releases, Top Rated
3. Click any card to see details
4. Click "Watch Now" to play

### Searching:
1. Type in the search box (top right)
2. Results appear instantly as you type
3. Click any result to view details

### Playing:
1. Click "Watch Now" on any movie/show
2. Choose a streaming source from the list
3. Video plays in the custom player
4. Use **F** for fullscreen, **Esc** to close

---

## 📁 Project Structure

```
stream-hub/
├── server.js              # Express server + TMDB API proxy
├── package.json           # Dependencies
├── providers/             # Streaming source modules
│   ├── index.js           # Provider registry
│   ├── vidsrc.js          # VidSrc provider
│   ├── vidsrcto.js        # VidSrc.to provider
│   ├── superembed.js      # SuperEmbed provider
│   ├── embedsu.js         # Embed.su provider
│   ├── vidlink.js         # VidLink provider
│   ├── vixsrc.js          # VixSrc provider
│   └── thugtv.js          # ThugTV provider
├── middleware/
│   ├── adBlocker.js       # Ultra ad blocking (27KB)
│   └── streamProxy.js     # Stream proxy & CORS bypass
└── public/
    ├── index.html         # Modern UI
    ├── style.css          # Clean dark theme
    └── app.js             # Frontend logic + TMDB integration
```

---

## ⚙️ Configuration

### Environment Variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `TMDB_API_KEY` | Demo key | Your TMDB API key (optional) |

### Get Your Own TMDB API Key:
1. Go to [themoviedb.org](https://www.themoviedb.org/)
2. Sign up for a free account
3. Go to Settings → API → Request an API Key
4. Copy your API key
5. Set it in your environment: `export TMDB_API_KEY=your_key_here`

---

## 🧪 Testing

Run the test suite to verify everything works:

```bash
# Terminal 1: Start server
npm start

# Terminal 2: Run tests
node test.js
```

Tests check:
- ✅ All 7 providers working
- ✅ TMDB catalog fetching
- ✅ Ad blocking functionality
- ✅ Stream proxy working
- ✅ Movie & TV stream fetching

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Catalog not loading | Check TMDB API key or internet connection |
| Provider returns no streams | Provider may be down; try another |
| Video won't play | Check browser console; try different source |
| Ads still appearing | Report it — some providers use obfuscated ads |
| CORS errors | Ensure stream goes through `/proxy/` endpoint |

---

## 🎨 Customization

### Change Update Frequency:
Edit `CONFIG.UPDATE_INTERVAL` in `public/app.js`:
```javascript
UPDATE_INTERVAL: 60 * 60 * 1000 // Update every hour
```

### Change Theme Colors:
Edit CSS variables in `public/style.css`:
```css
:root {
  --accent: #e50914;        // Netflix red
  --bg-primary: #0a0a0a;    // Dark background
  --text-primary: #ffffff;  // White text
}
```

### Add More Providers:
See the "Adding Providers" section in the full README.

---

## ⚠️ Disclaimer

This project is for **educational purposes only**. It does not host, store, or distribute any video content. All streams come from third-party providers. The legality of accessing content through these providers varies by jurisdiction. Use at your own risk.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Credits

- **TMDB** — Movie/TV metadata and images
- **Streaming Providers** — VidSrc, SuperEmbed, Embed.su, VidLink, VixSrc, ThugTV
- **HLS.js** — Adaptive streaming player
- **Express** — Backend framework

---

## 🚀 What's Next?

Potential future enhancements:
- [ ] User accounts and watch history
- [ ] Continue watching feature
- [ ] Subtitle support
- [ ] Quality selection
- [ ] Download feature
- [ ] Mobile app (React Native)
- [ ] Chromecast support

---

**Enjoy ad-free streaming with a modern UI!** 🎬🍿
