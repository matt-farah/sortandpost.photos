/* Title-bar theme controls, footer season, and the Download page's OS pick.
   window.SP comes from the boot script in _includes/head.html. */
(function () {
  "use strict";
  var SP = window.SP;
  if (!SP) return;
  var root = document.documentElement;

  var THEME_ICONS = { system: "brightness_auto", light: "light_mode", dark: "dark_mode" };
  var THEME_NEXT = { system: "light", light: "dark", dark: "system" };
  var SEASON_ICONS = { auto: "event_repeat", spring: "local_florist", summer: "wb_sunny", fall: "eco", winter: "ac_unit" };
  var SEASON_LABELS = { auto: "Auto", spring: "Spring", summer: "Summer", fall: "Fall", winter: "Winter" };

  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }

  var themeBtn = document.getElementById("sp-theme-toggle");
  var menu = document.getElementById("sp-season-menu");
  var menuBtn = menu && menu.querySelector("button[aria-haspopup]");
  var panel = document.getElementById("sp-season-panel");
  var swatches = panel ? panel.querySelectorAll(".sp-swatch") : [];

  function render() {
    var t = SP.theme(), choice = SP.season(), s = root.getAttribute("data-season");
    if (themeBtn) {
      themeBtn.firstElementChild.textContent = THEME_ICONS[t];
      var label = "Theme: " + t;
      themeBtn.setAttribute("aria-label", label);
      themeBtn.title = label;
    }
    if (menuBtn) {
      menuBtn.firstElementChild.textContent = SEASON_ICONS[choice];
      menuBtn.title = "Season: " + SEASON_LABELS[choice];
    }
    for (var i = 0; i < swatches.length; i++) {
      swatches[i].setAttribute("aria-checked", String(swatches[i].getAttribute("data-season") === choice));
    }
    var foot = document.querySelector(".sp-footer-season");
    if (foot) {
      foot.firstElementChild.textContent = SEASON_ICONS[s];
      foot.lastElementChild.textContent = SEASON_LABELS[s];
    }
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue("--sp-bg").trim();
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      save("sp-theme", THEME_NEXT[SP.theme()]);
      SP.apply();
      render();
    });
  }

  function openMenu(open) {
    if (!panel) return;
    panel.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      var on = panel.querySelector('[aria-checked="true"]') || swatches[0];
      on.focus();
    }
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { openMenu(panel.hidden); });
    for (var i = 0; i < swatches.length; i++) {
      swatches[i].addEventListener("click", function () {
        save("sp-season", this.getAttribute("data-season"));
        SP.apply();
        render();
        openMenu(false);
        menuBtn.focus();
      });
    }
    panel.addEventListener("keydown", function (e) {
      var list = Array.prototype.slice.call(swatches), i = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { list[(i + 1) % list.length].focus(); e.preventDefault(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { list[(i - 1 + list.length) % list.length].focus(); e.preventDefault(); }
    });
  }
  document.addEventListener("click", function (e) {
    if (menu && panel && !panel.hidden && !menu.contains(e.target)) openMenu(false);
    var nav = document.querySelector(".sp-mobilenav[open]");
    if (nav && !nav.contains(e.target)) nav.open = false;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (panel && !panel.hidden) { openMenu(false); menuBtn.focus(); }
    var nav = document.querySelector(".sp-mobilenav[open]");
    if (nav) { nav.open = false; nav.querySelector("summary").focus(); }
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", render);
  window.addEventListener("storage", function (e) {  // another tab changed it
    if (e.key === "sp-theme" || e.key === "sp-season") { SP.apply(); render(); }
  });
  render();

  /* Download page: highlight the visitor's OS and point the top button at it. */
  var rec = document.getElementById("sp-recommended");
  if (rec) {
    var ua = navigator.userAgent, plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    var os = /Mac|iPhone|iPad/i.test(plat + ua) ? "macos" : /Win/i.test(plat + ua) ? "windows" : /Linux|X11/i.test(plat + ua) && !/Android/i.test(ua) ? "linux" : null;
    if (/iPhone|iPad|Android/i.test(ua)) os = null;  // desktop app only
    var card = os && document.getElementById("dl-" + os);
    if (card) {
      card.classList.add("sp-card-recommended");
      var pick = function (arch) {
        var links = card.querySelectorAll("a[data-file]"), a = links[0];
        if (arch) for (var j = 0; j < links.length; j++) if (links[j].getAttribute("data-arch") === arch) a = links[j];
        var btn = rec.querySelector("a");
        btn.href = a.href;
        btn.querySelector("[data-os-label]").textContent = card.getAttribute("data-os-name") + " · " + a.getAttribute("data-label");
        rec.hidden = false;
      };
      if (os === "linux" && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
        navigator.userAgentData.getHighEntropyValues(["architecture"]).then(function (v) {
          pick(v.architecture === "arm" ? "aarch64" : "x86_64");
        }, function () { pick(null); });
      } else {
        pick(/aarch64|arm64/i.test(ua) ? "aarch64" : null);
      }
    }
  }
})();
