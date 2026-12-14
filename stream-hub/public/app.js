/**
 * StreamHub Frontend Application
 * 
 * Handles stream fetching, custom HLS player, and ad-free playback.
 */

// ─── State ──────────────────────────────────────────────────
let hls = null;
let currentStream = null;

// ─── DOM Elements ───────────────────────────────────────────
const mediaTypeSelect = document.getElementById('mediaType');
const tmdbIdInput = document.getElementById('tmdbIdInput');
const seasonInput = document.getElementById('seasonInput');
const episodeInput = document.getElementById('episodeInput');
const tvFields = document.getElementById('tvFields');
const fetchBtn = document.getElementById('fetchStreamsBtn');
const streamResults = document.getElementById('streamResults');
const streamList = document.getElementById('streamList');
const streamCount = document.getElementById('streamCount');
const playerSection = document.getElementById('playerSection');
const embedSection = document.getElementById('embedSection');
const videoPlayer = document.getElementById('videoPlayer');
const embedFrame = document.getElementById('embedFrame');
const playerOverlay = document.getElementById('playerOverlay');
const playerTitle = document.getElementById('playerTitle');
const embedTitle = document.getElementById('embedTitle');
const currentSource = document.getElementById('currentSource');
const currentQuality = document.getElementById('currentQuality');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const pipBtn = document.getElementById('pipBtn');
const closePlayerBtn = document.getElementById('closePlayerBtn');
const closeEmbedBtn = document.getElementById('closeEmbedBtn');
const providersList = document.getElementById('providersList');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

// ─── Initialize ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadProviders();
  setupEventListeners();
});

function setupEventListeners() {
  // Media type toggle
  mediaTypeSelect.addEventListener('change', () => {
    if (mediaTypeSelect.value === 'tv') {
      tvFields.classList.remove('hidden');
    } else {
      tvFields.classList.add('hidden');
    }
  });

  // Fetch streams button
  fetchBtn.addEventListener('click', fetchStreams);

  // Enter key on TMDB input
  tmdbIdInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchStreams();
  });

  // Player controls
  fullscreenBtn.addEventListener('click', toggleFullscreen);
  pipBtn.addEventListener('click', togglePiP);
  closePlayerBtn.addEventListener('click', closePlayer);
  closeEmbedBtn.addEventListener('click', closeEmbed);

  // Search bar
  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    
    switch(e.key) {
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      case 'Escape':
        closePlayer();
        closeEmbed();
        break;
      case ' ':
        e.preventDefault();
        togglePlayPause();
        break;
    }
  });
}

// ─── Load Providers ─────────────────────────────────────────
async function loadProviders() {
  try {
    const response = await fetch('/api/providers');
    const data = await response.json();
    
    providersList.innerHTML = data.providers.map(p => `
      <div class="provider-card">
        <div class="provider-status"></div>
        <div>
          <div class="provider-name">${p.name}</div>
          <div class="provider-supports">${p.supports.join(', ')}</div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Failed to load providers:', error);
  }
}

// ─── Fetch Streams ──────────────────────────────────────────
async function fetchStreams() {
  const tmdbId = tmdbIdInput.value.trim();
  if (!tmdbId) {
    alert('Please enter a TMDB ID');
    return;
  }

  const mediaType = mediaTypeSelect.value;
  fetchBtn.disabled = true;
  fetchBtn.textContent = 'Searching...';

  try {
    let url;
    if (mediaType === 'movie') {
      url = `/api/movie/${tmdbId}`;
    } else {
      const season = seasonInput.value || 1;
      const episode = episodeInput.value || 1;
      url = `/api/tv/${tmdbId}/${season}/${episode}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    displayStreams(data.streams, mediaType, tmdbId);
  } catch (error) {
    console.error('Fetch error:', error);
    alert('Failed to fetch streams: ' + error.message);
  } finally {
    fetchBtn.disabled = false;
    fetchBtn.textContent = 'Find Streams';
  }
}

// ─── Display Streams ────────────────────────────────────────
function displayStreams(streams, mediaType, tmdbId) {
  if (!streams || streams.length === 0) {
    streamResults.classList.add('hidden');
    alert('No streams found. Try a different TMDB ID or provider.');
    return;
  }

  streamCount.textContent = streams.length;
  streamList.innerHTML = streams.map((stream, index) => `
    <div class="stream-card" data-index="${index}">
      <div class="stream-card-info">
        <div class="stream-card-server">${stream.server || stream.provider}</div>
        <div class="stream-card-quality">${stream.quality || 'HD'}</div>
      </div>
      <div class="stream-card-type">${stream.type || 'embed'}</div>
    </div>
  `).join('');

  // Add click handlers
  document.querySelectorAll('.stream-card').forEach((card, index) => {
    card.addEventListener('click', () => {
      playStream(streams[index]);
    });
  });

  streamResults.classList.remove('hidden');
}

// ─── Play Stream ────────────────────────────────────────────
function playStream(stream) {
  currentStream = stream;

  // Update UI
  currentSource.textContent = stream.server || stream.provider;
  currentQuality.textContent = stream.quality || 'HD';
  playerTitle.textContent = `Playing - ${stream.server || stream.provider}`;

  if (stream.type === 'embed' || stream.proxyUrl) {
    // Use embed player (iframe)
    playEmbed(stream);
  } else if (stream.url && (stream.url.includes('.m3u8') || stream.url.includes('hls'))) {
    // Use HLS player
    playHLS(stream.url);
  } else if (stream.url) {
    // Direct video URL
    playDirect(stream.url);
  }
}

// ─── HLS Player ─────────────────────────────────────────────
function playHLS(url) {
  closeEmbed();
  playerSection.classList.remove('hidden');
  playerOverlay.classList.remove('hidden');

  // Destroy existing HLS instance
  if (hls) {
    hls.destroy();
    hls = null;
  }

  if (Hls.isSupported()) {
    hls = new Hls({
      debug: false,
      enableWorker: true,
      lowLatencyMode: true,
      xhrSetup: function(xhr) {
        // Add custom headers if needed
        xhr.withCredentials = false;
      }
    });

    hls.loadSource(url);
    hls.attachMedia(videoPlayer);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      playerOverlay.classList.add('hidden');
      videoPlayer.play().catch(err => console.log('Autoplay prevented:', err));
    });

    hls.on(Hls.Events.ERROR, (event, data) => {
      console.error('HLS error:', data);
      if (data.fatal) {
        switch(data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            console.log('Network error, trying to recover...');
            hls.startLoad();
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            console.log('Media error, trying to recover...');
            hls.recoverMediaError();
            break;
          default:
            console.log('Unrecoverable error, destroying HLS');
            hls.destroy();
            alert('Stream unavailable. Try another source.');
            break;
        }
      }
    });
  } else if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
    // Native HLS support (Safari)
    videoPlayer.src = url;
    videoPlayer.addEventListener('loadedmetadata', () => {
      playerOverlay.classList.add('hidden');
      videoPlayer.play().catch(err => console.log('Autoplay prevented:', err));
    });
  }
}

// ─── Direct Video Player ────────────────────────────────────
function playDirect(url) {
  closeEmbed();
  playerSection.classList.remove('hidden');
  playerOverlay.classList.remove('hidden');

  videoPlayer.src = url;
  videoPlayer.addEventListener('loadeddata', () => {
    playerOverlay.classList.add('hidden');
    videoPlayer.play().catch(err => console.log('Autoplay prevented:', err));
  }, { once: true });

  videoPlayer.addEventListener('error', () => {
    playerOverlay.classList.add('hidden');
    alert('Failed to load video. Try another source.');
  }, { once: true });
}

// ─── Embed Player ───────────────────────────────────────────
function playEmbed(stream) {
  closePlayer();
  embedSection.classList.remove('hidden');
  embedTitle.textContent = `Embed - ${stream.server || stream.provider}`;

  // Use proxy URL if available, otherwise direct URL
  const embedUrl = stream.proxyUrl || `/proxy/embed?url=${encodeURIComponent(stream.url)}`;
  embedFrame.src = embedUrl;
}

// ─── Player Controls ────────────────────────────────────────
function toggleFullscreen() {
  const wrapper = document.querySelector('.player-wrapper') || document.querySelector('.embed-wrapper');
  if (!wrapper) return;

  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    wrapper.requestFullscreen().catch(err => console.log('Fullscreen error:', err));
  }
}

async function togglePiP() {
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else {
      await videoPlayer.requestPictureInPicture();
    }
  } catch (err) {
    console.log('PiP error:', err);
    alert('Picture-in-Picture not supported for this stream.');
  }
}

function togglePlayPause() {
  if (videoPlayer.paused) {
    videoPlayer.play();
  } else {
    videoPlayer.pause();
  }
}

function closePlayer() {
  playerSection.classList.add('hidden');
  videoPlayer.pause();
  videoPlayer.src = '';
  if (hls) {
    hls.destroy();
    hls = null;
  }
}

function closeEmbed() {
  embedSection.classList.add('hidden');
  embedFrame.src = 'about:blank';
}

// ─── Search Handler ─────────────────────────────────────────
function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  // Check if it's a URL
  if (query.startsWith('http')) {
    // Play as embed
    playStream({
      url: query,
      type: 'embed',
      server: 'Custom',
      quality: 'HD'
    });
  } else if (/^\d+$/.test(query)) {
    // TMDB ID
    tmdbIdInput.value = query;
    fetchStreams();
  } else {
    alert('Please enter a TMDB ID (numbers) or a full embed URL.');
  }
}

// ─── Utility Functions ──────────────────────────────────────
function showNotification(message, type = 'info') {
  // Simple notification system
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 24px;
    background: ${type === 'error' ? 'var(--danger)' : 'var(--success)'};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);
