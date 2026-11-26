// HomeLedger shot presets: a deterministic starting state per screenshot.
// The site reads ?shot=<name> from the URL; the preset picks the route and
// the month, then the page renders exactly as a visitor would see it.
// The shots are real renders of the site's own code — the mode only fixes
// the starting state so each scene is composed. Shot mode always resets
// to the fixed sample snapshot (edits are ignored).

var HLShots = {
  cover: { route: '#/', month: '2026-11', width: 1280, height: 800 },
  budget: { route: '#/budget', month: '2026-11', width: 1280, height: 800 },
  reports: { route: '#/reports', month: '2026-11', width: 1280, height: 800 },
  phone: { route: '#/', month: '2026-11', width: 390, height: 844 }
};

function hlShotPreset() {
  var params = new URLSearchParams(window.location.search);
  var name = params.get('shot');
  if (!name) return null;
  return HLShots[name] || null;
}
