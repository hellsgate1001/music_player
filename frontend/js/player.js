// player.js
// Controls playback UI and logic

function renderPlayerControls() {
  const nowPlaying = document.getElementById("nowplaying-view");
  nowPlaying.innerHTML = `
    <div id="player-controls">
  <i id="prev" class="material-icons blue-text text-darken-2" style="font-size:2rem;cursor:pointer;vertical-align:middle;" title="Previous">skip_previous</i>
  <i id="play" class="material-icons green-text text-darken-2" style="font-size:2rem;cursor:pointer;vertical-align:middle;" title="Play">play_arrow</i>
  <i id="pause" class="material-icons amber-text text-darken-2" style="font-size:2rem;cursor:pointer;vertical-align:middle;" title="Pause">pause</i>
  <i id="next" class="material-icons blue-text text-darken-2" style="font-size:2rem;cursor:pointer;vertical-align:middle;" title="Next">skip_next</i>
      <div id="track-info"></div>
      <img id="album-art" src="" alt="Album Art" style="max-height:120px;">
    </div>
  `;
  // Add event listeners for controls here
}

function updateTrackInfo(info) {
  document.getElementById("track-info").textContent = info;
}

function updateAlbumArt(src) {
  document.getElementById("album-art").src = src;
}

// Fetch and update album art for Now Playing
function fetchAndUpdateAlbumArt(artist, album) {
  if (!artist || !album) {
    updateAlbumArt("http://192.168.0.20:5000/static/images/undefined.jpg");
    return;
  }
  apiGet(
    `/create-image/${encodeURIComponent(artist)}/${encodeURIComponent(album)}`
  )
    .then((res) => {
      const rootUrl = "http://192.168.0.20:5000/static/images/";
      if (res.image_exists) {
        updateAlbumArt(
          `${rootUrl}${artist.toLowerCase()} - ${album.toLowerCase()}.jpg`
        );
      } else {
        updateAlbumArt(`${rootUrl}undefined.jpg`);
      }
    })
    .catch(() => {
      updateAlbumArt("http://192.168.0.20:5000/static/images/undefined.jpg");
    });
}
