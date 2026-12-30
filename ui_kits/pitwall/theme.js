/* Apexline appearance. window.PW_THEME
   Two independent choices, both saved in "pw-settings":
     theme:     "system" | "light" | "dark"
     highlight: "magenta" | "blue" | "purple" | "orange"
   This file only stamps data-mode / data-highlight / data-reduce-motion on
   <html>; every color lives in tokens/colors.css. Live racing always shows dark,
   so the video reads well. */
(function () {
  const THEME_OPTIONS = [
    { value: "system", label: "System" },
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ];
  const HIGHLIGHT_OPTIONS = [
    { value: "magenta", label: "Magenta" },
    { value: "blue", label: "Blue" },
    { value: "purple", label: "Purple" },
    { value: "orange", label: "Orange" },
  ];
  // Older saved themes bundled a highlight with a dark surface.
  const LEGACY_THEMES = {
    purple: { theme: "dark", highlight: "purple" },
    ember: { theme: "dark", highlight: "orange" },
  };
  const systemDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  let current = { theme: "dark", highlight: "magenta", reduceMotion: false };
  let liveScreen = false;

  function isOption(options, value) {
    return options.some((option) => option.value === value);
  }

  function normalizeAppearance(settings) {
    const saved = settings || {};
    const legacy = LEGACY_THEMES[saved.theme] || {};
    const theme = legacy.theme || saved.theme;
    const highlight = saved.highlight || legacy.highlight;
    return {
      theme: isOption(THEME_OPTIONS, theme) ? theme : "dark",
      highlight: isOption(HIGHLIGHT_OPTIONS, highlight) ? highlight : "magenta",
      reduceMotion: Boolean(saved.reduceMotion),
    };
  }

  function resolvedMode() {
    if (liveScreen || current.theme === "dark") return "dark";
    if (current.theme === "light") return "light";
    return systemDark && !systemDark.matches ? "light" : "dark";
  }

  function stamp() {
    const root = document.documentElement;
    root.dataset.mode = resolvedMode();
    root.dataset.highlight = current.highlight;
    root.dataset.reduceMotion = String(current.reduceMotion);
  }

  function applyAppearance(settings) {
    current = normalizeAppearance(settings);
    stamp();
    return current;
  }

  function setLiveScreen(isLive) {
    liveScreen = Boolean(isLive);
    stamp();
  }

  function savedSettings() {
    try {
      return JSON.parse(localStorage.getItem("pw-settings") || "{}");
    } catch {
      return {};
    }
  }

  if (systemDark && systemDark.addEventListener) systemDark.addEventListener("change", stamp);
  window.PW_THEME = { THEME_OPTIONS, HIGHLIGHT_OPTIONS, normalizeAppearance, applyAppearance, setLiveScreen };
  applyAppearance(savedSettings());
})();
