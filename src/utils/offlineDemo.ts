export const OFFLINE_DEMO_FILENAME = 'CYBERKAVACH_Offline_Demo.html';

/**
 * Generates a self-contained, zero-dependency HTML5 offline version of CYBERKAVACH.
 * Runs strictly in the browser (including directly via file://) with no internet,
 * no external scripts/fonts, and zero data transmission.
 */
export function buildPortableOfflineDemoHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>CYBERKAVACH — Portable Offline Threat Inspector</title>
  <style>
    :root {
      --bg: #f4f7fa;
      --surface: #ffffff;
      --surface-alt: #f8fafc;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --text: #0f172a;
      --muted: #475569;
      --subtle: #64748b;
      --accent: #0f766e;
      --accent-hover: #115e59;
      --accent-soft: #f0fdfa;
      --accent-contrast: #ffffff;
      --danger: #dc2626;
      --warn: #d97706;
      --safe: #047857;
    }
    html[data-theme="dark"] {
      --bg: #070b12;
      --surface: #101827;
      --surface-alt: #0b111c;
      --border: #1e293b;
      --border-strong: #2d3f59;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --subtle: #64748b;
      --accent: #2dd4bf;
      --accent-hover: #5eead4;
      --accent-soft: #0f766e;
      --accent-contrast: #042f2e;
      --danger: #ef4444;
      --warn: #f59e0b;
      --safe: #10b981;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: "DM Sans", "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 16px;
      line-height: 1.55;
      min-height: 100vh;
    }
    .shell {
      max-width: 860px;
      margin: 0 auto;
      padding: 28px 20px 48px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--accent);
      color: var(--accent-contrast);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 15px;
      flex-shrink: 0;
    }
    h1 {
      margin: 0;
      font-size: 1.45rem;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .subtitle {
      margin: 2px 0 0;
      color: var(--muted);
      font-size: 0.85rem;
    }
    .controls-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    select, button.theme-btn {
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      padding: 7px 12px;
      font: inherit;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }
    select:focus-visible, textarea:focus-visible, button:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px;
      margin-bottom: 18px;
      box-shadow: 0 1px 2px rgba(17, 24, 21, 0.03);
    }
    .tabs {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 4px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 12px;
      margin-bottom: 16px;
    }
    .tab-btn {
      background: transparent;
      color: var(--muted);
      border: 0;
      border-radius: 8px;
      padding: 7px 13px;
      font: inherit;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .tab-btn[aria-selected="true"] {
      background: var(--surface);
      color: var(--accent);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    label.field-label {
      display: block;
      font-size: 0.88rem;
      font-weight: 600;
      margin-bottom: 8px;
    }
    textarea {
      width: 100%;
      min-height: 132px;
      padding: 14px;
      border-radius: 12px;
      border: 1px solid var(--border-strong);
      background: var(--surface-alt);
      color: var(--text);
      font: inherit;
      font-size: 0.92rem;
      resize: vertical;
    }
    textarea::placeholder { color: var(--subtle); }
    .privacy-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 12px 0 16px;
      font-size: 0.84rem;
      color: var(--muted);
      cursor: pointer;
    }
    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    button.primary {
      background: var(--accent);
      color: var(--accent-contrast);
      border: 0;
      padding: 10px 18px;
      border-radius: 10px;
      font: inherit;
      font-size: 0.88rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    button.primary:hover { background: var(--accent-hover); }
    button.secondary {
      background: var(--surface-alt);
      color: var(--text);
      border: 1px solid var(--border-strong);
      padding: 9px 14px;
      border-radius: 10px;
      font: inherit;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    button.secondary:hover { border-color: var(--accent); }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    .score-header {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 10px;
    }
    .score-header h2 {
      margin: 0;
      font-size: 1.08rem;
    }
    .score-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-variant-numeric: tabular-nums;
      font-size: 1.45rem;
      font-weight: 700;
    }
    .bar-track {
      width: 100%;
      height: 10px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 16px;
    }
    .bar-fill {
      height: 100%;
      width: 4%;
      background: var(--accent);
      transition: width 180ms ease;
    }
    .redacted-box {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 16px;
      font-size: 0.84rem;
    }
    .redacted-box code {
      display: block;
      margin-top: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--text);
      word-break: break-word;
    }
    ul.signals {
      margin: 0 0 16px;
      padding: 0;
      list-style: none;
      border-top: 1px solid var(--border);
    }
    ul.signals li {
      padding: 10px 0;
      border-bottom: 1px solid var(--border);
    }
    .sig-top {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .sig-detail {
      margin: 4px 0 0;
      font-size: 0.84rem;
      color: var(--muted);
    }
    .sev-high { color: var(--danger); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .sev-med { color: var(--warn); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .sev-low { color: var(--safe); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .advice {
      margin: 0;
      font-size: 0.9rem;
      color: var(--text);
    }
    footer {
      color: var(--subtle);
      font-size: 0.8rem;
      line-height: 1.6;
      border-top: 1px solid var(--border);
      padding-top: 16px;
    }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="shell">
    <header>
      <div class="brand-row">
        <span class="brand-mark" aria-hidden="true">CK</span>
        <div>
          <h1>CYBERKAVACH</h1>
          <p class="subtitle">Portable Offline Threat Inspector · 100% On-Device · Zero Network</p>
        </div>
      </div>
      <div class="controls-top">
        <label for="lang" class="hidden">Warning Language</label>
        <select id="lang" aria-label="Warning language">
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="ta">தமிழ் (Tamil)</option>
          <option value="te">తెలుగు (Telugu)</option>
          <option value="bn">বাংলা (Bengali)</option>
          <option value="mr">मराठी (Marathi)</option>
        </select>
        <button type="button" id="themeToggle" class="theme-btn" aria-pressed="false">Obsidian Dark</button>
      </div>
    </header>

    <main>
      <section class="panel" aria-label="Offline threat input">
        <div class="tabs" role="tablist" aria-label="Inspection channel">
          <button type="button" class="tab-btn" role="tab" data-mode="auto" aria-selected="true">Auto-Detect</button>
          <button type="button" class="tab-btn" role="tab" data-mode="message" aria-selected="false">Scam Message</button>
          <button type="button" class="tab-btn" role="tab" data-mode="url" aria-selected="false">Phishing URL</button>
          <button type="button" class="tab-btn" role="tab" data-mode="qr" aria-selected="false">UPI / QR Payload</button>
        </div>

        <label class="field-label" for="msg">Paste a suspicious SMS, website link, UPI handle, or decoded QR text</label>
        <textarea id="msg" placeholder="e.g. Urgent! Verify your account and share your OTP at http://sbi-kyc-verify-update.xyz/login"></textarea>

        <label class="privacy-row">
          <input type="checkbox" id="redact" checked />
          <span>Automatically mask OTPs, phone numbers, card numbers, PAN, Aadhaar, and emails locally</span>
        </label>

        <div class="btn-row">
          <button type="button" id="scan" class="primary">Analyze Offline</button>
          <button type="button" id="sample" class="secondary">Load Example</button>
          <button type="button" id="clear" class="secondary">Clear</button>
          <button type="button" id="export" class="secondary" disabled>Export Report (.txt)</button>
        </div>
      </section>

      <section class="panel" aria-label="Inspection result">
        <div class="score-header">
          <h2 id="result" aria-live="polite">Awaiting input</h2>
          <span id="scoreNum" class="score-num">0/100</span>
        </div>
        <div class="bar-track" role="progressbar" aria-label="Warning score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="barTrack">
          <div class="bar-fill" id="barFill"></div>
        </div>
        <div id="redactedBox" class="redacted-box hidden"></div>
        <ul id="reasons" class="signals"></ul>
        <p id="advice" class="advice"></p>
      </section>
    </main>

    <footer>
      Portable Offline CYBERKAVACH Demo. Runs strictly inside your browser with zero network requests, no AI transmission, and no external scripts. This heuristic score is a safety indicator, not a guarantee—always verify financial requests independently through official channels.
    </footer>
  </div>

  <script>
    (function () {
      const $ = (id) => document.getElementById(id);
      let activeMode = 'auto';
      let lastReport = null;

      const EXAMPLES = {
        auto: 'Urgent! Your SBI PAN KYC is expiring tonight. Verify at http://sbi-kyc-verify-update.xyz/login and confirm OTP 482910.',
        message: 'Urgent! Act now to verify your SBI account or it will be suspended. Share OTP 482910 at http://sbi-kyc-verify.xyz/login or call +91 9820112233.',
        url: 'http://sbi-kyc-verify-update.xyz/netbanking/login',
        qr: 'upi://pay?pa=cashback.refund99@okaxis&pn=Official%20Refund&am=4999&cu=INR&tn=Scan%20to%20receive%20refund'
      };

      const ADVICE_COPY = {
        en: {
          high: 'Do not click, share OTPs/PINs, or scan QR codes to receive money. Verify independently through an official contact.',
          med: 'Pause before clicking or replying. Confirm the request directly using the official app or helpline printed on your card.',
          low: 'Few local indicators matched, but a low score does not guarantee safety. Always verify unexpected money requests directly.'
        },
        hi: {
          high: 'कृपया OTP, PIN या पासवर्ड साझा न करें और पैसे पाने के लिए QR कोड स्कैन न करें। आधिकारिक संपर्क से पुष्टि करें।',
          med: 'क्लिक या उत्तर देने से पहले रुकें। आधिकारिक ऐप या हेल्पलाइन के माध्यम से पुष्टि करें।',
          low: 'कम स्थानीय संकेत मिले हैं, लेकिन कम स्कोर सुरक्षा की गारंटी नहीं है। हमेशा स्वतंत्र रूप से जांच करें।'
        },
        ta: {
          high: 'OTP, PIN அல்லது கடவுச்சொல்லைப் பகிர வேண்டாம்; பணம் பெற QR குறியீட்டை ஸ்கேன் செய்ய வேண்டாம். அதிகாரப்பூர்வ தொடர்பு மூலம் சரிபார்க்கவும்.',
          med: 'கிளிக் செய்வதற்கு முன் அதிகாரப்பூர்வ செயலி அல்லது உதவி எண்ணில் சரிபார்க்கவும்.',
          low: 'குறைவான அறிகுறிகளே கண்டறியப்பட்டன; ஆனால் குறைந்த மதிப்பெண் முழுப் பாதுகாப்பை உறுதிப்படுத்தாது.'
        },
        te: {
          high: 'OTP, PIN లేదా పాస్‌వర్డ్‌లను పంచుకోవద్దు మరియు డబ్బు స్వీకరించడానికి QR కోడ్ స్కాన్ చేయవద్దు. అధికారిక సంప్రదింపు ద్వారా నిర్ధారించుకోండి.',
          med: 'క్లిక్ చేసే ముందు అధికారిక యాప్ లేదా హెల్ప్‌లైన్ ద్వారా ధృవీకరించండి.',
          low: 'తక్కువ స్థానిక సూచనలు మాత్రమే కనిపించాయి, కానీ తక్కువ స్కోర్ భద్రతకు హామీ ఇవ్వదు.'
        },
        bn: {
          high: 'OTP, PIN বা পাসওয়ার্ড শেয়ার করবেন না এবং টাকা পাওয়ার জন্য QR কোড স্ক্যান করবেন না। অফিসিয়াল নম্বরে যোগাযোগ করে যাচাই করুন।',
          med: 'ক্লিক করার আগে অফিসিয়াল অ্যাপ বা হেল্পলাইনের মাধ্যমে নিশ্চিত হোন।',
          low: 'কম স্থানীয় সংকেত পাওয়া গেছে, তবে কম স্কোর নিরাপত্তার নিশ্চয়তা দেয় না।'
        },
        mr: {
          high: 'OTP, PIN किंवा पासवर्ड शेअर करू नका आणि पैसे मिळवण्यासाठी QR कोड स्कॅन करू नका. अधिकृत संपर्काद्वारे खात्री करा.',
          med: 'क्लिक करण्यापूर्वी अधिकृत अ‍ॅप किंवा हेल्पलाइनवर तपासा.',
          low: 'कमी स्थानिक संकेत आढळले आहेत, परंतु कमी गुण सुरक्षिततेची हमी देत नाहीत.'
        }
      };

      const HIGH_RISK_TLDS = new Set(['xyz', 'top', 'click', 'live', 'tk', 'ml', 'ga', 'cf', 'gq', 'buzz', 'loan', 'work', 'icu', 'vip', 'shop', 'online', 'site', 'cc', 'pw']);
      const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'cutt.ly', 'is.gd', 'shorturl.at', 'ow.ly', 'rebrand.ly']);
      const UPI_HANDLES = new Set(['okaxis', 'okhdfcbank', 'okicici', 'oksbi', 'ybl', 'ibl', 'axl', 'paytm', 'upi', 'apl', 'fbl', 'sbi', 'hdfcbank', 'icici', 'barodampay']);
      const BRANDS = [
        ['sbi', ['sbi.co.in', 'onlinesbi.sbi']],
        ['hdfc', ['hdfcbank.com']],
        ['icici', ['icicibank.com']],
        ['paytm', ['paytm.com']],
        ['phonepe', ['phonepe.com']],
        ['paypal', ['paypal.com']],
        ['amazon', ['amazon.in', 'amazon.com']],
        ['uidai', ['uidai.gov.in']],
        ['incometax', ['incometax.gov.in']]
      ];

      function isStandaloneUpiVpa(raw) {
        const m = raw.trim().match(/^([a-zA-Z0-9._-]{2,64})@([a-zA-Z0-9.-]{2,32})$/);
        if (!m) return false;
        const suffix = m[2].toLowerCase();
        return !suffix.includes('.') && (UPI_HANDLES.has(suffix) || suffix.startsWith('ok'));
      }

      function normalizeLocalDigits(input) {
        const bases = [0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0660, 0x06f0];
        let out = '';
        for (let i = 0; i < input.length; i++) {
          const code = input.charCodeAt(i);
          let mapped = input[i];
          for (let b = 0; b < bases.length; b++) {
            if (code >= bases[b] && code <= bases[b] + 9) {
              mapped = String(code - bases[b]);
              break;
            }
          }
          out += mapped;
        }
        return out;
      }

      function redactPii(text) {
        let out = normalizeLocalDigits(text);
        let count = 0;
        const types = new Set();
        const apply = (re, repl, label) => {
          out = out.replace(re, (m) => {
            if (m.indexOf('[REDACTED_') !== -1) return m;
            count++;
            types.add(label);
            return typeof repl === 'function' ? repl(m) : repl;
          });
        };
        apply(/\\b(otp|code|pin|mpin|tpin|passcode|verification(?:\\s+code)?)\\s*(?:is|:|-)?\\s*(\\d{4,8})\\b/gi, (m) => m.replace(/\\d{4,8}$/, '[REDACTED_OTP]'), 'OTP/PIN');
        apply(/\\b(?:\\d[ -]*?){13,19}\\b/g, '[REDACTED_CARD]', 'Payment Card');
        apply(/\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b/g, '[REDACTED_EMAIL]', 'Email');
        apply(/\\+\\d{1,3}[\\s-]?(?:\\d[\\s-]?){9,11}\\d/g, '[REDACTED_PHONE]', 'Phone');
        apply(/\\b\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}\\b/g, '[REDACTED_ID]', '12-Digit ID');
        apply(/\\b[A-Z]{5}\\d{4}[A-Z]\\b/g, '[REDACTED_PAN]', 'PAN');
        apply(/(\\bpa=)([^&\\s#]+)/gi, (m) => 'pa=[REDACTED_UPI]', 'UPI ID');
        apply(/([a-zA-Z0-9._-]{2,64})@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl|fbl|sbi|hdfcbank|icici|barodampay|kotak)\\b/gi, '[REDACTED_UPI]', 'UPI ID');
        apply(/(?:\\b[6-9]\\d{9}\\b|\\(\\d{3}\\)[\\s-]?\\d{3}[\\s-]?\\d{4})/g, '[REDACTED_PHONE]', 'Phone');
        return { text: out, count, types: Array.from(types) };
      }

      function isDangerousScheme(raw) {
        const compact = raw.replace(/[\\u0000-\\u001F\\u007F\\u200B-\\u200D\\uFEFF\\s]+/g, '').toLowerCase();
        return /^(javascript|data|vbscript|file|intent|blob|ftp|about):/.test(compact);
      }

      function inspectUrl(raw, signals) {
        let score = 0;
        if (isDangerousScheme(raw)) {
          signals.push(['Dangerous non-web URL scheme', 'Non-HTTPS scheme such as javascript:, file:, data:, or intent: can trigger unsafe actions.', 'high', 92]);
          return 92;
        }
        const candidate = /^[a-z]+:\\/\\//i.test(raw) ? raw : 'https://' + raw;
        let parsed;
        try { parsed = new URL(candidate); } catch { return 45; }
        const host = parsed.hostname.toLowerCase();
        const parts = host.split('.');
        const tld = parts.length > 1 ? parts[parts.length - 1] : '';
        if (parsed.protocol === 'http:') {
          score += 20;
          signals.push(['Unencrypted HTTP link', 'Uses plain HTTP without HTTPS encryption.', 'med', 20]);
        }
        if (/^\\d{1,3}(\\.\\d{1,3}){3}$/.test(host)) {
          score += 40;
          signals.push(['Direct IP address host', 'Links directly to an IP address rather than a registered domain.', 'high', 40]);
        }
        if (host.includes('xn--') || /[^\\x00-\\x7F]/.test(raw.split('/')[2] || raw)) {
          score += 42;
          signals.push(['Unicode / Punycode lookalike domain', 'Uses non-ASCII or xn-- encoding often abused to imitate trusted brands.', 'high', 42]);
        }
        if (parsed.username || raw.includes('@')) {
          score += 35;
          signals.push(['Address redirection trick (@)', 'Contains "@" which can disguise the actual destination host.', 'high', 35]);
        }
        if (SHORTENERS.has(parts.slice(-2).join('.'))) {
          score += 25;
          signals.push(['URL shortener masks destination', 'Conceals the true website destination until opened.', 'med', 25]);
        }
        if (HIGH_RISK_TLDS.has(tld)) {
          score += 22;
          signals.push(['High-abuse top-level domain (.' + tld + ')', 'Frequently used for disposable phishing portals.', 'high', 22]);
        }
        const fullLower = (host + parsed.pathname + parsed.search).toLowerCase();
        for (const [brand, officials] of BRANDS) {
          const isOfficial = officials.some((o) => host === o || host.endsWith('.' + o));
          if (!isOfficial && fullLower.includes(brand)) {
            score += 38;
            signals.push(['Possible brand impersonation (' + brand.toUpperCase() + ')', 'Mentions "' + brand + '" on an unofficial host (' + host + ').', 'high', 38]);
            break;
          }
        }
        return score;
      }

      function analyze(text, mode) {
        const signals = [];
        let score = 0;
        const trimmed = text.trim();
        const isVpa = isStandaloneUpiVpa(trimmed);
        const detectedMode = mode !== 'auto'
          ? mode
          : (/^(upi|paytmmp|phonepe|gpay):\\/\\//i.test(trimmed) || isVpa || /^(tel:|smsto:|sms:|wifi:)/i.test(trimmed))
            ? 'qr'
            : (isDangerousScheme(trimmed) || /^(https?:\\/\\/|www\\.)\\S+$/i.test(trimmed) || /^localhost(?::\\d{1,5})?(?:[/?#]\\S*)?$/i.test(trimmed))
              ? 'url'
              : 'message';

        if (detectedMode === 'qr' && (/^(upi|paytmmp|phonepe|gpay):\\/\\/pay/i.test(trimmed) || isVpa)) {
          score += 10;
          const query = trimmed.includes('?') ? (trimmed.split('?')[1] || '') : '';
          const params = new URLSearchParams(query);
          const pa = isVpa ? trimmed : (params.get('pa') || 'Unknown VPA');
          const pn = params.get('pn') || 'Unspecified Payee';
          const am = params.get('am');
          const tn = params.get('tn') || '';
          const combined = (pa + ' ' + pn + ' ' + tn).toLowerCase();
          if (/(refund|cashback|prize|reward|lottery|claim|receive|kyc)/i.test(combined)) {
            score += 65;
            signals.push(['Classic UPI "Receive Money" QR fraud', 'UPI payment requests ALWAYS debit money from your account—never scan a QR or enter your UPI PIN to receive refunds or prizes.', 'high', 65]);
          }
          if (am && parseFloat(am) > 0) {
            const w = parseFloat(am) >= 5000 ? 22 : 12;
            score += w;
            signals.push(['Pre-filled debit amount (INR ' + am + ')', 'Requests an outgoing payment of INR ' + am + '. Verify the recipient inside your bank app before confirming.', w >= 22 ? 'high' : 'med', w]);
          }
          if (/(support|helpdesk|refund|kyc|sbi|hdfc|paytmcare)/i.test(pa)) {
            score += 30;
            signals.push(['Suspicious impersonation VPA handle', 'The UPI handle uses institutional or refund keywords commonly abused by scammers.', 'high', 30]);
          }
        } else if (detectedMode === 'url' || (detectedMode === 'qr' && (isDangerousScheme(trimmed) || /^(https?:\\/\\/|www\\.)/i.test(trimmed)))) {
          score += inspectUrl(trimmed, signals);
        } else {
          const urls = trimmed.match(/(?:https?:\\/\\/|www\\.|file:\\/\\/\\/?|javascript:|data:|vbscript:|intent:\\/\\/|blob:|ftp:\\/\\/|about:)[^\\s<>"]+/gi) || [];
          if (urls.length > 0) {
            score += inspectUrl(urls[0].replace(/[.,;:!?)]+$/, ''), signals);
          }
          const rules = [
            [/\\b(urgent|immediately|act now|final warning|within 24 hours|digital arrest)\\b/i, 'Urgency or pressure tactics', 'Pressures you to act hastily before verifying independently.', 'high', 25],
            [/\\b(otp|password|pin|cvv|anydesk|teamviewer|quicksupport|screen share)\\b/i, 'Credential or remote-control request', 'Mentions OTPs, PINs, passwords, or remote screen-sharing apps.', 'high', 35],
            [/\\b(prize|lottery|reward|cashback|earn daily|guaranteed return)\\b/i, 'Unsolicited reward or easy-income lure', 'Promises unexpected prizes, refunds, or guaranteed daily income.', 'med', 20],
            [/\\b(verify|suspended|blocked|deactivated|kyc|disconnected)\\b/i, 'Account restriction or KYC threat', 'Claims an account or utility will be blocked unless verified.', 'med', 18]
          ];
          for (const [re, title, detail, sev, weight] of rules) {
            if (re.test(trimmed)) {
              score += weight;
              signals.push([title, detail, sev, weight]);
            }
          }
        }

        const finalScore = Math.min(100, Math.max(0, score));
        const level = finalScore >= 65 ? 'Dangerous' : finalScore >= 30 ? 'Suspicious' : 'No Threat Detected';
        return { detectedMode, score: finalScore, level, signals };
      }

      $('themeToggle').addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        $('themeToggle').textContent = isDark ? 'Obsidian Dark' : 'Light Theme';
        $('themeToggle').setAttribute('aria-pressed', String(!isDark));
      });

      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeMode = btn.dataset.mode;
          document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        });
      });

      $('sample').addEventListener('click', () => {
        $('msg').value = EXAMPLES[activeMode] || EXAMPLES.auto;
      });

      $('clear').addEventListener('click', () => {
        $('msg').value = '';
        $('reasons').replaceChildren();
        $('advice').textContent = '';
        $('result').textContent = 'Awaiting input';
        $('scoreNum').textContent = '0/100';
        $('scoreNum').style.color = '';
        $('barFill').style.width = '4%';
        $('barFill').style.background = 'var(--accent)';
        $('barTrack').setAttribute('aria-valuenow', '0');
        $('redactedBox').classList.add('hidden');
        $('export').disabled = true;
        lastReport = null;
      });

      function renderResult() {
        const raw = $('msg').value.trim();
        $('reasons').replaceChildren();
        $('advice').textContent = '';
        $('redactedBox').classList.add('hidden');

        if (!raw) {
          $('result').textContent = 'Enter a message, URL, or QR payload first';
          $('scoreNum').textContent = '0/100';
          $('barFill').style.width = '4%';
          $('export').disabled = true;
          lastReport = null;
          return;
        }

        const shouldRedact = $('redact').checked;
        const redaction = shouldRedact ? redactPii(raw) : { text: raw, count: 0, types: [] };
        const analysis = analyze(raw, activeMode);
        const lang = $('lang').value;
        const adviceSet = ADVICE_COPY[lang] || ADVICE_COPY.en;

        const color = analysis.score >= 65 ? 'var(--danger)' : analysis.score >= 30 ? 'var(--warn)' : 'var(--safe)';
        $('result').textContent = analysis.level + ' (' + analysis.detectedMode.toUpperCase() + ')';
        $('scoreNum').textContent = analysis.score + '/100';
        $('scoreNum').style.color = color;
        $('barFill').style.width = Math.max(4, analysis.score) + '%';
        $('barFill').style.background = color;
        $('barTrack').setAttribute('aria-valuenow', String(analysis.score));

        if (redaction.count > 0) {
          $('redactedBox').classList.remove('hidden');
          $('redactedBox').replaceChildren();
          const strong = document.createElement('strong');
          strong.textContent = 'Privacy Masking Applied (' + redaction.count + ' item' + (redaction.count === 1 ? '' : 's') + ': ' + redaction.types.join(', ') + ')';
          const code = document.createElement('code');
          code.textContent = redaction.text;
          $('redactedBox').append(strong, code);
        }

        if (analysis.signals.length === 0) {
          const li = document.createElement('li');
          li.textContent = 'No heuristic indicators matched.';
          $('reasons').append(li);
        } else {
          for (const [title, detail, sev, weight] of analysis.signals) {
            const li = document.createElement('li');
            const top = document.createElement('div');
            top.className = 'sig-top';
            const tSpan = document.createElement('span');
            tSpan.textContent = title;
            const wSpan = document.createElement('span');
            wSpan.className = sev === 'high' ? 'sev-high' : sev === 'med' ? 'sev-med' : 'sev-low';
            wSpan.textContent = '+' + weight;
            top.append(tSpan, wSpan);
            const p = document.createElement('p');
            p.className = 'sig-detail';
            p.textContent = detail;
            li.append(top, p);
            $('reasons').append(li);
          }
        }

        const adviceText = analysis.score >= 65 ? adviceSet.high : analysis.score >= 30 ? adviceSet.med : adviceSet.low;
        $('advice').textContent = adviceText;
        $('export').disabled = false;
        lastReport = { analysis, redaction, adviceText, analyzedAt: new Date().toISOString() };
      }

      $('scan').addEventListener('click', renderResult);
      $('lang').addEventListener('change', () => { if (lastReport) renderResult(); });

      $('export').addEventListener('click', () => {
        if (!lastReport) return;
        const lines = [
          'CYBERKAVACH — Offline Heuristic Inspection Report',
          'Generated: ' + lastReport.analyzedAt,
          'Channel: ' + lastReport.analysis.detectedMode.toUpperCase(),
          'Warning Score: ' + lastReport.analysis.score + '/100 (' + lastReport.analysis.level + ' risk indicators)',
          'Redacted Input: ' + lastReport.redaction.text,
          '',
          'Matched Indicators:',
          ...(lastReport.analysis.signals.length
            ? lastReport.analysis.signals.map((s) => '- ' + s[0] + ' (+' + s[3] + '): ' + s[1])
            : ['- None']),
          '',
          'Guidance: ' + lastReport.adviceText,
          'Disclaimer: Offline heuristic output only. Always verify financial requests independently.'
        ];
        const blob = new Blob([lines.join('\\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cyberkavach-offline-report.txt';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      });
    })();
  </script>
</body>
</html>
`;
}

export function downloadPortableOfflineDemo(
  filename: string = OFFLINE_DEMO_FILENAME
): { filename: string; html: string; bytes: number } {
  const html = buildPortableOfflineDemoHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return { filename, html, bytes: blob.size };
}
