(() => {
  "use strict";
  const c = window.BLOOM;
  const t = c.text;
  const $ = id => document.getElementById(id);
  const put = (id, value) => { $(id).textContent = value || ""; };
  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  };
  document.title = c.title;
  const labels = {
    "opening-label": t.invitationLabel, "opening-title": c.title, "open-button": t.open,
    "wordmark": c.title, "hero-label": t.invitationLabel, "hero-title": c.title,
    tagline: c.tagline, date: c.dateLabel, time: c.timeLabel, invitation: c.invitation,
    "scroll-hint": t.scroll, "celebrate-label": t.celebrate, celebrant: c.name,
    "parents-label": t.parents, "schedule-note": t.scheduleNote, "schedule-title": t.schedule,
    "countdown-title": t.countdown, "memories-title": t.memories, "video-title": t.glimpse,
    "venue-title": t.venue, "venue-name": c.venue.name,
    "venue-address": c.venue.address, "share-title": t.share,
    whatsapp: t.whatsapp, calendar: t.calendar, copy: t.copy, blessings: t.blessings,
    "close-lightbox": t.close
  };
  Object.entries(labels).forEach(([id, value]) => put(id, value));
  const parentNames = c.parents.filter(Boolean).join(" & ");
  put("parents", parentNames);
  $("parents-block").hidden = !parentNames;
  put("family-names", (c.familyNames || []).filter(Boolean).join(" · "));
  $("venue-section").hidden = !(c.venue.name || c.venue.address);
  $("venue-name").hidden = !c.venue.name;
  $("venue-address").hidden = !c.venue.address;
  const narrow = matchMedia("(max-width: 699px)");
  function setScene() {
    $("opening-scene").src = $("hero-scene").src = narrow.matches ? c.assets.sceneMobile : c.assets.scene;
  }
  setScene();
  narrow.addEventListener("change", setScene);
  $("bud").src = c.assets.bud;
  $("portrait-arch").src = c.assets.portraitFrame;
  for (let i = 0; i < 12; i++) {
    const petal = make("span");
    petal.style.setProperty("--angle", (i * 30) + "deg");
    document.querySelector(".bloom-petals").append(petal);
  }
  const audio = $("audio");
  const sound = $("sound-button");
  // Keep the sound control accessible while exploring the page.
  document.body.append(sound);
  sound.classList.add("floating-sound");
  sound.hidden = true;
  if (c.audio.src) audio.src = c.audio.src;
  else {
    sound.disabled = true;
    sound.title = t.noAudio;
  }
  function soundState(playing) {
    sound.setAttribute("aria-pressed", String(playing));
    put("sound-label", playing ? t.soundOn : t.soundOff);
    sound.setAttribute("aria-label", playing ? t.soundOff : (c.audio.src ? t.soundOn : t.noAudio));
  }
  async function playSound() {
    if (!c.audio.src) return;
    try { await audio.play(); soundState(true); }
    catch { soundState(false); }
  }
  sound.addEventListener("click", () => {
    if (audio.paused) playSound();
    else { audio.pause(); soundState(false); }
  });
  audio.addEventListener("error", () => soundState(false));
  soundState(false);
  $("open-button").addEventListener("click", () => {
    const opening = $("opening");
    $("open-button").disabled = true;
    put("open-button", t.opening);
    opening.classList.add("is-opening");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      for (let i = 0; i < 26; i++) {
        const spark = make("span", "spark");
        const a = i * Math.PI * 2 / 26;
        const distance = 65 + (i % 5) * 15;
        spark.style.setProperty("--x", Math.cos(a) * distance + "px");
        spark.style.setProperty("--y", Math.sin(a) * distance + "px");
        $("sparkles").append(spark);
      }
    }
    playSound();
    setTimeout(() => {
      opening.hidden = true;
      $("main").hidden = false;
      sound.hidden = false;
      document.body.classList.add("opened");
      $("hero-title").setAttribute("tabindex", "-1");
      $("hero-title").focus({ preventScroll: true });
      window.scrollTo(0, 0);
      startReveals();
    }, reduced ? 30 : 3000);
  }, { once: true });

  function setPhoto(img, photo, wrapper) {
    const real = Boolean(photo && photo.src);
    img.alt = real ? (photo.alt || "") : "";
    img.style.objectPosition = photo?.position || "50% 50%";
    img.loading = "lazy";
    img.src = real ? photo.src : c.assets.placeholder;
    if (!real) wrapper.classList.add("is-placeholder");
    img.addEventListener("error", () => {
      if (!wrapper.classList.contains("is-placeholder")) {
        wrapper.classList.add("is-placeholder");
        img.alt = "";
        img.src = c.assets.placeholder;
      }
    });
  }
  setPhoto($("portrait"), c.photos.portrait, document.querySelector(".portrait-frame"));
  const dialog = $("lightbox");
  $("close-lightbox").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  c.photos.memories.forEach(photo => {
    const button = make("button");
    button.type = "button";
    const img = make("img");
    if (photo.width && photo.height) {
      img.width = photo.width;
      img.height = photo.height;
    }
    setPhoto(img, photo, button);
    button.append(img);
    if (!photo.src) {
      button.disabled = true;
      button.setAttribute("aria-label", t.photoPlaceholder);
      button.append(make("span", "placeholder-label", t.photoPlaceholder));
    } else {
      button.setAttribute("aria-label", photo.alt ? t.enlarge + ": " + photo.alt : t.enlarge);
      button.addEventListener("click", () => {
        if (button.classList.contains("is-placeholder")) return;
        $("lightbox-image").src = photo.src;
        $("lightbox-image").alt = photo.alt || "";
        dialog.showModal();
      });
    }
    $("gallery").append(button);
  });
  const gallery = $("gallery");
  function packGallery() {
    gallery.classList.add("packed");
    [...gallery.children].forEach((button, index) => {
      const photo = c.photos.memories[index];
      const width = button.getBoundingClientRect().width - 2;
      const ratio = photo.width && photo.height ? photo.height / photo.width : 1.25;
      button.style.gridRowEnd = "span " + Math.ceil(width * ratio + 12);
    });
  }
  let galleryWidth = 0;
  const resizeGallery = () => {
    if (gallery.clientWidth && gallery.clientWidth !== galleryWidth) {
      galleryWidth = gallery.clientWidth;
      packGallery();
    }
  };
  if ("ResizeObserver" in window) new ResizeObserver(resizeGallery).observe(gallery);
  else window.addEventListener("resize", resizeGallery);
  c.schedule.forEach(item => {
    const card = make("article", "event");
    if (item.time || !item.title) card.append(make("time", "", item.time || t.timePlaceholder));
    card.append(make("h3", "", item.title || t.eventPlaceholder));
    if (item.detail) card.append(make("p", "", item.detail));
    $("schedule").append(card);
  });
  if (c.video.src) {
    $("video-section").hidden = false;
    $("video").src = c.video.src;
    if (c.video.poster) $("video").poster = c.video.poster;
  }
  const target = Date.parse(c.startsAt);
  let timer;
  function updateCountdown() {
    const remaining = target - Date.now();
    if (!Number.isFinite(target)) return;
    if (remaining <= 0) {
      $("countdown").replaceChildren(make("p", "venue-name", t.arrived));
      clearInterval(timer);
      return;
    }
    const seconds = Math.floor(remaining / 1000);
    const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60, seconds % 60];
    const units = [t.days, t.hours, t.minutes, t.seconds];
    if (!$("countdown").children.length) {
      units.forEach(unit => {
        const box = make("div", "count-unit");
        box.append(make("strong"), make("span", "", unit));
        $("countdown").append(box);
      });
    }
    [...$("countdown").children].forEach((box, i) => {
      box.firstChild.textContent = String(values[i]).padStart(2, "0");
    });
  }
  updateCountdown();
  if (Number.isFinite(target) && target > Date.now()) timer = setInterval(updateCountdown, 1000);
  function startReveals() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("entered");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(el => {
      observer.observe(el);
    });
  }
  const pageUrl = c.siteUrl || (location.protocol === "file:" ? "" : location.href.split(/[?#]/)[0]);
  const shareUrl = pageUrl || location.href;
  $("whatsapp").href = "https://wa.me/?text=" + encodeURIComponent(c.title + "\n" + shareUrl);
  $("copy").addEventListener("click", async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(shareUrl);
      else {
        const field = make("textarea");
        field.value = shareUrl;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const success = document.execCommand("copy");
        field.remove();
        if (!success) throw new Error("Copy failed");
      }
      put("share-status", t.copied);
    } catch { put("share-status", t.copyFailed); }
  });
  const escapeIcs = value => String(value || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
  const icsDate = value => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  $("calendar").addEventListener("click", () => {
    if (!Number.isFinite(target)) return;
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Bloom Invitation//EN",
      "BEGIN:VEVENT", "UID:bloom-soiree-" + target + "@invitation.local",
      "DTSTAMP:" + icsDate(Date.now()), "DTSTART:" + icsDate(target),
      "SUMMARY:" + escapeIcs(c.title)];
    if (c.endsAt && Number.isFinite(Date.parse(c.endsAt))) lines.push("DTEND:" + icsDate(c.endsAt));
    const locationText = [c.venue.name, c.venue.address].filter(Boolean).join(", ");
    if (locationText) lines.push("LOCATION:" + escapeIcs(locationText));
    lines.push("DESCRIPTION:" + escapeIcs(c.invitation), "END:VEVENT", "END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = make("a");
    link.href = url;
    link.download = t.calendarFile;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
