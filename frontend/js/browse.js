// browse.js
// Handles browsing artists, albums, tracks

function renderBrowseView() {
    const browseView = document.getElementById('browse-view');
    browseView.innerHTML = '<h2>Browse Music</h2><div id="browse-content">Loading artists...</div>';
    // Routing logic
    const hash = location.hash.replace('#', '');
    if (hash.startsWith('browse/artist/')) {
        const artist = decodeURIComponent(hash.split('/')[2]);
        browseView.querySelector('#browse-content').textContent = `Loading albums for ${artist}...`;
        apiGet(`/artist/${encodeURIComponent(artist)}`)
            .then(albums => showAlbums(artist, albums))
            .catch(() => { browseView.querySelector('#browse-content').textContent = `Failed to load albums for ${artist}.`; });
    } else if (hash.startsWith('browse/album/')) {
        const [artist, album] = hash.split('/').slice(2).map(decodeURIComponent);
        browseView.querySelector('#browse-content').textContent = `Loading songs for ${album}...`;
        apiGet(`/artist/${encodeURIComponent(artist)}/${encodeURIComponent(album)}`)
            .then(tracks => showTracks(artist, album, tracks))
            .catch(() => { browseView.querySelector('#browse-content').textContent = `Failed to load songs for ${album}.`; });
    } else {
        // Default: show artists
        if (window.appState.artists && window.appState.artists.length > 0) {
            showArtists(window.appState.artists);
        } else {
            apiGet('/artists').then(artists => {
                window.appState.artists = artists;
                showArtists(artists);
            }).catch(() => {
                browseView.querySelector('#browse-content').textContent = 'Failed to load artists.';
            });
        }
    }
}

function showArtists(artists) {
    const content = document.getElementById('browse-content');
    content.innerHTML = '<ul id="artist-list">' + artists.map(a => `<li class="artist-item" data-artist="${a}">${a}</li>`).join('') + '</ul>';
    document.querySelectorAll('.artist-item').forEach(item => {
        item.onclick = function() {
            const artist = this.getAttribute('data-artist');
            location.hash = `#browse/artist/${encodeURIComponent(artist)}`;
        };
    });
}

// Helper to show albums for an artist
function showAlbums(artist, albums) {
    const content = document.getElementById('browse-content');
    content.innerHTML = `
        <button id="back-to-artists">&larr; Back to Artists</button>
        <h3>Albums by ${artist}</h3>
        <ul id="album-list">` +
        albums.map(album => `<li class="album-item" data-artist="${artist}" data-album="${album}">${album}</li>`).join('') + '</ul>';
    document.getElementById('back-to-artists').onclick = function() {
        location.hash = '#browse';
    };
    document.querySelectorAll('.album-item').forEach(item => {
        item.onclick = function() {
            const album = this.getAttribute('data-album');
            const artist = this.getAttribute('data-artist');
            location.hash = `#browse/album/${encodeURIComponent(artist)}/${encodeURIComponent(album)}`;
        };
    });
}

// Helper to show tracks for an album
function showTracks(artist, album, tracks) {
    const content = document.getElementById('browse-content');
    content.innerHTML = `
        <button id="back-to-albums">&larr; Back to Albums</button>
        <button id="add-all-to-playlist" class="btn green" style="margin-left:10px;vertical-align:middle;">
            <i class="material-icons left">playlist_add</i>Add all to playlist
        </button>
        <h3>Songs in ${album} by ${artist}</h3>
        <ul id="track-list">` +
        tracks.map((track, idx) => `
            <li class="track-item">
                <i class="material-icons tooltipped add-song-icon" data-tooltip="Add to playlist" data-artist="${artist}" data-album="${album}" data-tracknum="${track[3]}" style="vertical-align:middle;cursor:pointer;">add</i>
                <span style="vertical-align:middle;">${track[2]}</span>
            </li>`).join('') + '</ul>';
    // Initialize Materialize tooltips
    setTimeout(() => {
        const elems = document.querySelectorAll('.tooltipped');
        M.Tooltip.init(elems);
    }, 0);
    // Add click handler for add-song icons
    setTimeout(() => {
        document.querySelectorAll('.add-song-icon').forEach(icon => {
            icon.onclick = function(e) {
                e.stopPropagation();
                const artist = this.getAttribute('data-artist');
                const album = this.getAttribute('data-album');
                const tracknum = this.getAttribute('data-tracknum');
                // Show loading message
                showStatusMsg('Adding song to playlist...', 'info');
                apiGet(`/add-to-playlist/${encodeURIComponent(artist)}/${encodeURIComponent(album)}/${encodeURIComponent(tracknum)}`)
                    .then(() => {
                        showStatusMsg('Song added to playlist!', 'success');
                    })
                    .catch(() => {
                        showStatusMsg('Failed to add song to playlist.', 'error');
                    });
            };
        });
    }, 0);
    document.getElementById('back-to-albums').onclick = function() {
        location.hash = `#browse/artist/${encodeURIComponent(artist)}`;
    };
    document.getElementById('add-all-to-playlist').onclick = function() {
        showStatusMsg('Adding all tracks to playlist...', 'info');
        apiGet(`/add-album-to-playlist/${encodeURIComponent(artist)}/${encodeURIComponent(album)}`)
            .then(() => {
                showStatusMsg('All tracks added to playlist!', 'success');
            })
            .catch(() => {
                showStatusMsg('Failed to add all tracks.', 'error');
            });
    };

// Helper to show status message in footer
function showStatusMsg(msg, type) {
    const status = document.getElementById('status-msg');
    status.textContent = msg;
    status.className = type;
    setTimeout(() => {
        status.textContent = '';
        status.className = '';
    }, 2000);
}
}
