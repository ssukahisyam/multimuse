import Foundation
import UIKit
import WebKit

final class CookieGrabberViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, UITextFieldDelegate {
  private static let grabberUuid = UUID(uuidString: "00000000-0000-4000-8000-00000000c00c")!
  private static let safariUa =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
  private static let presets: [(String, String)] = [
    ("Muse", "https://muse.ai/"),
    ("Meta", "https://accountscenter.meta.com/"),
    ("Hark", "https://app.hark.com/"),
    ("Doubao", "https://www.doubao.com/"),
    ("ChatGPT", "https://chatgpt.com/"),
    ("Claude", "https://claude.ai/"),
    ("Gemini", "https://gemini.google.com/"),
  ]

  private let initialUrl: String
  private let onFinish: (String?, Int, Int, Bool, String?) -> Void
  private var dataStore: WKWebsiteDataStore!
  private var webView: WKWebView!
  private let urlField = UITextField()
  private let statusLabel = UILabel()
  private var handled = false

  init(initialUrl: String, onFinish: @escaping (String?, Int, Int, Bool, String?) -> Void) {
    self.initialUrl = initialUrl
    self.onFinish = onFinish
    super.init(nibName: nil, bundle: nil)
    modalPresentationStyle = .fullScreen
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("init(coder:) has not been implemented")
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = UIColor(red: 0.043, green: 0.067, blue: 0.125, alpha: 1.0)
    if #available(iOS 17.0, *) {
      dataStore = WKWebsiteDataStore(forIdentifier: Self.grabberUuid)
    } else {
      dataStore = WKWebsiteDataStore.default()
    }
    setupUi()
    let start = normalizeUrl(initialUrl)
    urlField.text = start
    loadUrlString(start)
  }

  private func setupUi() {
    let topBar = UIView()
    topBar.backgroundColor = UIColor(red: 0.075, green: 0.11, blue: 0.192, alpha: 1.0)
    topBar.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(topBar)

    let closeBtn = UIButton(type: .system)
    closeBtn.setTitle("Tutup", for: .normal)
    closeBtn.setTitleColor(.white, for: .normal)
    closeBtn.titleLabel?.font = .systemFont(ofSize: 13, weight: .semibold)
    closeBtn.backgroundColor = UIColor(red: 0.16, green: 0.22, blue: 0.34, alpha: 1.0)
    closeBtn.layer.cornerRadius = 8
    closeBtn.translatesAutoresizingMaskIntoConstraints = false
    closeBtn.addTarget(self, action: #selector(handleClose), for: .touchUpInside)
    topBar.addSubview(closeBtn)

    urlField.backgroundColor = UIColor(red: 0.03, green: 0.05, blue: 0.10, alpha: 1.0)
    urlField.textColor = .white
    urlField.font = .systemFont(ofSize: 13)
    urlField.layer.cornerRadius = 8
    urlField.autocapitalizationType = .none
    urlField.autocorrectionType = .no
    urlField.keyboardType = .URL
    urlField.returnKeyType = .go
    urlField.delegate = self
    urlField.leftView = UIView(frame: CGRect(x: 0, y: 0, width: 10, height: 1))
    urlField.leftViewMode = .always
    urlField.translatesAutoresizingMaskIntoConstraints = false
    topBar.addSubview(urlField)

    let goBtn = UIButton(type: .system)
    goBtn.setTitle("Buka", for: .normal)
    goBtn.setTitleColor(.white, for: .normal)
    goBtn.titleLabel?.font = .systemFont(ofSize: 13, weight: .semibold)
    goBtn.backgroundColor = UIColor(red: 0.145, green: 0.388, blue: 0.922, alpha: 1.0)
    goBtn.layer.cornerRadius = 8
    goBtn.translatesAutoresizingMaskIntoConstraints = false
    goBtn.addTarget(self, action: #selector(handleGo), for: .touchUpInside)
    topBar.addSubview(goBtn)

    let chipScroll = UIScrollView()
    chipScroll.showsHorizontalScrollIndicator = false
    chipScroll.translatesAutoresizingMaskIntoConstraints = false
    topBar.addSubview(chipScroll)

    let chipStack = UIStackView()
    chipStack.axis = .horizontal
    chipStack.spacing = 6
    chipStack.translatesAutoresizingMaskIntoConstraints = false
    chipScroll.addSubview(chipStack)

    for (idx, item) in Self.presets.enumerated() {
      let btn = UIButton(type: .system)
      btn.setTitle("  \(item.0)  ", for: .normal)
      btn.setTitleColor(UIColor(white: 0.86, alpha: 1.0), for: .normal)
      btn.titleLabel?.font = .systemFont(ofSize: 12, weight: .medium)
      btn.backgroundColor = UIColor(red: 0.118, green: 0.16, blue: 0.23, alpha: 1.0)
      btn.layer.cornerRadius = 12
      btn.tag = idx
      btn.addTarget(self, action: #selector(handlePresetTap(_:)), for: .touchUpInside)
      chipStack.addArrangedSubview(btn)
    }

    let cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = dataStore
    cfg.preferences.javaScriptCanOpenWindowsAutomatically = true
    webView = WKWebView(frame: .zero, configuration: cfg)
    webView.navigationDelegate = self
    webView.uiDelegate = self
    webView.customUserAgent = Self.safariUa
    webView.allowsBackForwardNavigationGestures = true
    webView.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(webView)

    let bottomBar = UIView()
    bottomBar.backgroundColor = UIColor(red: 0.075, green: 0.11, blue: 0.192, alpha: 1.0)
    bottomBar.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(bottomBar)

    statusLabel.text = "Login ke situs tujuan, lalu ketuk 'Pakai Semua Cookie' atau 'Salin JSON'"
    statusLabel.textColor = UIColor(red: 0.576, green: 0.773, blue: 0.992, alpha: 1.0)
    statusLabel.font = .systemFont(ofSize: 11.5)
    statusLabel.numberOfLines = 1
    statusLabel.translatesAutoresizingMaskIntoConstraints = false
    bottomBar.addSubview(statusLabel)

    let resetBtn = UIButton(type: .system)
    resetBtn.setTitle("Reset", for: .normal)
    resetBtn.setTitleColor(UIColor(red: 0.988, green: 0.647, blue: 0.647, alpha: 1.0), for: .normal)
    resetBtn.titleLabel?.font = .systemFont(ofSize: 12.5, weight: .semibold)
    resetBtn.backgroundColor = UIColor(red: 0.17, green: 0.11, blue: 0.16, alpha: 1.0)
    resetBtn.layer.cornerRadius = 8
    resetBtn.addTarget(self, action: #selector(handleReset), for: .touchUpInside)

    let copyBtn = UIButton(type: .system)
    copyBtn.setTitle("Salin Semua JSON", for: .normal)
    copyBtn.setTitleColor(.white, for: .normal)
    copyBtn.titleLabel?.font = .systemFont(ofSize: 12.5, weight: .semibold)
    copyBtn.backgroundColor = UIColor(red: 0.145, green: 0.388, blue: 0.922, alpha: 1.0)
    copyBtn.layer.cornerRadius = 8
    copyBtn.addTarget(self, action: #selector(handleCopyOnly), for: .touchUpInside)

    let useBtn = UIButton(type: .system)
    useBtn.setTitle("Pakai Semua Cookie", for: .normal)
    useBtn.setTitleColor(.white, for: .normal)
    useBtn.titleLabel?.font = .systemFont(ofSize: 12.5, weight: .bold)
    useBtn.backgroundColor = UIColor(red: 0.063, green: 0.725, blue: 0.506, alpha: 1.0)
    useBtn.layer.cornerRadius = 8
    useBtn.addTarget(self, action: #selector(handleUseCookies), for: .touchUpInside)

    let btnStack = UIStackView(arrangedSubviews: [resetBtn, copyBtn, useBtn])
    btnStack.axis = .horizontal
    btnStack.spacing = 8
    btnStack.distribution = .fillProportionally
    btnStack.translatesAutoresizingMaskIntoConstraints = false
    bottomBar.addSubview(btnStack)

    NSLayoutConstraint.activate([
      topBar.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
      topBar.leadingAnchor.constraint(equalTo: view.leadingAnchor),
      topBar.trailingAnchor.constraint(equalTo: view.trailingAnchor),

      closeBtn.topAnchor.constraint(equalTo: topBar.topAnchor, constant: 8),
      closeBtn.leadingAnchor.constraint(equalTo: topBar.leadingAnchor, constant: 10),
      closeBtn.widthAnchor.constraint(equalToConstant: 58),
      closeBtn.heightAnchor.constraint(equalToConstant: 36),

      goBtn.centerYAnchor.constraint(equalTo: closeBtn.centerYAnchor),
      goBtn.trailingAnchor.constraint(equalTo: topBar.trailingAnchor, constant: -10),
      goBtn.widthAnchor.constraint(equalToConstant: 56),
      goBtn.heightAnchor.constraint(equalToConstant: 36),

      urlField.centerYAnchor.constraint(equalTo: closeBtn.centerYAnchor),
      urlField.leadingAnchor.constraint(equalTo: closeBtn.trailingAnchor, constant: 8),
      urlField.trailingAnchor.constraint(equalTo: goBtn.leadingAnchor, constant: -8),
      urlField.heightAnchor.constraint(equalToConstant: 36),

      chipScroll.topAnchor.constraint(equalTo: closeBtn.bottomAnchor, constant: 8),
      chipScroll.leadingAnchor.constraint(equalTo: topBar.leadingAnchor, constant: 10),
      chipScroll.trailingAnchor.constraint(equalTo: topBar.trailingAnchor, constant: -10),
      chipScroll.heightAnchor.constraint(equalToConstant: 30),
      chipScroll.bottomAnchor.constraint(equalTo: topBar.bottomAnchor, constant: -8),

      chipStack.topAnchor.constraint(equalTo: chipScroll.topAnchor),
      chipStack.bottomAnchor.constraint(equalTo: chipScroll.bottomAnchor),
      chipStack.leadingAnchor.constraint(equalTo: chipScroll.leadingAnchor),
      chipStack.trailingAnchor.constraint(equalTo: chipScroll.trailingAnchor),
      chipStack.heightAnchor.constraint(equalTo: chipScroll.heightAnchor),

      bottomBar.leadingAnchor.constraint(equalTo: view.leadingAnchor),
      bottomBar.trailingAnchor.constraint(equalTo: view.trailingAnchor),
      bottomBar.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),

      statusLabel.topAnchor.constraint(equalTo: bottomBar.topAnchor, constant: 8),
      statusLabel.leadingAnchor.constraint(equalTo: bottomBar.leadingAnchor, constant: 12),
      statusLabel.trailingAnchor.constraint(equalTo: bottomBar.trailingAnchor, constant: -12),

      btnStack.topAnchor.constraint(equalTo: statusLabel.bottomAnchor, constant: 6),
      btnStack.leadingAnchor.constraint(equalTo: bottomBar.leadingAnchor, constant: 10),
      btnStack.trailingAnchor.constraint(equalTo: bottomBar.trailingAnchor, constant: -10),
      btnStack.heightAnchor.constraint(equalToConstant: 40),
      btnStack.bottomAnchor.constraint(equalTo: bottomBar.bottomAnchor, constant: -10),

      webView.topAnchor.constraint(equalTo: topBar.bottomAnchor),
      webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
      webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
      webView.bottomAnchor.constraint(equalTo: bottomBar.topAnchor),
    ])
  }

  private func normalizeUrl(_ raw: String) -> String {
    let t = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    if t.isEmpty { return "https://muse.ai/" }
    if t.lowercased().hasPrefix("https://") || t.lowercased().hasPrefix("http://") {
      return t
    }
    return "https://" + t
  }

  private func loadUrlString(_ raw: String) {
    let norm = normalizeUrl(raw)
    urlField.text = norm
    if let u = URL(string: norm) {
      webView.load(URLRequest(url: u))
    }
  }

  func textFieldShouldReturn(_ textField: UITextField) -> Bool {
    textField.resignFirstResponder()
    loadUrlString(textField.text ?? "")
    return true
  }

  @objc private func handleGo() {
    urlField.resignFirstResponder()
    loadUrlString(urlField.text ?? "")
  }

  @objc private func handlePresetTap(_ sender: UIButton) {
    let idx = sender.tag
    guard idx >= 0 && idx < Self.presets.count else { return }
    loadUrlString(Self.presets[idx].1)
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    if let cur = webView.url?.absoluteString, !cur.isEmpty {
      urlField.text = cur
    }
    refreshCountLabel()
  }

  func webView(
    _ webView: WKWebView,
    createWebViewWith configuration: WKWebViewConfiguration,
    for navigationAction: WKNavigationAction,
    windowFeatures: WKWindowFeatures
  ) -> WKWebView? {
    if navigationAction.targetFrame == nil {
      webView.load(navigationAction.request)
    }
    return nil
  }

  private func exportAllCookies(completion: @escaping (String, Int, Int) -> Void) {
    dataStore.httpCookieStore.getAllCookies { cookies in
      let now = Date()
      var arr: [[String: Any]] = []
      var domains = Set<String>()
      for c in cookies {
        if let exp = c.expiresDate, exp <= now { continue }
        let dom = c.domain
        let bare = dom.trimmingCharacters(in: CharacterSet(charactersIn: ".")).lowercased()
        if !bare.isEmpty { domains.insert(bare) }
        var obj: [String: Any] = [
          "domain": dom,
          "name": c.name,
          "value": c.value,
          "path": c.path.isEmpty ? "/" : c.path,
          "secure": c.isSecure,
          "httpOnly": c.isHTTPOnly,
          "hostOnly": !dom.hasPrefix("."),
          "sameSite": "Lax",
        ]
        if let exp = c.expiresDate {
          obj["expirationDate"] = Int64(exp.timeIntervalSince1970)
        }
        arr.append(obj)
      }
      let jsonStr: String
      if let data = try? JSONSerialization.data(withJSONObject: arr, options: [.prettyPrinted]),
         let s = String(data: data, encoding: .utf8) {
        jsonStr = s
      } else {
        jsonStr = "[]"
      }
      DispatchQueue.main.async {
        completion(jsonStr, arr.count, domains.count)
      }
    }
  }

  private func refreshCountLabel() {
    exportAllCookies { [weak self] _, count, doms in
      guard let self = self else { return }
      if count > 0 {
        self.statusLabel.text = "Terdeteksi \(count) Cookie (termasuk HttpOnly) dari \(doms) domain"
      } else {
        self.statusLabel.text = "Belum ada Cookie tersimpan — silakan login di halaman atas"
      }
    }
  }

  @objc private func handleCopyOnly() {
    exportAllCookies { [weak self] json, count, doms in
      guard let self = self else { return }
      guard count > 0 else {
        self.statusLabel.text = "Belum ada Cookie ditemukan. Buka situs & login terlebih dahulu."
        return
      }
      UIPasteboard.general.string = json
      self.statusLabel.text = "✅ \(count) Cookie dari \(doms) domain disalin ke papan klip!"
    }
  }

  @objc private func handleUseCookies() {
    exportAllCookies { [weak self] json, count, doms in
      guard let self = self else { return }
      guard count > 0 else {
        self.statusLabel.text = "Belum ada Cookie ditemukan. Buka situs & login terlebih dahulu."
        return
      }
      UIPasteboard.general.string = json
      self.finish(content: json, cookieCount: count, domainCount: doms, cancelled: false, error: nil)
    }
  }

  @objc private func handleReset() {
    let types = WKWebsiteDataStore.allWebsiteDataTypes()
    dataStore.removeData(ofTypes: types, modifiedSince: Date(timeIntervalSince1970: 0)) { [weak self] in
      DispatchQueue.main.async {
        self?.statusLabel.text = "Semua Cookie & sesi Browser Mini telah dibersihkan!"
        self?.webView.reload()
      }
    }
  }

  @objc private func handleClose() {
    finish(content: nil, cookieCount: 0, domainCount: 0, cancelled: true, error: nil)
  }

  private func finish(content: String?, cookieCount: Int, domainCount: Int, cancelled: Bool, error: String?) {
    guard !handled else { return }
    handled = true
    dismiss(animated: true) { [onFinish] in
      onFinish(content, cookieCount, domainCount, cancelled, error)
    }
  }
}
