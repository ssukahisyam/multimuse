package com.ldjx.accountmanager

import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.text.InputType
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.ProfileStore
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap

object CookieGrabberBridge {
    const val EXTRA_INITIAL_URL = "initial_url"

    @Volatile
    private var pendingCallback: ((String?, Int, Int, Boolean, String?) -> Unit)? = null

    fun setCallback(cb: (String?, Int, Int, Boolean, String?) -> Unit) {
        pendingCallback?.invoke(null, 0, 0, true, null)
        pendingCallback = cb
    }

    fun complete(content: String?, cookieCount: Int, domainCount: Int, cancelled: Boolean, error: String?) {
        val cb = pendingCallback
        pendingCallback = null
        cb?.invoke(content, cookieCount, domainCount, cancelled, error)
    }
}

class CookieGrabberActivity : AppCompatActivity() {
    companion object {
        private const val GRABBER_PROFILE_NAME = "maam_cookie_grabber"
        private val SEED_HOSTS = listOf(
            "muse.ai",
            "www.muse.ai",
            "meta.com",
            "accountscenter.meta.com",
            "meta.ai",
            "facebook.com",
            "www.facebook.com",
            "hark.com",
            "app.hark.com",
            "cue.im",
            "manus.im",
            "doubao.com",
            "www.doubao.com",
            "bytedance.com",
            "snssdk.com",
            "chatgpt.com",
            "openai.com",
            "claude.ai",
            "gemini.google.com",
            "google.com",
            "accounts.google.com"
        )
        private val PRESETS = listOf(
            "Muse" to "https://muse.ai/",
            "Meta" to "https://accountscenter.meta.com/",
            "Hark" to "https://app.hark.com/",
            "Doubao" to "https://www.doubao.com/",
            "ChatGPT" to "https://chatgpt.com/",
            "Claude" to "https://claude.ai/",
            "Gemini" to "https://gemini.google.com/"
        )
    }

    private val visitedHosts: MutableSet<String> = ConcurrentHashMap.newKeySet<String>().apply {
        addAll(SEED_HOSTS)
    }
    private var webView: WebView? = null
    private var cookieMgr: CookieManager? = null
    private lateinit var urlInput: EditText
    private lateinit var countBadge: TextView
    private lateinit var progressBar: ProgressBar
    private var finished = false

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun pillBg(colorHex: String, radiusDp: Int = 8): GradientDrawable =
        GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = dp(radiusDp).toFloat()
            setColor(Color.parseColor(colorHex))
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        AccountSessionLanguage.init(this)
        super.onCreate(savedInstanceState)

        val startUrl = normalizeUrl(intent?.getStringExtra(CookieGrabberBridge.EXTRA_INITIAL_URL))

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#0B1120"))
        }

        // Top URL row
        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(10), dp(10), dp(10), dp(6))
            setBackgroundColor(Color.parseColor("#131C31"))
        }

        val closeBtn = Button(this).apply {
            text = "Tutup"
            setTextColor(Color.WHITE)
            textSize = 12.5f
            isAllCaps = false
            background = pillBg("#293858", 8)
            setPadding(dp(10), dp(6), dp(10), dp(6))
            minWidth = 0
            minimumWidth = 0
            minHeight = 0
            minimumHeight = 0
            setOnClickListener { finishWith(null, 0, 0, true, null) }
        }
        topBar.addView(closeBtn, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            dp(36)
        ).apply { marginEnd = dp(8) })

        urlInput = EditText(this).apply {
            setText(startUrl)
            hint = "https://muse.ai/"
            setTextColor(Color.parseColor("#F8FAFC"))
            setHintTextColor(Color.parseColor("#64748B"))
            textSize = 13f
            setSingleLine(true)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            imeOptions = EditorInfo.IME_ACTION_GO
            background = pillBg("#080D1A", 8)
            setPadding(dp(10), dp(6), dp(10), dp(6))
            setOnEditorActionListener { _, actionId, event ->
                if (actionId == EditorInfo.IME_ACTION_GO ||
                    (event != null && event.keyCode == KeyEvent.KEYCODE_ENTER && event.action == KeyEvent.ACTION_DOWN)
                ) {
                    navigateToInput()
                    true
                } else {
                    false
                }
            }
        }
        topBar.addView(urlInput, LinearLayout.LayoutParams(0, dp(36), 1f).apply { marginEnd = dp(8) })

        val goBtn = Button(this).apply {
            text = "Buka"
            setTextColor(Color.WHITE)
            textSize = 12.5f
            isAllCaps = false
            background = pillBg("#2563EB", 8)
            setPadding(dp(12), dp(6), dp(12), dp(6))
            minWidth = 0
            minimumWidth = 0
            minHeight = 0
            minimumHeight = 0
            setOnClickListener { navigateToInput() }
        }
        topBar.addView(goBtn, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(36)))
        root.addView(topBar, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ))

        // Quick preset chips row
        val chipScroll = HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
            setBackgroundColor(Color.parseColor("#131C31"))
            setPadding(dp(10), dp(2), dp(10), dp(8))
        }
        val chipRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        for ((label, presetUrl) in PRESETS) {
            val chip = TextView(this).apply {
                text = label
                setTextColor(Color.parseColor("#CBD5E1"))
                textSize = 12f
                background = pillBg("#1E293B", 14)
                setPadding(dp(11), dp(5), dp(11), dp(5))
                setOnClickListener {
                    urlInput.setText(presetUrl)
                    loadTargetUrl(presetUrl)
                }
            }
            chipRow.addView(chip, LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply { marginEnd = dp(6) })
        }
        chipScroll.addView(chipRow)
        root.addView(chipScroll, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ))

        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            visibility = View.GONE
        }
        root.addView(progressBar, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            dp(3)
        ))

        // WebView container
        val webHolder = FrameLayout(this)
        val wv = WebView(this)
        val hasMultiProfile = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)
        val cm = if (hasMultiProfile) {
            runCatching {
                val prof = ProfileStore.getInstance().getOrCreateProfile(GRABBER_PROFILE_NAME)
                WebViewCompat.setProfile(wv, GRABBER_PROFILE_NAME)
                prof.cookieManager
            }.getOrElse { CookieManager.getInstance() }
        } else {
            CookieManager.getInstance()
        }
        cm.setAcceptCookie(true)
        runCatching { cm.setAcceptThirdPartyCookies(wv, true) }
        cookieMgr = cm
        webView = wv

        wv.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            useWideViewPort = true
            loadWithOverviewMode = true
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            val ua = userAgentString
                .replace("; wv)", ")")
                .replace(Regex("\\bVersion/\\d+\\.\\d+\\s+"), "")
            if (ua != userAgentString) {
                userAgentString = ua
            }
        }

        wv.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                recordUrlHost(url)
                if (!url.isNullOrBlank()) {
                    urlInput.setText(url)
                }
                updateCookieCounter()
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                recordUrlHost(url)
                runCatching { cookieMgr?.flush() }
                updateCookieCounter()
            }

            override fun onLoadResource(view: WebView?, url: String?) {
                recordUrlHost(url)
            }

            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                recordUrlHost(request?.url?.toString())
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val target = request?.url ?: return false
                val scheme = target.scheme?.lowercase() ?: return false
                if (scheme == "http" || scheme == "https") {
                    recordUrlHost(target.toString())
                    return false
                }
                return true
            }
        }

        wv.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress in 1..99) {
                    progressBar.visibility = View.VISIBLE
                    progressBar.progress = newProgress
                } else {
                    progressBar.visibility = View.GONE
                }
            }
        }

        webHolder.addView(wv, FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ))
        root.addView(webHolder, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            0,
            1f
        ))

        // Bottom action bar
        val bottomBar = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(10), dp(8), dp(10), dp(10))
            setBackgroundColor(Color.parseColor("#131C31"))
        }

        countBadge = TextView(this).apply {
            text = "Login ke situs tujuan, lalu ketuk 'Pakai Semua Cookie' atau 'Salin JSON'"
            setTextColor(Color.parseColor("#93C5FD"))
            textSize = 11.5f
            setPadding(dp(2), 0, dp(2), dp(6))
        }
        bottomBar.addView(countBadge)

        val actionRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        val clearBtn = Button(this).apply {
            text = "Reset Sesi"
            setTextColor(Color.parseColor("#FCA5A5"))
            textSize = 12f
            isAllCaps = false
            background = pillBg("#2B1C28", 8)
            minHeight = 0
            minimumHeight = 0
            setOnClickListener { clearGrabberData() }
        }
        actionRow.addView(clearBtn, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            dp(40)
        ).apply { marginEnd = dp(8) })

        val copyBtn = Button(this).apply {
            text = "Salin Semua JSON"
            setTextColor(Color.WHITE)
            textSize = 12.5f
            isAllCaps = false
            background = pillBg("#2563EB", 8)
            minHeight = 0
            minimumHeight = 0
            setOnClickListener { handleGrab(closeAfter = false) }
        }
        actionRow.addView(copyBtn, LinearLayout.LayoutParams(0, dp(40), 1f).apply { marginEnd = dp(8) })

        val useBtn = Button(this).apply {
            text = "Pakai Semua Cookie"
            setTextColor(Color.WHITE)
            setTypeface(typeface, Typeface.BOLD)
            textSize = 12.5f
            isAllCaps = false
            background = pillBg("#10B981", 8)
            minHeight = 0
            minimumHeight = 0
            setOnClickListener { handleGrab(closeAfter = true) }
        }
        actionRow.addView(useBtn, LinearLayout.LayoutParams(0, dp(40), 1.15f))

        bottomBar.addView(actionRow)
        root.addView(bottomBar, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ))

        setContentView(root)
        loadTargetUrl(startUrl)
    }

    private fun normalizeUrl(raw: String?): String {
        val t = raw?.trim().orEmpty()
        if (t.isEmpty()) return "https://muse.ai/"
        if (t.startsWith("https://", ignoreCase = true) || t.startsWith("http://", ignoreCase = true)) {
            return t
        }
        return "https://$t"
    }

    private fun navigateToInput() {
        val target = normalizeUrl(urlInput.text?.toString())
        urlInput.setText(target)
        loadTargetUrl(target)
    }

    private fun loadTargetUrl(url: String) {
        recordUrlHost(url)
        webView?.loadUrl(url)
    }

    private fun recordUrlHost(rawUrl: String?) {
        if (rawUrl.isNullOrBlank()) return
        val host = runCatching { Uri.parse(rawUrl).host?.lowercase()?.trimStart('.') }.getOrNull()
        if (host.isNullOrBlank() || !host.contains('.')) return
        visitedHosts.add(host)
        val parts = host.split('.')
        if (parts.size >= 2) {
            val rootDom = "${parts[parts.size - 2]}.${parts[parts.size - 1]}"
            visitedHosts.add(rootDom)
            visitedHosts.add("www.$rootDom")
        }
    }

    private data class CollectedBundle(
        val json: String,
        val cookieCount: Int,
        val domainCount: Int
    )

    private fun collectAllCookies(): CollectedBundle {
        val cm = cookieMgr ?: CookieManager.getInstance()
        runCatching { cm.flush() }
        recordUrlHost(webView?.url)

        val arr = JSONArray()
        val seen = HashSet<String>()
        val domainsWithCookies = HashSet<String>()

        val sortedHosts = visitedHosts.toList().sortedBy { it.length }
        for (host in sortedHosts) {
            val cleanHost = host.trim().trimStart('.').lowercase()
            if (cleanHost.isEmpty()) continue
            val rawHeader = runCatching { cm.getCookie("https://$cleanHost/") }.getOrNull()
            if (rawHeader.isNullOrBlank()) continue

            val parts = cleanHost.split('.')
            val canonicalDomain = if (parts.size >= 2) {
                ".${parts[parts.size - 2]}.${parts[parts.size - 1]}"
            } else {
                cleanHost
            }

            for (segment in rawHeader.split(';')) {
                val s = segment.trim()
                val eq = s.indexOf('=')
                if (eq <= 0) continue
                val name = s.substring(0, eq).trim()
                val value = s.substring(eq + 1).trim()
                if (name.isEmpty()) continue

                val domForSpec = if (name.startsWith("__Host-")) cleanHost else canonicalDomain
                val dedupKey = "$domForSpec|$name|$value"
                if (!seen.add(dedupKey)) continue

                domainsWithCookies.add(domForSpec.trimStart('.'))
                val obj = JSONObject().apply {
                    put("domain", domForSpec)
                    put("name", name)
                    put("value", value)
                    put("path", "/")
                    put("secure", true)
                    put("httpOnly", true)
                    put("sameSite", "Lax")
                }
                arr.put(obj)
            }
        }
        return CollectedBundle(arr.toString(2), arr.length(), domainsWithCookies.size)
    }

    private fun updateCookieCounter() {
        runOnUiThread {
            val bundle = collectAllCookies()
            countBadge.text = if (bundle.cookieCount > 0) {
                "Terdeteksi ${bundle.cookieCount} Cookie (termasuk HttpOnly) dari ${bundle.domainCount} domain"
            } else {
                "Belum ada Cookie tersimpan — silakan login di halaman atas"
            }
        }
    }

    private fun handleGrab(closeAfter: Boolean) {
        val bundle = collectAllCookies()
        if (bundle.cookieCount == 0) {
            Toast.makeText(this, "Belum ada Cookie ditemukan. Silakan buka situs & login terlebih dahulu.", Toast.LENGTH_SHORT).show()
            return
        }
        runCatching {
            val cb = getSystemService(ClipboardManager::class.java)
            cb?.setPrimaryClip(ClipData.newPlainText("MultiMuse Cookies", bundle.json))
        }
        Toast.makeText(
            this,
            "Berhasil mengambil ${bundle.cookieCount} Cookie dari ${bundle.domainCount} domain (disalin ke papan klip)!",
            Toast.LENGTH_SHORT
        ).show()
        updateCookieCounter()
        if (closeAfter) {
            finishWith(bundle.json, bundle.cookieCount, bundle.domainCount, false, null)
        }
    }

    private fun clearGrabberData() {
        val cm = cookieMgr ?: CookieManager.getInstance()
        cm.removeAllCookies {
            runCatching { cm.flush() }
            runCatching { WebStorage.getInstance().deleteAllData() }
            webView?.clearCache(true)
            webView?.clearHistory()
            updateCookieCounter()
            Toast.makeText(this, "Semua Cookie & sesi Browser Mini telah dibersihkan!", Toast.LENGTH_SHORT).show()
            webView?.reload()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        val wv = webView
        if (wv != null && wv.canGoBack()) {
            wv.goBack()
        } else {
            finishWith(null, 0, 0, true, null)
        }
    }

    override fun onDestroy() {
        if (!finished) {
            CookieGrabberBridge.complete(null, 0, 0, true, null)
        }
        runCatching {
            webView?.stopLoading()
            (webView?.parent as? ViewGroup)?.removeView(webView)
            webView?.destroy()
        }
        webView = null
        super.onDestroy()
    }

    private fun finishWith(content: String?, cookieCount: Int, domainCount: Int, cancelled: Boolean, error: String?) {
        if (finished) return
        finished = true
        CookieGrabberBridge.complete(content, cookieCount, domainCount, cancelled, error)
        finish()
    }
}
