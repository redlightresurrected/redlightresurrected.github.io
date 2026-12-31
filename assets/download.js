// Opens the download links with the personal key. Everything happens in this browser; the key is never sent or stored.
(() => {
  "use strict";
  const form = document.getElementById("unlock");
  if (!form) return;
  const vault = window.REDLIGHT_DOWNLOAD || {};
  const field = form.querySelector("input"), submit = form.querySelector("button");
  const message = document.getElementById("unlock-message"), result = document.getElementById("unlocked");
  const utf8 = new TextEncoder();
  const bytes = hex => Uint8Array.from(hex.match(/../g) || [], pair => parseInt(pair, 16));
  const hosts = { mega: ["mega.nz"], google: ["drive.google.com"] };
  const say = name => { message.textContent = name ? form.dataset[name] : ""; };

  if (!Object.keys(vault).length) {            // no public package yet
    form.hidden = true;
    document.getElementById("no-package").hidden = false;
    return;
  }

  async function mac(secret, purpose) {
    const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", key, utf8.encode(purpose)));
  }

  async function read(line) {
    const parts = line.replace(/\s+/g, "").toLowerCase().split("-");
    if (parts.length !== 4 || parts[0] !== "rlr" || !/^[0-9a-f]{8}$/.test(parts[1]) || !/^[0-9a-f]{64}$/.test(parts[2])) return "form";
    const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", utf8.encode("RLR-Schluessel:" + parts[1] + ":" + parts[2])));
    if ([...sum.slice(0, 2)].map(b => b.toString(16).padStart(2, "0")).join("") !== parts[3]) return "form";
    if (!Object.hasOwn(vault, parts[1])) return "denied";
    const secret = bytes(parts[2]), box = bytes(vault[parts[1]]);
    const nonce = box.slice(0, 8), text = box.slice(8, -32), tag = box.slice(-32);
    const macKey = await crypto.subtle.importKey("raw", await mac(secret, "RLR-Web-mac"), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const signed = new Uint8Array([...utf8.encode(parts[1]), ...nonce, ...text]);
    if (!await crypto.subtle.verify("HMAC", macKey, tag, signed)) return "denied";
    const key = await crypto.subtle.importKey("raw", await mac(secret, "RLR-Web-enc"), "AES-CTR", false, ["decrypt"]);
    const counter = new Uint8Array(16); counter.set(nonce);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-CTR", counter, length: 64 }, key, text)));
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    say(""); submit.disabled = true;
    try {
      const found = await read(field.value);
      if (typeof found === "string") { say(found); field.setAttribute("aria-invalid", "true"); field.focus(); return; }
      for (const name of Object.keys(hosts)) {
        const link = result.querySelector(`[data-mirror="${name}"]`);
        let url = null;
        try { url = new URL(found[name]); } catch { /* mirror not in use */ }
        const good = url && url.protocol === "https:" && hosts[name].includes(url.hostname);
        link.hidden = !good;
        if (good) link.href = url.href;
      }
      result.querySelector("[data-package]").textContent = [found.version && "Version " + found.version, found.size].filter(Boolean).join(" · ");
      field.value = ""; field.removeAttribute("aria-invalid");
      form.hidden = true; result.hidden = false;
      result.querySelector("a:not([hidden])")?.focus();
    } catch { say("failed"); } finally { submit.disabled = false; }
  });
})();
