// Global app state object
window.appState = window.appState || {};
// main.js
// Entry point, initializes app and event listeners

document.addEventListener('DOMContentLoaded', () => {
    renderPlayerControls();
    renderPlaylist([]);
    // Fetch artists and store in appState
    apiGet('/artists').then(artists => {
        window.appState.artists = artists;
    });
    // Set up hash-based navigation
    window.addEventListener('hashchange', handleHashChange);
    document.getElementById('nav-browse').onclick = () => {
        location.hash = '#browse';
    };
    document.getElementById('nav-playlist').onclick = () => {
        location.hash = '#playlist';
    };
    document.getElementById('nav-nowplaying').onclick = () => {
        location.hash = '#nowplaying';
    };
    // Initial view
    handleHashChange();
});

function handleHashChange() {
    const hash = location.hash.replace('#', '');
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    if (hash.startsWith('browse')) {
        document.getElementById('browse-view').style.display = 'block';
        renderBrowseView();
    } else if (hash === 'playlist') {
        document.getElementById('playlist-view').style.display = 'block';
        // Fetch and render playlist
        apiGet('/get-playlist').then(tracks => {
            renderPlaylist(tracks);
        }).catch(() => {
            document.getElementById('playlist-view').innerHTML = '<h2>Playlist</h2><p>Failed to load playlist.</p>';
        });
    } else if (hash === 'nowplaying') {
        document.getElementById('nowplaying-view').style.display = 'block';
        // Get currently playing track info from API
        apiGet('/get-currently-playing').then(res => {
            // res.current_track_index is the index of the currently playing track
            window.appState.currentTrackIndex = res.current_track_index;
            let currentTrack = null;
            if (window.appState.playlist && window.appState.playlist.length > 0 && typeof window.appState.currentTrackIndex === 'number') {
                currentTrack = window.appState.playlist[window.appState.currentTrackIndex];
            }
            // Fallback: use first track if currentTrackIndex is not set
            if (!currentTrack && window.appState.playlist && window.appState.playlist.length > 0) {
                currentTrack = window.appState.playlist[0];
            }
            if (currentTrack) {
                // track[0] = artist, track[1] = album
                fetchAndUpdateAlbumArt(currentTrack[0], currentTrack[1]);
            } else {
                // fallback to undefined image
                fetchAndUpdateAlbumArt();
            }
        });
    } else {
        document.getElementById('browse-view').style.display = 'block';
        renderBrowseView();
    }
}
