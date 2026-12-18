const DEFAULTS = { enabled: true, clearCookies: true };
const ALARM_NAME = "clear-cookies";

async function clearCookies() {
  const s = await browser.storage.local.get({ clearCookies: true });
  if (s.clearCookies === false) return;
  try {
    await browser.browsingData.remove({}, { cookies: true });
  } catch (e) {}
}

browser.runtime.onInstalled.addListener(async () => {
  const current = await browser.storage.local.get(DEFAULTS);
  await browser.storage.local.set({ ...DEFAULTS, ...current });
  await browser.alarms.create(ALARM_NAME, { periodInMinutes: 60 });
  await clearCookies();
});

browser.runtime.onStartup.addListener(async () => {
  await browser.alarms.create(ALARM_NAME, { periodInMinutes: 60 });
  await clearCookies();
});

browser.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) await clearCookies();
});
