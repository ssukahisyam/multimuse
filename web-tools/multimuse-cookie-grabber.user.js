// ==UserScript==
// @name         MultiMuse — Tombol Ambil Cookie (Android & iOS)
// @namespace    https://ssukahisyam.github.io/multimuse/
// @version      1.0.0
// @description  Menampilkan tombol melayang "Ambil Cookie" di situs AI untuk menyalin & mengirim Cookie langsung ke MultiMuse Cookie Studio (mendukung Stay/Userscripts iOS & Via/Tampermonkey Android).
// @author       MultiMuse
// @match        *://*.muse.ai/*
// @match        *://*.meta.com/*
// @match        *://*.meta.ai/*
// @match        *://*.hark.com/*
// @match        *://*.cue.im/*
// @match        *://*.manus.im/*
// @match        *://*.doubao.com/*
// @match        *://*.chatgpt.com/*
// @match        *://*.openai.com/*
// @match        *://*.claude.ai/*
// @match        *://*.google.com/*
// @grant        GM_setClipboard
// @run-at       document-end
// ==/UserScript==

(function () {
  "use strict";
  if (window.top !== window.self) return;
  if (document.getElementById("__mm_cookie_fab__")) return;

  const STUDIO_URL = "https://ssukahisyam.github.io/multimuse/";

  function collectPageCookies() {
    const host = location.hostname;
    const raw = document.cookie || "";
    const list = [];
    for (const seg of raw.split(";")) {
      const s = seg.trim();
      if (!s) continue;
      const eq = s.indexOf("=");
      if (eq <= 0) continue;
      list.push({
        domain: "." + host.replace(/^www\./i, ""),
        name: s.slice(0, eq).trim(),
        value: s.slice(eq + 1).trim(),
        path: "/",
        secure: location.protocol === "https:",
        httpOnly: false,
        sameSite: "Lax"
      });
    }
    return list;
  }

  function encodeBase64Utf8(str) {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    ));
  }

  const fab = document.createElement("div");
  fab.id = "__mm_cookie_fab__";
  fab.style.cssText =
    "position:fixed;right:14px;bottom:84px;z-index:2147483647;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "🍪 Ambil Cookie";
  btn.style.cssText =
    "background:#10b981;color:#fff;border:none;border-radius:999px;padding:10px 16px;font-size:13px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;";

  btn.addEventListener("click", async () => {
    const cookies = collectPageCookies();
    if (!cookies.length) {
      alert(
        "Cookie JavaScript di " +
          location.hostname +
          " kosong atau seluruh cookie login bersifat HttpOnly.\n\nGunakan salah satu cara berikut untuk mengambil cookie HttpOnly:\n1. Tombol 'Ambil Semua Cookie (Browser)' langsung di dalam aplikasi MultiMuse v0.5.2+\n2. Ekstensi MultiMuse (.zip) di Mise/Kiwi/Lemur Android\n3. Aplikasi Stream (.har) di iOS"
      );
      return;
    }
    const json = JSON.stringify(cookies, null, 2);
    try {
      if (typeof GM_setClipboard === "function") {
        GM_setClipboard(json, "text");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(json);
      }
    } catch {}

    const goStudio = confirm(
      "Berhasil mengambil " +
        cookies.length +
        " cookie dari " +
        location.hostname +
        " (sudah disalin ke clipboard)!\n\nTekan OK untuk mengirim & menggabungkannya di MultiMuse Cookie Studio, atau Batal untuk tetap di halaman ini."
    );
    if (goStudio) {
      const payload = encodeBase64Utf8(json);
      window.open(STUDIO_URL + "#grab=" + encodeURIComponent(payload), "_blank");
    }
  });

  fab.appendChild(btn);
  document.body.appendChild(fab);
})();
