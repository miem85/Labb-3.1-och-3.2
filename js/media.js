"use strict";

const media = window.labbMedia || {};
const youtubeId = String(media.youtubeId || "").trim();
const player = document.querySelector("#filmspelare");

if (player && /^[A-Za-z0-9_-]{11}$/.test(youtubeId)) {
  const iframe = document.createElement("iframe");
  iframe.title = "Kortfilm: Gaming, mer än ett spel";
  iframe.src = "https://www.youtube-nocookie.com/embed/" + youtubeId + "?cc_lang_pref=sv";
  iframe.loading = "lazy";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;
  player.replaceChildren(iframe);
  document.querySelector("#film-link").href = "https://www.youtube.com/watch?v=" + youtubeId;
  document.querySelector("#film-note").hidden = false;
}

const video = document.querySelector("#rgb-video");
const source = String(media.backgroundVideo || "").trim();

if (video) {
  const still = document.querySelector("#stillbild");
  const button = document.querySelector("#video-control");
  const status = document.querySelector("#video-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const defaultPoster = still.getAttribute("src");

  if (media.backgroundPoster && media.backgroundPoster !== defaultPoster) {
    still.addEventListener("error", () => { still.src = defaultPoster; }, { once: true });
    still.src = media.backgroundPoster;
  }
  if (source) {
    let unavailable = false;
    button.hidden = false;
    video.muted = true;

    const notice = message => {
      status.hidden = !message;
      status.textContent = message;
    };
    const showStill = message => {
      video.pause();
      video.hidden = true;
      button.textContent = "Spela bakgrundsvideo";
      notice(message);
    };
    const play = async () => {
      if (unavailable) return;
      if (!video.hasAttribute("src")) video.src = source;
      try {
        await video.play();
      } catch (error) {
        if (!unavailable && error.name !== "AbortError") {
          showStill("Videon startade inte automatiskt. Du kan försöka starta den här.");
        }
      }
    };
    video.addEventListener("playing", () => {
      video.hidden = false;
      button.textContent = "Pausa bakgrundsvideo";
      notice("");
    });
    video.addEventListener("pause", () => { button.textContent = "Spela bakgrundsvideo"; });
    video.addEventListener("error", () => {
      unavailable = true;
      showStill("Videofilen kunde inte laddas. En stillbild visas i stället.");
      button.hidden = true;
    });
    button.addEventListener("click", () => {
      if (video.paused) play();
      else {
        video.pause();
        notice("Bakgrundsvideon är pausad.");
      }
    });
    reducedMotion.addEventListener("change", event => {
      if (event.matches && !unavailable) showStill("Minskad rörelse är aktiverad. En stillbild visas.");
    });

    if (reducedMotion.matches) showStill("Minskad rörelse är aktiverad. En stillbild visas.");
    else {
      notice("Bakgrundsvideon laddas.");
      play();
    }
  }
}
