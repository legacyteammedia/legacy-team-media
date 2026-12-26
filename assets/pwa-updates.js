/* Legacy Media PWA registration and update notice. */
(() => {
  if (!("serviceWorker" in navigator)) return;
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
  function showUpdateNotice(registration) {
    if (!registration.waiting || !navigator.serviceWorker.controller || document.getElementById("legacy-pwa-update")) return;
    const notice = document.createElement("aside");
    notice.id = "legacy-pwa-update";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    notice.style.cssText = "position:fixed;z-index:10050;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));max-width:min(390px,calc(100vw - 32px));padding:14px 15px;border:1px solid #d8e1ee;border-radius:14px;background:#fff;color:#172033;box-shadow:0 12px 36px rgba(7,23,46,.22);font:600 13px/1.45 Arial,sans-serif;display:flex;align-items:center;gap:12px";
    const message = document.createElement("span");
    message.textContent = "A new version of Legacy Media is ready.";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Update";
    button.style.cssText = "flex:0 0 auto;border:0;border-radius:8px;background:#145de0;color:#fff;padding:10px 13px;font-weight:800;cursor:pointer";
    button.addEventListener("click", () => {
      button.disabled = true;
      button.textContent = "Updating…";
      if (registration.waiting) registration.waiting.postMessage("SKIP_WAITING");
    });
    notice.append(message, button);
    document.body.appendChild(notice);
  }
  navigator.serviceWorker.register("service-worker.js").then(registration => {
    if (registration.waiting) showUpdateNotice(registration);
    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed") showUpdateNotice(registration);
      });
    });
    window.addEventListener("load", () => registration.update().catch(() => {}), { once: true });
  }).catch(() => {});
})();
