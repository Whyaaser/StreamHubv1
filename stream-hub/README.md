# 🎬 StreamHub — Ad-Free Multi-Source Streaming

A self-hosted streaming hub that connects multiple embed servers, blocks ads server-side, and provides a clean custom player.

![Status](https://img.shields.io/badge/status-active-success)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔗 **Multi-Source** | Connects to 6+ streaming providers simultaneously |
| 🛡️ **Ad Blocking** | Server-side stripping of ads, popups, trackers, and overlays |
| 🎬 **Custom Player** | HLS.js powered player with adaptive bitrate streaming |
| 🔄 **Stream Proxy** | Bypasses CORS and rewrites manifests to remove ad segments |
| 📱 **Responsive** | Works on desktop, tablet, and mobile |
| ⌨️ **Keyboard Shortcuts** | `F` fullscreen, `Space` play/pause, `Esc` close |

---

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Browser   │────▶│   Express Server │────▶│  Embed Sources  │
│  (Player)   │     │  + Ad Blocker    │     │  VidSrc, etc.   │
│  HLS.js     │◀────│  + Stream Proxy  │◀────│                 │
└─────────────┘     └──────────────────┘     └─────────────────┘
```

1. **Client** requests streams via the API
2. **Server** fetches from multiple providers in parallel
3. **Ad Blocker** strips scripts, iframes, overlays, and trackers
4. **Stream Proxy** rewrites HLS manifests to remove ad segments
5. **Player** plays clean content via HLS.js or embedded iframe

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm

### Install & Run

```bash
# Clone the repository
git clone https://github.com/your-username/stream-hub.git
cd stream-hub

# Install dependencies
npm install

# Start the server
npm start

# Or with auto-reload (development)
npm run dev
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

---

## 🛡️ How Ad Blocking Works

### Server-Side (Before Content Reaches Browser)

1. **Script Removal** — Strips `<script>` tags pointing to ad domains
2. **Iframe Removal** — Removes hidden ad iframes and popups
3. **Domain Blocking** — Blocks 35+ known ad/tracker domains
4. **Manifest Cleaning** — Removes ad segments from HLS `.m3u8` files
5. **Overlay Removal** — Strips CSS patterns used for ad overlays

### Client-Side (Runtime Protection)

1. **`window.open` Override** — Prevents popup windows
2. **Mutation Observer** — Removes dynamically injected ad elements
3. **Click Hijacking Prevention** — Blocks invisible click-jacking overlays
4. **Periodic Cleanup** — Removes `z-index: 9999` overlays every 500ms

### Blocked Domains (Partial List)

```
doubleclick.net, googlesyndication.com, googleadservices.com,
popads.net, popcash.net, propellerads.com, adsterra.com,
exoclick.com, trafficjunky.com, clickadu.com, mgid.com, ...
```

---

## 📖 API Reference

### Get Providers
```
GET /api/providers
```

### Get Movie Streams
```
GET /api/movie/:tmdbId
GET /api/movie/:tmdbId?provider=vidsrc
```

### Get TV Streams
```
GET /api/tv/:tmdbId/:season/:episode
GET /api/tv/:tmdbId/:season/:episode?provider=vidsrc
```

### Proxy Endpoints
```
GET /proxy/embed?url=<encoded_url>      # Clean embed page
GET /proxy/stream?url=<encoded_url>     # Clean HLS manifest
GET /proxy/segment?url=<encoded_url>    # Proxy video segments
```

### Example Response
```json
{
  "tmdbId": "550",
  "type": "movie",
  "streams": [
    {
      "url": "https://vidsrc.tw/embed/movie/550",
      "quality": "1080p",
      "type": "embed",
      "server": "VidSrc",
      "provider": "vidsrc",
      "proxyUrl": "/proxy/embed?url=..."
    }
  ],
  "count": 6
}
```

---

## 🎮 Usage

### Finding Streams
1. Enter a **TMDB ID** (e.g., `550` for Fight Club)
2. Select **Movie** or **TV Show**
3. For TV, enter season and episode numbers
4. Click **Find Streams**

### Playing Content
- Click any stream card to play
- **Embed** streams open in a cleaned iframe player
- **HLS** streams play in the native custom player
- Use **F** for fullscreen, **Space** for play/pause

### Adding Providers
Create a new file in `providers/` following this template:

```javascript
module.exports = {
  displayName: 'MyProvider',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    return [{
      url: `https://myprovider.com/embed/movie/${tmdbId}`,
      quality: '1080p',
      type: 'embed',
      server: 'MyProvider',
      proxyUrl: `/proxy/embed?url=${encodeURIComponent(`https://myprovider.com/embed/movie/${tmdbId}`)}`
    }];
  },
  
  async getTvStreams(tmdbId, season, episode) {
    return [{
      url: `https://myprovider.com/embed/tv/${tmdbId}/${season}/${episode}`,
      quality: '1080p',
      type: 'embed',
      server: 'MyProvider',
      proxyUrl: `/proxy/embed?url=${encodeURIComponent(`https://myprovider.com/embed/tv/${tmdbId}/${season}/${episode}`)}`
    }];
  }
};
```

Then register it in `providers/index.js`:
```javascript
module.exports = {
  // ... existing providers
  myprovider: require('./myprovider')
};
```

---

## 📁 Project Structure

```
stream-hub/
├── server.js              # Express server & API routes
├── package.json           # Dependencies
├── providers/             # Streaming source modules
│   ├── index.js           # Provider registry
│   ├── vidsrc.js          # VidSrc provider
│   ├── vidsrcto.js        # VidSrc.to provider
│   ├── superembed.js      # SuperEmbed provider
│   ├── embedsu.js         # Embed.su provider
│   ├── vidlink.js         # VidLink provider
│   └── vixsrc.js          # VixSrc provider
├── middleware/
│   ├── adBlocker.js       # Ad blocking (server-side)
│   └── streamProxy.js     # Stream proxy & CORS bypass
└── public/
    ├── index.html         # Main UI
    ├── style.css          # Styles
    └── app.js             # Frontend logic & player
```

---

## ⚙️ Configuration

Set environment variables or modify defaults in `server.js`:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Provider returns no streams | Provider may be down; try another |
| Video won't play | Check browser console; try different source |
| Ads still appearing | Some providers use obfuscated ads; report it |
| CORS errors on streams | Ensure stream goes through `/proxy/` endpoint |

---

## ⚠️ Disclaimer

This project is for **educational purposes only**. It does not host, store, or distribute any video content. All streams come from third-party providers. The legality of accessing content through these providers varies by jurisdiction. Use at your own risk.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
