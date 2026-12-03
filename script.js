// HELPER ANTI-CACHE UNTUK URL LOKAL
const CACHE_BUSTER = Date.now();
function withNoCache(url) {
  if (!url || /^(https?:|data:|blob:)/i.test(url)) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${CACHE_BUSTER}`;
}

// 1. OTOMATIS STYLING GAMBAR YANG BELUM ADA MENJADI PLACEHOLDER
function applyPlaceholder(img) {
  const slot = img.closest(".img-slot");
  if (!slot || slot.classList.contains("is-placeholder")) return;

  slot.classList.add("is-placeholder");
  const label = document.createElement("span");
  label.className = "placeholder-label";
  label.textContent = img.dataset.placeholder || img.alt || "Placeholder Image";
  slot.appendChild(label);
}

document.querySelectorAll(".img-slot img").forEach((img) => {
  const rawSrc = img.getAttribute("src");
  if (rawSrc && !/^(https?:|data:|blob:)/i.test(rawSrc) && !rawSrc.includes("v=")) {
    img.src = withNoCache(rawSrc);
  }

  if (img.complete && img.naturalWidth === 0) {
    applyPlaceholder(img);
  } else {
    img.addEventListener("error", () => applyPlaceholder(img));
  }
});

// 2. VANILLA TILT PADA HERO BANNER
const backgroundBanner = document.querySelector(".background-banner");
const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (backgroundBanner && window.VanillaTilt && supportsHover && !prefersReducedMotion) {
  window.VanillaTilt.init(backgroundBanner, {
    max: 5,
    perspective: 1000,
    scale: 1.03,
    speed: 400,
    transition: true,
    reset: true,
    gyroscope: false
  });
}

// 3. VIDEO CAROUSEL (OUR PORTFOLIO)
const videoCarousel = document.querySelector(".video-carousel");

if (videoCarousel) {
  const videos = Array.from(videoCarousel.querySelectorAll(".video-carousel-viewport video"));
  const position = videoCarousel.querySelector(".video-position");
  const previousButton = videoCarousel.querySelector(".video-previous");
  const nextButton = videoCarousel.querySelector(".video-next");
  let currentIndex = Math.max(0, videos.findIndex((v) => v.classList.contains("is-active")));
  let wheelDistance = 0;

  function showVideo(index) {
    videos[currentIndex].pause();
    currentIndex = (index + videos.length) % videos.length;
    videos.forEach((video, videoIndex) => {
      const offset = (videoIndex - currentIndex + videos.length) % videos.length;
      video.classList.toggle("is-active", offset === 0);
      video.classList.toggle("is-next", offset === 1);
      video.classList.toggle("is-previous", offset === videos.length - 1);
      video.hidden = offset !== 0 && offset !== 1 && offset !== videos.length - 1;
      video.controls = offset === 0;
    });
    position.textContent = `${currentIndex + 1} / ${videos.length}`;
  }

  videos.forEach((video, videoIndex) => {
    video.addEventListener("click", () => {
      if (videoIndex !== currentIndex) showVideo(videoIndex);
    });
  });

  showVideo(currentIndex);
  previousButton.addEventListener("click", () => showVideo(currentIndex - 1));
  nextButton.addEventListener("click", () => showVideo(currentIndex + 1));

  videoCarousel.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      wheelDistance += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(wheelDistance) >= 60) {
        showVideo(currentIndex + (wheelDistance > 0 ? 1 : -1));
        wheelDistance = 0;
      }
    },
    { passive: false }
  );
}

// 4. PROJECTS HORIZONTAL SCROLL PAKAI MOUSE WHEEL (HALAMAN UTAMA)
const projectsSection = document.getElementById("projects");
const projectsTrack = document.getElementById("projectsTrack");
const projPrev = document.getElementById("projPrev");
const projNext = document.getElementById("projNext");

if (projectsSection && projectsTrack) {
  projectsSection.addEventListener(
    "wheel",
    (event) => {
      const atLeftEnd = projectsTrack.scrollLeft <= 0 && event.deltaY < 0;
      const atRightEnd =
        Math.ceil(projectsTrack.scrollLeft + projectsTrack.clientWidth) >= projectsTrack.scrollWidth &&
        event.deltaY > 0;

      if (!atLeftEnd && !atRightEnd && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        projectsTrack.scrollLeft += event.deltaY * 1.5;
      }
    },
    { passive: false }
  );

  if (projPrev && projNext) {
    projPrev.addEventListener("click", () => {
      projectsTrack.scrollBy({ left: -480, behavior: "smooth" });
    });
    projNext.addEventListener("click", () => {
      projectsTrack.scrollBy({ left: 480, behavior: "smooth" });
    });
  }
}

// 5. DATA & SWITCHER HALAMAN GAMES (games.html)
const GAMES_DATA = [
  {
    id: "damnation",
    title: "DAMNATION DINER TRUCK",
    subtitle: "Playable WebGL Build",
    badge: "Playable",
    desc: "An endless demonic cooking simulator where you must juggle preparing food while surviving screen-blocking customer chats and sudden corporate paperwork.",
    coverImg: "Image/damnation-cover.png",
    coverPlaceholder: "Placeholder: Damnation Diner Truck Cover (16:9)",
    charImg: "Image/damnation-chars.png",
    charPlaceholder: "Placeholder: Damnation Character Cast",
    iframeSrc: "DDT v1.0 webgl/index.html",
    meta: "Playable · Demonic cooking simulator"
  },
  {
    id: "modulo",
    title: "MODULO: THE SOCIAL ALGORITHM",
    subtitle: "Playable WebGL Build",
    badge: "Playable",
    desc: "An assembly-inspired programming puzzle game where you manipulate data streams using modular logic commands to solve algorithmic challenges.",
    coverImg: "Image/modulo-cover.png",
    coverPlaceholder: "Placeholder: Modulo WebGL Cover",
    charImg: "Image/MC.png",
    charPlaceholder: "Placeholder: Modulo Visual Assets",
    iframeSrc: "BuildModuloWeb/index.html?v=2",
    meta: "Playable · Programming puzzle game"
  },
  {
    id: "terminal-dash",
    title: "TERMINAL-DASH",
    subtitle: "Playable Web Build",
    badge: "Playable",
    desc: "A minimalist rhythm-driven endless runner featuring gravity-flip mechanics and tempo-escalating audio.",
    coverImg: "Image/terminaldash-cover.png",
    coverPlaceholder: "Placeholder: Terminal-Dash Cover (16:9)",
    charImg: "Image/terminaldash-about.png",
    charPlaceholder: "Placeholder: Terminal-Dash Visuals",
    iframeSrc: "terminal-dash/index.html",
    meta: "Playable · Rhythm endless runner"
  },
  {
    id: "catch-a-coin",
    title: "CATCH A COIN",
    subtitle: "Playable Web Build",
    badge: "Playable",
    desc: "A fast-paced arcade reflex game where you race against time to catch falling coins while dodging hazards and racking up combo multipliers.",
    coverImg: "Image/catchacoin-cover.png",
    coverPlaceholder: "Placeholder: Catch a Coin Cover (16:9)",
    charImg: "Image/catchacoin.png",
    charPlaceholder: "Placeholder: Catch a Coin Visuals",
    iframeSrc: "catch-a-coin/index.html",
    meta: "Playable · Arcade reflex game"
  },
  {
    id: "platform-b",
    title: "PROJECT PERON-B",
    subtitle: "Gameplay Mockup",
    badge: "Upcoming",
    desc: "Trapped in an endless subway station, a college student burdened by lifelong health struggles meets a delinquent companion. As an unfitting pair, they must grow into a profound bond to find a way out.",
    coverImg: "Image/peron gameplay.png",
    coverPlaceholder: "Placeholder: Peron-B Gameplay",
    charImg: "Image/peron char.png",
    charPlaceholder: "Placeholder: Peron-B Character",
    iframeSrc: "",
    videoSrc: "Videos/peron-b-mockup.mp4", // <-- Ganti sesuai nama file videomu di folder Videos
    meta: "Upcoming · A story-rich adventure"
  }
];

const gameTitleEl = document.getElementById("gameTitle");
if (gameTitleEl) {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("game") || "damnation";
  let activeGameIdx = GAMES_DATA.findIndex((g) => g.id === requestedId);
  if (activeGameIdx === -1) activeGameIdx = 0;

  const switcherTabsEl = document.getElementById("gameSwitcherTabs");
  const gameSubtitleEl = document.getElementById("gameSubtitle");
  const gameBadgeEl = document.getElementById("gameBadge");
  const gameDescEl = document.getElementById("gameDesc");
  const gameCoverImg = document.getElementById("gameCoverImg");
  const gameCharImg = document.getElementById("gameCharImg");
  const gameIframeBox = document.getElementById("gameIframeBox");
  const gameVideoBox = document.getElementById("gameVideoBox");
  const gameMockupVideo = document.getElementById("gameMockupVideo");
  const gameMediaBox = document.getElementById("gameMediaBox");
  const gameIframe = document.getElementById("gameIframe");
  const launchGameBtn = document.getElementById("launchGameBtn");
  const launchBtnLabel = document.getElementById("launchBtnLabel");
  const stageBarTag = document.getElementById("stageBarTag");

  const nextGameThumb = document.getElementById("nextGameThumb");
  const nextGameTitle = document.getElementById("nextGameTitle");
  const nextGameMeta = document.getElementById("nextGameMeta");
  const nextGameBtn = document.getElementById("nextGameBtn");

  if (switcherTabsEl) {
    switcherTabsEl.innerHTML = "";
    GAMES_DATA.forEach((game, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "game-tab-btn";
      btn.textContent = game.title;
      btn.addEventListener("click", () => selectGame(idx, false));
      switcherTabsEl.appendChild(btn);
    });
  }

  function resetImgSlot(imgEl, src, placeholderText) {
    const slot = imgEl.closest(".img-slot");
    if (slot) {
      slot.classList.remove("is-placeholder");
      const oldLabel = slot.querySelector(".placeholder-label");
      if (oldLabel) oldLabel.remove();
    }
    imgEl.dataset.placeholder = placeholderText;
    imgEl.src = withNoCache(encodeURI(src));

    if (imgEl.complete && imgEl.naturalWidth === 0) {
      applyPlaceholder(imgEl);
    }
  }

  function renderGame(idx) {
    const current = GAMES_DATA[idx];
    const next = GAMES_DATA[(idx + 1) % GAMES_DATA.length];

    if (switcherTabsEl) {
      Array.from(switcherTabsEl.children).forEach((btn, btnIdx) => {
        btn.classList.toggle("is-active", btnIdx === idx);
      });
    }

    gameTitleEl.textContent = current.title;
    gameSubtitleEl.textContent = current.subtitle;
    gameBadgeEl.textContent = current.badge;
    gameBadgeEl.className = `status-badge ${current.iframeSrc ? "status-badge--playable" : "status-badge--upcoming"}`;
    gameDescEl.textContent = current.desc;
    stageBarTag.textContent = current.subtitle;

    // Reset iframe & video sebelum tombol Play diklik
    gameIframe.removeAttribute("src");
    gameIframeBox.hidden = true;

    if (gameMockupVideo && gameVideoBox) {
      gameMockupVideo.pause();
      gameMockupVideo.removeAttribute("src");
      gameMockupVideo.load();
      gameVideoBox.hidden = true;
    }

    gameMediaBox.hidden = false;

    if (current.iframeSrc) {
      launchBtnLabel.textContent = "Play game";
    } else if (current.videoSrc) {
      launchBtnLabel.textContent = "Watch mockup";
    } else {
      launchBtnLabel.textContent = "Upcoming showcase";
    }

    resetImgSlot(gameCoverImg, current.coverImg, current.coverPlaceholder);
    resetImgSlot(gameCharImg, current.charImg, current.charPlaceholder);

    resetImgSlot(nextGameThumb, next.coverImg, `Placeholder: ${next.title}`);
    nextGameTitle.textContent = next.title;
    nextGameMeta.textContent = next.meta;
  }

  function selectGame(idx, shouldScrollTop = true) {
    activeGameIdx = idx;
    const newUrl = `${window.location.pathname}?game=${GAMES_DATA[activeGameIdx].id}`;
    window.history.replaceState({}, "", newUrl);
    renderGame(activeGameIdx);
    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  renderGame(activeGameIdx);

  // Tombol Play / Watch Mockup di tengah stage
  launchGameBtn.addEventListener("click", async () => {
    const current = GAMES_DATA[activeGameIdx];

    // Mode Video Mockup (Project Peron-B)
    if (!current.iframeSrc && current.videoSrc) {
      gameMockupVideo.src = withNoCache(encodeURI(current.videoSrc));
      gameMediaBox.hidden = true;
      gameVideoBox.hidden = false;
      gameMockupVideo.play().catch(() => {});
      return;
    }

    if (!current.iframeSrc) {
      alert(`${current.title} masih dalam tahap pengembangan (Upcoming).`);
      return;
    }

    if (window.location.protocol === "file:") {
      alert(
        "WebGL tidak bisa dijalankan langsung dari file://.\nBuka project ini lewat Local Server (contoh: klik kanan -> Open with Live Server di VS Code)."
      );
      return;
    }

    const encodedPath = withNoCache(encodeURI(current.iframeSrc));

    try {
      const res = await fetch(encodedPath, { method: "HEAD", cache: "no-store" });
      if (!res.ok) {
        alert(
          `File game tidak ditemukan di path:\n"${current.iframeSrc}" (HTTP ${res.status})\n\nPastikan nama folder & file index.html build-nya persis sama.`
        );
        return;
      }
    } catch (err) {
      // Abaikan jika server lokal tidak mendukung HEAD, lanjut muat iframe
    }

    gameIframe.src = encodedPath;
    gameMediaBox.hidden = true;
    gameIframeBox.hidden = false;
    gameIframe.focus();
  });

  // Tombol Next in Portfolio
  nextGameBtn.addEventListener("click", () => {
    selectGame((activeGameIdx + 1) % GAMES_DATA.length, true);
  });
}