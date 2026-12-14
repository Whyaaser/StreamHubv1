const axios = require('axios');

/**
 * Embed.su Provider
 */
module.exports = {
  displayName: 'Embed.su',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      const embedUrl = `https://embed.su/embed/movie/${tmdbId}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'Embed.su',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`Embed.su movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://embed.su/embed/tv/${tmdbId}/${season}/${episode}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'Embed.su',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`Embed.su TV fetch failed: ${error.message}`);
    }
  }
};
