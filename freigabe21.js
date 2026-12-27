'use strict';
// A draft, a stale tag or a truncated file must never turn into a download button.
const releaseURL = 'https://github.com/Benny-aka-King/D-SIDE-Durlach/releases';
const version = 'v0.1.0-alpha.21';
const zipName = 'D-SIDE-21-Windows.zip';
const expectedDigest = 'sha256:9b0585a3b957c59a0f595957a6e899d2c986a2b1358b33ac06434b6f49980b3d';
function availableZip(release) {
  if (!release || release.draft !== false || release.tag_name !== version || !Array.isArray(release.assets)) return null;
  const url = releaseURL + '/download/' + version + '/' + zipName;
  const matches = release.assets.filter(file => file?.name === zipName);
  const a = matches[0];
  return matches.length === 1 && a.state === 'uploaded' && a.size === 1104900944 &&
    a.digest === expectedDigest && a.browser_download_url === url ? url : null;
}
async function loadRelease() {
  const hint = document.getElementById('package-info');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch('https://api.github.com/repos/Benny-aka-King/D-SIDE-Durlach/releases/tags/' + version, {
      signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
    });
    if (response.status === 404) return;
    if (!response.ok) throw new Error('status');
    const href = availableZip(await response.json());
    if (!href) {
      hint.textContent = 'Das Windows-Paket konnte nicht bestätigt werden. Der Direktdownload ist deshalb gesperrt.';
      return;
    }
    const button = document.getElementById('windows-zip');
    button.href = href;
    button.hidden = false;
    button.removeAttribute('style');
    const nav = document.getElementById('alpha-nav');
    nav.firstChild.textContent = 'Spielen ';
    const setup = document.getElementById('setup-link');
    setup.textContent = 'Windows-Alpha laden · 1,10 GB ↓';
    setup.href = href;
    hint.textContent = 'Build 21 · ZIP mit Spiel und Startanleitung. Die Prüfsumme steht bei den Systemhinweisen.';
  } catch {
    hint.textContent = 'Der Downloadstatus ist gerade nicht erreichbar. Die Filme und die Bilder sind davon unabhängig.';
  } finally { clearTimeout(timer); }
}
loadRelease();
