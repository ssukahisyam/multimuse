const PARTNER_GROUPS = [
  ["muse.ai", "meta.com", "meta.ai", "facebook.com"],
  ["hark.com"],
  ["cue.im", "manus.im"],
  ["doubao.com", "bytedance.com", "snssdk.com"],
  ["chatgpt.com", "openai.com"],
  ["claude.ai", "anthropic.com"],
  ["gemini.google.com", "google.com"]
];

let activeHost = "";
let lastSerialized = "";

function baseDomain(host) {
  const clean = (host || "").toLowerCase().replace(/^\.+/, "");
  const parts = clean.split(".");
  if (parts.length <= 2) return clean;
  return parts.slice(-2).join(".");
}

function relatedDomainsFor(host) {
  const base = baseDomain(host);
  if (!base) return [];
  for (const grp of PARTNER_GROUPS) {
    if (grp.some((d) => base === d || base.endsWith("." + d))) {
      return grp;
    }
  }
  return [base];
}

function domainMatches(cookieDomain, targetList) {
  const clean = (cookieDomain || "").toLowerCase().replace(/^\.+/, "");
  if (!clean) return false;
  return targetList.some((t) => {
    const tc = t.toLowerCase().replace(/^\.+/, "");
    return clean === tc || clean.endsWith("." + tc) || tc.endsWith("." + clean);
  });
}

function formatCookies(cookies, fmt) {
  if (fmt === "header") {
    return cookies.map((c) => `${c.name}=${c.value}`).join("; ");
  }
  if (fmt === "netscape") {
    const lines = ["# Netscape HTTP Cookie File"];
    for (const c of cookies) {
      const dom = c.hostOnly ? c.domain.replace(/^\.+/, "") : (c.domain.startsWith(".") ? c.domain : "." + c.domain);
      const includeSub = c.hostOnly ? "FALSE" : "TRUE";
      const sec = c.secure ? "TRUE" : "FALSE";
      const exp = c.expirationDate ? Math.floor(c.expirationDate) : 0;
      const prefix = c.httpOnly ? "#HttpOnly_" : "";
      lines.push(`${prefix}${dom}\t${includeSub}\t${c.path || "/"}\t${sec}\t${exp}\t${c.name}\t${c.value}`);
    }
    return lines.join("\n");
  }
  const normalized = cookies.map((c) => ({
    domain: c.domain,
    expirationDate: c.expirationDate,
    hostOnly: Boolean(c.hostOnly),
    httpOnly: Boolean(c.httpOnly),
    name: c.name,
    path: c.path || "/",
    sameSite: c.sameSite || "unspecified",
    secure: Boolean(c.secure),
    session: Boolean(c.session),
    storeId: c.storeId || "0",
    value: c.value
  }));
  return JSON.stringify(normalized, null, 2);
}

function showStatus(msg, isErr = false) {
  const el = document.getElementById("status-box");
  el.textContent = msg;
  el.className = "status " + (isErr ? "err" : "ok");
}

async function getAllCookiesAcrossStores() {
  const stores = await chrome.cookies.getAllCookieStores();
  const seen = new Set();
  const all = [];
  for (const st of stores) {
    const list = await chrome.cookies.getAll({ storeId: st.id });
    for (const c of list) {
      const key = `${c.domain}|${c.path}|${c.name}`;
      if (!seen.has(key)) {
        seen.add(key);
        all.push(c);
      }
    }
  }
  return all;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.getElementById("output-box");
    box.focus();
    box.select();
    return document.execCommand("copy");
  }
}

async function runGrab(mode) {
  try {
    const all = await getAllCookiesAcrossStores();
    const filterRaw = document.getElementById("filter-input").value.trim();
    let targets = [];
    if (filterRaw) {
      targets = filterRaw.split(/[,;\s|]+/).map((s) => s.trim()).filter(Boolean);
    } else if (mode === "site") {
      if (!activeHost) {
        showStatus("Tab saat ini bukan halaman web http/https. Gunakan tombol 'Ambil SEMUA Cookie Browser' atau ketik domain di kotak filter.", true);
        return;
      }
      targets = relatedDomainsFor(activeHost);
    }

    const filtered = targets.length > 0
      ? all.filter((c) => domainMatches(c.domain, targets))
      : all;

    if (filtered.length === 0) {
      showStatus("Tidak ditemukan cookie yang cocok. Pastikan Anda sudah login di situs tersebut.", true);
      return;
    }

    const httpOnlyCount = filtered.filter((c) => c.httpOnly).length;
    const domains = [...new Set(filtered.map((c) => c.domain.replace(/^\.+/, "")))];
    const fmt = document.getElementById("format-select").value;
    lastSerialized = formatCookies(filtered, fmt);

    document.getElementById("output-box").value = lastSerialized;
    document.getElementById("stats").textContent =
      `${filtered.length} cookie (${httpOnlyCount} HttpOnly) dari ${domains.length} domain`;

    const copied = await copyText(lastSerialized);
    showStatus(
      copied
        ? `Berhasil menyalin ${filtered.length} cookie (${httpOnlyCount} HttpOnly)! Silakan langsung Tempel ke MultiMuse.`
        : `Berhasil mengambil ${filtered.length} cookie. Tekan 'Salin Teks' atau 'Unduh File'.`
    );
  } catch (err) {
    showStatus("Gagal membaca cookie: " + String(err), true);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const urlStr = tabs[0]?.url || "";
    if (/^https?:\/\//i.test(urlStr)) {
      activeHost = new URL(urlStr).hostname;
      const rel = relatedDomainsFor(activeHost);
      document.getElementById("active-domain").textContent =
        rel.length > 1 ? `${activeHost} (+ ${rel.join(", ")})` : activeHost;
    } else {
      document.getElementById("active-domain").textContent = "Bukan tab situs web (ketik filter atau ambil semua)";
    }
  } catch {
    document.getElementById("active-domain").textContent = "Siap mengambil cookie";
  }

  document.getElementById("grab-site-btn").addEventListener("click", () => runGrab("site"));
  document.getElementById("grab-all-btn").addEventListener("click", () => runGrab("all"));
  document.getElementById("copy-again-btn").addEventListener("click", async () => {
    const val = document.getElementById("output-box").value;
    if (!val) return showStatus("Ambil cookie terlebih dahulu.", true);
    await copyText(val);
    showStatus("Teks cookie berhasil disalin ke papan klip!");
  });
  document.getElementById("download-btn").addEventListener("click", () => {
    const val = document.getElementById("output-box").value;
    if (!val) return showStatus("Ambil cookie terlebih dahulu.", true);
    const fmt = document.getElementById("format-select").value;
    const ext = fmt === "json" ? "json" : "txt";
    const blob = new Blob([val], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `multimuse-cookies-${activeHost || "all"}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
});
