const axios = require('axios');

/**
 * VidSrc.to Provider - Alternative VidSrc endpoint
 */
module.exports = {
  displayName: 'VidSrc.to',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      const embedUrl = `https://vidsrc.to/embed/movie/${tmdbId}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VidSrc.to',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VidSrc.to movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'VidSrc.to',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`VidSrc.to TV fetch failed: ${error.message}`);
    }
  }
};
