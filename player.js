
function playMovie(movie) {
  cleanupPlayers();

  playerSection.classList.add("active");
  playerTitle.textContent = movie.title;

  const metaParts = [
    movie.year || "",
    movie.type || "Movie",
    movie.duration ? `${movie.duration} min` : ""
  ].filter(Boolean);

  playerMeta.textContent = metaParts.join(" • ");
  playerDesc.textContent = movie.description || "";

  const driveId = extractGoogleDriveId(movie.videoUrl);

  if (driveId) {
    playerBox.innerHTML = `
      <iframe
        src="https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview"
        allow="autoplay; encrypted-media; fullscreen"
        allowfullscreen>
      </iframe>
    `;
  } else {
    const posterAttr = movie.poster
      ? ` data-poster="${escapeAttr(movie.poster)}"`
      : "";

    const trackHtml = movie.subtitleUrl
      ? `<track kind="subtitles" label="Legendas" srclang="pt" src="${escapeAttr(movie.subtitleUrl)}" default />`
      : "";

    if (isHlsUrl(movie.videoUrl)) {
      playerBox.innerHTML = `
        <video id="activePlayer" playsinline controls crossorigin="anonymous"${posterAttr}>
          ${trackHtml}
        </video>
      `;

      const videoEl = document.getElementById("activePlayer");

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls();
        hlsInstance.loadSource(movie.videoUrl.trim());
        hlsInstance.attachMedia(videoEl);

        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, (_, data) => {
          const levels = (data.levels || [])
            .map((lvl) => lvl.height)
            .filter(Boolean);

          const uniqueHeights = [...new Set(levels)]
            .sort((a, b) => b - a);

          const plyrOpts = uniqueHeights.length > 1
            ? {
                quality: {
                  default: uniqueHeights[0],
                  options: uniqueHeights,
                  forced: true,
                  onChange: (newQuality) => {
                    if (!hlsInstance) return;

                    const levelIndex = hlsInstance.levels.findIndex(
                      (l) => l.height === newQuality
                    );

                    hlsInstance.currentLevel = levelIndex;
                  }
                }
              }
            : {};

          initPlyrForVideo(videoEl, plyrOpts);
        });
      } else {
        videoEl.src = movie.videoUrl.trim();
        initPlyrForVideo(videoEl);
      }
    } else {
      playerBox.innerHTML = `
        <video id="activePlayer" playsinline controls crossorigin="anonymous"${posterAttr}>
          <source src="${escapeAttr(movie.videoUrl)}" />
          ${trackHtml}
        </video>
      `;

      const videoEl = document.getElementById("activePlayer");
      initPlyrForVideo(videoEl);
    }
  }

  playerSection.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}
