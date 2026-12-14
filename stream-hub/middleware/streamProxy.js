const axios = require('axios');
const { cleanHtml, cleanManifest } = require('./adBlocker');

/**
 * Stream Proxy Middleware
 * 
 * Proxies embed content and HLS streams through our server.
 * This bypasses CORS restrictions and allows us to strip ads
 * from the content before it reaches the client.
 */

// Allowed upstream domains
const ALLOWED_DOMAINS = [
  'vidsrc.tw',
  'vidsrc.to',
  'multiembed.mov',
  'embed.su',
  'vidlink.pro',
  'vixsrc.to',
  'vidcloud.stream',
  'getsuperembed.link',
  '2embed.to',
  'databasegdriveplayer.co',
  // CDN domains for video segments
  'cdn',
  'stream',
  'video',
  'hls',
  'dash'
];

/**
 * Proxy embed pages - fetches the embed, strips ads, returns clean HTML
 */
async function proxyEmbed(req, res) {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    
    const upstreamUrl = decodeURIComponent(url);
    
    // Security: validate URL
    const parsedUrl = new URL(upstreamUrl);
    const hostname = parsedUrl.hostname;
    
    const isAllowed = ALLOWED_DOMAINS.some(domain => hostname.includes(domain));
    if (!isAllowed) {
      return res.status(403).json({ error: 'Domain not allowed' });
    }
    
    // Fetch the embed page
    const response = await axios.get(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': `https://${hostname}/`,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      },
      timeout: 15000,
      responseType: 'text'
    });
    
    // Clean the HTML (strip ads)
    let cleanedHtml = cleanHtml(response.data);
    
    // Inject our custom player override
    const playerOverride = `
<script>
// StreamHub Player Override - Ensures clean playback
(function() {
  // Prevent popups from embed
  window.open = function() { return { closed: true }; };
  
  // Override click handlers that open ads
  document.addEventListener('click', function(e) {
    const target = e.target;
    if (target.tagName === 'A' && target.href) {
      try {
        const href = new URL(target.href, location.href);
        // Only allow same-origin or video-related links
        if (href.hostname !== location.hostname && 
            !href.hostname.includes('video') && 
            !href.hostname.includes('stream') &&
            !href.hostname.includes('cdn')) {
          e.preventDefault();
          e.stopPropagation();
        }
      } catch(err) {}
    }
  }, true);
  
  // Auto-remove any ad overlays that appear
  const cleanup = () => {
    document.querySelectorAll('div, section').forEach(el => {
      const style = window.getComputedStyle(el);
      const zIndex = parseInt(style.zIndex) || 0;
      if (zIndex > 5000 && el.tagName !== 'VIDEO' && 
          !el.contains(document.querySelector('video'))) {
        el.style.display = 'none';
      }
    });
  };
  setInterval(cleanup, 1000);
  
  // Remove click-jacking overlays
  document.addEventListener('mouseover', function(e) {
    if (e.target.tagName === 'DIV' || e.target.tagName === 'A') {
      const style = window.getComputedStyle(e.target);
      if (parseFloat(style.opacity) < 0.1 && 
          style.position === 'fixed' && 
          parseInt(style.zIndex) > 1000) {
        e.target.remove();
      }
    }
  }, true);
})();
</script>`;
    
    cleanedHtml = cleanedHtml.replace('</body>', `${playerOverride}\n</body>`);
    
    // Send cleaned response
    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('X-Content-Options', 'nosniff');
    res.send(cleanedHtml);
    
  } catch (error) {
    console.error('Proxy embed error:', error.message);
    res.status(502).json({ error: 'Failed to fetch upstream content' });
  }
}

/**
 * Proxy HLS/m3u8 manifests - strips ad segments
 */
async function proxyStream(req, res) {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    
    const upstreamUrl = decodeURIComponent(url);
    const parsedUrl = new URL(upstreamUrl);
    
    // Fetch the stream manifest
    const response = await axios.get(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': `https://${parsedUrl.hostname}/`,
        'Origin': `https://${parsedUrl.hostname}`
      },
      timeout: 10000,
      responseType: 'text'
    });
    
    let manifest = response.data;
    
    // Clean ad segments from manifest
    manifest = cleanManifest(manifest);
    
    // Rewrite relative URLs to absolute through our proxy
    const baseUrl = upstreamUrl.substring(0, upstreamUrl.lastIndexOf('/') + 1);
    manifest = manifest.replace(/^(?!#|https?:\/\/)(.+)$/gm, (match) => {
      if (match.trim()) {
        const absoluteUrl = new URL(match, baseUrl).href;
        return `/proxy/stream?url=${encodeURIComponent(absoluteUrl)}`;
      }
      return match;
    });
    
    // Determine content type
    const isMaster = manifest.includes('#EXT-X-STREAM-INF');
    res.set('Content-Type', 'application/vnd.apple.mpegurl');
    res.set('Access-Control-Allow-Origin', '*');
    res.send(manifest);
    
  } catch (error) {
    console.error('Proxy stream error:', error.message);
    res.status(502).json({ error: 'Failed to fetch stream' });
  }
}

/**
 * Proxy TS/video segments directly
 */
async function proxySegment(req, res) {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    
    const upstreamUrl = decodeURIComponent(url);
    const parsedUrl = new URL(upstreamUrl);
    
    const response = await axios.get(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': `https://${parsedUrl.hostname}/`,
        'Origin': `https://${parsedUrl.hostname}`
      },
      timeout: 30000,
      responseType: 'stream'
    });
    
    // Forward content type
    if (response.headers['content-type']) {
      res.set('Content-Type', response.headers['content-type']);
    }
    if (response.headers['content-length']) {
      res.set('Content-Length', response.headers['content-length']);
    }
    res.set('Access-Control-Allow-Origin', '*');
    
    response.data.pipe(res);
    
  } catch (error) {
    console.error('Proxy segment error:', error.message);
    res.status(502).json({ error: 'Failed to fetch segment' });
  }
}

/**
 * Express router for proxy endpoints
 */
function streamProxy(req, res, next) {
  const path = req.path;
  
  if (path === '/embed') {
    return proxyEmbed(req, res);
  }
  
  if (path === '/stream') {
    return proxyStream(req, res);
  }
  
  if (path === '/segment') {
    return proxySegment(req, res);
  }
  
  next();
}

module.exports = streamProxy;
