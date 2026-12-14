const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const providers = require('./providers');
const adBlocker = require('./middleware/adBlocker');
const streamProxy = require('./middleware/streamProxy');

const app = express();
const PORT = process.env.PORT || 3000;

// TMDB Configuration
const TMDB_API_KEY = process.env.TMDB_API_KEY || '3fd2be6f0c70a2a598f084ddfb75487c';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

// ═══════════════════════════════════════════════════════════════
// Middleware
// ═══════════════════════════════════════════════════════════════
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(adBlocker);

// ═══════════════════════════════════════════════════════════════
// TMDB API Proxy (for auto-updating catalog)
// ═══════════════════════════════════════════════════════════════
async function fetchFromTMDB(endpoint) {
  try {
    const url = `${TMDB_BASE_URL}${endpoint}?api_key=${TMDB_API_KEY}`;
    const response = await axios.get(url, { timeout: 10000 });
    return response.data;
  } catch (error) {
    console.error('TMDB API error:', error.message);
    throw error;
  }
}

// Get trending content
app.get('/api/tmdb/trending', async (req, res) => {
  try {
    const data = await fetchFromTMDB('/trending/all/week');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trending' });
  }
});

// Get popular movies
app.get('/api/tmdb/movies/popular', async (req, res) => {
  try {
    const data = await fetchFromTMDB('/movie/popular');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch popular movies' });
  }
});

// Get top rated movies
app.get('/api/tmdb/movies/top-rated', async (req, res) => {
  try {
    const data = await fetchFromTMDB('/movie/top_rated');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch top rated movies' });
  }
});

// Get now playing movies
app.get('/api/tmdb/movies/now-playing', async (req, res) => {
  try {
    const data = await fetchFromTMDB('/movie/now_playing');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch now playing movies' });
  }
});

// Get popular TV shows
app.get('/api/tmdb/tv/popular', async (req, res) => {
  try {
    const data = await fetchFromTMDB('/tv/popular');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch popular TV shows' });
  }
});

// Get top rated TV shows
app.get('/api/tmdb/tv/top-rated', async (req, res) => {
  try {
    const data = await fetchFromTMDB('/tv/top_rated');
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch top rated TV shows' });
  }
});

// Search movies and TV shows
app.get('/api/tmdb/search', async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter required' });
    }
    const data = await fetchFromTMDB(`/search/multi&query=${encodeURIComponent(query)}`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search' });
  }
});

// Get movie/TV details
app.get('/api/tmdb/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;
    const data = await fetchFromTMDB(`/${type}/${id}`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch details' });
  }
});

// Get credits (cast/crew)
app.get('/api/tmdb/:type/:id/credits', async (req, res) => {
  try {
    const { type, id } = req.params;
    const data = await fetchFromTMDB(`/${type}/${id}/credits`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch credits' });
  }
});

// ═══════════════════════════════════════════════════════════════
// Streaming API Routes
// ═══════════════════════════════════════════════════════════════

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
  res.json({ 
    status: 'ok', 
    providers: Object.keys(providers).length,
    tmdb: 'connected'
  });
});

// ═══════════════════════════════════════════════════════════════
// Start Server
// ═══════════════════════════════════════════════════════════════
app.listen(PORT, () => {
  console.log(`\n🎬 StreamHub running at http://localhost:${PORT}`);
  console.log(`📡 ${Object.keys(providers).length} providers connected`);
  console.log(`🎨 Modern UI with auto-updating TMDB catalog`);
  console.log(`🛡️  Ultra ad blocker active\n`);
});
