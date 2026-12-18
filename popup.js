const enabledEl = document.getElementById("enabled");
const clearEl = document.getElementById("clearCookies");
const clearNowEl = document.getElementById("clearNow");
const countEl = document.getElementById("count");

async function refresh() {
  const s = await browser.storage.local.get({ enabled: true, clearCookies: true });
  enabledEl.checked = s.enabled !== false;
  clearEl.checked = s.clearCookies !== false;
  try {
    const sess = await browser.storage.session.get("rejectedCount");
    countEl.textContent = String(sess.rejectedCount || 0);
  } catch (e) {
    const loc = await browser.storage.local.get("rejectedCount");
    countEl.textContent = String(loc.rejectedCount || 0);
  }
}

enabledEl.addEventListener("change", async () => {
  await browser.storage.local.set({ enabled: enabledEl.checked });
});

clearEl.addEventListener("change", async () => {
  await browser.storage.local.set({ clearCookies: clearEl.checked });
});

clearNowEl.addEventListener("click", async () => {
  await browser.browsingData.remove({}, { cookies: true });
  clearNowEl.textContent = "Cookies cleared";
  setTimeout(() => {
    clearNowEl.textContent = "Clear cookies now";
  }, 1500);
});

refresh();
