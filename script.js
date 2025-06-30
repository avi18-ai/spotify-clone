console.log("JavaScript Loaded");
let currentSong = new Audio();
let songs = [];
let currFolder = "";

function secondsToMinutesSeconds(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

async function getSongs(folder) {
  currFolder = folder;
  const res = await fetch(`/${folder}/`);
  const text = await res.text();
  const temp = document.createElement("div");
  temp.innerHTML = text;
  const links = temp.getElementsByTagName("a");
  songs = Array.from(links)
    .filter(a => a.href.endsWith(".mp3"))
    .map(a => decodeURIComponent(a.href.split(`/${folder}/`)[1]));

  const ul = document.querySelector(".songList ul");
  ul.innerHTML = "";
  songs.forEach(song => {
    ul.innerHTML += `
      <li>
        <img class="invert" width="34" src="img/music.svg" />
        <div class="info">
          <div>${song}</div>
          <div>Artist</div>
        </div>
        <div class="playnow">
          <span>Play Now</span>
          <img class="invert" src="img/play.svg" />
        </div>
      </li>`;
  });

  Array.from(document.querySelectorAll(".songList li")).forEach((li, i) => {
    li.addEventListener("click", () => playMusic(songs[i]));
  });
}

function playMusic(song, pause = false) {
  currentSong.src = `/${currFolder}/${encodeURIComponent(song)}`;
  if (!pause) currentSong.play();
  play.src = "img/pause.svg";
  document.querySelector(".songinfo").textContent = song;
  document.querySelector(".songtime").textContent = "00:00 / 00:00";
}

async function displayAlbums() {
  const res = await fetch("/songs/");
  const text = await res.text();
  const temp = document.createElement("div");
  temp.innerHTML = text;
  const links = temp.getElementsByTagName("a");

  const cardContainer = document.querySelector(".cardContainer");
  for (let a of links) {
    const folder = a.href.split("/").slice(-2)[0];
    if (!folder || folder.includes(".")) continue;

    const info = await fetch(`/songs/${folder}/info.json`).then(res => res.json());
    cardContainer.innerHTML += `
      <div class="card" data-folder="${folder}">
        <div class="play">
          <svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 20V4L19 12L5 20Z" fill="#000"/></svg>
        </div>
        <img src="/songs/${folder}/cover.jpg" />
        <h2>${info.title}</h2>
        <p>${info.description}</p>
      </div>`;
  }

  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", async () => {
      const folder = card.dataset.folder;
      await getSongs(`songs/${folder}`);
      playMusic(songs[0]);
    });
  });
}

function setupControls() {
  document.getElementById("play").addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "img/pause.svg";
    } else {
      currentSong.pause();
      play.src = "img/play.svg";
    }
  })
  currentSong.addEventListener("ended", () => {
  const idx = songs.indexOf(decodeURIComponent(currentSong.src.split("/").pop()));
  if (idx < songs.length - 1) {
    playMusic(songs[idx + 1]);
  } else {
    play.src = "img/play.svg"; // reset to play icon if it's the last song
  }
});
;

  currentSong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").textContent =
      `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
    document.querySelector(".circle").style.left = `${(currentSong.currentTime / currentSong.duration) * 100}%`;
  });

  document.querySelector(".seekbar").addEventListener("click", e => {
    const percent = e.offsetX / e.target.clientWidth;
    currentSong.currentTime = currentSong.duration * percent;
  });

  document.getElementById("next").addEventListener("click", () => {
    const idx = songs.indexOf(decodeURIComponent(currentSong.src.split("/").pop()));
    if (idx < songs.length - 1) playMusic(songs[idx + 1]);
  });

  document.getElementById("previous").addEventListener("click", () => {
    const idx = songs.indexOf(decodeURIComponent(currentSong.src.split("/").pop()));
    if (idx > 0) playMusic(songs[idx - 1]);
  });

  document.querySelector(".range input").addEventListener("input", e => {
    currentSong.volume = e.target.value / 100;
  });

  document.querySelector(".volume img").addEventListener("click", e => {
    if (currentSong.volume > 0) {
      e.target.src = "img/mute.svg";
      currentSong.volume = 0;
    } else {
      e.target.src = "img/volume.svg";
      currentSong.volume = 0.5;
    }
    document.querySelector(".range input").value = currentSong.volume * 100;
  });

  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });
}

async function main() {
  await getSongs("songs/ncs");
  playMusic(songs[0]);
  await displayAlbums();
  setupControls();
}

main();
