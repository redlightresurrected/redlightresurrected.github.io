// Optional public destinations. No network request or account data is needed here.
(() => {
  "use strict";
  const config = window.REDLIGHT_LINKS || {};

  function address(name) {
    const value = config[name];
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value.trim());
      if (url.protocol !== "https:" || url.username || url.password) return null;
      const host = url.hostname.toLowerCase().replace(/\.$/, "");
      if (!host.includes(".") || /^(?:\d+\.){3}\d+$/.test(host)
        || host.startsWith("[") || /\.(?:local|lan|localhost|home|internal|onion|invalid)$/.test(host)) return null;
      if ([...url.searchParams.keys()].some(key => /^(?:key|token|password|signature|secret|access_token|code|sig|x-amz-signature)$/i.test(key))) return null;
      return url.href;
    } catch { return null; }
  }

  for (const link of document.querySelectorAll("a[data-destination]")) {
    const name = link.dataset.destination;
    const url = address(name);
    if (!url) continue;
    link.href = url;
    if (link.dataset.label) {
      (link.querySelector("[data-caption]") || link).textContent = link.dataset.label;
    }
  }

  for (const item of document.querySelectorAll("[data-available]")) {
    item.hidden = !address(item.dataset.available);
  }
  for (const item of document.querySelectorAll("[data-fallback]")) {
    item.hidden = Boolean(address(item.dataset.fallback));
  }
  if (address("download") && typeof config.downloadSize === "string" && config.downloadSize.trim()) {
    for (const el of document.querySelectorAll("[data-size]")) {
      el.textContent = config.downloadSize.trim();
      el.hidden = false;
    }
  }

  // A stale snapshot must never be shown as live information.
  const snapshot = document.querySelector(".snapshot");
  const status = config.status;
  if (snapshot && typeof status?.online === "boolean" && typeof status.asOf === "string"
      && /T.*Z$/.test(status.asOf)) {
    const instant = new Date(status.asOf);
    const age = Date.now() - instant.getTime();
    const ttl = 15 * 60 * 1000;
    if (age >= 0 && age < ttl) {
      const language = document.documentElement.lang;
      const greeting = snapshot.previousElementSibling;
      const players = snapshot.querySelector("[data-players]");
      const time = snapshot.querySelector("time");
      const state = status.online ? "Online" : "Offline";
      snapshot.dataset.state = state.toLowerCase();
      snapshot.querySelector("[data-state]").textContent = "Server: " + state;
      if (status.online && Number.isSafeInteger(status.players) && status.players >= 0) {
        const unit = language === "de" ? "Spieler" : status.players === 1 ? "player" : "players";
        players.textContent = status.players.toLocaleString(language) + " " + unit;
        players.hidden = false;
      }
      time.dateTime = instant.toISOString();
      time.textContent = (language === "de" ? "Stand " : "As of ") +
        instant.toLocaleTimeString(language, {hour:"2-digit", minute:"2-digit"});
      greeting.hidden = true;
      snapshot.hidden = false;
      const expire = () => {
        snapshot.hidden = true;
        greeting.hidden = false;
      };
      setTimeout(expire, ttl-age);
      window.addEventListener("pageshow", () => { if (Date.now() - instant.getTime() >= ttl) expire(); });
    }
  }

  const stories = Array.from(document.querySelectorAll("details.story"));
  if (!stories.length) return;
  const alternate = document.querySelector(".languages a:not([aria-current])");
  const languagePath = alternate?.getAttribute("href");
  function keepLocation(id) {
    if (alternate && languagePath) alternate.href = languagePath + (id ? "#" + id : "");
  }
  function showSelectedStory() {
    const id = location.hash.slice(1);
    const target = stories.find(item => item.id === id);
    for (const story of stories) story.open = story === target;
    keepLocation(target?.id);
    if (target) {
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
  }
  window.addEventListener("hashchange", showSelectedStory);
  showSelectedStory();
  for (const story of stories) {
    story.addEventListener("toggle", () => {
      const selected = stories.find(item => item.open);
      const id = selected?.id || "";
      keepLocation(id);
      if (id === location.hash.slice(1)) return;
      const link = location.pathname + location.search + (id ? "#" + id : "");
      try { history.replaceState(null, "", link); } catch { /* Local previews need no history. */ }
    });
  }
})();
