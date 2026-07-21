// playlist.js
// Manages playlist UI and logic


function renderPlaylist(tracks) {
    // Store playlist tracks in appState
    window.appState.playlist = tracks;

    const playlistView = document.getElementById('playlist-view');
    playlistView.innerHTML = '<h2>Playlist</h2><ul id="playlist-list"></ul>';
    const ul = document.getElementById('playlist-list');
    window.appState.playlist.forEach((track, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <i class="material-icons remove-track-icon tooltipped" data-tooltip="Remove this track from the playlist" style="vertical-align:middle;cursor:pointer;">close</i>
            <i class="material-icons play-track-icon green-text text-darken-2" style="vertical-align:middle;cursor:pointer;">play_arrow</i>
            <i class="material-icons stop-track-icon red-text text-darken-2" style="vertical-align:middle;cursor:pointer;">stop</i>
            <span style="vertical-align:middle;">${track[2]} - ${track[0]} (${track[1]})</span>
        `;
    // Initialize Materialize tooltips for remove icons
    setTimeout(() => {
        const elems = document.querySelectorAll('.tooltipped');
        if (window.M && window.M.Tooltip) {
            M.Tooltip.init(elems);
        }
    }, 0);
        ul.appendChild(li);
        // Add click handler for remove icon
        li.querySelector('.remove-track-icon').onclick = function() {
            // Show loading message
            if (typeof showStatusMsg === 'function') {
                showStatusMsg('Removing track...', 'info');
            }
            apiGet(`/remove-from-playlist/${idx}`)
                .then(newPlaylist => {
                    if (typeof showStatusMsg === 'function') {
                        showStatusMsg('Track removed!', 'success');
                    }
                    renderPlaylist(newPlaylist);
                })
                .catch(() => {
                    if (typeof showStatusMsg === 'function') {
                        showStatusMsg('Failed to remove track.', 'error');
                    }
                });
        };
    });
}
