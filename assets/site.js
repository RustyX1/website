(function () {
  "use strict";

  var REPO = "mouradbenabdallah/rustyteX";
  var DEFAULT_VERSION = "3.1.5";
  var STORAGE_KEY = "rustytex-theme";
  var root = document.documentElement;

  /* ---------- Theme switch ---------- */
  function currentTheme() {
    var attr = root.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") {
      return attr;
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function syncThemeSwitch() {
    var btn = document.getElementById("theme-switch");
    if (!btn) {
      return;
    }
    var isDark = currentTheme() === "dark";
    btn.setAttribute("aria-checked", String(isDark));
    btn.setAttribute("aria-label", isDark ? "Use light theme" : "Use dark theme");
  }

  function setTheme(next) {
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {
      /* Storage may be blocked in private mode. */
    }
    syncThemeSwitch();
  }

  var switchBtn = document.getElementById("theme-switch");
  if (switchBtn) {
    syncThemeSwitch();
    switchBtn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onSchemeChange = function () {
      if (!root.getAttribute("data-theme")) {
        syncThemeSwitch();
      }
    };
    if (mq.addEventListener) {
      mq.addEventListener("change", onSchemeChange);
    }
  }

  /* ---------- Tabs with URL sync ---------- */
  var tabList = document.querySelector('[role="tablist"]');
  if (tabList) {
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });

    function activateTab(index, updateUrl, moveFocus) {
      tabs.forEach(function (tab, i) {
        var active = i === index;
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("tabindex", active ? "0" : "-1");
        if (panels[i]) {
          panels[i].hidden = !active;
        }
      });
      if (moveFocus) {
        tabs[index].focus();
      }
      if (updateUrl && window.history && window.history.replaceState) {
        var view = tabs[index].getAttribute("data-view");
        var url = new URL(window.location.href);
        url.searchParams.set("view", view);
        window.history.replaceState(null, "", url.toString());
      }
    }

    var initialView = new URLSearchParams(window.location.search).get("view");
    var startIndex = 0;
    if (initialView) {
      tabs.forEach(function (tab, i) {
        if (tab.getAttribute("data-view") === initialView) {
          startIndex = i;
        }
      });
    }
    activateTab(startIndex, false, false);

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        activateTab(i, true, false);
      });
      tab.addEventListener("keydown", function (event) {
        var next = -1;
        if (event.key === "ArrowRight") {
          next = (i + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          next = (i - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          next = 0;
        } else if (event.key === "End") {
          next = tabs.length - 1;
        }
        if (next >= 0) {
          event.preventDefault();
          activateTab(next, true, true);
        }
      });
    });
  }

  /* ---------- Copy CLI commands ---------- */
  var liveRegion = document.getElementById("copy-live");
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    var defaultLabel = btn.textContent;
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-copy-target");
      var codeEl = targetId ? document.getElementById(targetId) : null;
      var text = btn.getAttribute("data-copy") || (codeEl ? codeEl.textContent : "");
      if (!text) {
        return;
      }
      var done = function () {
        btn.textContent = "Copied";
        if (liveRegion) {
          liveRegion.textContent = "Command copied to clipboard.";
        }
        window.setTimeout(function () {
          btn.textContent = defaultLabel;
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          btn.textContent = "Select text";
          window.setTimeout(function () {
            btn.textContent = defaultLabel;
          }, 1600);
        });
      }
    });
  });

  /* ---------- OS detection & silent latest release check ---------- */
  function assetNames(version) {
    return {
      windows: "rustyteX-" + version + "-windows-x64-setup.exe",
      winPortable: "rustyteX-" + version + "-windows-x64-portable.zip",
      deb: "rustytex_" + version + "_amd64.deb",
      rpm: "rustytex-" + version + "-1.x86_64.rpm",
      arch: "rustytex-bin-" + version + "-1-x86_64.pkg.tar.zst",
      linuxPortable: "rustyteX-" + version + "-linux-x64-portable.tar.xz",
      macos: "rustyteX-" + version + "-macos.dmg",
      sums: "SHA256SUMS.txt"
    };
  }

  function assetUrls(version) {
    var base = "https://github.com/" + REPO + "/releases/download/v" + version + "/";
    var names = assetNames(version);
    return {
      windows: base + names.windows,
      winPortable: base + names.winPortable,
      deb: base + names.deb,
      rpm: base + names.rpm,
      arch: base + names.arch,
      linuxPortable: base + names.linuxPortable,
      macos: base + names.macos,
      sums: base + names.sums,
      release: "https://github.com/" + REPO + "/releases/tag/v" + version
    };
  }

  function formatMiB(bytes) {
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function detectPlatform() {
    var ua = (navigator.userAgent || "").toLowerCase();
    if (ua.indexOf("android") >= 0 || ua.indexOf("iphone") >= 0 || ua.indexOf("ipad") >= 0) {
      return "other";
    }
    if (ua.indexOf("win") >= 0) {
      return "windows";
    }
    if (ua.indexOf("mac") >= 0) {
      return "macos";
    }
    if (ua.indexOf("ubuntu") >= 0 || ua.indexOf("debian") >= 0 || ua.indexOf("linux mint") >= 0) {
      return "deb";
    }
    if (ua.indexOf("fedora") >= 0 || ua.indexOf("rhel") >= 0) {
      return "rpm";
    }
    if (ua.indexOf("arch") >= 0 || ua.indexOf("manjaro") >= 0) {
      return "arch";
    }
    if (ua.indexOf("linux") >= 0) {
      return "linux";
    }
    return "other";
  }

  function applyRelease(version, assets) {
    var names = assetNames(version);
    var urls = assetUrls(version);
    var platform = detectPlatform();
    var primaryBtns = document.querySelectorAll("[data-primary-download]");
    var heroNote = document.getElementById("hero-os-note");

    primaryBtns.forEach(function (el) {
      if (platform === "windows") {
        el.setAttribute("href", urls.windows);
        el.textContent = "Download for Windows (Setup .exe)";
      } else if (platform === "macos") {
        el.setAttribute("href", urls.macos);
        el.textContent = "Download for macOS (.dmg, experimental)";
      } else if (platform === "deb") {
        el.setAttribute("href", urls.deb);
        el.textContent = "Download for Ubuntu / Debian (.deb)";
      } else if (platform === "rpm") {
        el.setAttribute("href", urls.rpm);
        el.textContent = "Download for Fedora (.rpm)";
      } else if (platform === "arch") {
        el.setAttribute("href", urls.arch);
        el.textContent = "Download for Arch (.pkg.tar.zst)";
      } else if (platform === "linux") {
        el.setAttribute("href", "#download");
        el.textContent = "Choose Linux package";
      } else {
        el.setAttribute("href", "#download");
        el.textContent = "Downloads for Windows, Linux & macOS";
      }
    });

    if (heroNote && platform === "other") {
      heroNote.textContent = "Installers are built for Windows, Linux, and macOS (Apple Silicon). Build from source on other systems.";
    }

    document.querySelectorAll("[data-version-text]").forEach(function (el) {
      el.textContent = "v" + version;
    });

    document.querySelectorAll("[data-asset-link]").forEach(function (el) {
      var key = el.getAttribute("data-asset-link");
      if (urls[key]) {
        el.setAttribute("href", urls[key]);
      }
    });

    if (Array.isArray(assets)) {
      var sizeByName = {};
      assets.forEach(function (asset) {
        if (asset && asset.name && typeof asset.size === "number") {
          sizeByName[asset.name] = asset.size;
        }
      });
      document.querySelectorAll("[data-asset-size]").forEach(function (el) {
        var key = el.getAttribute("data-asset-size");
        var filename = names[key];
        if (filename && typeof sizeByName[filename] === "number") {
          el.textContent = formatMiB(sizeByName[filename]);
        }
      });
    }
  }

  function parseSemver(tag) {
    var clean = String(tag || "").replace(/^v/, "");
    if (!/^\d+\.\d+\.\d+$/.test(clean)) {
      return null;
    }
    return clean.split(".").map(Number);
  }

  function isNewer(candidate, baseline) {
    var a = parseSemver(candidate);
    var b = parseSemver(baseline);
    if (!a || !b) {
      return false;
    }
    for (var i = 0; i < 3; i += 1) {
      if (a[i] > b[i]) {
        return true;
      }
      if (a[i] < b[i]) {
        return false;
      }
    }
    return false;
  }

  applyRelease(DEFAULT_VERSION, null);

  /* Silent check for a newer stable GitHub Release; never surfaces errors if blocked or offline. */
  if (window.fetch) {
    fetch("https://api.github.com/repos/" + REPO + "/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (data && data.tag_name && !data.prerelease && !data.draft) {
          var clean = String(data.tag_name).replace(/^v/, "");
          if (isNewer(clean, DEFAULT_VERSION)) {
            applyRelease(clean, data.assets);
          }
        }
      })
      .catch(function () {
        /* Keep baked-in release links. */
      });
  }
})();
