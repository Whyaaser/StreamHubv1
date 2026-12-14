/**
 * Ad Blocker Middleware
 * 
 * Strips ads, trackers, popups, and malicious scripts from proxied content.
 * Works on both HTML responses and stream manifests.
 */

// Ad domains to block
const AD_DOMAINS = [
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'facebook.net',
  'facebook.com/tr',
  'adservice.google',
  'pagead2.googlesyndication',
  'ads.yahoo.com',
  'adnxs.com',
  'adsrvr.org',
  'adform.net',
  'criteo.com',
  'outbrain.com',
  'taboola.com',
  'popads.net',
  'popcash.net',
  'propellerads.com',
  'juicyads.com',
  'exoclick.com',
  'clickadu.com',
  'hilltopads.net',
  'trafficjunky.com',
  'exosrv.com',
  'exoclick.com',
  'onclickads.net',
  'ad-maven.com',
  'zergnet.com',
  'contentabc.com',
  'traffichaus.com',
  'a-ads.com',
  'bitmedia.io',
  'coinad.com',
  'adsterra.com',
  'mgid.com'
];

// Script patterns that indicate ads/trackers
const AD_SCRIPT_PATTERNS = [
  /<script[^>]*src=["'][^"']*ads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*tracking[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*analytics[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*popunder[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*popup[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*doubleclick[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*googlesyndication[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*adsterra[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*exoclick[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*mgid\.com[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*trafficjunky[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*clickadu[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*hilltopads[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*a-ads\.com[^"']*["']/gi,
  /<script[^>]*src=["'][^"']*propellerads[^"']*["']/gi,
  /window\.open\s*\(\s*['"][^'"]*ad[^'"]*['"]/gi,
  /document\.write\s*\(\s*['"]<script[^'"]*ad[^'"]*/gi,
  /eval\s*\(\s*atob\s*\([^)]*\)\s*\)/gi,  // Obfuscated ad scripts
  /new\s+Image\(\)\.src\s*=\s*['"][^'"]*track/gi,
  /navigator\.sendBeacon\s*\([^)]*ad/gi
];

// Iframe patterns for ad overlays
const AD_IFRAME_PATTERNS = [
  /<iframe[^>]*src=["'][^"']*ad[^"']*["']/gi,
  /<iframe[^>]*src=["'][^"']*pop[^"']*["']/gi,
  /<iframe[^>]*style=["'][^"']*display:\s*none[^"']*["'][^>]*src=["'][^"']*track/gi,
  /<iframe[^>]*width=["']0["'][^>]*height=["']0/gi,
  /<iframe[^>]*width=["']1["'][^>]*height=["']1/gi
];

// Overlay/popup CSS patterns
const OVERLAY_PATTERNS = [
  /position:\s*fixed[^}]*z-index:\s*99999/gi,
  /position:\s*fixed[^}]*z-index:\s*9999[^}]*background:\s*rgba/gi,
  /\.ad-overlay/gi,
  /\.popup-overlay/gi,
  /#ad-container/gi,
  /#popunder/gi
];

/**
 * Clean HTML content by removing ads, trackers, and popups
 */
function cleanHtml(html) {
  let cleaned = html;
  
  // Remove ad scripts
  AD_SCRIPT_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '<!-- [AdBlock: script removed] -->');
  });
  
  // Remove ad iframes
  AD_IFRAME_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '<!-- [AdBlock: iframe removed] -->');
  });
  
  // Remove overlay styles
  OVERLAY_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '/* [AdBlock: overlay removed] */');
  });
  
  // Remove links to ad domains
  AD_DOMAINS.forEach(domain => {
    const escapedDomain = domain.replace(/\./g, '\\.');
    const linkPattern = new RegExp(`<a[^>]*href=["'][^"']*${escapedDomain}[^"']*["'][^>]*>.*?<\\/a>`, 'gi');
    cleaned = cleaned.replace(linkPattern, '');
    
    // Remove script tags pointing to ad domains
    const scriptPattern = new RegExp(`<script[^>]*src=["'][^"']*${escapedDomain}[^"']*["'][^>]*>.*?<\\/script>`, 'gi');
    cleaned = cleaned.replace(scriptPattern, '');
    
    // Remove any remaining references
    const refPattern = new RegExp(`<[^>]*${escapedDomain}[^>]*>`, 'gi');
    cleaned = cleaned.replace(refPattern, '');
  });
  
  // Inject anti-popup script
  const antiPopupScript = `
<script>
  // Anti-popup protection
  (function() {
    // Block window.open
    const originalOpen = window.open;
    window.open = function() { return null; };
    
    // Block document.write after load
    const originalWrite = document.write;
    let loaded = false;
    window.addEventListener('load', () => { loaded = true; });
    document.write = function() {
      if (loaded) return;
      originalWrite.apply(document, arguments);
    };
    
    // Remove overlays periodically
    setInterval(() => {
      document.querySelectorAll('[style*="z-index: 9999"], [style*="z-index:9999"]').forEach(el => {
        if (el.tagName !== 'VIDEO' && el.tagName !== 'BODY') el.remove();
      });
      // Remove fixed overlays
      document.querySelectorAll('div').forEach(el => {
        const style = window.getComputedStyle(el);
        if (style.position === 'fixed' && parseInt(style.zIndex) > 9000 && el.tagName !== 'VIDEO') {
          el.remove();
        }
      });
    }, 500);
    
    // Block new iframes from being added (except video players)
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.tagName === 'IFRAME' && node.src && 
              (node.src.includes('ad') || node.src.includes('pop') || node.src.includes('track'))) {
            node.remove();
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  })();
</script>`;
  
  // Inject before closing body tag
  if (cleaned.includes('</body>')) {
    cleaned = cleaned.replace('</body>', `${antiPopupScript}\n</body>`);
  } else {
    cleaned += antiPopupScript;
  }
  
  return cleaned;
}

/**
 * Clean HLS manifest by removing ad segments
 */
function cleanManifest(content) {
  let cleaned = content;
  
  // Remove ad-related tags in HLS manifests
  cleaned = cleaned.replace(/#EXT-X-DATERANGE[^\\n]*CLASS="ad"[^\\n]*/gi, '');
  cleaned = cleaned.replace(/#EXT-X-DATERANGE[^\\n]*SCTE35[^\\n]*/gi, '');
  cleaned = cleaned.replace(/#EXTINF:[^\\n]*\\n[^\\n]*ad[^\\n]*/gi, '');
  
  // Remove any URLs pointing to ad domains
  AD_DOMAINS.forEach(domain => {
    const escapedDomain = domain.replace(/\./g, '\\.');
    const urlPattern = new RegExp(`^[^\\n]*${escapedDomain}[^\\n]*$`, 'gm');
    cleaned = cleaned.replace(urlPattern, '');
  });
  
  return cleaned;
}

/**
 * Express middleware for ad blocking
 */
function adBlocker(req, res, next) {
  // Store original send function
  const originalSend = res.send.bind(res);
  const originalJson = res.json.bind(res);
  
  // Override send to clean HTML responses
  res.send = function(body) {
    if (typeof body === 'string') {
      const contentType = res.get('Content-Type') || '';
      
      // Clean HTML responses
      if (contentType.includes('text/html')) {
        body = cleanHtml(body);
      }
      
      // Clean HLS manifests
      if (contentType.includes('application/vnd.apple.mpegurl') || 
          body.includes('#EXTM3U')) {
        body = cleanManifest(body);
      }
    }
    
    return originalSend(body);
  };
  
  next();
}

module.exports = adBlocker;
module.exports.cleanHtml = cleanHtml;
module.exports.cleanManifest = cleanManifest;
