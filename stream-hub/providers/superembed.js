const axios = require('axios');

/**
 * SuperEmbed Provider - Returns direct stream URLs
 */
module.exports = {
  displayName: 'SuperEmbed',
  supports: ['movie', 'tv'],
  
  async getMovieStreams(tmdbId) {
    try {
      const embedUrl = `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'SuperEmbed',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`SuperEmbed movie fetch failed: ${error.message}`);
    }
  },
  
  async getTvStreams(tmdbId, season, episode) {
    try {
      const embedUrl = `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
      return [{
        url: embedUrl,
        quality: '1080p',
        type: 'embed',
        server: 'SuperEmbed',
        proxyUrl: `/proxy/embed?url=${encodeURIComponent(embedUrl)}`
      }];
    } catch (error) {
      throw new Error(`SuperEmbed TV fetch failed: ${error.message}`);
    }
  }
};
