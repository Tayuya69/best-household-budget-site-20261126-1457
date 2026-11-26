// HomeLedger boot: apply the shot preset (if any), render the first page,
// and signal readiness. In shot mode the fixed sample snapshot is used:
// local edits are cleared first so every screenshot is deterministic.

(function () {
  var preset = hlShotPreset();
  if (preset) {
    hlResetEdits();
    HLState.month = preset.month;
    if (window.location.hash !== preset.route) {
      window.location.hash = preset.route;
    }
  }
  hlRender();
  // Let the canvas charts paint, then tell the screenshot runner the
  // view is ready. requestAnimationFrame fires after the first paint.
  function ready() {
    window.__shotReady = true;
  }
  if (window.requestAnimationFrame) {
    window.requestAnimationFrame(function () {
      setTimeout(ready, 60);
    });
  } else {
    setTimeout(ready, 100);
  }
})();
