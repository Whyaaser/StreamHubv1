const axios = require('axios');

/**
 * VidLink Provider - Direct stream extraction
 */
module.exports = {
  displayName: 'VidLink',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      const embedUrl = `https://vidlink.pro/movie/${tmdbId}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VidLink',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VidLink movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VidLink',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VidLink TV fetch failed: ${error.message}`);
    }
  }
};
