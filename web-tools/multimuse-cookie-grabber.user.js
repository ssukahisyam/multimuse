// ==UserScript==
// @name         MultiMuse — Tombol Ambil Cookie Semua Situs (Android & iOS)
// @namespace    https://ssukahisyam.github.io/multimuse/
// @version      1.1.0
// @description  Tombol melayang "🍪" di SEMUA website untuk mengambil Cookie situs aktif maupun menggabungkan Cookie dari semua situs yang dikunjungi (mendukung Via/Tampermonkey Android & Stay/Userscripts iOS).
// @author       MultiMuse
// @match        http://*/*
// @match        https://*/*
// @exclude      *://ssukahisyam.github.io/multimuse*
// @grant        GM_setClipboard
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-end
// ==/UserScript==

(function () {
  "use strict";
  if (window.top !== window.self) return;
  if (document.getElementById("__mm_cookie_root__")) return;

  const STUDIO_URL = "https://ssukahisyam.github.io/multimuse/";
  const VAULT_KEY = "mm_cross_site_cookies_v1";

  function readVault() {
    try {
      if (typeof GM_getValue === "function") {
        const raw = GM_getValue(VAULT_KEY, "[]");
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {}
    return [];
  }

  function writeVault(list) {
    try {
      if (typeof GM_setValue === "function") {
        GM_setValue(VAULT_KEY, JSON.stringify(list));
        return true;
      }
    } catch {}
    return false;
  }

  function collectCurrentSiteCookies() {
    const host = (location.hostname || "").toLowerCase();
    if (!host) return [];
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

  function mergeIntoVault(newCookies) {
    const current = readVault();
    if (!newCookies.length) return current;
    const map = new Map();
    for (const c of [...current, ...newCookies]) {
      if (!c || !c.name) continue;
      const d = String(c.domain || "").toLowerCase().replace(/^\.+/, "");
      map.set(`${d}|${c.path || "/"}|${c.name}`, c);
    }
    const merged = [...map.values()];
    writeVault(merged);
    return merged;
  }

  function encodeBase64Utf8(str) {
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    );
  }

  async function copyToClipboard(text) {
    try {
      if (typeof GM_setClipboard === "function") {
        GM_setClipboard(text, "text");
        return true;
      }
    } catch {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  // Auto-sync current site's JS cookies into cross-site vault on load
  const initialSiteCookies = collectCurrentSiteCookies();
  mergeIntoVault(initialSiteCookies);

  const root = document.createElement("div");
  root.id = "__mm_cookie_root__";
  root.style.cssText =
    "position:fixed;right:12px;bottom:82px;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;user-select:none;-webkit-user-select:none;";

  const menu = document.createElement("div");
  menu.style.cssText =
    "display:none;margin-bottom:8px;width:250px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:14px;padding:11px;box-shadow:0 12px 32px rgba(0,0,0,.5);font-size:12.5px;";

  const fabRow = document.createElement("div");
  fabRow.style.cssText = "display:flex;align-items:center;justify-content:flex-end;gap:4px;";

  const mainBtn = document.createElement("button");
  mainBtn.type = "button";
  mainBtn.textContent = "🍪 Cookie";
  mainBtn.style.cssText =
    "background:#10b981;color:#fff;border:none;border-radius:999px;padding:9px 14px;font-size:12.5px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer;";

  const hideBtn = document.createElement("button");
  hideBtn.type = "button";
  hideBtn.textContent = "×";
  hideBtn.title = "Sembunyikan di halaman ini";
  hideBtn.style.cssText =
    "background:rgba(15,23,42,.82);color:#cbd5e1;border:1px solid #334155;border-radius:999px;width:26px;height:26px;font-size:14px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;";

  hideBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    root.remove();
  });

  function mkMenuBtn(label, bg) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.cssText = `width:100%;margin-top:7px;padding:9px 10px;border:none;border-radius:9px;background:${bg};color:#fff;font-weight:600;font-size:12px;cursor:pointer;text-align:left;`;
    return b;
  }

  function renderMenu() {
    const siteList = collectCurrentSiteCookies();
    const allList = mergeIntoVault(siteList);
    const allDomains = new Set(allList.map((c) => String(c.domain || "").replace(/^\.+/, ""))).size;

    menu.innerHTML = "";
    const title = document.createElement("div");
    title.style.cssText = "font-weight:700;font-size:13px;margin-bottom:3px;color:#6ee7b7;";
    title.textContent = "MultiMuse Cookie Grabber";
    menu.appendChild(title);

    const sub = document.createElement("div");
    sub.style.cssText = "font-size:11px;color:#94a3b8;line-height:1.35;margin-bottom:4px;word-break:break-all;";
    sub.textContent = `${location.hostname}: ${siteList.length} cookie JS | Tersimpan lintas situs: ${allList.length} cookie (${allDomains} situs)`;
    menu.appendChild(sub);

    const btnSite = mkMenuBtn(`📋 Salin Situs Ini (${siteList.length} cookie)`, "#10b981");
    btnSite.addEventListener("click", async () => {
      if (!siteList.length) {
        alert(
          `Cookie JS di ${location.hostname} kosong atau dikunci HttpOnly.\n\nUntuk mengambil cookie HttpOnly gunakan:\n• Browser Mini di aplikasi MultiMuse v0.5.2+\n• Ekstensi MultiMuse (.zip) di Mise/Kiwi Android\n• Stream (.har) di iOS`
        );
        return;
      }
      const json = JSON.stringify(siteList, null, 2);
      const ok = await copyToClipboard(json);
      alert(ok ? `✅ ${siteList.length} cookie dari ${location.hostname} berhasil disalin!` : json);
      menu.style.display = "none";
    });
    menu.appendChild(btnSite);

    const btnAll = mkMenuBtn(`🌐 Salin SEMUA Situs (${allList.length} cookie)`, "#2563eb");
    btnAll.addEventListener("click", async () => {
      if (!allList.length) {
        alert("Belum ada cookie tersimpan dari situs yang dikunjungi.");
        return;
      }
      const json = JSON.stringify(allList, null, 2);
      const ok = await copyToClipboard(json);
      alert(
        ok
          ? `✅ Berhasil menyalin ${allList.length} cookie gabungan dari ${allDomains} situs! Tinggal Tempel ke MultiMuse.`
          : json
      );
      menu.style.display = "none";
    });
    menu.appendChild(btnAll);

    const btnStudio = mkMenuBtn("🚀 Kirim Semua ke Cookie Studio", "#7c3aed");
    btnStudio.addEventListener("click", () => {
      const target = allList.length ? allList : siteList;
      if (!target.length) {
        window.open(STUDIO_URL, "_blank");
        return;
      }
      const payload = encodeBase64Utf8(JSON.stringify(target));
      window.open(STUDIO_URL + "#grab=" + encodeURIComponent(payload), "_blank");
      menu.style.display = "none";
    });
    menu.appendChild(btnStudio);

    if (allList.length > 0) {
      const btnClear = mkMenuBtn("🗑️ Kosongkan Simpanan Lintas Situs", "#334155");
      btnClear.addEventListener("click", () => {
        writeVault([]);
        renderMenu();
      });
      menu.appendChild(btnClear);
    }
  }

  mainBtn.addEventListener("click", () => {
    const open = menu.style.display === "block";
    if (open) {
      menu.style.display = "none";
    } else {
      renderMenu();
      menu.style.display = "block";
    }
  });

  fabRow.appendChild(mainBtn);
  fabRow.appendChild(hideBtn);
  root.appendChild(menu);
  root.appendChild(fabRow);
  document.body.appendChild(root);
})();
