const axios = require('axios');
const { cleanHtml, cleanManifest, getCSPHeaders, AD_DOMAINS } = require('./adBlocker');

/**
 * Ultra Stream Proxy Middleware
 * 
 * Proxies ALL content through our server with maximum ad blocking.
 * Nothing reaches the user without being cleaned first.
 */

// Allowed upstream domains (whitelist approach)
const ALLOWED_DOMAINS = [
  // Embed providers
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
  'thugtv.online',
  'thugtv.st',
  // CDN domains for video segments
  'cdn',
  'stream',
  'video',
  'hls',
  'dash',
  'cloudfront',
  'akamai',
  'fastly',
  'cloudflare'
];

// ═══════════════════════════════════════════════════════════════
// SECURITY CHECK
// ═══════════════════════════════════════════════════════════════
function isAllowedDomain(url) {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname;
    
    // Check if it's an ad domain (blocklist)
    const isAdDomain = AD_DOMAINS.some(domain => hostname.includes(domain));
    if (isAdDomain) {
      console.log(`[Proxy] BLOCKED ad domain: ${hostname}`);
      return false;
    }
    
    // Check if it's in the allowed list
    const isAllowed = ALLOWED_DOMAINS.some(domain => hostname.includes(domain));
    if (!isAllowed) {
      console.log(`[Proxy] BLOCKED unknown domain: ${hostname}`);
      return false;
    }
    
    return true;
  } catch (e) {
    return false;
  }
}

// ═══════════════════════════════════════════════════════════════
// EMBED PROXY - Ultra Clean
// ═══════════════════════════════════════════════════════════════
async function proxyEmbed(req, res) {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    
    const upstreamUrl = decodeURIComponent(url);
    
    // Security check
    if (!isAllowedDomain(upstreamUrl)) {
      return res.status(403).json({ error: 'Domain blocked for safety' });
    }
    
    const parsedUrl = new URL(upstreamUrl);
    const hostname = parsedUrl.hostname;
    
    console.log(`[Proxy] Fetching embed: ${hostname}`);
    
    // Fetch the embed page with strict headers
    const response = await axios.get(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': `https://${hostname}/`,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1', // Do Not Track
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      timeout: 15000,
      responseType: 'text',
      maxRedirects: 5
    });
    
    // Clean the HTML (ULTRA mode)
    let cleanedHtml = cleanHtml(response.data);
    
    // Add additional security headers
    const securityHeaders = getCSPHeaders();
    Object.entries(securityHeaders).forEach(([key, value]) => {
      res.set(key, value);
    });
    
    // Inject ULTRA player override
    const ultraPlayerOverride = `
<script>
// ═══════════════════════════════════════════════════════════════
// ULTRA PLAYER PROTECTION - Nothing Gets Through
// ═══════════════════════════════════════════════════════════════
(function() {
  'use strict';
  
  // NUCLEAR OPTION: Block ALL popups
  window.open = function() { 
    console.log('[UltraBlock] Popup blocked');
    return { closed: true, focus: function(){}, close: function(){} }; 
  };
  
  // Block ALL new windows/frames
  const blockedTags = ['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED'];
  
  // Override createElement to block ad elements
  const origCreate = document.createElement;
  document.createElement = function(tag) {
    const el = origCreate.call(document, tag);
    const upperTag = tag.toUpperCase();
    
    if (blockedTags.includes(upperTag)) {
      const origSetAttr = el.setAttribute;
      el.setAttribute = function(name, value) {
        if (name === 'src' || name === 'href') {
          const v = (value || '').toLowerCase();
          // Block anything that looks like an ad
          if (v.includes('ad') || v.includes('pop') || v.includes('track') || 
              v.includes('doubleclick') || v.includes('analytics') || 
              v.includes('googlesyndication') || v.includes('taboola') ||
              v.includes('outbrain') || v.includes('mgid') ||
              v.includes('exoclick') || v.includes('adsterra') ||
              v.includes('propeller') || v.includes('juicy') ||
              v.includes('coinhive') || v.includes('crypto')) {
            console.log('[UltraBlock] Blocked element:', value);
            return; // Silently block
          }
        }
        origSetAttr.call(el, name, value);
      };
    }
    
    return el;
  };
  
  // Block ALL click events on invisible overlays
  document.addEventListener('click', function(e) {
    const el = e.target;
    if (!el || !el.tagName) return;
    
    // Check for invisible click-jacking
    const style = window.getComputedStyle(el);
    const opacity = parseFloat(style.opacity);
    const zIndex = parseInt(style.zIndex) || 0;
    
    if (opacity < 0.1 && zIndex > 1000) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      el.remove();
      console.log('[UltraBlock] Removed invisible overlay');
      return false;
    }
    
    // Check for external ad links
    const href = el.href || el.getAttribute('href') || '';
    if (href && href.startsWith('http')) {
      try {
        const url = new URL(href);
        const host = url.hostname;
        
        // Block known ad domains
        const adHosts = [
          'doubleclick', 'googlesyndication', 'googleadservices',
          'popads', 'popcash', 'propellerads', 'adsterra', 'exoclick',
          'trafficjunky', 'clickadu', 'hilltopads', 'mgid', 'taboola',
          'outbrain', 'criteo', 'juicyads', 'coinad', 'a-ads'
        ];
        
        if (adHosts.some(ad => host.includes(ad))) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          console.log('[UltraBlock] Blocked ad link:', href);
          return false;
        }
      } catch(err) {}
    }
  }, true); // Capture phase - runs before any other handlers
  
  // NUCLEAR: Remove ALL fixed/absolute overlays every 200ms
  setInterval(() => {
    const elements = document.querySelectorAll('*');
    elements.forEach(el => {
      if (el.tagName === 'VIDEO' || el.tagName === 'HTML' || el.tagName === 'BODY') return;
      
      const style = window.getComputedStyle(el);
      const pos = style.position;
      const zIndex = parseInt(style.zIndex) || 0;
      
      // Remove anything with extremely high z-index
      if (zIndex > 9000 && (pos === 'fixed' || pos === 'absolute')) {
        // Make sure it's not the video player
        if (!el.closest('video') && !el.querySelector('video')) {
          el.style.display = 'none';
        }
      }
      
      // Remove full-screen overlays
      if (pos === 'fixed' && 
          style.top === '0px' && 
          style.left === '0px' && 
          style.width === '100%' && 
          zIndex > 5000) {
        if (!el.contains(document.querySelector('video'))) {
          el.remove();
        }
      }
    });
  }, 200);
  
  // Block context menu hijacking (some ads use this)
  document.addEventListener('contextmenu', function(e) {
    const el = e.target;
    if (el && el.tagName === 'DIV') {
      const style = window.getComputedStyle(el);
      if (parseFloat(style.opacity) < 0.1) {
        e.preventDefault();
        el.remove();
      }
    }
  }, true);
  
  // Block ALL fetch/XHR to ad domains
  const origFetch = window.fetch;
  window.fetch = function(url, options) {
    if (typeof url === 'string') {
      const adHosts = ['doubleclick', 'googlesyndication', 'analytics', 'tracking', 'adsterra', 'exoclick', 'mgid'];
      if (adHosts.some(ad => url.toLowerCase().includes(ad))) {
        console.log('[UltraBlock] Blocked fetch:', url);
        return Promise.reject(new Error('Blocked'));
      }
    }
    return origFetch.call(window, url, options);
  };
  
  // Block XMLHttpRequest to ad domains
  const origXHROpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url) {
    const adHosts = ['doubleclick', 'googlesyndication', 'analytics', 'tracking', 'adsterra', 'exoclick', 'mgid'];
    if (adHosts.some(ad => url.toLowerCase().includes(ad))) {
      console.log('[UltraBlock] Blocked XHR:', url);
      return;
    }
    return origXHROpen.apply(this, arguments);
  };
  
  console.log('[UltraBlock] Maximum protection active - nothing gets through');
})();
</script>`;
    
    // Inject the ultra protection
    if (cleanedHtml.includes('</body>')) {
      cleanedHtml = cleanedHtml.replace('</body>', `${ultraPlayerOverride}\n</body>`);
    } else if (cleanedHtml.includes('</html>')) {
      cleanedHtml = cleanedHtml.replace('</html>', `${ultraPlayerOverride}\n</html>`);
    } else {
      cleanedHtml += ultraPlayerOverride;
    }
    
    // Send cleaned response
    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('X-Content-Options', 'nosniff');
    res.set('X-Frame-Options', 'SAMEORIGIN');
    res.send(cleanedHtml);
    
  } catch (error) {
    console.error('[Proxy] Embed error:', error.message);
    res.status(502).json({ error: 'Failed to fetch upstream content' });
  }
}

// ═══════════════════════════════════════════════════════════════
// HLS MANIFEST PROXY - Strip Ad Segments
// ═══════════════════════════════════════════════════════════════
async function proxyStream(req, res) {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    
    const upstreamUrl = decodeURIComponent(url);
    
    // Security check
    if (!isAllowedDomain(upstreamUrl)) {
      return res.status(403).json({ error: 'Domain blocked for safety' });
    }
    
    const parsedUrl = new URL(upstreamUrl);
    
    console.log(`[Proxy] Fetching manifest: ${parsedUrl.hostname}`);
    
    // Fetch the stream manifest
    const response = await axios.get(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': `https://${parsedUrl.hostname}/`,
        'Origin': `https://${parsedUrl.hostname}`,
        'DNT': '1'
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
        
        // Check if the segment URL is an ad
        if (!isAllowedDomain(absoluteUrl)) {
          return '# [AdBlock: segment removed]';
        }
        
        return `/proxy/segment?url=${encodeURIComponent(absoluteUrl)}`;
      }
      return match;
    });
    
    // Remove comment lines we added
    manifest = manifest.replace(/^# \[AdBlock.*$/gm, '');
    
    // Determine content type
    res.set('Content-Type', 'application/vnd.apple.mpegurl');
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cache-Control', 'no-cache, no-store');
    
    // Add security headers
    const securityHeaders = getCSPHeaders();
    Object.entries(securityHeaders).forEach(([key, value]) => {
      res.set(key, value);
    });
    
    res.send(manifest);
    
  } catch (error) {
    console.error('[Proxy] Stream error:', error.message);
    res.status(502).json({ error: 'Failed to fetch stream' });
  }
}

// ═══════════════════════════════════════════════════════════════
// VIDEO SEGMENT PROXY - Direct Pass-through
// ═══════════════════════════════════════════════════════════════
async function proxySegment(req, res) {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    
    const upstreamUrl = decodeURIComponent(url);
    
    // Security check
    if (!isAllowedDomain(upstreamUrl)) {
      return res.status(403).json({ error: 'Domain blocked for safety' });
    }
    
    const parsedUrl = new URL(upstreamUrl);
    
    const response = await axios.get(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': `https://${parsedUrl.hostname}/`,
        'Origin': `https://${parsedUrl.hostname}`,
        'DNT': '1'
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
    
    // CORS and caching
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cache-Control', 'public, max-age=3600');
    
    // Add security headers
    res.set('X-Content-Type-Options', 'nosniff');
    
    response.data.pipe(res);
    
  } catch (error) {
    console.error('[Proxy] Segment error:', error.message);
    res.status(502).json({ error: 'Failed to fetch segment' });
  }
}

// ═══════════════════════════════════════════════════════════════
// EXPRESS ROUTER
// ═══════════════════════════════════════════════════════════════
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
