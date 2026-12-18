const STRONG_REJECT = [
  /reject all/i, /reject non[\s-]?essential/i, /decline all/i, /refuse all/i,
  /deny all/i, /do not accept/i, /only (essential|necessary|required|strictly necessary)/i,
  /essential cookies only/i, /necessary cookies only/i, /accept only essential/i,
  /continue without accepting/i, /use essential only/i, /allow essential only/i,
  /alle ablehnen/i, /nur (notwendige|essenzielle|erforderliche)/i,
  /tout refuser/i, /refuser tout/i, /refuser tous/i, /uniquement les cookies essentiels/i, /cookies essentiels uniquement/i,
  /rechazar todas/i, /rechazar todas las/i, /solo (cookies )?esenciales/i,
  /rifiuta tutti/i, /solo (i )?cookie essenziali/i, /rifiuta/i,
  /rejeitar tudo/i, /rejeitar todos/i, /apenas (cookies )?essenciais/i,
  /alles weigeren/i, /alleen (noodzakelijke|essentiële)/i,
  /odrzuć wszystkie/i, /odrzuc wszystkie/i, /tylko (niezbędne|wymagane)/i,
  /avvisa alla/i, /avvis alle/i, /endast nödvändiga/i, /bara nödvändiga/i,
  /afvis alle/i, /afvis alle cookies/i, /kun nødvendige/i,
  /hylkää kaikki/i, /vain välttämättömät/i,
  /odmítnout vše/i, /odmitnout vse/i, /pouze nezbytné/i,
  /összes elutasítása/i, /csak a szükségesek/i,
  /tümünü reddet/i, /yalnızca gerekli/i, /sadece gerekli/i,
  /respinge toate/i, /doar (cele )?esențiale/i,
  /ne pas accepter/i, /refuser tous les cookies/i
];

const WEAK_REJECT = [
  /no thanks/i, /opt out/i, /learn more/i === null ? /^$/ : /learn more/i
];

const REJECT_SELECTORS = [
  "#onetrust-reject-all-handler",
  ".cc-btn.cc-deny",
  ".cc-reject",
  "#CybotCookiebotDialogBodyButtonDecline",
  ".qc-cmp2-summary-buttons button:first-child",
  "#reject-cookies",
  ".js-cookie-reject",
  ".reject-cookies",
  "[data-testid='cookie-banner-reject']",
  "button[name='reject']"
];

let observer = null;
let timer = null;
let enabled = true;

function isVisible(el) {
  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

function textOf(el) {
  return (
    (el.innerText || "") + " " +
    (el.value || "") + " " +
    (el.getAttribute("aria-label") || "")
  ).trim();
}

function findRejectButton() {
  for (const sel of REJECT_SELECTORS) {
    const el = document.querySelector(sel);
    if (el && isVisible(el)) return el;
  }
  const candidates = document.querySelectorAll(
    "button, a, [role='button'], input[type='submit'], input[type='button']"
  );
  let weak = null;
  for (const el of candidates) {
    if (!isVisible(el)) continue;
    const t = textOf(el);
    if (!t) continue;
    if (STRONG_REJECT.some((p) => p.test(t))) return el;
    if (!weak && WEAK_REJECT.some((p) => p.test(t))) weak = el;
  }
  return weak;
}

async function bumpCount() {
  try {
    const s = await browser.storage.session.get("rejectedCount");
    await browser.storage.session.set({ rejectedCount: (s.rejectedCount || 0) + 1 });
  } catch (e) {
    const s = await browser.storage.local.get("rejectedCount");
    await browser.storage.local.set({ rejectedCount: (s.rejectedCount || 0) + 1 });
  }
}

function scheduleScan() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    if (!enabled) return;
    const btn = findRejectButton();
    if (btn) {
      btn.click();
      bumpCount();
    }
  }, 250);
}

function start() {
  scheduleScan();
  if (!observer) {
    observer = new MutationObserver(scheduleScan);
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "aria-hidden"] });
  }
}

function stop() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

async function init() {
  try {
    const s = await browser.storage.local.get({ enabled: true });
    enabled = s.enabled !== false;
  } catch (e) {
    enabled = true;
  }
  if (enabled) start();
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.enabled) {
      enabled = changes.enabled.newValue !== false;
      if (enabled) start();
      else stop();
    }
  });
}

init();
