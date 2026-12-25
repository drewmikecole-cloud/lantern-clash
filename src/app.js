// Full Screen and Add to Home Screen buttons, and offline support.
{
  const $ = (i) => document.getElementById(i), add = $("add"), fs = $("fs"), root = document.documentElement, how = $("how");
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1;
  const app = () => navigator.standalone || matchMedia("(display-mode:fullscreen),(display-mode:standalone)").matches;
  const phone = ios || /Android/.test(navigator.userAgent);
  let ask = null, done = false;
  const steps = ios ? ["Tap the Share button in your browser.", "Tap Add to Home Screen. You may need to scroll down or tap More.", "Tap Add, then open Lantern Clash from its new icon."] : ["Open your browser's menu.", "Tap Add to Home screen or Install app.", "Open Lantern Clash from its new icon."];
  $("steps").innerHTML = steps.map((t) => "<li>" + t + "</li>").join("");
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; });
  addEventListener("appinstalled", () => { done = true; });
  const on = () => document.fullscreenElement || document.webkitFullscreenElement;
  const can = (root.requestFullscreen || root.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const installed = app();
  fs.onclick = async () => {
    fs.blur();
    try {
      if (on()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: "hide" });
        await screen.orientation.lock("landscape");
      }
    } catch (e) {} // Desktops and some phones do not allow the landscape lock.
  };
  setInterval(() => {
    fs.hidden = !can || installed || LC.editing || LC.help || !(["title", "menu"].includes(LC.scene) || LC.s.paused);
    fs.textContent = on() ? "Exit Full Screen" : "Full Screen";
  }, 200);
  setInterval(() => { add.hidden = done || LC.editing || LC.help || installed || app() && !on() || !(ask || phone) || !["title", "menu"].includes(LC.scene); }, 250);
  add.onclick = () => { add.blur(); if (ask) { ask.prompt(); ask = null; } else how.hidden = false; };
  $("ok").onclick = () => { how.hidden = true; };
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
