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

  playerBox.innerHTML = "";

  const iframe = document.createElement("iframe");

  iframe.src = movie.embedUrl;
  iframe.allowFullscreen = true;
  iframe.allow = "fullscreen; picture-in-picture";
  iframe.title = movie.title;

  playerBox.appendChild(iframe);

  playerSection.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}