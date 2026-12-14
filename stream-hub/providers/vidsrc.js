const axios = require('axios');
const cheerio = require('cheerio');

/**
 * VidSrc Provider - Popular embed source
 */
module.exports = {
  displayName: 'VidSrc',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      const embedUrl = `https://vidsrc.tw/embed/movie/${tmdbId}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VidSrc',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VidSrc movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://vidsrc.tw/embed/tv/${tmdbId}/${season}/${episode}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VidSrc',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VidSrc TV fetch failed: ${error.message}`);
    }
  }
};
