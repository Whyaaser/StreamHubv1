const axios = require('axios');
const cheerio = require('cheerio');

/**
 * ThugTV Provider - Scrapes streams directly from ThugTV
 * Based on the reverse-engineered ThugtvResolver from PyEmbed-Api
 * 
 * ThugTV uses TMDB IDs internally and serves HLS streams
 * through their own embed infrastructure.
 */

const BASE_URL = 'https://thugtv.online';
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.5',
  'Referer': 'https://thugtv.online/'
};

/**
 * Extract the internal video ID from a ThugTV page
 * ThugTV uses slugs like: v_{encoded_id}_{hash}
 */
async function getInternalId(tmdbId, mediaType) {
  try {
    // ThugTV maps TMDB IDs to their internal slugs
    // The pattern is: /movie/v_{base64_tmdb}_{hash} or /tv/v_{base64_tmdb}_{hash}
    const type = mediaType === 'tv' ? 'tv' : 'movie';
    
    // Try to find the page by searching ThugTV's catalog
    const searchUrl = `${BASE_URL}/search?q=${tmdbId}`;
    
    const response = await axios.get(searchUrl, {
      headers: HEADERS,
      timeout: 10000
    });
    
    const $ = cheerio.load(response.data);
    
    // Look for card links that match our TMDB ID
    let foundUrl = null;
    $('a.card-link, a[href*="/movie/"], a[href*="/tv/"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href && href.includes(`/${type}/`)) {
        foundUrl = href;
        return false; // break
      }
    });
    
    return foundUrl;
  } catch (error) {
    console.error('ThugTV getInternalId error:', error.message);
    return null;
  }
}

/**
 * Extract stream URLs from a ThugTV watch page
 */
async function extractStreams(pageUrl) {
  const streams = [];
  
  try {
    const response = await axios.get(pageUrl, {
      headers: HEADERS,
      timeout: 15000
    });
    
    const html = response.data;
    const $ = cheerio.load(html);
    
    // Method 1: Look for video/source elements with stream URLs
    $('video source, video[src], iframe[src]').each((_, el) => {
      const src = $(el).attr('src');
      if (src && (src.includes('.m3u8') || src.includes('stream') || src.includes('video'))) {
        streams.push({
          url: src.startsWith('http') ? src : new URL(src, BASE_URL).href,
          type: src.includes('.m3u8') ? 'hls' : 'embed',
          quality: '1080p'
        });
      }
    });
    
    // Method 2: Look for embedded player data in script tags
    $('script').each((_, el) => {
      const content = $(el).html() || '';
      
      // Look for HLS URLs
      const hlsMatch = content.match(/["'](https?:\/\/[^"']*\.m3u8[^"']*)["']/g);
      if (hlsMatch) {
        hlsMatch.forEach(match => {
          const url = match.replace(/["']/g, '');
          streams.push({ url, type: 'hls', quality: '1080p' });
        });
      }
      
      // Look for MP4 URLs
      const mp4Match = content.match(/["'](https?:\/\/[^"']*\.mp4[^"']*)["']/g);
      if (mp4Match) {
        mp4Match.forEach(match => {
          const url = match.replace(/["']/g, '');
          streams.push({ url, type: 'mp4', quality: '1080p' });
        });
      }
      
      // Look for JSON data with stream info
      const jsonMatch = content.match(/sources\s*[=:]\s*(\[[\s\S]*?\])/);
      if (jsonMatch) {
        try {
          const sources = JSON.parse(jsonMatch[1]);
          sources.forEach(source => {
            if (source.file || source.src || source.url) {
              streams.push({
                url: source.file || source.src || source.url,
                type: 'hls',
                quality: source.label || source.quality || '1080p'
              });
            }
          });
        } catch (e) { /* ignore parse errors */ }
      }
    });
    
    // Method 3: Look for API endpoints in the page
    const apiMatch = html.match(/["'](\/api\/[^"']*stream[^"']*|\/api\/[^"']*video[^"']*)["']/g);
    if (apiMatch) {
      for (const apiPath of apiMatch) {
        const cleanPath = apiPath.replace(/["']/g, '');
        try {
          const apiUrl = `${BASE_URL}${cleanPath}`;
          const apiResponse = await axios.get(apiUrl, { headers: HEADERS, timeout: 10000 });
          if (apiResponse.data && typeof apiResponse.data === 'object') {
            const data = apiResponse.data;
            if (data.url || data.stream || data.source) {
              streams.push({
                url: data.url || data.stream || data.source,
                type: 'hls',
                quality: data.quality || '1080p'
              });
            }
            if (data.sources && Array.isArray(data.sources)) {
              data.sources.forEach(s => {
                streams.push({
                  url: s.url || s.file || s.src,
                  type: s.type || 'hls',
                  quality: s.quality || s.label || '1080p'
                });
              });
            }
          }
        } catch (e) { /* skip failed API calls */ }
      }
    }
    
  } catch (error) {
    console.error('ThugTV extractStreams error:', error.message);
  }
  
  return streams;
}

module.exports = {
  displayName: 'ThugTV',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      // ThugTV embed pattern - direct embed URL
      const embedUrl = `https://thugtv.online/movie/tmdb-${tmdbId}`;
      
      const streams = [];
      
      // Try direct embed
      streams.push({
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'ThugTV',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      });
      
      // Try to extract direct streams
      const pageUrl = `${BASE_URL}/movie/v_${Buffer.from(String(tmdbId)).toString('base64url')}`;
      const extracted = await extractStreams(pageUrl);
      
      extracted.forEach(stream => {
        streams.push({
          ...stream,
          server: 'ThugTV',
          provider: 'thugtv',
          proxyUrl: stream.url.includes('.m3u8') 
            ? `/proxy/stream?url=${encodeURIComponent(stream.url)}`
            : `/proxy/embed?url=${encodeURIComponent(stream.url)}`
        });
      });
      
      return streams;
    } catch (error) {
      throw new Error(`ThugTV movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://thugtv.online/tv/tmdb-${tmdbId}/${season}/${episode}`;
      
      const streams = [];
      
      streams.push({
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'ThugTV',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      });
      
      // Try to extract direct streams
      const pageUrl = `${BASE_URL}/tv/v_${Buffer.from(String(tmdbId)).toString('base64url')}`;
      const extracted = await extractStreams(pageUrl);
      
      extracted.forEach(stream => {
        streams.push({
          ...stream,
          server: 'ThugTV',
          provider: 'thugtv',
          proxyUrl: stream.url.includes('.m3u8')
            ? `/proxy/stream?url=${encodeURIComponent(stream.url)}`
            : `/proxy/embed?url=${encodeURIComponent(stream.url)}`
        });
      });
      
      return streams;
    } catch (error) {
      throw new Error(`ThugTV TV fetch failed: ${error.message}`);
    }
  }
};
