import { indonesian } from "./locales/id";

export type AppLanguage = "id";

const LANGUAGE_STORAGE_KEY = "maam_language";
const translations: Readonly<Record<string, string>> = indonesian;

const language: AppLanguage = "id";
document.documentElement.lang = language;
document.title = "MultiMuse · Manajer Akun AI";
try {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
} catch {
}

export function getLanguage(): AppLanguage {
  return language;
}

export function setLanguage(_next: AppLanguage): void {
  document.documentElement.lang = language;
  document.title = "MultiMuse · Manajer Akun AI";
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type MessageValue = string | number | boolean | null | undefined;

function interpolate(message: string, values: MessageValue[]): string {
  if (values.length === 0) return message;
  return message.replace(/\{(\d+)\}/g, (placeholder, index) =>
    Number(index) < values.length ? String(values[Number(index)]) : placeholder
  );
}

export function t(source: string, ...values: MessageValue[]): string {
  const message = Object.hasOwn(translations, source) ? translations[source] : tBackend(source);
  return interpolate(message, values);
}

export function tHtml(source: string, ...values: MessageValue[]): string {
  const message = Object.hasOwn(translations, source) ? escapeHtml(translations[source]) : escapeHtml(tBackend(source));
  return interpolate(message, values);
}

const CJK_RE = /[\u4e00-\u9fff]/;

const BACKEND_EXACT_ID: Readonly<Record<string, string>> = {
  "每日上限": "Batas harian",
  "每月上限": "Batas bulanan",
  "周限额": "Batas mingguan",
  "月限额": "Batas bulanan",
  "5小时限额": "Batas 5 jam",
  "5小时": "5 jam",
  "每日": "Harian",
  "日": "Harian",
  "月上限": "Bulanan",
  "额外": "Ekstra",
  "额外的使用额度": "Kuota pemakaian ekstra",
  "额外额度": "Kuota ekstra",
  "基础额度": "Kuota dasar",
  "免费额度": "Kuota gratis",
  "订阅版": "Berlangganan",
  "赠送版": "Bonus",
  "免费版": "Gratis",
  "无限额度": "Tanpa batas",
  "无限": "Tanpa batas",
  "额度充足": "Kuota cukup",
  "额度偏低": "Kuota rendah",
  "额度已用尽": "Kuota habis",
  "已用尽": "Habis",
  "已满": "Penuh",
  "用尽": "Habis",
  "耗尽": "Habis",
  "已限额": "Kena limit",
  "已限额 (100%)": "Kena limit (100%)",
  "从不过期": "Tidak kedaluwarsa",
  "正在同步额度…": "Menyinkronkan kuota…",
  "协议已连接": "Terhubung",
  "Dot 已连接": "Dot terhubung",
  "ChatGPT Dot 原生通道": "Protokol ChatGPT Dot",
  "ChatGPT 订阅": "Paket ChatGPT",
  "Hark 额度": "Kuota Hark",
  "Hark 用量": "Pemakaian Hark",
  "小豆额度": "Kuota Xiaodou",
  "即将重置": "Segera direset",
  "Credits 可用": "Credits tersedia",
  "Credits 无限": "Credits tanpa batas",
  "正常": "Normal",
  "可用": "Tersedia",
  "套餐": "Paket",
  "今日": "Hari ini",
  "周": "Mingguan",
  "允许": "Izinkan",
  "拒绝": "Tolak",
  "允许填充": "Izinkan isi",
  "允许一次": "Izinkan sekali",
  "本次任务允许": "Izinkan tugas ini",
  "始终允许": "Selalu izinkan",
  "始终拒绝": "Selalu tolak",
  "Hark 请求授权确认": "Hark meminta konfirmasi izin",
  "Muse 请求授权确认": "Muse meminta konfirmasi izin",
  "代理连通": "Proksi terhubung",
  "系统网络连通": "Jaringan sistem terhubung",
  "代理不可用": "Proksi tidak tersedia",
  "连接失败": "Koneksi gagal",
  "连接超时": "Waktu koneksi habis",
  "无法连接到代理或代理握手失败": "Tidak dapat terhubung ke proksi atau jabat tangan gagal",
  "无法连接到目标服务器": "Tidak dapat terhubung ke server tujuan",
  "无法连接到测速服务器": "Tidak dapat terhubung ke server uji kecepatan",
  "代理隧道不可用，请检查账号代理或系统代理节点": "Terowongan proksi tidak tersedia, periksa proksi akun atau node proksi sistem",
  "代理认证失败 (HTTP 407)": "Autentikasi proksi gagal (HTTP 407)",
  "代理鉴权失败 (HTTP 407)": "Autentikasi proksi gagal (HTTP 407)",
  "地区受限不可用 (HTTP 451)": "Wilayah dibatasi / tidak tersedia (HTTP 451)",
  "被目标站拦截或地区封锁 (HTTP 403)": "Diblokir oleh situs tujuan atau pembatasan wilayah (HTTP 403)",
  "出口 IP 被限流 (HTTP 429)": "IP keluar terkena pembatasan laju (HTTP 429)",
  "网络连接失败，请检查代理或网络": "Koneksi jaringan gagal, periksa proksi atau jaringan Anda",
  "代理池内没有可用节点，已阻止直连": "Tidak ada node aktif di pool proksi; akses langsung diblokir",
  "代理池内所有节点均不可用，已拦截直连": "Semua node di pool proksi gagal; akses langsung diblokir",
  "代理池节点连接全部失败，已阻止直连": "Koneksi ke seluruh node pool proksi gagal; akses langsung diblokir",
  "目标链接为空": "Tautan tujuan kosong",
  "文件已被移动或删除": "File telah dipindahkan atau dihapus",
  "成员名称不能为空": "Nama anggota tidak boleh kosong",
  "外部成员 ID 格式非法": "Format ID agen eksternal tidak valid",
  "API Base URL 不能为空": "API Base URL tidak boleh kosong",
  "API Base URL 格式无效": "Format API Base URL tidak valid",
  "API Base URL 仅支持 https:// 或本机 http://localhost": "API Base URL hanya mendukung https:// atau http://localhost",
  "API Base URL 缺少有效主机名": "API Base URL tidak memiliki nama host yang valid",
  "请填写模型名称（Model）": "Harap isi nama model (Model)",
  "CLI 命令不能为空（例如 claude 或 codex）": "Perintah CLI tidak boleh kosong (mis. claude atau codex)",
  "API 返回的 JSON 中缺少回复内容": "JSON dari API tidak memuat isi balasan",
  "模型 API 未返回有效回复文本": "API model tidak mengembalikan teks balasan yang valid",
  "本地 CLI 执行超时（120 秒）": "Eksekusi CLI lokal melewati batas waktu (120 detik)",
  "本地 CLI 未输出有效内容": "CLI lokal tidak menghasilkan keluaran yang valid",
  "时区格式无效，请使用 IANA 时区名称（例如 America/New_York、Asia/Tokyo）": "Format zona waktu tidak valid, gunakan nama IANA (mis. Asia/Jakarta, America/New_York)",
  "请输入有效的代理地址（http:// 或 socks5://，支持 user:pass@主机:端口）": "Masukkan alamat proksi yang valid (http:// atau socks5://, mendukung user:pass@host:port)",
  "云端连接测试通过": "Uji koneksi cloud berhasil",
  "WebDAV 连接测试通过": "Uji koneksi WebDAV berhasil",
  "已手动加密上传至云端": "Berhasil dienkripsi & diunggah ke cloud",
  "已从云端拉取并合并": "Berhasil diunduh & digabungkan dari cloud",
  "自动静默同步完成": "Sinkronisasi otomatis selesai",
  "登录态变更已自动同步至云端": "Perubahan sesi masuk telah disinkronkan ke cloud",
  "自动同步已关闭": "Sinkronisasi otomatis nonaktif",
  "云端尚无备份，变更后将自动创建": "Belum ada cadangan di cloud; akan dibuat otomatis setelah ada perubahan",
  "Cue 登录成功，已接入原生协议通道": "Berhasil masuk ke Cue melalui protokol langsung",
  "ChatGPT Dot 授权登录成功": "Otorisasi masuk ChatGPT Dot berhasil",
  "Hark Google 登录成功，正在打开账号…": "Masuk Google Hark berhasil, membuka akun…",
  "已同步 ChatGPT Dot 协议状态与额度信息": "Status dan kuota ChatGPT Dot berhasil disinkronkan",
  "已同步 Hark 轻量协议状态与额度": "Status dan kuota Hark berhasil disinkronkan",
  "已同步 Muse 轻量协议状态与额度": "Status dan kuota Muse berhasil disinkronkan",
  "已同步小豆协议状态与额度": "Status dan kuota Xiaodou berhasil disinkronkan",
  "已通过 Cookie 更新账号登录态并刷新页面": "Sesi akun diperbarui lewat Cookie dan halaman dimuat ulang",
  "已通过 Cookie 更新账号登录态，点击账号即可加载": "Sesi akun diperbarui lewat Cookie, klik akun untuk memuat",
  "已通过 Cookie 更新账号登录态，点击账号即可进入": "Sesi akun diperbarui lewat Cookie, klik akun untuk membuka",
  "已通过 Cookie 添加一个账号": "Satu akun berhasil ditambahkan melalui Cookie",
  "已保存并启用全局前置线路中转代理": "Proksi relai depan global disimpan dan diaktifkan",
  "已关闭全局前置线路中转代理": "Proksi relai depan global dinonaktifkan",
  "已开启协议抓包诊断：请在账号页面触发一次授权点击或文件上传，再到设置中导出抓包": "Diagnostik paket diaktifkan: picu klik izin atau unggah file di halaman akun, lalu ekspor dari Pengaturan.",
  "已关闭协议抓包诊断": "Diagnostik paket dinonaktifkan",
  "已在应用内打开 Google 授权弹窗，完成授权后将自动返回…": "Jendela otorisasi Google telah dibuka di dalam aplikasi dan akan kembali otomatis setelah selesai…",
  "已在系统浏览器打开 Google 授权页；完成授权后本页连接器状态会自动同步（如回调页提示登录，请在系统浏览器登录同一 Muse 账号）": "Halaman otorisasi Google dibuka di peramban sistem. Masuk ke akun Muse yang sama agar tersinkron otomatis.",
  "Google OAuth 按政策禁止内嵌 WebView，请使用邮箱、手机号登录，或点击账号设置使用「导入 Cookie」载入系统浏览器登录态": "Kebijakan Google OAuth memblokir WebView tertanam. Gunakan email/nomor HP, atau gunakan 'Impor Cookie' di Pengaturan Akun.",
  "Google OAuth 按政策需使用系统浏览器，请使用邮箱/手机号登录，或在账号设置中通过「导入 Cookie」载入登录态": "Google OAuth mewajibkan peramban sistem. Masuk dengan email/nomor HP, atau impor Cookie melalui Pengaturan Akun.",
  "OpenAI 浏览器授权等待超时（10 分钟），可重新点击登录": "Waktu tunggu otorisasi peramban OpenAI habis (10 menit). Silakan klik masuk lagi.",
  "该账号正在清理本地资料，请稍后重试或重新创建": "Data lokal akun sedang dibersihkan, coba lagi sesaat atau buat ulang.",
  "账号归属核对失败，已回到管理页": "Pemeriksaan kepemilikan akun gagal; kembali ke halaman manajer.",
  "上次已提交账号的系统 Profile 已丢失，已停留在管理页": "Profil sistem akun terakhir hilang; tetap di halaman manajer.",
  "上次已提交账号的 Windows WebView2 资料目录缺失，已停留在管理页": "Folder profil Windows WebView2 akun terakhir tidak ditemukan; tetap di halaman manajer.",
  "上次记录的账号键不存在或已清理，已回到管理页": "Akun aktif terakhir sudah tidak ada; kembali ke halaman manajer.",
  "HTTP 端点认证失败（401/403），请检查认证头与令牌": "Autentikasi endpoint HTTP gagal (401/403), periksa header dan token.",
  "HTTP 端点认证失败（401/403）": "Autentikasi endpoint HTTP gagal (401/403)",
  "远端尚无备份文件（404）": "Belum ada file cadangan jarak jauh (404)",
  "远端 HTTP 备份内容为空": "Isi cadangan HTTP jarak jauh kosong",
  "远端 HTTP 备份体积超出限制": "Ukuran cadangan HTTP jarak jauh melebihi batas",
  "HTTP 同步端点连接成功，已检测到远端加密备份": "Endpoint sinkron HTTP terhubung; cadangan terenkripsi ditemukan",
  "HTTP 同步端点连通（远端尚无备份，可点击上传创建）": "Endpoint sinkron HTTP terjangkau (belum ada cadangan; klik unggah untuk membuat)",
  "Cloudflare 槽位访问口令不匹配（401/403）": "Token akses slot Cloudflare tidak cocok (401/403)",
  "Cloudflare 槽位尚无备份文件（404）": "Belum ada file cadangan pada slot Cloudflare (404)",
  "Cloudflare 槽位内容为空": "Isi slot Cloudflare kosong",
  "Cloudflare 槽位体积超出限制": "Ukuran data slot Cloudflare melebihi batas",
  "同步包超过 Cloudflare Worker 大小上限": "Paket sinkron melebihi batas ukuran Cloudflare Worker",
  "GitHub Token 无效或缺少 gist 权限": "GitHub Token tidak valid atau tidak memiliki izin gist",
  "GitHub Token 无效或已过期": "GitHub Token tidak valid atau telah kedaluwarsa",
  "GitHub 认证失败或缺少 gist 权限（401/403）": "Autentikasi GitHub gagal atau tidak memiliki izin gist (401/403)",
  "GitHub Token 无效或无权读取该 Gist（401/403）": "GitHub Token tidak valid atau tidak berhak membaca Gist tersebut (401/403)",
  "找不到指定的 GitHub Gist（404）": "GitHub Gist tidak ditemukan (404)",
  "找不到指定的 Gist ID（404），可留空以便上传时自动创建私有 Gist": "Gist ID tidak ditemukan (404); kosongkan agar Gist rahasia dibuat otomatis saat mengunggah.",
  "找不到指定的 Gist ID（404），请清空 Gist ID 以重新自动创建私有 Gist": "Gist ID tidak ditemukan (404); kosongkan Gist ID untuk membuat Gist rahasia baru secara otomatis.",
  "尚未绑定 GitHub Gist ID，请先从源设备上传或填写已有 Gist ID": "GitHub Gist ID belum ditautkan; unggah dari perangkat sumber terlebih dahulu atau isi Gist ID yang sudah ada.",
  "尚未绑定 GitHub Gist ID，请先在源设备上传或填写 Gist ID": "GitHub Gist ID belum ditautkan; unggah dari perangkat sumber terlebih dahulu atau isi Gist ID yang sudah ada.",
  "请填写有效的 GitHub Token（需包含 gist 权限）": "Masukkan GitHub Token yang valid (dengan izin gist)",
  "请填写 GitHub Token（需具备 gist 权限）": "Masukkan GitHub Token (dengan izin gist)",
  "请填写 GitHub Token": "Masukkan GitHub Token",
  "Cloudflare 槽位访问口令至少需要 8 个字符": "Token akses slot Cloudflare minimal 8 karakter",
  "Cloudflare 槽位名仅支持 1~64 位字母、数字、下划线或连字符": "Nama slot Cloudflare hanya mendukung 1–64 karakter huruf, angka, _ atau -",
  "正在连接下载服务器...": "Menghubungi server unduhan…",
  "正在下载安装包...": "Mengunduh paket pemasang…",
  "正在校验安装包完整性...": "Memverifikasi integritas pemasang…",
  "安装包 SHA-256 校验失败，请重试": "Verifikasi SHA-256 pemasang gagal, silakan coba lagi.",
  "更新包 SHA-256 校验失败，请重试": "Verifikasi SHA-256 paket pembaruan gagal, silakan coba lagi.",
  "请先开启“允许安装未知来源应用”，开启后返回再次点击安装": "Aktifkan izin 'Instal aplikasi tidak dikenal' di pengaturan, lalu kembali dan ketuk Pasang lagi.",
  "已调起系统安装器，请按提示完成覆盖更新": "Pemasang sistem telah dibuka, ikuti petunjuk untuk menyelesaikan pembaruan.",
  "已有更新任务正在进行中": "Tugas pembaruan sedang berjalan",
  "当前仓库尚未发布任何 GitHub Release 版本。": "Repositori ini belum memiliki rilis GitHub Release.",
  "已下载更新包并打开文件": "Paket pembaruan berhasil diunduh dan dibuka",
  "已启动安装程序，正在退出并完成替换...": "Pemasang dijalankan, keluar untuk menyelesaikan pembaruan…",
  "已在 Safari 打开新版 IPA 下载地址，下载后请通过自签工具覆盖安装": "Tautan unduh IPA terbaru dibuka di Safari; pasang melalui alat sideloading Anda.",
  "已打开 DMG 镜像，请将应用拖入 Applications 完成覆盖安装": "Image DMG telah dibuka; seret aplikasi ke folder Applications untuk memperbarui.",
  "Cue 会话有效": "Sesi Cue aktif",
  "Cue 用户登录态无效": "Sesi masuk Cue tidak valid",
  "Cue 未找到可用 Agent 会话": "Tidak ditemukan sesi Agen Cue yang tersedia",
  "Cue Agent 返回错误": "Agen Cue mengembalikan kesalahan",
  "Cue 未返回有效回复": "Cue tidak mengembalikan balasan yang valid",
  "ChatGPT Dot 鉴权已过期，请重新登录": "Autentikasi ChatGPT Dot telah kedaluwarsa, silakan masuk ulang.",
  "ChatGPT 当前未登录，请重新授权登录": "ChatGPT belum masuk, silakan otorisasi ulang.",
  "ChatGPT 触发风控验证，请切回网页端窗口手动完成验证": "ChatGPT meminta verifikasi keamanan, beralih ke mode web untuk menyelesaikannya.",
  "Dot 接口触发风控验证，请稍后重试": "Antarmuka Dot memicu verifikasi keamanan, coba lagi nanti.",
  "当前账号暂无 Dot 权限或需要 Plus / Pro 订阅": "Akun ini belum memiliki akses Dot atau memerlukan langganan Plus / Pro.",
  "Hark 会话无效": "Sesi Hark tidak valid",
  "Hark 未登录": "Hark belum masuk",
  "Hark 登录已过期": "Sesi masuk Hark kedaluwarsa",
  "Muse 会话未登录": "Muse belum masuk",
  "Muse 登录已过期": "Sesi masuk Muse kedaluwarsa",
  "Muse CVM 机密实例需走网页端": "Instans rahasia CVM Muse memerlukan tampilan web",
  "Muse VM 暂未分配，回退 WebView": "VM Muse belum siap; beralih otomatis ke WebView",
  "小豆登录态已失效，请重新登录或导入 Cookie": "Sesi Xiaodou berakhir, silakan masuk ulang atau impor Cookie.",
  "小豆未返回有效文本内容": "Xiaodou tidak mengembalikan teks balasan",
  "小豆流式回复失败": "Balasan streaming Xiaodou gagal",
  "缺少 Hark 登录 Cookie": "Cookie masuk Hark tidak ditemukan",
  "缺少 Muse 登录 Cookie": "Cookie masuk Muse tidak ditemukan",
  "缺少小豆（豆包）登录 Cookie": "Cookie masuk Xiaodou (Doubao) tidak ditemukan",
  "缺少小豆（豆包）登录 Cookie，请切回网页登录或导入 Cookie": "Cookie masuk Xiaodou (Doubao) tidak ditemukan, silakan masuk ulang atau impor Cookie.",
  "所选代理池内没有可用节点（如已勾选订阅节点请先保存代理池）": "Tidak ada node aktif di pool proksi terpilih (simpan pool terlebih dahulu jika memakai node langganan)",
  "当前平台不支持内置 sing-box 二级链式代理测试": "Platform ini tidak mendukung uji proksi berantai 2-lapis sing-box bawaan",
  "请至少开启「系统弹窗通知」或「提示音」中的一项": "Aktifkan minimal salah satu dari Notifikasi Sistem atau Suara Notifikasi",
  "系统通知权限未授予，请在系统设置中允许「叠号」发送通知": "Izin notifikasi sistem belum diberikan; izinkan MultiMuse mengirim notifikasi di pengaturan sistem",
  "系统通知权限未授予，请在系统设置中允许「MultiMuse」发送通知": "Izin notifikasi sistem belum diberikan; izinkan MultiMuse mengirim notifikasi di pengaturan sistem",
  "JSON 格式 Cookie 无法解析，请检查是否复制完整": "Format JSON Cookie tidak dapat diurai; pastikan seluruh teks JSON tersalin lengkap",
  "JSON Cookie 必须是数组或包含 cookies 数组的对象": "Format JSON Cookie harus berupa array [...] atau objek yang memuat daftar cookies / data",
  "未解析到适用于当前服务的有效 Cookie，请检查粘贴格式或域名": "Tidak ditemukan Cookie yang cocok untuk layanan ini; periksa format atau domain Cookie",
  "Only the account manager can change the app language": "Hanya manajer akun yang dapat mengubah bahasa aplikasi",
  "Unsupported app language": "Bahasa aplikasi tidak didukung",
};

const BACKEND_PATTERN_RULES: ReadonlyArray<readonly [RegExp, (...args: string[]) => string]> = [
  [
    /^(代理连通|系统网络连通)\s*·\s*(.+?)\s*·\s*延迟\s*(\d+)ms（首连\s*(\d+)ms\s*·\s*HTTP\s*(\d+)）(?:\s*·\s*出口\s*(.+))?$/,
    (_, kind, host, warm, cold, code, exitIp) =>
      `${kind === "代理连通" ? "Proksi terhubung" : "Jaringan sistem terhubung"} · ${host} · Latensi ${warm}ms (koneksi awal ${cold}ms · HTTP ${code})${exitIp ? ` · IP keluar ${exitIp}` : ""}`,
  ],
  [
    /^(代理连通|系统网络连通)\s*·\s*(.+?)\s*·\s*首连\s*(\d+)ms\s*\(HTTP\s*(\d+)\)(?:\s*·\s*出口\s*(.+))?$/,
    (_, kind, host, cold, code, exitIp) =>
      `${kind === "代理连通" ? "Proksi terhubung" : "Jaringan sistem terhubung"} · ${host} · Koneksi awal ${cold}ms (HTTP ${code})${exitIp ? ` · IP keluar ${exitIp}` : ""}`,
  ],
  [
    /^(代理连通|系统网络连通)\s*·\s*延迟\s*(\d+)ms（首连\s*(\d+)ms）(?:\s*·\s*出口\s*(.+))?$/,
    (_, kind, warm, cold, exitIp) =>
      `${kind === "代理连通" ? "Proksi terhubung" : "Jaringan sistem terhubung"} · Latensi ${warm}ms (koneksi awal ${cold}ms)${exitIp ? ` · IP keluar ${exitIp}` : ""}`,
  ],
  [
    /^(代理连通|系统网络连通)\s*·\s*首连\s*(\d+)ms\s*\(HTTP\s*(\d+)\)(?:\s*·\s*出口\s*(.+))?$/,
    (_, kind, cold, code, exitIp) =>
      `${kind === "代理连通" ? "Proksi terhubung" : "Jaringan sistem terhubung"} · Koneksi awal ${cold}ms (HTTP ${code})${exitIp ? ` · IP keluar ${exitIp}` : ""}`,
  ],
  [
    /^(代理不可用|连接失败)(?:\s*·\s*(.+?))?（(?:(.+?)，)?耗时\s*(\d+)\s*ms）$/,
    (_, kind, extra, reason, ms) =>
      `${kind === "代理不可用" ? "Proksi tidak tersedia" : "Koneksi gagal"}${extra ? ` · ${tBackend(extra)}` : ""}${reason ? ` (${tBackend(reason)}, ${ms} ms)` : ` (${ms} ms)`}`,
  ],
  [/^仅账号管理页可以(.+)$/, () => "Aksi ini hanya dapat dilakukan dari halaman utama Manajer Akun"],
  [/^(.+?)\s*·\s*每日$/, (_, p) => `${tBackend(p)} · Harian`],
  [/^(.+?)\s*·\s*每月$/, (_, p) => `${tBackend(p)} · Bulanan`],
  [/^(?:已使用|已用)\s*(\d+(?:\.\d+)?)%$/, (_, pct) => `Terpakai ${pct}%`],
  [/^已用\s*(.+?)\s*\/\s*(.+)$/, (_, u, total) => `Terpakai ${u} / ${total}`],
  [/^(\d+(?:\.\d+)?)%（剩余\s*(.+?)）$/, (_, pct, rem) => `${pct}% (sisa ${rem})`],
  [/^剩余\s*(\d+(?:\.\d+)?)%$/, (_, pct) => `Sisa ${pct}%`],
  [/^剩余(?:额度)?\s*(.+)$/, (_, rem) => `Sisa ${rem}`],
  [/^余\s*(.+?)\s*积分$/, (_, rem) => `Sisa ${rem} poin`],
  [/^余\s*(.+)$/, (_, rem) => `Sisa ${rem}`],
  [/^(.+?)\s*积分$/, (_, n) => `${n} poin`],
  [/^Credits 余额\s*(.+)$/, (_, bal) => `Saldo Credits: ${bal}`],
  [/^当前\s*(.+?)\s*\/\s*(.+)$/, (_, cur, max) => `${cur} / ${max}`],
  [/^今天\s*(.+?)\s*重置$/, (_, tm) => `Reset hari ini ${tm}`],
  [/^明天\s*(.+?)\s*重置$/, (_, tm) => `Reset besok ${tm}`],
  [/^(?:将在\s*)?(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*([0-9:]+))?\s*重置$/, (_, y, m, d, tm) => (tm ? `Reset ${d}/${m}/${y} ${tm}` : `Reset ${d}/${m}/${y}`)],
  [/^(?:将在\s*)?(\d{1,2})月(\d{1,2})日(?:\s*([0-9:]+))?\s*重置$/, (_, m, d, tm) => (tm ? `Reset ${d}/${m} ${tm}` : `Reset ${d}/${m}`)],
  [/^(?:每周限额将在|周限额重置时间[:：]?|将在)\s*(.+?)\s*重置$/, (_, val) => `Reset ${val}`],
  [/^(?:每周限额将在|周限额重置时间[:：]?|将在)\s*(.+)$/, (_, val) => `Reset ${val}`],
  [/^约\s*(\d+)\s*天后重置$/, (_, d) => `Reset ~${d} hari lagi`],
  [/^约\s*(\d+)\s*小时\s*(\d+)\s*分\s*后重置$/, (_, h, m) => `Reset ~${h}j ${m}m lagi`],
  [/^约\s*(\d+)\s*小时后重置$/, (_, h) => `Reset ~${h} jam lagi`],
  [/^约\s*(\d+)\s*分钟后重置$/, (_, m) => `Reset ~${m} mnt lagi`],
  [/^(.+?)\s*重置$/, (_, tm) => `Reset ${tm}`],
  [/^周期[:：]\s*(.+)$/, (_, period) => `Periode: ${period}`],
  [/^有效期至\s*(.+)$/, (_, d) => `Berlaku hingga ${d}`],
  [/^(.+?)额度$/, (_, name) => `Kuota ${tBackend(name)}`],
  [/^已开启自动同步（每\s*(\d+)\s*分钟\s*\/\s*登录变更即时触发）$/, (_, mins) => `Sinkron otomatis aktif (setiap ${mins} mnt / instan saat masuk)`],
  [/^已开启自动同步（每\s*(\d+)\s*分钟）$/, (_, mins) => `Sinkron otomatis aktif (setiap ${mins} mnt)`],
  [/^(启动|恢复)检查：本地已是最新$/, (_, phase) => `Cek ${phase === "启动" ? "awal" : "lanjut"}: data lokal sudah terbaru`],
  [
    /^(启动|恢复)已自动合并（新增\s*(\d+)\s*\/\s*更新\s*(\d+)\s*账号(?:\s*\/\s*同步\s*(\d+)\s*登录态)?）$/,
    (_, phase, a, u, c) =>
      `Penggabungan otomatis ${phase === "启动" ? "awal" : "lanjut"} (+${a} baru, ${u} diperbarui${c ? `, ${c} sesi` : ""})`,
  ],
  [/^(启动|恢复)自动拉取跳过：(.*)$/, (_, phase, reason) => `Unduh otomatis ${phase === "启动" ? "awal" : "lanjut"} dilewati: ${tBackend(reason)}`],
  [/^(启动|恢复)自动合并失败：(.*)$/, (_, phase, reason) => `Penggabungan otomatis ${phase === "启动" ? "awal" : "lanjut"} gagal: ${tBackend(reason)}`],
  [
    /^同步完成：新增\s*(\d+)\s*个账号，更新\s*(\d+)\s*个账号，写入\s*(\d+)\s*个账号登录态(?:，(\d+)\s*个账号登录态写入失败（(.*)）)?$/,
    (_, a, u, c, failCnt, failErr) =>
      `Sinkron selesai: +${a} baru, ${u} diperbarui, ${c} sesi ditulis${failCnt ? `, ${failCnt} gagal (${tBackend(failErr || "")})` : ""}`,
  ],
  [/^自动(上传|加密|解密|同步打包)失败：(.*)$/, (_, kind, reason) => {
    const map: Record<string, string> = { "上传": "unggah", "加密": "enkripsi", "解密": "dekripsi", "同步打包": "pemaketan" };
    return `Otomatis ${map[kind] ?? "sinkron"} gagal: ${tBackend(reason)}`;
  }],
  [/^已同步 Cue Agent\/角色列表（共\s*(\d+)\s*个）$/, (_, count) => `Daftar peran/Agen Cue disinkronkan (total ${count})`],
  [/^已为「(.+?)」开启原生轻量单聊，已释放网页视图$/, (_, alias) => `Obrolan ringan diaktifkan untuk "${alias}", WebView dibebaskan`],
  [/^已将「(.+?)」切换回网页端模式$/, (_, alias) => `"${alias}" dikembalikan ke mode web`],
  [/^已切换 Cue 角色：(.+)$/, (_, name) => `Peran Cue diganti: ${name}`],
  [/^已切换到话题：(.+)$/, (_, title) => `Beralih ke topik: ${title}`],
  [/^已归档并开启新的\s*(.+?)\s*对话$/, (_, name) => `Percakapan diarsipkan & obrolan ${tBackend(name)} baru dimulai`],
  [/^已添加自定义隔离站点「(.+?)」$/, (_, name) => `Situs kustom "${name}" ditambahkan`],
  [/^已删除自定义站点「(.+?)」$/, (_, name) => `Situs kustom "${name}" dihapus`],
  [/^已导出对话记录至下载目录：(.+)$/, (_, file) => `Riwayat obrolan diekspor ke folder Unduhan: ${file}`],
  [/^已导出抓包诊断（(\d+)\s*条请求\/帧，(\d+)\s*条脚本线索）：(.+)$/, (_, r, s, p) => `Diagnostik diekspor (${r} permintaan/frame, ${s} petunjuk skrip): ${p}`],
  [/^Cloudflare 槽位 \[(.+?)\] 连接成功，已检测到云端备份$/, (_, slot) => `Terhubung ke slot Cloudflare [${slot}]; cadangan cloud ditemukan`],
  [/^Cloudflare 槽位 \[(.+?)\] 可用（尚无数据，上传后将自动绑定此口令）$/, (_, slot) => `Slot Cloudflare [${slot}] siap (masih kosong; unggahan pertama mengikat token ini)`],
  [/^GitHub Gist 连接成功，已检测到文件\s*(.+)$/, (_, file) => `Terhubung ke GitHub Gist; file ${file} ditemukan`],
  [/^GitHub Gist 连接成功（尚未包含\s*(.+?)，上传后将写入）$/, (_, file) => `Terhubung ke GitHub Gist (file ${file} belum ada; akan dibuat saat mengunggah)`],
  [/^GitHub Token 验证通过（(.+?)），首次上传将自动创建私有 Gist$/, (_, login) => `GitHub Token terverifikasi (${login}); unggahan pertama otomatis membuat Gist rahasia`],
  [/^(打开独立会话页面失败|连接云同步服务失败|页面加载失败|OpenAI 授权失败|拉起系统浏览器完成 Google 授权失败|提交账号记录写盘失败|下载更新包失败|网络请求失败|拉取交流群配置失败|加密上传失败|上传到 Cloudflare 槽位失败|上传到 GitHub Gist 失败|上传到 HTTP 端点失败|从 GitHub Gist 拉取失败|从 Cloudflare 槽位拉取失败|从 HTTP 端点拉取失败|打开系统浏览器失败|发送测试通知失败)[:：]?\s*(.*)$/, (_, prefix, rest) => {
    const labelMap: Record<string, string> = {
      "打开独立会话页面失败": "Gagal membuka sesi terisolasi",
      "连接云同步服务失败": "Gagal menghubungi layanan sinkron cloud",
      "页面加载失败": "Gagal memuat halaman",
      "OpenAI 授权失败": "Otorisasi OpenAI gagal",
      "拉起系统浏览器完成 Google 授权失败": "Gagal membuka peramban sistem untuk masuk Google",
      "提交账号记录写盘失败": "Gagal menyimpan data akun",
      "下载更新包失败": "Gagal mengunduh pembaruan",
      "网络请求失败": "Permintaan jaringan gagal",
      "拉取交流群配置失败": "Gagal memuat info komunitas",
      "加密上传失败": "Unggahan terenkripsi gagal",
      "上传到 Cloudflare 槽位失败": "Gagal mengunggah ke slot Cloudflare",
      "上传到 GitHub Gist 失败": "Gagal mengunggah ke GitHub Gist",
      "上传到 HTTP 端点失败": "Gagal mengunggah ke endpoint HTTP",
      "从 GitHub Gist 拉取失败": "Gagal mengunduh dari GitHub Gist",
      "从 Cloudflare 槽位拉取失败": "Gagal mengunduh dari slot Cloudflare",
      "从 HTTP 端点拉取失败": "Gagal mengunduh dari endpoint HTTP",
      "打开系统浏览器失败": "Gagal membuka peramban sistem",
      "发送测试通知失败": "Gagal mengirim tes notifikasi",
    };
    const head = labelMap[prefix] ?? "Operasi gagal";
    return rest ? `${head}: ${tBackend(rest)}` : head;
  }],
  [/^(?:ChatGPT|Cue|小豆|Hark|Muse) 登录已(?:失效|过期)\s*\(HTTP (\d+)\)$/, (_, code) => `Sesi masuk berakhir (HTTP ${code})`],
  [/^小豆(?:会话|登录态)已失效\s*\(([^)]+)\)$/, (_, code) => `Sesi Xiaodou berakhir (${code})`],
  [/^(.+?)（HTTP\s*(\d+)）$/, (_, msg, code) => `${tBackend(msg)} (HTTP ${code})`],
  [/^(.+?)\s*\(HTTP\s*(\d+)\)$/, (_, msg, code) => `${tBackend(msg)} (HTTP ${code})`],
];

export function tBackend(source: string): string {
  if (!source) {
    return source;
  }
  const trimmed = source.trim();
  if (Object.hasOwn(translations, trimmed)) {
    return translations[trimmed];
  }
  if (Object.hasOwn(BACKEND_EXACT_ID, trimmed)) {
    return BACKEND_EXACT_ID[trimmed];
  }
  if (!CJK_RE.test(trimmed)) {
    return source;
  }
  for (const [re, formatter] of BACKEND_PATTERN_RULES) {
    const match = trimmed.match(re);
    if (match) {
      return formatter(...match);
    }
  }
  return source;
}

export function tError(err: unknown): string {
  return tBackend(String(err));
}
