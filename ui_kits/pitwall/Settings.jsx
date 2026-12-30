/* Apexline Settings. window.PW.Settings
   One page: the list on the left jumps to a section and follows the scroll. */
(function () {
  const { Btn, IconBtn, Seg, SelectBox, Switch, Who, TeamLogo, Empty } = window.PW.ui;
  const AI_MODEL_STORAGE = "pw-ai-model";
  const SYNC_STORAGE_KEY = "pw-sync-settings";
  const DEFAULT_WORLD_SYNC_TARGET = 36;
  const DEFAULT_AI_MODEL = "codex:gpt-6-sol";
  const PROFILE_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
  const PROFILE_NAME_PERSIST_DELAY_MS = 300;

  function createProfilePersistence(persist, timers = { setTimeout, clearTimeout }) {
    let nameTimer = null;
    let nameDraft = null;
    function writeNameDraft() {
      if (nameDraft == null) return;
      const name = nameDraft;
      nameDraft = null;
      nameTimer = null;
      persist({ name });
    }
    return {
      scheduleName(name) {
        nameDraft = String(name || "");
        if (nameTimer != null) timers.clearTimeout(nameTimer);
        nameTimer = timers.setTimeout(writeNameDraft, PROFILE_NAME_PERSIST_DELAY_MS);
      },
      persistNow(patch) {
        persist(patch);
      },
      flush() {
        if (nameTimer == null) return;
        timers.clearTimeout(nameTimer);
        writeNameDraft();
      },
    };
  }
  function normalizeSavedAiModel(value) {
    let saved = value === "grok:grok-4.5" ? "grok:grok-4.6" : value;
    if (/^codex:gpt-5\.(?:5|6)(?:-|$)/.test(saved)) saved = DEFAULT_AI_MODEL;
    return /^(codex|grok):[a-z0-9][a-z0-9.-]*$/.test(saved) ? saved : "";
  }
  const VIDEO_QUALITY_OPTIONS = [
    { value: "max", label: "Max" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ];
  const { THEME_OPTIONS, HIGHLIGHT_OPTIONS, normalizeAppearance, applyAppearance } = window.PW_THEME;
  let requestedSection = "";

  const STYLE_ID = "pw-set-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
    el.textContent = `
    .set { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 16px; align-items: start; }
    .set__nav { position: sticky; top: 0; display: flex; flex-direction: column; gap: 2px; }
    .set__nav .ax-item { color: var(--text-2); }
    .set__nav .ax-item[data-on="true"] { background: var(--surface-card); color: var(--text-1); font-weight: 500; }
    .set__col { display: flex; flex-direction: column; gap: 16px; min-width: 0; max-width: 980px; }
    .set__col > section { padding: 22px 24px 14px; scroll-margin-top: 12px; }
    .set__col > section > h2 { margin-bottom: 8px; font-size: 18px; letter-spacing: -0.01em; }
    .set-row { display: flex; align-items: center; gap: 24px; min-height: 66px; padding: 10px 0; }
    .set-row + .set-row, .set-form + .set-row, .set-row + .set-form { border-top: 1px solid var(--line-1); }
    .set-row > div:first-child, .set-row__text { flex: 1; min-width: 0; }
    .set-row > .ax-field { flex: 1; }
    .set-row__text b { display: block; font-weight: 500; }
    .set-row__text .ax-cap { display: block; margin-top: 2px; text-wrap: pretty; }
    .set-form { display: flex; align-items: flex-end; gap: 12px; padding: 14px 0; }
    .set-form .ax-field { flex: 1; }
    .set-note { margin: 4px 0 10px !important; }
    .provider__logo { display: grid; place-items: center; width: 34px; height: 34px; margin-right: -10px; border-radius: 9px; background: var(--surface-raised); flex: none; }
    .provider__logo svg { width: 19px; height: 19px; fill: currentColor; }
    .set-avatar { display: grid; place-items: center; width: 48px; height: 48px; overflow: hidden; border-radius: 50%; background: var(--surface-raised); font-weight: 600; flex: none; }
    .set-avatar img { width: 100%; height: 100%; object-fit: cover; }
    .set-code { font: 500 16px/1 var(--font-mono); letter-spacing: 0.04em; user-select: all; }
    .fav-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px; padding-bottom: 8px; }
    .fav-rank { display: flex; align-items: center; gap: 12px; min-height: 54px; }
    .fav-rank + .fav-rank { border-top: 1px solid var(--line-1); }
    .fav-rank > .ax-who { flex: 1; min-width: 0; }
    .fav-rank__ctrls { display: flex; }
    .fav-grid .ax-select { margin-top: 12px; }
    .set-swatches { display: flex; gap: 12px; }
    .set-swatches button { width: 26px; height: 26px; padding: 0; border: 0; border-radius: 50%; background: var(--swatch); cursor: pointer; }
    .set-swatches button[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--surface-card), 0 0 0 5px var(--text-1); }
    @media (max-width: 1000px) { .set { grid-template-columns: minmax(0, 1fr); } .set__nav { display: none; } .fav-grid { grid-template-columns: minmax(0, 1fr); } }
    `;
  }

  const SECTIONS = [
    { id: "ai", label: "AI" },
    { id: "favorites", label: "Favorites" },
    { id: "friends", label: "Friends" },
    { id: "account", label: "F1 TV and profile" },
    { id: "appearance", label: "Appearance" },
    { id: "layouts", label: "Live racing" },
    { id: "notifications", label: "Notifications" },
    { id: "updates", label: "Updates" },
    { id: "privacy", label: "Privacy" },
  ];
  const HIGHLIGHT_SWATCHES = { magenta: "var(--highlight-magenta)", blue: "var(--highlight-blue)", purple: "var(--highlight-purple)", orange: "var(--highlight-orange)" };
  const DEFAULT_PREFS = {
    theme: "dark",
    highlight: "magenta",
    reduceMotion: false,
    defaultPreset: "Intelligent",
    rememberLayout: true,
    telemetryDefault: true,
    videoQuality: "medium",
    f1LiveLatency: DEFAULT_WORLD_SYNC_TARGET,
    notifications: {
      lightsOut: true,
    },
  };

  function clampSyncLatency(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(8, Math.min(90, Math.round(number * 10) / 10)) : DEFAULT_WORLD_SYNC_TARGET;
  }

  function adjustDependentSyncTargets(targets, delta) {
    const next = { ...(targets || {}) };
    Object.keys(next).forEach((key) => {
      if (key !== "WORLD") next[key] = clampSyncLatency(Number(next[key]) + delta);
    });
    return next;
  }

  function updateWorldSyncPreference(value) {
    const worldTarget = clampSyncLatency(value);
    try {
      const saved = JSON.parse(localStorage.getItem(SYNC_STORAGE_KEY) || "{}");
      const targets = saved.targets && typeof saved.targets === "object" ? saved.targets : {};
      const previousWorld = clampSyncLatency(saved.worldTarget == null ? targets.WORLD : saved.worldTarget);
      const shiftedTargets = adjustDependentSyncTargets(targets, worldTarget - previousWorld);
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify({
        ...saved,
        worldTarget,
        targets: { ...shiftedTargets, WORLD: worldTarget },
      }));
    } catch {
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify({ worldTarget, targets: { WORLD: worldTarget } }));
    }
  }

  function ProviderLogo({ provider }) {
    if (provider === "grok") {
      return (
        <span className="provider__logo provider__logo--grok" aria-hidden="true">
          <svg viewBox="0 0 841.89 595.28" focusable="false">
            <path d="m557.09 211.99 8.31 326.37h66.56l8.32-445.18zM640.28 56.91H538.72L379.35 284.53l50.78 72.52zM201.61 538.36h101.56l50.79-72.52-50.79-72.53zM201.61 211.99l228.52 326.37h101.56L303.17 211.99z" />
          </svg>
        </span>
      );
    }
    return (
      <span className={"provider__logo provider__logo--" + provider} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z" />
        </svg>
      </span>
    );
  }

  function initialsOf(name) {
    return String(name || "").trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "–";
  }

  function Row({ title, note, children, lead }) {
    return <div className="set-row">{lead}<div className="set-row__text"><b>{title}</b>{note && <span className="ax-cap">{note}</span>}</div>{children}</div>;
  }

  function Section({ id, title, children }) {
    return <section className="ax-card" id={`settings-${id}`} data-section={id}><h2>{title}</h2>{children}</section>;
  }

  function Field({ label, ...rest }) {
    return <label className="ax-field"><span className="ax-cap">{label}</span><input className="ax-input" {...rest} /></label>;
  }

  function RankList({ items, onMove, onRemove, empty }) {
    if (!items.length) return <Empty>{empty}</Empty>;
    return items.map((item, index) => (
      <div className="fav-rank" key={item.key}>
        <span className="ax-list__n">{index + 1}</span>
        {item.body}
        <span className="fav-rank__ctrls">
          <IconBtn icon="arrowUp" label={`Move ${item.name} up`} disabled={index === 0} onClick={() => onMove(index, -1)} />
          <IconBtn icon="arrowDown" label={`Move ${item.name} down`} disabled={index === items.length - 1} onClick={() => onMove(index, 1)} />
          <IconBtn icon="close" label={`Remove ${item.name}`} onClick={() => onRemove(item.key)} />
        </span>
      </div>
    ));
  }

  // Marks the section in view, and opens at the one another screen asked for.
  function useSections() {
    const [active, setActive] = React.useState(requestedSection || "ai");
    const rootRef = React.useRef(null);
    const jump = (id, behavior = "smooth") => {
      setActive(id);
      rootRef.current?.querySelector(`[data-section="${id}"]`)?.scrollIntoView({ behavior: document.documentElement.dataset.reduceMotion === "true" ? "auto" : behavior, block: "start" });
    };
    React.useEffect(() => {
      if (requestedSection) jump(requestedSection, "auto");
      requestedSection = "";
      const seen = new Map();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => seen.set(entry.target.dataset.section, entry.isIntersecting));
        const first = SECTIONS.find((section) => seen.get(section.id));
        if (first) setActive(first.id);
      }, { rootMargin: "-90px 0px -55% 0px" });
      rootRef.current?.querySelectorAll("[data-section]").forEach((node) => observer.observe(node));
      return () => observer.disconnect();
    }, []);
    return { active, jump, rootRef };
  }

  function Settings() {
    const { data: D, profile, updateProfile, refreshConnections } = window.PW.usePitWall();
    const { active, jump, rootRef } = useSections();
    const [model, setModel] = React.useState(() => normalizeSavedAiModel(localStorage.getItem(AI_MODEL_STORAGE)) || DEFAULT_AI_MODEL);
    const [userName, setUserName] = React.useState(profile.name || "");
    const [profileImageUrl, setProfileImageUrl] = React.useState(profile.profileImageUrl || "");
    const [profileImageMessage, setProfileImageMessage] = React.useState("");
    const [favDrivers, setFavDrivers] = React.useState(profile.favoriteDrivers || []);
    const [favTeams, setFavTeams] = React.useState(profile.favoriteTeams || []);
    const profileImageInputRef = React.useRef(null);
    const updateProfileRef = React.useRef(updateProfile);
    updateProfileRef.current = updateProfile;
    const profilePersistenceRef = React.useRef(null);
    if (!profilePersistenceRef.current) {
      profilePersistenceRef.current = createProfilePersistence((patch) => updateProfileRef.current(patch));
    }
    function normalizePresetName(name) {
      return name === "Driver Focus" ? "Intelligent" : name;
    }
    function normalizeVideoQualitySetting(value) {
      return VIDEO_QUALITY_OPTIONS.some((option) => option.value === value) ? value : DEFAULT_PREFS.videoQuality;
    }

    const [appPrefs, setAppPrefs] = React.useState(() => {
      try {
        const stored = JSON.parse(localStorage.getItem("pw-settings") || "{}");
        const saved = { ...DEFAULT_PREFS, ...stored, ...normalizeAppearance(stored) };
        const videoQuality = normalizeVideoQualitySetting(profile.videoQuality || saved.videoQuality);
        return { ...saved, defaultPreset: normalizePresetName(saved.defaultPreset), videoQuality, f1LiveLatency: clampSyncLatency(saved.f1LiveLatency) };
      }
      catch { return DEFAULT_PREFS; }
    });
    const [oauthStatus, setOauthStatus] = React.useState({ codexConnected: false, grokConnected: false });
    const aiModelOptions = [
      ...(oauthStatus.codexModels || []).map((entry) => ({ value: `codex:${entry.id}`, label: entry.label })),
      ...(oauthStatus.grokModels || []).map((entry) => ({ value: `grok:${entry.id}`, label: entry.label })),
    ];
    const [oauthBusy, setOauthBusy] = React.useState("");
    const [oauthCode, setOauthCode] = React.useState("");
    const [oauthCodeBusy, setOauthCodeBusy] = React.useState(false);
    const [keyStatus, setKeyStatus] = React.useState("");
    const [f1Email, setF1Email] = React.useState("");
    const [f1Password, setF1Password] = React.useState("");
    const [f1Status, setF1Status] = React.useState({ authenticated: false, cookieCount: 0 });
    const [f1Busy, setF1Busy] = React.useState(false);
    const [f1Message, setF1Message] = React.useState("");
    const [socialIdentity, setSocialIdentity] = React.useState(null);
    const [socialFriends, setSocialFriends] = React.useState([]);
    const [friendCodeInput, setFriendCodeInput] = React.useState("");
    const [friendStatus, setFriendStatus] = React.useState("Share it to watch together.");
    const [updateStatus, setUpdateStatus] = React.useState({ status: "idle", currentVersion: "", update: null, message: "" });
    const [updateBusy, setUpdateBusy] = React.useState(false);
    const [f1LiveLatencyDraft, setF1LiveLatencyDraft] = React.useState(() => String(appPrefs.f1LiveLatency));
    const [modelPrefReady, setModelPrefReady] = React.useState(false);
    const [usageStatsEnabled, setUsageStatsEnabled] = React.useState(true);

    React.useEffect(() => {
      let active = true;
      (async () => {
        try {
          const saved = normalizeSavedAiModel(await window.pitwall?.ai?.preferredModel?.get?.());
          if (active && saved) setModel(saved);
        } catch {}
        if (active) setModelPrefReady(true);
      })();
      return () => { active = false; };
    }, []);

    React.useEffect(() => {
      localStorage.setItem("pw-settings", JSON.stringify(appPrefs));
      applyAppearance(appPrefs);
    }, [appPrefs]);

    React.useEffect(() => {
      if (!modelPrefReady) return;
      localStorage.setItem(AI_MODEL_STORAGE, model);
      window.pitwall?.ai?.preferredModel?.set?.(model).catch(() => {});
    }, [model, modelPrefReady]);

    React.useEffect(() => {
      setUserName(profile.name || "");
    }, [profile.name]);

    React.useEffect(() => {
      setProfileImageUrl(profile.profileImageUrl || "");
    }, [profile.profileImageUrl]);

    React.useEffect(() => {
      setFavDrivers(profile.favoriteDrivers || []);
    }, [(profile.favoriteDrivers || []).join("|")]);

    React.useEffect(() => {
      setFavTeams(profile.favoriteTeams || []);
    }, [(profile.favoriteTeams || []).join("|")]);

    React.useEffect(() => {
      setF1LiveLatencyDraft(String(appPrefs.f1LiveLatency));
    }, [appPrefs.f1LiveLatency]);

    React.useEffect(() => () => {
      profilePersistenceRef.current.flush();
    }, []);

    React.useEffect(() => {
      if (!profile.videoQuality) return;
      setAppPrefs((prefs) => {
        const videoQuality = normalizeVideoQualitySetting(profile.videoQuality);
        return prefs.videoQuality === videoQuality ? prefs : { ...prefs, videoQuality };
      });
    }, [profile.videoQuality]);

    React.useEffect(() => {
      let cancelled = false;
      async function loadSocial() {
        if (!window.pitwall?.social?.bootstrap) return;
        try {
          const identity = await window.pitwall.social.bootstrap({ profile });
          if (cancelled) return;
          setSocialIdentity(identity);
          setFriendStatus(identity?.offline ? "Friends are offline right now. Your code still works later." : "Share it to watch together.");
          const list = await window.pitwall.social.friends({ userId: identity.userId }).catch(() => null);
          if (!cancelled && Array.isArray(list?.friends)) setSocialFriends(list.friends);
        } catch (error) {
          if (!cancelled) setFriendStatus(error?.message || "Friends didn’t load. Try Refresh.");
        }
      }
      loadSocial();
      return () => { cancelled = true; };
    }, [profile.name, profile.profileImageUrl]);

    function setPref(key, value) {
      if (key === "videoQuality") profilePersistenceRef.current.persistNow({ videoQuality: value });
      setAppPrefs((prefs) => ({ ...prefs, [key]: value }));
    }

    function commitF1LiveLatency(value) {
      const nextValue = clampSyncLatency(value);
      updateWorldSyncPreference(nextValue);
      setF1LiveLatencyDraft(String(nextValue));
      setAppPrefs((prefs) => ({ ...prefs, f1LiveLatency: nextValue }));
    }

    async function refreshFriends() {
      if (!socialIdentity?.userId || !window.pitwall?.social?.friends) return;
      try {
        const list = await window.pitwall.social.friends({ userId: socialIdentity.userId });
        setSocialFriends(Array.isArray(list?.friends) ? list.friends : []);
        setFriendStatus("Friends are up to date.");
      } catch (error) {
        setFriendStatus(error?.message || "Could not refresh friends.");
      }
    }

    async function addFriendByCode() {
      const friendCode = friendCodeInput.trim().toUpperCase();
      if (!friendCode || !window.pitwall?.social?.addFriend) return;
      try {
        const result = await window.pitwall.social.addFriend({ userId: socialIdentity?.userId, friendCode });
        setFriendStatus(result?.message || (result?.ok ? "Friend added." : "Friend request unavailable."));
        setFriendCodeInput("");
        refreshFriends();
      } catch (error) {
        setFriendStatus(error?.message || "Could not add friend.");
      }
    }

    function setNotification(key, value) {
      setAppPrefs((prefs) => ({ ...prefs, notifications: { ...prefs.notifications, [key]: value } }));
    }

    function selectProfileImage(event) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      if (!/^image\//i.test(file.type || "")) {
        setProfileImageMessage("Choose a PNG, JPG, GIF, WebP, or SVG image.");
        return;
      }
      if (file.size > PROFILE_IMAGE_MAX_BYTES) {
        setProfileImageMessage("Choose an image under 2 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const nextProfileImageUrl = String(reader.result || "");
        setProfileImageUrl(nextProfileImageUrl);
        profilePersistenceRef.current.persistNow({ profileImageUrl: nextProfileImageUrl });
        setProfileImageMessage("Photo updated.");
      };
      reader.onerror = () => setProfileImageMessage("Could not read that image.");
      reader.readAsDataURL(file);
    }

    function keyStore() {
      if (window.pitwall && window.pitwall.keys) return window.pitwall.keys;
      return {
        get: async (provider) => localStorage.getItem("pw-key-" + provider) || "",
        set: async (provider, value) => { localStorage.setItem("pw-key-" + provider, value); return true; },
        delete: async (provider) => { localStorage.removeItem("pw-key-" + provider); return true; },
      };
    }

    function aiAuth() {
      return window.pitwall?.ai || null;
    }

    function providerLabel(provider) {
      if (provider === "codex") return "ChatGPT";
      if (provider === "grok") return "Grok";
      return "AI provider";
    }

    function f1TvAuth() {
      return window.pitwall && window.pitwall.f1tv ? window.pitwall.f1tv : null;
    }

    function f1TvLoginMessage(status) {
      if (status.playbackTokenExpired) return "Your F1 TV sign-in has expired. Sign in again to play streams.";
      if (status.subscriptionActive === false) return "F1 TV is signed in, but the subscription is not active for playback. Activate it, then sign in again.";
      if (status.authenticated) return "Signed in and ready to stream.";
      if (/subscription is not active|inactive|entitlement|rights/i.test(String(status.credentialError || ""))) return `F1 TV subscription is not active: ${status.credentialError}`;
      if (status.credentialError) return `F1 TV email/password sign-in did not return a playback token: ${status.credentialError}`;
      if (status.browserSession) return "Browser signed in. The playback token is still missing, so use email/password sign-in for streams.";
      return "The sign-in window closed before F1 TV finished. Try again.";
    }

    function updateApi() {
      return window.pitwall?.updates || null;
    }

    async function checkForUpdates() {
      const updates = updateApi();
      if (!updates?.check) {
        setUpdateStatus({ status: "unavailable", currentVersion: "", update: null, message: "Updates only work in the installed app." });
        return;
      }
      setUpdateBusy(true);
      try {
        const status = await updates.check();
        setUpdateStatus(status || { status: "unavailable", currentVersion: "", update: null, message: "The update check gave no answer. Try again." });
      } catch {
        setUpdateStatus({ status: "error", currentVersion: "", update: null, message: "Couldn’t check for updates. Check your connection." });
      } finally {
        setUpdateBusy(false);
      }
    }

    async function installUpdateAndRestart() {
      const url = updateStatus.update?.url;
      if (!url) return;
      setUpdateBusy(true);
      setUpdateStatus((current) => ({ ...current, installError: "", message: "Downloading. Apexline restarts when it’s ready." }));
      try {
        await updateApi()?.install?.(url);
        setUpdateStatus((current) => ({ ...current, message: "Installing, then restarting." }));
      } catch (error) {
        setUpdateStatus((current) => ({ ...current, installError: error?.message || "Could not install the update." }));
        setUpdateBusy(false);
      }
    }

    React.useEffect(() => {
      let mounted = true;
      aiAuth()?.authStatus?.()
        .then((status) => mounted && setOauthStatus(status || { codexConnected: false, grokConnected: false }))
        .catch(() => {});
      return () => { mounted = false; };
    }, []);

    React.useEffect(() => {
      let mounted = true;
      keyStore().get("f1tv-email").then((email) => {
        if (mounted && email) setF1Email(email);
      }).catch(() => {});
      const auth = f1TvAuth();
      if (auth) {
        auth.status().then((status) => {
          if (mounted) setF1Status(status);
        }).catch(() => {});
      }
      return () => { mounted = false; };
    }, []);

    React.useEffect(() => {
      checkForUpdates();
    }, []);

    React.useEffect(() => {
      let mounted = true;
      window.pitwall?.usageStats?.get?.()
        .then((status) => mounted && setUsageStatsEnabled(status?.enabled !== false))
        .catch(() => {});
      return () => { mounted = false; };
    }, []);

    async function changeUsageStats(enabled) {
      setUsageStatsEnabled(enabled);
      try {
        const status = await window.pitwall?.usageStats?.set?.(enabled);
        if (status) setUsageStatsEnabled(status.enabled !== false);
      } catch {}
    }

    async function connectOAuthProvider(provider) {
      const auth = aiAuth();
      if (!auth?.authStart) {
        setKeyStatus("Connecting an AI only works in the desktop app.");
        return;
      }
      setOauthBusy(provider);
      setOauthCode("");
      setKeyStatus(`Opening ${providerLabel(provider)} sign-in in your browser.`);
      try {
        const status = await auth.authStart(provider);
        setOauthStatus(status || { codexConnected: false, grokConnected: false });
        setOauthCode("");
        setKeyStatus(`${providerLabel(provider)} connected`);
        refreshConnections();
        setTimeout(() => setKeyStatus(""), 1800);
      } catch (error) {
        setKeyStatus(error.message || `Could not connect ${providerLabel(provider)}`);
      } finally {
        setOauthBusy("");
        setOauthCodeBusy(false);
      }
    }

    async function submitOAuthCode(provider) {
      const auth = aiAuth();
      if (!auth?.authSubmitCode) {
        setKeyStatus("Codes only work in the desktop app.");
        return;
      }
      const code = oauthCode.trim();
      if (!code) {
        setKeyStatus("Paste the code from the browser first.");
        return;
      }
      setOauthCodeBusy(true);
      setKeyStatus(`Submitting ${providerLabel(provider)} code.`);
      try {
        await auth.authSubmitCode(provider, code);
        setKeyStatus("Code accepted. Finishing sign-in.");
      } catch (error) {
        setKeyStatus(error.message || `Could not submit ${providerLabel(provider)} code`);
        setOauthCodeBusy(false);
      }
    }

    async function disconnectOAuthProvider(provider) {
      const auth = aiAuth();
      if (!auth?.authDisconnect) {
        setOauthStatus((current) => ({ ...current, [`${provider}Connected`]: false }));
        return;
      }
      setOauthBusy(provider);
      try {
        const status = await auth.authDisconnect(provider);
        setOauthStatus(status || { codexConnected: false, grokConnected: false });
        setKeyStatus(`${providerLabel(provider)} disconnected`);
        refreshConnections();
        setTimeout(() => setKeyStatus(""), 1800);
      } catch {
        setKeyStatus(`Could not disconnect ${providerLabel(provider)}`);
      } finally {
        setOauthBusy("");
      }
    }

    async function signInF1Tv(mode) {
      const auth = f1TvAuth();
      if (!auth) {
        setF1Message("F1 TV sign-in only works in the desktop app.");
        return;
      }
      setF1Busy(true);
      setF1Message(mode === "embedded" ? "Opening the F1 TV sign-in." : "Signing in to F1 TV. This can take a few seconds.");
      try {
        const status = await window.pitwall.f1tv.login({
          mode,
          email: f1Email,
          password: mode === "credentials" ? f1Password : "",
        });
        setF1Status(status);
        setF1Password("");
        setF1Message(f1TvLoginMessage(status));
        refreshConnections();
      } catch {
        setF1Message("Could not open F1 TV sign-in.");
      } finally {
        setF1Busy(false);
      }
    }

    async function signOutF1Tv() {
      const auth = f1TvAuth();
      if (!auth) {
        setF1Status({ authenticated: false, cookieCount: 0 });
        return;
      }
      setF1Busy(true);
      try {
        const status = await auth.logout();
        setF1Status(status);
        setF1Message("Signed out.");
        refreshConnections();
      } catch {
        setF1Message("Could not clear the F1 TV session.");
      } finally {
        setF1Busy(false);
      }
    }

    function move(list, setList) {
      return (i, dir) => {
        const j = i + dir;
        if (j < 0 || j >= list.length) return;
        const next = list.slice();
        [next[i], next[j]] = [next[j], next[i]];
        setList(next);
      };
    }
    function persistFavoriteDrivers(next) {
      setFavDrivers(next);
      profilePersistenceRef.current.persistNow({ favoriteDrivers: next });
    }
    function persistFavoriteTeams(next) {
      setFavTeams(next);
      profilePersistenceRef.current.persistNow({ favoriteTeams: next });
    }
    const moveDriver = move(favDrivers, persistFavoriteDrivers);
    const moveTeam = move(favTeams, persistFavoriteTeams);
    const f1SignedIn = Boolean(f1Status.authenticated);
    const f1BrowserSignedIn = Boolean(!f1SignedIn && f1Status.browserSession);
    const f1Note = f1SignedIn
      ? "Signed in and ready to stream."
      : f1BrowserSignedIn
        ? "The browser is signed in, but the playback token is still missing. Sign in here with your email and password to play streams."
        : "Sign in to watch live and replays. MultiViewer uses its own app profile, so sign in here too.";
    const hasModels = aiModelOptions.length > 0;
    const modelOptions = !hasModels ? [{ value: model, label: Object.keys(oauthStatus).some((key) => key.endsWith("Connected") && oauthStatus[key]) ? "No models listed" : "Connect an AI first" }]
      : aiModelOptions.some((option) => option.value === model) ? aiModelOptions : [{ value: model, label: model.split(":")[1] }, ...aiModelOptions];
    const driverPool = D.drivers.filter((driver) => !favDrivers.includes(driver.code));
    const teamPool = D.constructors.filter((team) => !favTeams.includes(team.abbr));
    const driverItems = favDrivers.filter((code) => D.byCode[code]).map((code) => ({ key: code, name: D.byCode[code].name, body: <Who code={code} /> }));
    const teamItems = favTeams.map((abbr) => D.constructors.find((team) => team.abbr === abbr)).filter(Boolean).map((team) => ({
      key: team.abbr, name: team.name,
      body: <span className="ax-who"><TeamLogo team={team} size={32} /><span className="ax-ell"><b>{team.name}</b><small>{team.pos ? `P${team.pos} in the standings` : "Team"}</small></span></span>,
    }));
    const hasUpdate = Boolean(updateStatus.update);
    const provider = (id, note) => {
      const isConnected = Boolean(oauthStatus[`${id}Connected`]);
      return (
        <Row lead={<ProviderLogo provider={id} />} title={providerLabel(id)} note={isConnected ? "Connected. Your session stays in the macOS Keychain." : note}>
          <Btn small kind={isConnected ? "ghost" : undefined} disabled={oauthBusy === id} onClick={() => (isConnected ? disconnectOAuthProvider(id) : connectOAuthProvider(id))}>{isConnected ? "Disconnect" : oauthBusy === id ? "Connecting" : "Connect"}</Btn>
        </Row>
      );
    };

    return (
      <div className="ax set" ref={rootRef}>
        <nav className="set__nav" aria-label="Settings sections">
          {SECTIONS.map((section) => <button type="button" className="ax-item" key={section.id} data-on={active === section.id} aria-current={active === section.id ? "true" : undefined} onClick={() => jump(section.id)}>{section.label}</button>)}
        </nav>
        <div className="set__col">
          <Section id="ai" title="AI">
            {provider("codex", "Use your own ChatGPT account for Copilot and battle calls.")}
            {provider("grok", "Use your own Grok account instead, or as well.")}
            {oauthBusy && (
              <form className="set-form" onSubmit={(event) => { event.preventDefault(); submitOAuthCode(oauthBusy); }}>
                <Field label="Code from the browser, if it shows one" value={oauthCode} placeholder="Paste the code or the whole address" onChange={(event) => setOauthCode(event.target.value)} />
                <Btn type="submit" kind="primary" disabled={oauthCodeBusy || !oauthCode.trim()}>{oauthCodeBusy ? "Checking" : "Use code"}</Btn>
              </form>
            )}
            {keyStatus && <p className="ax-cap set-note" role="status">{keyStatus}</p>}
            <Row title="Model" note="Used for battles, strategy and projections. Apexline works out the numbers itself and sends only those, never raw timing.">
              <SelectBox label="Model" value={model} onChange={setModel} options={modelOptions} disabled={!hasModels} />
            </Row>
          </Section>

          <Section id="favorites" title="Favorites">
            <p className="ax-cap set-note">Your first pick leads the dashboard, news and onboards.</p>
            <div className="fav-grid">
              <div>
                <RankList items={driverItems} empty="No drivers yet." onMove={moveDriver} onRemove={(code) => persistFavoriteDrivers(favDrivers.filter((item) => item !== code))} />
                {driverPool.length > 0 && <SelectBox label="Add a driver" value="" onChange={(code) => code && persistFavoriteDrivers([...favDrivers, code])} options={[{ value: "", label: "Add a driver" }, ...driverPool.map((driver) => ({ value: driver.code, label: driver.name }))]} />}
              </div>
              <div>
                <RankList items={teamItems} empty="No teams yet." onMove={moveTeam} onRemove={(abbr) => persistFavoriteTeams(favTeams.filter((item) => item !== abbr))} />
                {teamPool.length > 0 && <SelectBox label="Add a team" value="" onChange={(abbr) => abbr && persistFavoriteTeams([...favTeams, abbr])} options={[{ value: "", label: "Add a team" }, ...teamPool.map((team) => ({ value: team.abbr, label: team.name }))]} />}
              </div>
            </div>
          </Section>

          <Section id="friends" title="Friends">
            <Row title="Your code" note={friendStatus}>
              <span className="set-code">{socialIdentity?.friendCode || "–"}</span>
              <Btn small icon="copy" disabled={!socialIdentity?.friendCode} onClick={() => navigator.clipboard?.writeText(socialIdentity.friendCode).then(() => setFriendStatus("Code copied."), () => setFriendStatus("Select the code to copy it."))}>Copy</Btn>
            </Row>
            <form className="set-form" onSubmit={(event) => { event.preventDefault(); addFriendByCode(); }}>
              <Field label="Add a friend" value={friendCodeInput} placeholder="Their code" onChange={(event) => setFriendCodeInput(event.target.value.toUpperCase())} />
              <Btn type="submit" disabled={!friendCodeInput.trim()}>Add</Btn>
            </form>
            <Row title={socialFriends.length ? `${socialFriends.length} friend${socialFriends.length === 1 ? "" : "s"}` : "No friends yet"} note={socialFriends.length ? "You can invite them to a watch party." : "Add someone to watch races together on the same second."}>
              <Btn small kind="ghost" icon="refresh" onClick={refreshFriends}>Refresh</Btn>
            </Row>
            {socialFriends.map((item, index) => <Row key={item.friend?.userId || index} title={item.friend?.displayName || "Apexline fan"} note={item.status && item.status !== "accepted" ? "Waiting for them to accept" : "Friend"} />)}
          </Section>

          <Section id="account" title="F1 TV and profile">
            <Row title="F1 TV" note={<span role="status">{f1Message || f1Note}</span>}>
              {(f1SignedIn || f1BrowserSignedIn) && <Btn small kind="ghost" disabled={f1Busy} onClick={signOutF1Tv}>Sign out</Btn>}
            </Row>
            {!f1SignedIn && (
              <form className="set-form f1-login" onSubmit={(event) => { event.preventDefault(); signInF1Tv("credentials"); }}>
                <Field label="F1 TV email" type="email" autoComplete="username" value={f1Email} onChange={(event) => setF1Email(event.target.value)} />
                <Field label="Password" type="password" autoComplete="current-password" value={f1Password} onChange={(event) => setF1Password(event.target.value)} />
                <Btn type="submit" kind="primary" disabled={f1Busy}>{f1Busy ? "Signing in" : "Sign in"}</Btn>
              </form>
            )}
            <div className="set-row">
              <span className="set-avatar">{profileImageUrl ? <img src={profileImageUrl} alt="" /> : initialsOf(userName)}</span>
              <Field label="Display name" value={userName} placeholder="Your name" onChange={(event) => {
                const name = event.target.value;
                setUserName(name);
                profilePersistenceRef.current.scheduleName(name);
              }} />
              <span className="ax-row" style={{ alignSelf: "flex-end", gap: 6 }}>
                <input id="profile-image-input" hidden ref={profileImageInputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" onChange={selectProfileImage} />
                <Btn onClick={() => profileImageInputRef.current?.click()}>Choose photo</Btn>
                {profileImageUrl && <Btn kind="ghost" onClick={() => {
                  setProfileImageUrl("");
                  profilePersistenceRef.current.persistNow({ profileImageUrl: "" });
                  setProfileImageMessage("Photo removed.");
                }}>Clear photo</Btn>}
              </span>
            </div>
            {profileImageMessage && <p className="ax-cap set-note" role="status">{profileImageMessage}</p>}
            <p className="ax-cap set-note">Apexline is an unofficial companion app and needs an active F1 TV subscription.</p>
          </Section>

          <Section id="appearance" title="Appearance">
            <Row title="Theme" note="Live racing stays dark, so the video reads best."><Seg label="Theme" value={appPrefs.theme} onChange={(value) => setPref("theme", value)} options={THEME_OPTIONS} /></Row>
            <Row title="Highlight" note="The one bright color: live, now, focus and your driver.">
              <span className="set-swatches">{HIGHLIGHT_OPTIONS.map((option) => <button type="button" key={option.value} title={option.label} aria-label={option.label} aria-pressed={appPrefs.highlight === option.value} style={{ "--swatch": HIGHLIGHT_SWATCHES[option.value] }} onClick={() => setPref("highlight", option.value)} />)}</span>
            </Row>
            <Row title="Reduce motion" note="Everything appears in its final place."><Switch label="Reduce motion" checked={appPrefs.reduceMotion} onChange={(value) => setPref("reduceMotion", value)} /></Row>
          </Section>

          <Section id="layouts" title="Live racing">
            <Row title="Start with" note="The layout you see when you open Live racing."><Seg label="Start with" value={appPrefs.defaultPreset} onChange={(value) => setPref("defaultPreset", value)} options={[{ value: "Intelligent", label: "Intelligent" }, { value: "Battle Mode", label: "Battle" }, { value: "Data Overload", label: "Data" }]} /></Row>
            <Row title="Remember my layout" note="Bring back panes and sizes next time."><Switch label="Remember my layout" checked={appPrefs.rememberLayout} onChange={(value) => setPref("rememberLayout", value)} /></Row>
            <Row title="Video quality" note="Max needs a very strong connection. High suits 200 Mbps and up, Medium about 100, Low about 50."><Seg label="Video quality" value={appPrefs.videoQuality} onChange={(value) => setPref("videoQuality", value)} options={VIDEO_QUALITY_OPTIONS} /></Row>
            <Row title="Delay behind live" note="Other streams keep their own offset from this.">
              <label className="ax-row" style={{ gap: 8 }}><input className="ax-input" type="number" min="8" max="90" step="0.5" aria-label="Seconds behind live" style={{ width: 84 }} value={f1LiveLatencyDraft} onChange={(event) => setF1LiveLatencyDraft(event.target.value)} onBlur={(event) => commitF1LiveLatency(event.target.value)} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} /><span className="ax-cap">seconds</span></label>
            </Row>
            <Row title="Telemetry on every pane" note="Speed, gear, throttle and gap."><Switch label="Telemetry on every pane" checked={appPrefs.telemetryDefault} onChange={(value) => setPref("telemetryDefault", value)} /></Row>
          </Section>

          <Section id="notifications" title="Notifications">
            <Row title="Race reminders" note="Five minutes before the races you picked in Schedule."><Switch label="Race reminders" checked={appPrefs.notifications?.lightsOut !== false} onChange={(value) => setNotification("lightsOut", value)} /></Row>
          </Section>

          <Section id="updates" title="Updates">
            <Row title={hasUpdate ? `Version ${updateStatus.update.version} is ready` : updateStatus.currentVersion ? `Version ${updateStatus.currentVersion}` : "Apexline"}
              note={<span role="status">{updateStatus.installError ? updateStatus.installError : hasUpdate && !updateBusy ? `${updateStatus.currentVersion ? `You have ${updateStatus.currentVersion}. ` : ""}Installing restarts the app.` : updateStatus.message || "Looking for a newer version."}</span>}>
              {(!hasUpdate || updateStatus.installError) && <Btn small disabled={updateBusy} onClick={checkForUpdates}>{updateBusy ? "Checking" : "Check now"}</Btn>}
              {hasUpdate && <Btn small kind="primary" disabled={updateBusy} onClick={installUpdateAndRestart}>{updateBusy ? "Installing" : updateStatus.installError ? "Try again" : "Install and restart"}</Btn>}
            </Row>
            {updateStatus.update?.notes && <Row title="What’s new" note={updateStatus.update.notes} />}
          </Section>

          <Section id="privacy" title="Privacy">
            <Row title="Anonymous usage stats" note="One ping a day: a random ID, the app version and the macOS version."><Switch label="Anonymous usage stats" checked={usageStatsEnabled} onChange={changeUsageStats} /></Row>
          </Section>
        </div>
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Settings = Settings;
  // Other screens call this just before switching to Settings.
  window.PW.openSettings = (section) => { requestedSection = section; };
})();
