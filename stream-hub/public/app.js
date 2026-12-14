/**
 * StreamHub - Modern UI Application
 * Auto-updating catalog from TMDB API
 */

// ═══════════════════════════════════════════════════════════════
// Configuration
// ═══════════════════════════════════════════════════════════════
const CONFIG = {
  TMDB_API_KEY: '3fd2be6f0c70a2a598f084ddfb75487c', // Public demo key
  TMDB_BASE_URL: 'https://api.themoviedb.org/3',
  TMDB_IMAGE_URL: 'https://image.tmdb.org/t/p',
  BACKEND_URL: 'http://localhost:3000',
  UPDATE_INTERVAL: 30 * 60 * 1000 // Update catalog every 30 minutes
};

// ═══════════════════════════════════════════════════════════════
// State
// ═══════════════════════════════════════════════════════════════
let currentSection = 'movies';
let currentMedia = null;
let hls = null;

// ═══════════════════════════════════════════════════════════════
// TMDB API Functions
// ═══════════════════════════════════════════════════════════════
async function fetchFromTMDB(endpoint) {
  try {
    const url = `${CONFIG.TMDB_BASE_URL}${endpoint}?api_key=${CONFIG.TMDB_API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('TMDB API error');
    return await response.json();
  } catch (error) {
    console.error('TMDB fetch error:', error);
    return null;
  }
}

async function getTrending() {
  return await fetchFromTMDB('/trending/all/week');
}

async function getPopularMovies() {
  return await fetchFromTMDB('/movie/popular');
}

async function getTopRatedMovies() {
  return await fetchFromTMDB('/movie/top_rated');
}

async function getNowPlaying() {
  return await fetchFromTMDB('/movie/now_playing');
}

async function getPopularTV() {
  return await fetchFromTMDB('/tv/popular');
}

async function getTopRatedTV() {
  return await fetchFromTMDB('/tv/top_rated');
}

async function searchMulti(query) {
  return await fetchFromTMDB(`/search/multi&query=${encodeURIComponent(query)}`);
}

async function getDetails(mediaType, id) {
  return await fetchFromTMDB(`/${mediaType}/${id}`);
}

async function getCredits(mediaType, id) {
  return await fetchFromTMDB(`/${mediaType}/${id}/credits`);
}

// ═══════════════════════════════════════════════════════════════
// UI Rendering Functions
// ═══════════════════════════════════════════════════════════════
function createCard(item, mediaType) {
  const title = item.title || item.name;
  const year = (item.release_date || item.first_air_date || '').substring(0, 4);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
  const poster = item.poster_path 
    ? `${CONFIG.TMDB_IMAGE_URL}/w500${item.poster_path}`
    : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750"><rect fill="%231a1a1a" width="500" height="750"/><text fill="%23666" font-size="20" x="50%" y="50%" text-anchor="middle">No Image</text></svg>';

  return `
    <div class="content-card" data-type="${mediaType}" data-id="${item.id}">
      <img class="card-poster" src="${poster}" alt="${title}" loading="lazy" />
      <div class="card-overlay">
        <div class="card-play-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
        </div>
        <div class="card-title">${title}</div>
        <div class="card-meta">
          <span class="card-rating">⭐ ${rating}</span>
          <span>${year}</span>
        </div>
      </div>
    </div>
  `;
}

function renderContentRow(containerId, items, mediaType) {
  const container = document.getElementById(containerId);
  if (!container || !items) return;

  container.innerHTML = items.map(item => createCard(item, mediaType)).join('');

  // Add click handlers
  container.querySelectorAll('.content-card').forEach(card => {
    card.addEventListener('click', () => {
      const type = card.dataset.type;
      const id = card.dataset.id;
      showDetailModal(type, id);
    });
  });
}

function updateHero(item, mediaType) {
  if (!item) return;

  const title = item.title || item.name;
  const year = (item.release_date || item.first_air_date || '').substring(0, 4);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
  const overview = item.overview || 'No description available.';
  const backdrop = item.backdrop_path 
    ? `${CONFIG.TMDB_IMAGE_URL}/original${item.backdrop_path}`
    : '';

  document.getElementById('heroBackdrop').style.backgroundImage = `url(${backdrop})`;
  document.getElementById('heroTitle').textContent = title;
  document.getElementById('heroRating').textContent = `⭐ ${rating}`;
  document.getElementById('heroYear').textContent = year;
  document.getElementById('heroOverview').textContent = overview;

  // Store current media for play button
  currentMedia = { type: mediaType, id: item.id, title };

  // Update hero buttons
  document.getElementById('heroPlayBtn').onclick = () => {
    showPlayerModal(mediaType, item.id, title);
  };

  document.getElementById('heroInfoBtn').onclick = () => {
    showDetailModal(mediaType, item.id);
  };
}

// ═══════════════════════════════════════════════════════════════
// Modal Functions
// ═══════════════════════════════════════════════════════════════
async function showDetailModal(mediaType, id) {
  const modal = document.getElementById('detailModal');
  const details = await getDetails(mediaType, id);
  const credits = await getCredits(mediaType, id);

  if (!details) return;

  const title = details.title || details.name;
  const year = (details.release_date || details.first_air_date || '').substring(0, 4);
  const rating = details.vote_average ? details.vote_average.toFixed(1) : 'N/A';
  const runtime = details.runtime ? `${details.runtime} min` : '';
  const poster = details.poster_path 
    ? `${CONFIG.TMDB_IMAGE_URL}/w500${details.poster_path}`
    : '';
  const genres = details.genres ? details.genres.map(g => `<span>${g.name}</span>`).join('') : '';
  const overview = details.overview || 'No description available.';

  document.getElementById('modalPoster').src = poster;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalRating').textContent = `⭐ ${rating}`;
  document.getElementById('modalYear').textContent = year;
  document.getElementById('modalRuntime').textContent = runtime;
  document.getElementById('modalGenres').innerHTML = genres;
  document.getElementById('modalOverview').textContent = overview;

  // Cast
  if (credits && credits.cast) {
    const castHTML = credits.cast.slice(0, 6).map(actor => `
      <div class="cast-item">
        <img src="${actor.profile_path ? `${CONFIG.TMDB_IMAGE_URL}/w185${actor.profile_path}` : 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22><circle fill=%22%23333%22 cx=%2216%22 cy=%2216%22 r=%2216%22/></svg>'}" alt="${actor.name}" />
        <span>${actor.name}</span>
      </div>
    `).join('');
    document.getElementById('modalCast').innerHTML = `
      <h4>Cast</h4>
      <div class="cast-list">${castHTML}</div>
    `;
  }

  // Play button
  document.getElementById('modalPlayBtn').onclick = () => {
    modal.classList.remove('active');
    showPlayerModal(mediaType, id, title);
  };

  modal.classList.add('active');
}

function closeDetailModal() {
  document.getElementById('detailModal').classList.remove('active');
}

async function showPlayerModal(mediaType, id, title) {
  const modal = document.getElementById('playerModal');
  document.getElementById('playerTitle').textContent = title || 'Now Playing';
  
  modal.classList.add('active');
  document.getElementById('playerOverlay').classList.remove('hidden');

  // Fetch streams from backend
  try {
    const response = await fetch(`${CONFIG.BACKEND_URL}/api/${mediaType}/${id}`);
    const data = await response.json();

    if (data.streams && data.streams.length > 0) {
      renderStreamList(data.streams, mediaType, id);
    } else {
      document.getElementById('streamList').innerHTML = '<p style="color: var(--text-secondary);">No streams available</p>';
    }
  } catch (error) {
    console.error('Error fetching streams:', error);
    document.getElementById('streamList').innerHTML = '<p style="color: var(--text-secondary);">Error loading streams</p>';
  }
}

function renderStreamList(streams, mediaType, id) {
  const container = document.getElementById('streamList');
  container.innerHTML = streams.map((stream, index) => `
    <div class="stream-item" data-index="${index}" data-url="${stream.url}">
      <div class="stream-info">
        <div class="stream-name">${stream.server || stream.provider}</div>
        <div class="stream-quality">${stream.quality || 'HD'}</div>
      </div>
      <div class="stream-badge">${stream.type || 'embed'}</div>
    </div>
  `).join('');

  // Add click handlers
  container.querySelectorAll('.stream-item').forEach(item => {
    item.addEventListener('click', () => {
      container.querySelectorAll('.stream-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      const url = item.dataset.url;
      playStream(url);
    });
  });

  // Auto-play first stream
  if (streams.length > 0) {
    container.querySelector('.stream-item').click();
  }
}

function playStream(url) {
  const video = document.getElementById('videoPlayer');
  const overlay = document.getElementById('playerOverlay');

  // Destroy existing HLS instance
  if (hls) {
    hls.destroy();
    hls = null;
  }

  // Check if it's an HLS stream
  if (url.includes('.m3u8')) {
    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        overlay.classList.add('hidden');
        video.play().catch(err => console.log('Autoplay prevented:', err));
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      video.addEventListener('loadedmetadata', () => {
        overlay.classList.add('hidden');
        video.play().catch(err => console.log('Autoplay prevented:', err));
      });
    }
  } else {
    // Direct video URL
    video.src = url;
    video.addEventListener('loadeddata', () => {
      overlay.classList.add('hidden');
      video.play().catch(err => console.log('Autoplay prevented:', err));
    }, { once: true });
  }
}

function closePlayerModal() {
  const modal = document.getElementById('playerModal');
  const video = document.getElementById('videoPlayer');
  
  modal.classList.remove('active');
  video.pause();
  video.src = '';
  
  if (hls) {
    hls.destroy();
    hls = null;
  }
}

// ═══════════════════════════════════════════════════════════════
// Catalog Update Functions
// ═══════════════════════════════════════════════════════════════
async function updateCatalog() {
  console.log('🔄 Updating catalog...');

  // Fetch all data in parallel
  const [trending, popular, topRated, nowPlaying, popularTV, topRatedTV] = await Promise.all([
    getTrending(),
    getPopularMovies(),
    getTopRatedMovies(),
    getNowPlaying(),
    getPopularTV(),
    getTopRatedTV()
  ]);

  // Update hero with first trending item
  if (trending && trending.results && trending.results.length > 0) {
    const heroItem = trending.results[0];
    const mediaType = heroItem.media_type || 'movie';
    updateHero(heroItem, mediaType);
  }

  // Update content rows
  if (trending && trending.results) {
    renderContentRow('trendingRow', trending.results.slice(0, 12), 'movie');
  }

  if (nowPlaying && nowPlaying.results) {
    renderContentRow('newReleasesRow', nowPlaying.results.slice(0, 12), 'movie');
  }

  if (topRated && topRated.results) {
    renderContentRow('topRatedRow', topRated.results.slice(0, 12), 'movie');
  }

  if (popularTV && popularTV.results) {
    renderContentRow('popularTvRow', popularTV.results.slice(0, 12), 'tv');
  }

  console.log('✅ Catalog updated');
}

// ═══════════════════════════════════════════════════════════════
// Navigation
// ═══════════════════════════════════════════════════════════════
function setupNavigation() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Update active state
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      const section = link.dataset.section;
      currentSection = section;

      // Show/hide sections based on selection
      const tvSection = document.getElementById('tvSection');
      if (section === 'tv') {
        tvSection.style.display = 'block';
      } else {
        tvSection.style.display = 'none';
      }

      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// Search
// ═══════════════════════════════════════════════════════════════
function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  let searchTimeout;

  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();

    if (query.length < 2) return;

    searchTimeout = setTimeout(async () => {
      const results = await searchMulti(query);
      if (results && results.results) {
        // Update trending row with search results
        const filtered = results.results.filter(r => r.media_type === 'movie' || r.media_type === 'tv');
        renderContentRow('trendingRow', filtered.slice(0, 12), 'movie');
      }
    }, 500);
  });
}

// ═══════════════════════════════════════════════════════════════
// Event Listeners
// ═══════════════════════════════════════════════════════════════
function setupEventListeners() {
  // Modal close
  document.getElementById('modalClose').addEventListener('click', closeDetailModal);
  document.querySelector('.modal-backdrop').addEventListener('click', closeDetailModal);

  // Player close
  document.getElementById('closePlayerBtn').addEventListener('click', closePlayerModal);

  // Fullscreen
  document.getElementById('fullscreenBtn').addEventListener('click', () => {
    const video = document.getElementById('videoPlayer');
    if (video.requestFullscreen) {
      video.requestFullscreen();
    } else if (video.webkitRequestFullscreen) {
      video.webkitRequestFullscreen();
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDetailModal();
      closePlayerModal();
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// Initialize
// ═══════════════════════════════════════════════════════════════
async function init() {
  console.log('🎬 StreamHub initializing...');

  setupNavigation();
  setupSearch();
  setupEventListeners();

  // Initial catalog load
  await updateCatalog();

  // Auto-update catalog periodically
  setInterval(updateCatalog, CONFIG.UPDATE_INTERVAL);

  console.log('✅ StreamHub ready');
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
