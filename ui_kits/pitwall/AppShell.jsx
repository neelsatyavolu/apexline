/* Apexline app shell: sidebar and top bar for every screen except Live racing.
   Exposes window.PW.AppShell. Uses the kit in Kit.jsx. */
(function () {
  const { isMotionReduced, SPRING_MS, Layer, Glide, Icon, IconBtn, Btn, Live, Portrait, TeamLogo, useBookmarks, openStory } = window.PW.ui;

  const STYLE_ID = "pw-shell-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = `
    .pw-app { display: grid; grid-template-columns: var(--sidebar-w) minmax(0, 1fr); height: 100%; background: var(--bg-app); color: var(--text-primary); font-family: var(--font-sans); }

    .pw-side { display: flex; flex-direction: column; min-height: 0; padding: 0 12px 12px; }
    .pw-side__brand { display: flex; align-items: center; gap: 10px; min-height: 96px; padding: 52px var(--space-7) 16px; margin: 0 -4px; overflow: hidden; -webkit-app-region: drag; }
    .pw-app--fullscreen .pw-side__brand { min-height: var(--topbar-h); padding: 0 var(--space-7); }
    .pw-side__mark { width: 26px; height: 26px; flex: none; }
    .pw-side__wm { font-weight: 600; font-size: 17px; letter-spacing: -0.01em; line-height: 1; white-space: nowrap; }
    .pw-side__nav { position: relative; isolation: isolate; display: flex; flex-direction: column; gap: 18px; overflow-y: auto; flex: 1; min-height: 0; padding: 2px; margin: 0 -2px; scrollbar-width: none; }
    .pw-side__nav::-webkit-scrollbar { display: none; }
    .pw-side__group { display: flex; flex-direction: column; gap: 2px; }
    .pw-navitem, .pw-side__me { appearance: none; -webkit-appearance: none; display: flex; align-items: center; width: 100%; margin: 0; border: 0; background: none; font: inherit; text-align: left; cursor: pointer; transition: var(--tr-control); }
    .pw-navitem { gap: 11px; height: 36px; padding: 0 10px; border-radius: 9px; color: var(--text-2); font-weight: 500; flex: none; }
    .pw-navitem:hover { background: var(--surface-card); color: var(--text-1); }
    .pw-navitem[data-active="true"] { background: none; color: var(--text-1); }
    :root[data-mode="light"] .pw-side__nav { --glide: var(--surface-hover); }
    .pw-navitem__count, .pw-navitem__live { margin-left: auto; font-size: var(--text-xs); font-weight: 400; color: var(--text-3); }
    .pw-navitem__live { color: var(--text-1); }
    .pw-side__me { gap: 10px; margin-top: 10px; padding: 8px; border-radius: 10px; color: inherit; }
    .pw-side__me:hover { background: var(--surface-card); }
    .pw-side__photo { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--surface-raised); font-size: 12px; font-weight: 600; flex: none; object-fit: cover; }

    .pw-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    .pw-top { position: relative; z-index: 100; display: flex; align-items: center; gap: 20px; width: 100%; max-width: var(--content-max); height: var(--topbar-h); flex: none; margin: 0 auto; padding: 0 32px 0 12px; -webkit-app-region: drag; }
    .pw-top :is(button, input, select, textarea, a, [role="button"], .pw-top__search, .pw-top-pop) { -webkit-app-region: no-drag; }
    .pw-top__title { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -0.015em; line-height: 1.2; white-space: nowrap; }
    .pw-top__controls { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .pw-top__controls:empty { display: none; }
    .pw-top__actions { margin-left: auto; display: flex; align-items: center; gap: 6px; flex: none; }
    .pw-top__search { position: relative; display: flex; align-items: center; gap: 9px; width: 220px; height: 36px; padding: 0 10px 0 12px; border-radius: 9px; background: var(--surface-card); color: var(--text-3); }
    .pw-top__search:focus-within { outline: 2px solid var(--focus-ring); outline-offset: 1px; }
    .pw-top__search kbd { font: inherit; font-size: 12px; }
    .pw-top__searchbox { appearance: none; -webkit-appearance: none; flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; background: none; color: var(--text-1); font: inherit; }
    .pw-top__searchbox::placeholder { color: var(--text-3); }
    .pw-top__searchbox::-webkit-search-cancel-button { display: none; }
    .pw-top__wrap { position: relative; display: inline-flex; }
    .pw-top__icon { appearance: none; -webkit-appearance: none; }
    .pw-top-pop { position: absolute; top: calc(100% + 8px); right: 0; z-index: 2; width: 340px; }
    .pw-top-pop--search { width: 440px; }
    .pw-top-pop__note { padding: 8px 10px; color: var(--text-2); }
    .pw-top-pop__scroll { max-height: 420px; overflow-y: auto; }
    .pw-body { flex: 1; min-height: 0; overflow-y: auto; scrollbar-gutter: stable; }
    .pw-body__inner { max-width: var(--content-max); margin: 0 auto; padding: 4px 24px 32px 12px; }

    .pw-screen-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 60vh; color: var(--text-2); text-align: center; }
    .pw-screen-loading button { appearance: none; -webkit-appearance: none; height: 36px; padding: 0 14px; border: 0; border-radius: var(--radius-sm); background: var(--surface-raised); color: var(--text-1); font: inherit; font-weight: 500; cursor: pointer; }
    .pw-screen-loading button:hover { background: var(--surface-hover); }
    .pw-update-pop { position: fixed; right: 24px; bottom: 24px; z-index: 120; width: 330px; padding: 16px; }
    .pw-update-pop p { margin: 3px 0 14px; color: var(--text-2); }
    .pw-update-pop__actions { display: flex; gap: 6px; }

    @media (max-width: 1240px) {
      .pw-app { grid-template-columns: 80px minmax(0, 1fr); }
      .pw-side { padding: 0 14px 12px; }
      .pw-side__brand { justify-content: center; padding-left: 0; padding-right: 0; }
      .pw-app--fullscreen .pw-side__brand { padding: 0; }
      .pw-side__wm, .pw-navitem__label, .pw-navitem__count, .pw-side__me .ax-ell { display: none; }
      .pw-navitem { justify-content: center; position: relative; }
      .pw-navitem__live { position: absolute; top: 5px; right: 9px; font-size: 0; }
      .pw-side__me { justify-content: center; }
      .pw-top__search { width: 180px; }
    }
    `;
  }

  const NAV_GROUPS = [
    [
      { id: "dashboard", label: "Dashboard", icon: "home" },
      { id: "weekend", label: "Weekend", icon: "flag" },
      { id: "live", label: "Live racing", icon: "play" },
      { id: "trackmap", label: "Track map", icon: "pin" },
      { id: "leaderboards", label: "Leaderboards", icon: "trophy" },
      { id: "schedule", label: "Schedule", icon: "calendar", countKey: "schedule" },
    ],
    [
      { id: "drivers", label: "Drivers", icon: "user" },
      { id: "teams", label: "Teams", icon: "grid" },
    ],
    [
      { id: "news", label: "News", icon: "news", countKey: "news" },
      { id: "analytics", label: "Analytics", icon: "chart" },
      { id: "copilot", label: "Copilot", icon: "chat" },
    ],
    [{ id: "settings", label: "Settings", icon: "settings" }],
  ];

  function connectionLabel(connection) {
    if (connection.f1tvConnected && connection.aiConfigured) return "F1 TV and AI connected";
    if (connection.f1tvConnected) return "F1 TV connected";
    return connection.aiConfigured ? "Sign in to F1 TV" : "Not connected yet";
  }

  function Sidebar({ active, onNavigate }) {
    const { data, profile, connection } = window.PW.usePitWall();
    const name = profile.name.trim();
    const initials = name ? name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() : "";
    const currentLiveSession = data.sessions.find((session) => session.status === "live") || data.schedule.find((race) => race.status === "live");
    const hasCurrentLiveSession = Boolean(data.race?.lap || currentLiveSession);
    const liveRound = data.schedule.find((race) => race.status === "live") || data.schedule.find((race) => race.status === "upcoming");
    function navCount(item) {
      if (item.countKey === "schedule") return liveRound?.rnd ? "R" + liveRound.rnd : "";
      if (item.countKey === "news") return data.news.length ? String(data.news.length) : "";
      return "";
    }

    return (
      <aside className="pw-side ax">
        <div className="pw-side__brand">
          <img className="pw-side__mark" src="../../assets/logo-mark.svg" alt="" />
          <div className="pw-side__wm">Apexline</div>
        </div>
        <nav className="pw-side__nav" aria-label="Main">
          <Glide on={active} />
          {NAV_GROUPS.map((group) => (
            <div className="pw-side__group" key={group[0].id}>
              {group.map((n) => (
                <button type="button" key={n.id} className="pw-navitem" title={n.label} data-active={active === n.id} aria-current={active === n.id ? "page" : undefined} onClick={() => onNavigate(n.id)}>
                  <Icon name={n.icon} size={17} />
                  <span className="pw-navitem__label">{n.label}</span>
                  {n.id === "live" && hasCurrentLiveSession && <span className="pw-navitem__live"><Live /></span>}
                  {navCount(n) && <span className="pw-navitem__count">{navCount(n)}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <button type="button" className="pw-side__me" title="Profile and settings" onClick={() => onNavigate("settings")}>
          {profile.profileImageUrl
            ? <img className="pw-side__photo" src={profile.profileImageUrl} alt="" />
            : <span className="pw-side__photo">{initials || <Icon name="user" size={16} />}</span>}
          <span className="ax-ell">
            <b>{name || "Set up profile"}</b>
            <small>{connectionLabel(connection)}</small>
          </span>
        </button>
      </aside>
    );
  }

  function searchResults(D, query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return [
      ...(D.drivers || []).map((d) => ({ driver: d, title: d.name, meta: d.team, screen: "drivers", driverCode: d.code, keywords: d.code })),
      ...(D.constructors || []).map((c) => ({ team: c, title: c.name, meta: "Team", screen: "teams", teamAbbr: c.abbr, keywords: c.abbr })),
      ...(D.schedule || []).map((r) => ({ icon: "calendar", title: r.name, meta: r.date, screen: "schedule", keywords: r.circuit })),
      ...(D.news || []).map((n) => ({ icon: "news", title: n.title, meta: n.source, screen: "news", story: n, keywords: n.tag })),
      { icon: "chat", title: "Ask Copilot", meta: "Strategy and predictions", screen: "copilot" },
      { icon: "play", title: "Live racing", meta: "Timing and video", screen: "live" },
    ].filter((item) => [item.title, item.meta, item.keywords].join(" ").toLowerCase().includes(q)).slice(0, 7);
  }

  function ResultMark({ result }) {
    if (result.driver) return <Portrait code={result.driver.code} driver={result.driver} size={24} />;
    if (result.team) return <TeamLogo team={result.team} size={28} />;
    return <span style={{ width: 28, display: "grid", placeItems: "center", color: "var(--text-3)", flex: "none" }}><Icon name={result.icon} size={17} /></span>;
  }

  function SearchField({ data, onChoose, open, setOpen }) {
    const [query, setQuery] = React.useState("");
    const [cursor, setCursor] = React.useState(0);
    const inputRef = React.useRef(null);
    const results = searchResults(data, query);

    React.useEffect(() => {
      function onShortcut(event) {
        if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
        event.preventDefault();
        inputRef.current?.focus();
      }
      window.addEventListener("keydown", onShortcut);
      return () => window.removeEventListener("keydown", onShortcut);
    }, []);

    function choose(result) {
      setQuery("");
      setOpen(false);
      inputRef.current?.blur();
      onChoose(result);
    }

    function onKeyDown(event) {
      if (event.key === "Enter" && results[cursor]) choose(results[cursor]);
      if (event.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
      if (event.key === "ArrowDown" && results.length) { event.preventDefault(); setCursor((cursor + 1) % results.length); }
      if (event.key === "ArrowUp" && results.length) { event.preventDefault(); setCursor((cursor + results.length - 1) % results.length); }
    }

    return (
      <div className="pw-top__search">
        <Icon name="search" size={16} />
        <input ref={inputRef} type="search" className="pw-top__searchbox" value={query} placeholder="Search" aria-label="Search Apexline"
          onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKeyDown}
          onChange={(event) => { setQuery(event.target.value); setCursor(0); setOpen(true); }} />
        <kbd>⌘K</kbd>
        {open && query.trim() && (
          <div className="ax-pop pw-top-pop pw-top-pop--search">
            {results.length ? results.map((result, index) => (
              <button type="button" className="ax-item" key={result.screen + result.title + index} data-on={index === cursor} onMouseEnter={() => setCursor(index)} onMouseDown={(event) => { event.preventDefault(); choose(result); }}>
                <ResultMark result={result} />
                <span className="ax-ell"><b>{result.title}</b><small>{result.meta}</small></span>
              </button>
            )) : <div className="pw-top-pop__note">Nothing found for “{query.trim()}”.</div>}
          </div>
        )}
      </div>
    );
  }

  function AlertsPanel({ data, dataSource, onNavigate }) {
    const next = data.schedule.find((race) => race.status === "live" || race.status === "upcoming");
    return (
      <Layer kind="menu" className="ax-pop pw-top-pop">
        {next && (
          <button type="button" className="ax-item" onClick={() => onNavigate("schedule")}>
            <Icon name="calendar" /><span className="ax-ell"><b>{next.name}</b><small>{next.status === "live" ? "On now" : next.date}</small></span>
          </button>
        )}
        <div className="pw-top-pop__note ax-row"><Icon name={data.source === "error" ? "refresh" : "check"} />{dataSource}</div>
      </Layer>
    );
  }

  function BookmarksPanel({ onNavigate }) {
    const { stories } = useBookmarks();
    return (
      <Layer kind="menu" className="ax-pop pw-top-pop pw-top-pop__scroll">
        {stories.length ? stories.map((story) => (
          <button type="button" className="ax-item" key={story.id} onClick={() => openStory(story, onNavigate)}>
            <Icon name="news" /><span className="ax-ell"><b>{story.title}</b><small>{story.source}</small></span>
          </button>
        )) : <div className="pw-top-pop__note">Stories you save in News show up here.</div>}
      </Layer>
    );
  }

  function Topbar({ title, actions, onSearchResult, onNavigate }) {
    const [openPanel, setOpenPanel] = React.useState("");
    const actionsRef = React.useRef(null);
    const { data: D, dataSource } = window.PW.usePitWall();

    React.useEffect(() => {
      if (openPanel !== "alerts" && openPanel !== "bookmarks") return undefined;
      function onPointer(event) { if (!actionsRef.current?.contains(event.target)) setOpenPanel(""); }
      function onKey(event) { if (event.key === "Escape") setOpenPanel(""); }
      document.addEventListener("mousedown", onPointer);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("mousedown", onPointer);
        document.removeEventListener("keydown", onKey);
      };
    }, [openPanel]);

    function go(screen) {
      setOpenPanel("");
      onNavigate(screen);
    }
    const toggle = (panel) => setOpenPanel((current) => current === panel ? "" : panel);

    return (
      <header className="pw-top ax">
        <h1 className="pw-top__title">{title}</h1>
        <div className="pw-top__controls" id="pw-top-controls" />
        <div className="pw-top__actions" ref={actionsRef}>
          {actions}
          <SearchField data={D} open={openPanel === "search"} setOpen={(open) => setOpenPanel(open ? "search" : "")} onChoose={(result) => result.story ? openStory(result.story, onNavigate) : onSearchResult && onSearchResult(result)} />
          <span className="pw-top__wrap">
            <IconBtn className="pw-top__icon" icon="bell" label="Notifications" active={openPanel === "alerts"} aria-expanded={openPanel === "alerts"} onClick={() => toggle("alerts")} />
            {openPanel === "alerts" && <AlertsPanel data={D} dataSource={dataSource} onNavigate={go} />}
          </span>
          <span className="pw-top__wrap">
            <IconBtn className="pw-top__icon" icon="bookmark" label="Bookmarks" active={openPanel === "bookmarks"} aria-expanded={openPanel === "bookmarks"} onClick={() => toggle("bookmarks")} />
            {openPanel === "bookmarks" && <BookmarksPanel onNavigate={go} />}
          </span>
        </div>
      </header>
    );
  }

  // A new screen comes from its own side of the sidebar: up from below, or down from above.
  function usePageEntrance(active) {
    const pageRef = React.useRef(null);
    const previous = React.useRef(active);
    React.useLayoutEffect(() => {
      const order = NAV_GROUPS.flat().map((item) => item.id);
      const side = Math.sign(order.indexOf(active) - order.indexOf(previous.current));
      previous.current = active;
      if (!side || isMotionReduced()) return;
      const easing = getComputedStyle(document.documentElement).getPropertyValue("--ease-spring").trim();
      pageRef.current.animate([{ opacity: 0, translate: `0 ${side * 16}px` }, { opacity: 1, offset: 0.35 }, { opacity: 1, translate: "0 0" }], { duration: SPRING_MS, easing });
    }, [active]);
    return pageRef;
  }

  function AppShell({ active, onNavigate, title, actions, onSearchResult, children }) {
    const [isFullScreen, setIsFullScreen] = React.useState(false);
    const [updatePrompt, setUpdatePrompt] = React.useState({ status: "idle", update: null, message: "" });
    const [updateBusy, setUpdateBusy] = React.useState(false);
    const updateCheckStarted = React.useRef(false);
    const pageRef = usePageEntrance(active);

    React.useEffect(() => {
      const windowState = window.pitwall?.windowState;
      if (!windowState) return undefined;
      let mounted = true;
      windowState.get()
        .then((state) => {
          if (mounted) setIsFullScreen(Boolean(state?.isFullScreen));
        })
        .catch(() => {});
      const unsubscribe = windowState.onChange((state) => {
        if (mounted) setIsFullScreen(Boolean(state?.isFullScreen));
      });
      return () => {
        mounted = false;
        if (typeof unsubscribe === "function") unsubscribe();
      };
    }, []);

    React.useEffect(() => {
      const updates = window.pitwall?.updates;
      if (active !== "dashboard" || updateCheckStarted.current || !updates?.check) return undefined;
      updateCheckStarted.current = true;
      let mounted = true;
      updates.check()
        .then((status) => {
          // Leaving the dashboard before the check lands would drop the result
          // for good; allow a retry on the next visit instead.
          if (!mounted) {
            updateCheckStarted.current = false;
            return;
          }
          if (status?.status === "available" && status.update?.url) {
            setUpdatePrompt({
              status: "available",
              update: status.update,
              message: status.update?.version ? "Apexline " + status.update.version + " is ready to install." : status.message || "A new Apexline update is available.",
            });
          }
        })
        .catch(() => { updateCheckStarted.current = false; });
      return () => { mounted = false; };
    }, [active]);

    async function installUpdateAndRestart() {
      const updates = window.pitwall?.updates;
      const url = updatePrompt.update?.url;
      if (!updates?.install || !url) return;
      setUpdateBusy(true);
      setUpdatePrompt((current) => ({ ...current, message: "Downloading update. Apexline will restart when installation is ready." }));
      try {
        await updates.install(url);
        setUpdatePrompt((current) => ({ ...current, message: "Installing update and restarting Apexline." }));
      } catch (error) {
        setUpdatePrompt((current) => ({ ...current, message: error?.message || "Could not install the update." }));
        setUpdateBusy(false);
      }
    }

    return (
      <div className={"pw-app" + (isFullScreen ? " pw-app--fullscreen" : "")}>
        <Sidebar active={active} onNavigate={onNavigate} />
        <main className="pw-main">
          <Topbar title={title} actions={actions} onSearchResult={onSearchResult} onNavigate={onNavigate} />
          <div className="pw-body">
            <div className="pw-body__inner ax" ref={pageRef}>{children}</div>
          </div>
        </main>
        {updatePrompt.status === "available" && (
          <Layer kind="toast" className="ax-pop ax pw-update-pop" role="status" aria-live="polite">
            <b>{updateBusy ? "Installing the update" : "An update is ready"}</b>
            <p>{updatePrompt.message}</p>
            <div className="pw-update-pop__actions">
              <Btn kind="primary" small disabled={updateBusy} onClick={installUpdateAndRestart}>{updateBusy ? "Installing…" : "Install and restart"}</Btn>
              <Btn kind="ghost" small disabled={updateBusy} onClick={() => setUpdatePrompt({ status: "dismissed", update: null, message: "" })}>Later</Btn>
            </div>
          </Layer>
        )}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.AppShell = AppShell;
  window.PW.Sidebar = Sidebar;
  window.PW.Topbar = Topbar;
})();
