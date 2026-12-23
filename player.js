(() => {
  const audio = document.getElementById("backgroundAudio");
  const title = document.getElementById("musicTitle");
  const status = document.getElementById("musicStatus");
  const toggle = document.getElementById("musicToggle");
  const prev = document.getElementById("musicPrev");
  const next = document.getElementById("musicNext");
  const volume = document.getElementById("musicVolume");
  const frame = document.querySelector(".site-frame");
  let tracks = [];
  let current = 0;
  let started = false;

  audio.volume = Number(volume.value);

  function updateControls() {
    const hasTracks = tracks.length > 0;
    [toggle, prev, next, volume].forEach(control => { control.disabled = !hasTracks; });
    title.textContent = hasTracks ? tracks[current].title : "Adicione músicas à pasta musicas";
    status.textContent = hasTracks ? (started ? "Playlist de fundo" : "Toque para começar a música") : "Nenhuma música encontrada";
    toggle.textContent = !audio.paused ? "Ⅱ" : "▶";
    toggle.setAttribute("aria-label", audio.paused ? "Tocar música" : "Pausar música");
  }

  async function playCurrent() {
    if (!tracks.length) return;
    audio.src = tracks[current].src;
    title.textContent = tracks[current].title;
    try {
      await audio.play();
      started = true;
      updateControls();
    } catch (error) {
      status.textContent = "Toque no botão ▶ para iniciar";
      updateControls();
    }
  }

  function startFromUserAction() {
    if (!tracks.length || started) return;
    // Called directly from a real click in the card or from the player button.
    playCurrent();
  }

  // O toque no botão de desbloqueio também pode iniciar a playlist.
  window.addEventListener("card-unlocked", startFromUserAction);

  function changeTrack(step) {
    if (!tracks.length) return;
    current = (current + step + tracks.length) % tracks.length;
    started = true;
    playCurrent();
  }

  toggle.addEventListener("click", () => {
    if (!tracks.length) return;
    if (audio.paused) {
      if (!audio.src) playCurrent();
      else audio.play().then(() => { started = true; updateControls(); }).catch(() => updateControls());
    } else {
      audio.pause();
    }
    updateControls();
  });
  prev.addEventListener("click", () => changeTrack(-1));
  next.addEventListener("click", () => changeTrack(1));
  volume.addEventListener("input", () => { audio.volume = Number(volume.value); });
  audio.addEventListener("ended", () => changeTrack(1));
  audio.addEventListener("play", updateControls);
  audio.addEventListener("pause", updateControls);

  // First tap/click inside the card starts music, if the browser permits it.
  function watchFrame() {
    try {
      const doc = frame.contentDocument;
      if (!doc || doc.documentElement.dataset.musicClickBound) return;
      doc.documentElement.dataset.musicClickBound = "true";
      doc.addEventListener("click", startFromUserAction, true);
    } catch (error) {
      console.warn("Não foi possível observar a interação no cartão.", error);
    }
  }
  frame.addEventListener("load", watchFrame);
  watchFrame();

  fetch("playlist.json", { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("playlist.json não encontrado");
      return response.json();
    })
    .then(data => {
      tracks = Array.isArray(data) ? data : [];
      if (tracks.length) {
        audio.src = tracks[0].src;
        title.textContent = tracks[0].title;
      }
      updateControls();
    })
    .catch(error => {
      console.error(error);
      status.textContent = "Gere playlist.json pelo script";
      updateControls();
    });
})();
