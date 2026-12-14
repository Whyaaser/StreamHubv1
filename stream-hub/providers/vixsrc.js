const axios = require('axios');

/**
 * VixSrc Provider - High quality streams
 */
module.exports = {
  displayName: 'VixSrc',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      const embedUrl = `https://vixsrc.to/embed/movie/${tmdbId}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VixSrc',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VixSrc movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://vixsrc.to/embed/tv/${tmdbId}/${season}/${episode}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VixSrc',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VixSrc TV fetch failed: ${error.message}`);
    }
  }
};
