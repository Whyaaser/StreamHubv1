const express = require('express');
const cors = require('cors');
const path = require('path');
const providers = require('./providers');
const adBlocker = require('./middleware/adBlocker');
const streamProxy = require('./middleware/streamProxy');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ad blocking middleware - strips ad scripts, trackers, popups
app.use(adBlocker);

// ─── API Routes ──────────────────────────────────────────────

// Get available providers
app.get('/api/providers', (req, res) => {
  const providerList = Object.keys(providers).map(name => ({
    id: name,
    name: providers[name].displayName,
    supports: providers[name].supports,
    status: 'active'
  }));
  res.json({ providers: providerList });
});

// Fetch streams for a movie
app.get('/api/movie/:tmdbId', async (req, res) => {
  try {
    const { tmdbId } = req.params;
    const { provider } = req.query;
    
    let results = [];
    
    if (provider && providers[provider]) {
      results = await providers[provider].getMovieStreams(tmdbId);
    } else {
      // Fetch from all providers in parallel
      const promises = Object.entries(providers)
        .filter(([, p]) => p.supports.includes('movie'))
        .map(async ([name, p]) => {
          try {
            const streams = await p.getMovieStreams(tmdbId);
            return streams.map(s => ({ ...s, provider: name }));
          } catch (e) {
            console.error(`Provider ${name} failed:`, e.message);
            return [];
          }
        });
      
      const allResults = await Promise.all(promises);
      results = allResults.flat();
    }
    
    res.json({
      tmdbId,
      type: 'movie',
      streams: results,
      count: results.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch streams for a TV episode
app.get('/api/tv/:tmdbId/:season/:episode', async (req, res) => {
  try {
    const { tmdbId, season, episode } = req.params;
    const { provider } = req.query;
    
    let results = [];
    
    if (provider && providers[provider]) {
      results = await providers[provider].getTvStreams(tmdbId, season, episode);
    } else {
      const promises = Object.entries(providers)
        .filter(([, p]) => p.supports.includes('tv'))
        .map(async ([name, p]) => {
          try {
            const streams = await p.getTvStreams(tmdbId, season, episode);
            return streams.map(s => ({ ...s, provider: name }));
          } catch (e) {
            console.error(`Provider ${name} failed:`, e.message);
            return [];
          }
        });
      
      const allResults = await Promise.all(promises);
      results = allResults.flat();
    }
    
    res.json({
      tmdbId,
      type: 'tv',
      season: parseInt(season),
      episode: parseInt(episode),
      streams: results,
      count: results.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stream proxy - rewrites HLS/DASH to bypass CORS and strip ads
app.use('/proxy', streamProxy);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', providers: Object.keys(providers).length });
});

// ─── Start Server ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎬 StreamHub running at http://localhost:${PORT}`);
  console.log(`📡 ${Object.keys(providers).length} providers connected`);
  console.log(`🛡️  Ad blocker active\n`);
});
