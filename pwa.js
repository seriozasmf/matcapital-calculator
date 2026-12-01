"use strict";
const status = document.getElementById("offlineStatus");
const install = document.getElementById("installApp");
const help = document.getElementById("installHelp");
const instructions = document.getElementById("installInstructions");
let deferredPrompt;
help.addEventListener("click", () => {
  instructions.hidden = !instructions.hidden;
  help.setAttribute("aria-expanded", String(!instructions.hidden));
});
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredPrompt = event;
  install.hidden = false;
});
install.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  const prompt = deferredPrompt;
  deferredPrompt = undefined;
  install.hidden = true;
  try { await prompt.prompt(); } catch { instructions.hidden = false; help.setAttribute("aria-expanded", "true"); }
});
window.addEventListener("appinstalled", () => { install.hidden = true; });
if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) {
  help.hidden = true;
  install.hidden = true;
}
if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  const markReady = () => { status.textContent = "Автономный режим готов"; };
  navigator.serviceWorker.register("./sw.js").then(registration => {
    if (registration.active && navigator.serviceWorker.controller) markReady();
    navigator.serviceWorker.ready.then(markReady);
    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      if (worker) worker.addEventListener("statechange", () => {
        if (worker.state === "redundant" && !registration.active) status.textContent = "Не удалось сохранить приложение. Проверьте соединение и обновите страницу.";
      });
    });
  }).catch(() => { status.textContent = "Автономный режим недоступен. Обновите страницу через HTTPS."; });
} else {
  status.textContent = "Для установки откройте приложение по HTTPS-ссылке в браузере.";
}
