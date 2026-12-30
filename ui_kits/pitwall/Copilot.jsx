/* Apexline Copilot. window.PW.Copilot
   Daily AI projections (drivers, constructors, this and next weekend) and a chat.
   Every projected number comes from the AI's daily pages; nothing is estimated here. */
(function () {
  const {
    cx, Icon, Btn, Seg, Card, Dot, Portrait, Figure, Who, TeamLogo, Stats, Facts, Stints, Circuit, LapLoader, Empty, TopControls, circuitFor, raceLaps, lastSeasonOf, surname,
  } = window.PW.ui;

  const STYLE_ID = "pw-copilot-styles";
  {
    const el = document.getElementById(STYLE_ID) || document.head.appendChild(Object.assign(document.createElement("style"), { id: STYLE_ID }));
    el.textContent = `
    .cop { display: flex; flex-direction: column; gap: 16px; }
    .cop-hero { display: flex; align-items: flex-end; gap: 28px; padding: 0 32px; overflow: hidden; }
    .cop-hero__copy { flex: 1; min-width: 0; align-self: center; padding: 32px 0; }
    .cop-hero__copy > p { max-width: 68ch; margin: 10px 0 26px; color: var(--text-2); text-wrap: pretty; }
    .cop-hero__copy > p:last-child { margin-bottom: 0; }
    .cop-hero__figures { display: flex; align-items: flex-end; padding-top: 24px; }
    .cop-start { min-height: max(440px, calc(100vh - 108px)); padding: 0 56px; }
    .cop-start.is-short { min-height: 340px; }
    .cop-cards { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 16px; }
    @media (max-width: 1800px) { .cop-cards[data-n="4"] { --n: 2 !important; } }
    @media (max-width: 1000px) { .cop-cards { --n: 1 !important; } }
    .cop-chart { display: block; width: 100%; overflow: visible; }
    .cop-chart text { font-size: 13px; fill: var(--text-3); }
    .cop-chart .is-name { fill: var(--text-1); }
    .cop-why { display: block; color: var(--text-2); font-size: var(--text-sm); line-height: 1.4; text-wrap: pretty; }
    .cop-table td { padding-top: 9px; padding-bottom: 9px; }

    .cop-reach { display: grid; grid-template-columns: 170px minmax(0, 1fr) 44px; align-items: center; gap: 14px; min-height: 44px; }
    .cop-reach > :first-child { display: flex; align-items: center; gap: 10px; min-width: 0; font-weight: 500; }
    .cop-reach > b { text-align: right; }
    .cop-reach__bar { position: relative; height: 2px; background: var(--line-2); }
    .cop-reach__bar i { position: absolute; inset: 0 auto 0 0; background: var(--text-3); }
    .cop-reach__bar i + i { background: var(--text-1); }
    .cop-reach__end { position: absolute; top: -5px; margin-left: -6px; width: 12px; height: 12px; border-radius: 50%; }

    .share { display: flex; gap: 2px; height: 40px; overflow: hidden; border-radius: 10px; }
    .share__seg { display: flex; align-items: center; min-width: 3px; padding: 0 10px; overflow: hidden; font-size: var(--text-sm); font-weight: 600; white-space: nowrap; }
    .contrib { display: grid; grid-template-columns: repeat(2, minmax(0, 116px)); gap: 14px; }
    .contrib__seg { display: flex; align-items: center; gap: 9px; }

    .cop-pick { display: flex; gap: 12px; padding: 13px 0; }
    .cop-pick + .cop-pick { border-top: 1px solid var(--line-1); }
    .cop-pick > div { flex: 1; min-width: 0; }
    .cop-pick__top { display: flex; justify-content: space-between; gap: 10px; }
    .cop-pick__bar { height: 2px; margin: 8px 0; background: var(--line-2); }
    .cop-pick__bar i { display: block; height: 100%; background: var(--text-2); }
    .cop-note { padding: 12px 0; }
    .cop-note + .cop-note { border-top: 1px solid var(--line-1); }
    .cop-note b { display: block; margin-bottom: 2px; }
    .cop-plan { display: grid; grid-template-columns: 180px minmax(0, 1.3fr) minmax(0, 1fr) 56px; align-items: center; gap: 20px; min-height: 64px; padding: 8px 0; }
    .cop-plan + .cop-plan { border-top: 1px solid var(--line-1); }
    .cop-plan > b { text-align: right; }

    .cop-run { display: grid; min-height: 400px; place-items: center; }
    .cop-step { display: flex; align-items: center; gap: 12px; min-height: 52px; color: var(--text-3); }
    .cop-step + .cop-step { border-top: 1px solid var(--line-1); }
    .cop-step[data-state="thinking"] { color: var(--text-1); font-weight: 500; }
    .cop-step[data-state="computed"] { color: var(--text-1); }
    .cop-step[data-state="failed"] svg { color: var(--danger); }
    .cop-step[data-state="computed"] svg { color: var(--success); }
    .cop-step .ax-end { font-size: var(--text-sm); font-weight: 400; color: var(--text-3); }

    .cop-ask { display: flex; flex-direction: column; width: min(100%, 780px); height: calc(100vh - 108px); min-height: 460px; margin: 0 auto; }
    .cop-ask__log { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; padding: 16px 2px 24px; }
    .cop-msg { max-width: 100%; font-size: 16px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; }
    .cop-msg.is-me { align-self: flex-end; max-width: 78%; padding: 10px 16px; border-radius: 16px; background: var(--surface-raised); font-size: 15px; line-height: 1.5; }
    .cop-msg.is-wait { display: flex; align-items: center; gap: 10px; color: var(--text-2); font-size: 15px; }
    .cop-msg.is-wait .ax-dot { background: var(--accent); animation: cop-wait 1.2s ease-in-out infinite alternate; }
    @keyframes cop-wait { from { transform: translateX(0); } to { transform: translateX(14px); } }
    .cop-msg.is-wait span:nth-child(2) { margin-left: 14px; }
    .cop-ask__empty { margin: auto 0; }
    .cop-ask__tips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .cop-ask__box { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 18px; border-radius: 16px; background: var(--surface-card); box-shadow: 0 0 0 1px var(--line-2); }
    .cop-ask__box:focus-within { box-shadow: 0 0 0 2px var(--focus-ring, var(--accent)); }
    .cop-ask__box input { flex: 1; min-width: 0; height: 40px; border: 0; outline: none !important; background: none; color: inherit; font: inherit; font-size: 15px; }
    .cop-ask__box input::placeholder { color: var(--text-3); }
    .cop-ask__send { width: 40px; height: 40px; padding: 0 !important; justify-content: center; }
    .cop-vis { white-space: normal; font-size: var(--text-base, 14px); line-height: 1.4; }
    .cop-vis .cop-plan { grid-template-columns: 116px minmax(0, 1fr) 60px; min-height: 48px; }
    .cop-vis .cop-reach { grid-template-columns: 150px minmax(0, 1fr) 52px; }

    @media (max-width: 1240px) {
      .cop-table .is-wide, .cop-again { display: none; }
      .cop-plan { grid-template-columns: 160px minmax(0, 1.2fr) minmax(0, 1fr) 48px; gap: 16px; }
      .cop-start { padding: 0 36px; }
    }
    @media (prefers-reduced-motion: reduce) { .cop-msg.is-wait .ax-dot { animation: none; } }
    `;
  }

  /* ---------------- data helpers ---------------- */

  function aiRequestOptions(payload) {
    const selected = localStorage.getItem("pw-ai-model") || "";
    if (!selected || selected === "local") return payload;
    const [provider, ...modelParts] = selected.split(":");
    if (provider !== "codex" && provider !== "grok") return payload;
    const model = modelParts.join(":");
    return provider && model ? { ...payload, provider, model } : payload;
  }

  const TEAM_FALLBACK = {
    MCL: "#ff8000", MER: "#27f4d2", FER: "#e8002d", RBR: "#3671c6", AST: "#229971",
    ALP: "#0093cc", WIL: "#1868db", RB: "#6692ff", AUD: "#c8ccce", HAS: "#b6babd", CAD: "#d3a13b",
  };

  function finite(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function timeLabel(value) {
    const t = Date.parse(value || "");
    if (!Number.isFinite(t)) return "";
    return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  function pct(value) {
    return `${Math.round(clamp(finite(value), 0, 1) * 100)}%`;
  }
  function lastName(name, code) {
    const text = String(name || "").trim();
    if (!text) return code || "Driver";
    const parts = text.split(/\s+/);
    return parts.length > 1 ? parts.slice(1).join(" ") : text;
  }
  // Built-in circuit reference facts (length km / turns / lap record),
  // keyed by normalized circuit or location name. Used only to enrich the Next
  // weekend panel; unknown fields fall back to "—".
  const CIRCUIT_FACTS = {
    sepang: { len: "5.543", laps: 56, turns: 15, rec: "1:34.080", recBy: "Vettel '17" },
    kualalumpur: { len: "5.543", laps: 56, turns: 15, rec: "1:34.080", recBy: "Vettel '17" },
    bahrain: { len: "5.412", laps: 57, turns: 15, rec: "1:31.447", recBy: "DeLaRosa '05" },
    jeddah: { len: "6.174", laps: 50, turns: 27, rec: "1:30.734", recBy: "Hamilton '21" },
    melbourne: { len: "5.278", laps: 58, turns: 14, rec: "1:19.813", recBy: "Leclerc '24" },
    albert: { len: "5.278", laps: 58, turns: 14, rec: "1:19.813", recBy: "Leclerc '24" },
    suzuka: { len: "5.807", laps: 53, turns: 18, rec: "1:30.965", recBy: "Hamilton '19" },
    shanghai: { len: "5.451", laps: 56, turns: 16, rec: "1:32.238", recBy: "Hamilton '04" },
    miami: { len: "5.412", laps: 57, turns: 19, rec: "1:29.708", recBy: "Verstappen '23" },
    imola: { len: "4.909", laps: 63, turns: 19, rec: "1:15.484", recBy: "Hamilton '20" },
    monaco: { len: "3.337", laps: 78, turns: 19, rec: "1:12.909", recBy: "Hamilton '21" },
    montreal: { len: "4.361", laps: 70, turns: 14, rec: "1:13.078", recBy: "Bottas '19" },
    catalunya: { len: "4.657", laps: 66, turns: 14, rec: "1:16.330", recBy: "Verstappen '23" },
    barcelona: { len: "4.657", laps: 66, turns: 14, rec: "1:16.330", recBy: "Verstappen '23" },
    spielberg: { len: "4.318", laps: 71, turns: 10, rec: "1:05.619", recBy: "Sainz '20" },
    redbull: { len: "4.318", laps: 71, turns: 10, rec: "1:05.619", recBy: "Sainz '20" },
    silverstone: { len: "5.891", laps: 52, turns: 18, rec: "1:27.097", recBy: "Verstappen '20" },
    hungaroring: { len: "4.381", laps: 70, turns: 14, rec: "1:16.627", recBy: "Hamilton '20" },
    budapest: { len: "4.381", laps: 70, turns: 14, rec: "1:16.627", recBy: "Hamilton '20" },
    spa: { len: "7.004", laps: 44, turns: 19, rec: "1:46.286", recBy: "Hamilton '20" },
    zandvoort: { len: "4.259", laps: 72, turns: 14, rec: "1:11.097", recBy: "Hamilton '21" },
    monza: { len: "5.793", laps: 53, turns: 11, rec: "1:21.046", recBy: "Barrichello '04" },
    baku: { len: "6.003", laps: 51, turns: 20, rec: "1:43.009", recBy: "Leclerc '19" },
    singapore: { len: "4.940", laps: 62, turns: 19, rec: "1:34.486", recBy: "Hamilton '23" },
    marina: { len: "4.940", laps: 62, turns: 19, rec: "1:34.486", recBy: "Hamilton '23" },
    austin: { len: "5.513", laps: 56, turns: 20, rec: "1:36.169", recBy: "Leclerc '19" },
    cota: { len: "5.513", laps: 56, turns: 20, rec: "1:36.169", recBy: "Leclerc '19" },
    mexico: { len: "4.304", laps: 71, turns: 17, rec: "1:17.774", recBy: "Bottas '21" },
    interlagos: { len: "4.309", laps: 71, turns: 15, rec: "1:10.540", recBy: "Bottas '18" },
    saopaulo: { len: "4.309", laps: 71, turns: 15, rec: "1:10.540", recBy: "Bottas '18" },
    vegas: { len: "6.201", laps: 50, turns: 17, rec: "1:35.490", recBy: "Piastri '23" },
    lusail: { len: "5.419", laps: 57, turns: 16, rec: "1:22.384", recBy: "Verstappen '24" },
    qatar: { len: "5.419", laps: 57, turns: 16, rec: "1:22.384", recBy: "Verstappen '24" },
    yas: { len: "5.281", laps: 58, turns: 16, rec: "1:25.637", recBy: "Verstappen '21" },
    abudhabi: { len: "5.281", laps: 58, turns: 16, rec: "1:25.637", recBy: "Verstappen '21" },
  };
  function circuitFacts(race) {
    const hay = `${race?.circuit || ""} ${race?.loc || ""} ${race?.name || ""}`.toLowerCase().replace(/[^a-z]/g, "");
    for (const key of Object.keys(CIRCUIT_FACTS)) {
      if (hay.includes(key)) return CIRCUIT_FACTS[key];
    }
    return null;
  }

  // The circuit file's own facts first, then the built-in table.
  function raceFacts(race) {
    const circuit = circuitFor(race);
    const own = circuit?.facts || {};
    const fallback = circuitFacts(race);
    return {
      length: String(own.length || fallback?.len || "").replace(/\s*km/i, "").trim(),
      laps: raceLaps(circuit, race) || fallback?.laps || null,
      turns: own.corners || fallback?.turns || null,
      record: own.lapRecord || fallback?.rec || "",
      recordBy: own.lapRecord ? [own.recordHolder, own.recordYear].filter(Boolean).join(", ") : String(fallback?.recBy || "").replace(/ '(\d\d)$/, ", 20$1"),
    };
  }

  // Factual model — current championship data only. NO projections are computed
  // here: every projected number shown in the UI comes from the AI daily run
  // (see aiProjection). This keeps non-AI numbers out of the projection views.
  function buildModel(D) {
    const standings = Array.isArray(D.standings) ? D.standings : [];
    const season = D.seasonSummary || {};
    const totalRounds = finite(season.totalRounds, (D.schedule || []).length || 0);
    const roundsDone = (D.schedule || []).filter((race) => race.status === "done").length;
    // Last season's points are not a head start on this one.
    const isNewSeason = Boolean(lastSeasonOf(D));
    const roundsLeft = Math.max(0, (totalRounds || 0) - roundsDone);

    const grid = new Set((D.drivers || []).map((driver) => driver.code));
    const drivers = standings.filter((row) => !isNewSeason || grid.has(row.code)).map((row, index) => {
      const code = String(row.code || "").toUpperCase();
      const driver = D.byCode?.[code] || D.byCode?.[row.code] || {};
      const driverForm = D.driverForm || {};
      const form = Array.isArray(driverForm[code])
        ? driverForm[code]
        : Array.isArray(driverForm[String(row.code || "").toUpperCase()])
          ? driverForm[String(row.code || "").toUpperCase()]
          : Array.isArray(driver.form)
            ? driver.form
            : [];
      return {
        code,
        pos: finite(row.pos, index + 1),
        name: driver.name || row.name || row.code,
        last: lastName(driver.name || row.name, row.code),
        team: driver.team || "",
        abbr: driver.abbr || "",
        color: driver.color || TEAM_FALLBACK[driver.abbr] || "var(--text-3)",
        num: driver.num,
        photo: driver.remoteImage || driver.image || "",
        pts: isNewSeason ? 0 : finite(row.pts),
        wins: isNewSeason ? 0 : finite(row.wins),
        form,
      };
    });
    const byCode = new Map(drivers.map((d) => [d.code, d]));

    const constructors = (Array.isArray(D.constructors) ? D.constructors : []).map((team, index) => {
      const roster = drivers.filter((d) => d.abbr === team.abbr);
      return {
        abbr: String(team.abbr || "").toUpperCase(),
        name: team.name,
        color: team.color || TEAM_FALLBACK[team.abbr] || "var(--text-3)",
        logo: team.logo || "",
        pos: finite(team.pos, index + 1),
        pts: isNewSeason ? 0 : finite(team.pts),
        roster,
      };
    }).sort((a, b) => (a.pos || 99) - (b.pos || 99) || b.pts - a.pts);

    return { drivers, byCode, constructors, roundsDone, roundsLeft, totalRounds };
  }

  // AI projection accessor — reads the projected order, points, win%, reasons and
  // strategy straight from a daily AI page. Returns available=false when the AI
  // has not computed this page, so the UI can show a pending state instead of
  // inventing numbers.
  function aiProjection(page) {
    const preds = page?.predictions || {};
    const candidates = new Map();
    const merge = (arr, fromLeaderboard) => (Array.isArray(arr) ? arr : []).forEach((it, i) => {
      const code = String(it.code || "").toUpperCase();
      if (!code) return;
      const prev = candidates.get(code) || {};
      candidates.set(code, {
        code,
        label: it.label || prev.label || code,
        projectedPoints: it.projectedPoints != null ? finite(it.projectedPoints) : (prev.projectedPoints ?? null),
        probability: Math.max(prev.probability || 0, finite(it.probability)),
        confidence: Math.max(prev.confidence || 0, finite(it.confidence)),
        reason: it.reason || prev.reason || "",
        rank: fromLeaderboard ? i : (prev.rank ?? null),
      });
    });
    merge(preds.leaderboard, true);
    merge(preds.winner, false);
    merge(preds.podium, false);
    const orderSource = Array.isArray(preds.leaderboard) && preds.leaderboard.length
      ? preds.leaderboard
      : (Array.isArray(preds.winner) ? preds.winner : []);
    const order = orderSource.map((it) => String(it.code || "").toUpperCase()).filter(Boolean);
    return {
      available: Boolean(preds.available) && candidates.size > 0,
      summary: page?.summary || preds.summary || "",
      confidence: finite(preds.confidence),
      caveat: preds.caveat || "",
      candidates,
      order,
      watchlist: Array.isArray(preds.watchlist) ? preds.watchlist : [],
      alerts: Array.isArray(page?.alerts) ? page.alerts : [],
      visualization: page?.visualization || null,
    };
  }

  // Combine a factual driver/team row with its AI projection candidate.
  function projectedRow(base, candidate) {
    return {
      ...base,
      projectedPoints: candidate?.projectedPoints ?? null,
      probability: candidate?.probability || 0,
      reason: candidate?.reason || "",
      label: candidate?.label || base?.name || base?.last,
    };
  }

  /* ---------------- shared pieces ---------------- */

  function getPage(daily, id) {
    return (Array.isArray(daily?.pages) ? daily.pages : []).find((page) => page.id === id) || null;
  }

  const NO_VALUE = "–";
  function projPtsText(value) { return value != null ? value : NO_VALUE; }
  function winText(value) { return value > 0 ? (value < 0.005 ? "<1%" : pct(value)) : NO_VALUE; }

  function FormChips({ form }) {
    const items = (Array.isArray(form) ? form : []).slice(-5);
    if (!items.length) return <span className="ax-cap">No races yet</span>;
    return <span className="ax-chips">{items.map((place, index) => <span key={index}>{Number(place) > 0 ? place : NO_VALUE}</span>)}</span>;
  }

  function Reach({ now, total, max, color }) {
    const share = (value) => `${clamp(finite(value) / Math.max(1, max), 0, 1) * 100}%`;
    return <span className="cop-reach__bar"><i style={{ width: share(total) }} />{now != null && <i style={{ width: share(now) }} />}<span className="cop-reach__end" style={{ left: share(total), background: color }} /></span>;
  }

  /* What a page shows until it has a projection: why, and the one thing to do. */
  function Notice({ status, daily, what, codes, onRun, onConnect, isShort }) {
    const [title, body, action] = !status.connected
      ? ["Bring your own AI", "Copilot uses your ChatGPT or Grok account to project the title, plan strategy and answer questions. Everything else works without it.", <Btn kind="primary" onClick={onConnect}>Connect an AI</Btn>]
      : daily.status === "failed"
        ? ["The last run didn’t finish", daily.error || "Your AI stopped before it was done.", <Btn kind="primary" icon="refresh" onClick={onRun}>Try again</Btn>]
        : ["No projection yet", `Run Copilot to project ${what}. It reads the standings, recent form, timing and news.`, <Btn kind="primary" onClick={onRun}>Run now</Btn>];
    return (
      <section className={cx("ax-card cop-hero cop-start", isShort && "is-short")}>
        <div className="cop-hero__copy"><h2 className="ax-title">{title}</h2><p style={{ maxWidth: "46ch" }}>{body}</p>{action}</div>
        <div className="cop-hero__figures">{codes.slice(0, 2).map((code) => <Figure key={code} code={code} height={isShort ? 310 : 520} />)}</div>
      </section>
    );
  }

  const STEP_LABELS = { waiting: "Waiting", thinking: "Now", computed: "Done", failed: "Didn’t finish" };
  const STEP_ICONS = { waiting: "clock", thinking: "refresh", computed: "check", failed: "close" };

  function RunSteps({ run }) {
    return (
      <Card title="This run" sub={`${run.completed} of ${run.total} done`}>
        {run.items.map((item) => (
          <div className="cop-step" data-state={item.status} key={item.id || item.title}>
            <Icon name={STEP_ICONS[item.status] || "clock"} size={16} />{TAB_TITLES[item.id] || item.title}<span className="ax-end">{STEP_LABELS[item.status] || item.status}</span>
          </div>
        ))}
        {run.error && <p className="ax-cap" style={{ marginTop: 10 }}>{run.error}</p>}
      </Card>
    );
  }

  function RunView({ run, race }) {
    const current = run.items.find((item) => item.status === "thinking");
    return (
      <React.Fragment>
        <section className="ax-card cop-run"><LapLoader race={race} label={current ? `Working on ${(TAB_TITLES[current.id] || current.title || "").toLowerCase()}` : "Getting started"} detail="You can leave this page. It keeps going." /></section>
        <RunSteps run={run} />
      </React.Fragment>
    );
  }

  /* ---------------- drivers ---------------- */

  // Three true points per driver: zero at the start, points now, projected points at the end.
  function TitleChart({ rows, roundsDone, totalRounds }) {
    const [width, height, right] = [900, 280, 150];
    const max = Math.max(1, ...rows.map((row) => row.projectedPoints)) * 1.04;
    const x = (round) => 4 + (round / Math.max(1, totalRounds)) * (width - right);
    const y = (points) => height - 30 - (points / max) * (height - 46);
    // Names sit beside the line ends, pushed apart when they would touch.
    const labelY = rows.reduce((placed, row) => [...placed, Math.max(y(row.projectedPoints) + 5, placed.length ? placed[placed.length - 1] + 18 : 0)], []);
    const step = [50, 100, 200].find((value) => max / value <= 5) || 200;
    return (
      <svg className="cop-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={"Projected points: " + rows.map((row) => `${row.last} ${row.projectedPoints}`).join(", ")}>
        {Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => <line key={index} x1="4" x2={x(totalRounds)} y1={y(index * step)} y2={y(index * step)} stroke="var(--line-1)" />)}
        <line x1={x(roundsDone)} x2={x(roundsDone)} y1="8" y2={y(0)} stroke="var(--line-3)" />
        {rows.map((row, index) => (
          <g key={row.code}>
            <path d={`M${x(0)} ${y(0)}L${x(roundsDone)} ${y(row.pts || 0)}`} stroke={row.color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d={`M${x(roundsDone)} ${y(row.pts || 0)}L${x(totalRounds)} ${y(row.projectedPoints)}`} stroke={row.color} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="1 7" />
            <circle cx={x(totalRounds)} cy={y(row.projectedPoints)} r="5" fill={row.color} />
            <text x={x(totalRounds) + 14} y={labelY[index]}><tspan className="is-name">{row.last}</tspan><tspan dx="6">{row.projectedPoints}</tspan></text>
          </g>
        ))}
        <circle cx={x(roundsDone)} cy={y(0)} r="6" fill="var(--accent)" />
        <text x="4" y={height - 4}>Start</text>
        <text x={x(roundsDone)} y={height - 4} textAnchor="middle">Now, round {roundsDone}</text>
        <text x={x(totalRounds)} y={height - 4} textAnchor="end">Round {totalRounds}</text>
      </svg>
    );
  }

  function StandingsTable({ rows }) {
    if (!rows.length) return null;
    return (
      <Card title="Standings now" sub="Points so far, not a projection">
        <table className="ax-table">
          <colgroup><col style={{ width: 52 }} /><col /><col style={{ width: 210 }} /><col style={{ width: 80 }} /><col style={{ width: 90 }} /></colgroup>
          <thead><tr><th>Pos</th><th>Driver</th><th>Last five</th><th className="is-num">Wins</th><th className="is-num">Points</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.code}><td>{row.pos}</td><td><Who code={row.code} /></td><td><FormChips form={row.form} /></td><td className="is-num">{row.wins}</td><td className="is-num ax-med">{row.pts}</td></tr>)}</tbody>
        </table>
      </Card>
    );
  }

  function DriversTab({ model, page, updated, notice }) {
    const proj = aiProjection(page);
    if (!proj.available || !proj.order.length) {
      return <React.Fragment>{notice("the drivers’ title", model.drivers.map((row) => row.code), model.drivers.length > 0)}<StandingsTable rows={model.drivers.slice(0, 10)} /></React.Fragment>;
    }
    const ranked = proj.order.map((code) => {
      const candidate = proj.candidates.get(code);
      const base = model.byCode.get(code) || { code, name: candidate?.label || code, last: candidate?.label || code, color: "var(--text-3)", pts: null, form: [] };
      return projectedRow(base, candidate);
    });
    const leader = ranked[0];
    const charted = ranked.filter((row) => row.projectedPoints != null).slice(0, 5).sort((a, b) => b.projectedPoints - a.projectedPoints);
    return (
      <React.Fragment>
        <section className="ax-card cop-hero">
          <div className="cop-hero__copy">
            <h2 className="ax-title">{leader.last} is on course for the title</h2>
            {proj.summary && <p>{proj.summary}</p>}
            {charted.length > 1 && model.totalRounds > model.roundsDone && <TitleChart rows={charted} roundsDone={model.roundsDone} totalRounds={model.totalRounds} />}
          </div>
          <div className="cop-hero__figures"><Figure code={leader.code} height={420} /></div>
        </section>
        <Card title="Projected final order" sub={[updated && `Updated ${updated}`, proj.confidence > 0 && `${pct(proj.confidence)} sure`].filter(Boolean).join(", ")}>
          <table className="ax-table cop-table">
            <colgroup><col style={{ width: 48 }} /><col style={{ width: 210 }} /><col /><col className="is-wide" style={{ width: 196 }} /><col style={{ width: 84 }} /><col style={{ width: 84 }} /><col style={{ width: 76 }} /></colgroup>
            <thead><tr><th>Pos</th><th>Driver</th><th>Why</th><th className="is-wide">Last five</th><th className="is-num">Title chance</th><th className="is-num">Now</th><th className="is-num">Final</th></tr></thead>
            <tbody>{ranked.map((row, index) => (
              <tr key={row.code}>
                <td>{index + 1}</td><td><Who code={row.code} /></td><td style={{ whiteSpace: "normal" }}><span className="cop-why">{row.reason || NO_VALUE}</span></td><td className="is-wide"><FormChips form={row.form} /></td>
                <td className="is-num">{winText(row.probability)}</td><td className="is-num">{projPtsText(row.pts)}</td><td className="is-num ax-med">{projPtsText(row.projectedPoints)}</td>
              </tr>
            ))}</tbody>
          </table>
          {proj.caveat && <p className="ax-cap" style={{ marginTop: 12 }}>{proj.caveat}</p>}
        </Card>
      </React.Fragment>
    );
  }

  /* ---------------- constructors ---------------- */

  function teamCandidate(consProj, team) {
    const byAbbr = consProj.candidates.get(String(team.abbr || "").toUpperCase());
    if (byAbbr) return byAbbr;
    const want = String(team.name || "").toLowerCase();
    for (const candidate of consProj.candidates.values()) {
      const label = String(candidate.label || candidate.code || "").toLowerCase();
      if (label && (label.includes(want) || want.includes(label))) return candidate;
    }
    return null;
  }

  // A team's projected points are its drivers' projected points added up, so the two tabs
  // always agree. The team's own projection is used only when the drivers' one is missing.
  function projectedTeams(model, consProj, driversProj) {
    return model.constructors.map((team) => {
      const candidate = teamCandidate(consProj, team);
      const split = team.roster.map((driver) => ({ code: driver.code, points: driversProj.available ? driversProj.candidates.get(driver.code)?.projectedPoints ?? null : null }));
      const known = split.filter((item) => item.points != null);
      return {
        ...team, split, reason: candidate?.reason || "", chance: candidate?.probability || 0,
        projPts: known.length ? known.reduce((sum, item) => sum + item.points, 0) : candidate?.projectedPoints ?? null,
      };
    }).filter((team) => team.projPts != null).sort((a, b) => b.projPts - a.projPts);
  }

  function ConstructorsTab({ model, page, driversPage, updated, notice }) {
    const proj = aiProjection(page);
    const ranked = projectedTeams(model, proj, aiProjection(driversPage));
    if (!proj.available || !ranked.length) {
      return (
        <React.Fragment>
          {notice("the constructors’ title", (model.constructors[0]?.roster || []).map((driver) => driver.code), model.constructors.length > 0)}
          {model.constructors.length > 0 && (
            <Card title="Standings now" sub="Points so far, not a projection">
              <table className="ax-table">
                <colgroup><col style={{ width: 52 }} /><col /><col style={{ width: 300 }} /><col style={{ width: 90 }} /></colgroup>
                <thead><tr><th>Pos</th><th>Team</th><th>Drivers</th><th className="is-num">Points</th></tr></thead>
                <tbody>{model.constructors.map((team) => <tr key={team.abbr}><td>{team.pos}</td><td><TeamCell team={team} /></td><td className="ax-dim">{team.roster.map((driver) => driver.last).join(", ") || NO_VALUE}</td><td className="is-num ax-med">{team.pts}</td></tr>)}</tbody>
              </table>
            </Card>
          )}
        </React.Fragment>
      );
    }
    const leader = ranked[0];
    const total = ranked.reduce((sum, team) => sum + team.projPts, 0) || 1;
    return (
      <React.Fragment>
        <section className="ax-card cop-hero">
          <div className="cop-hero__copy">
            <h2 className="ax-title">{leader.name} is on course for the title</h2>
            {proj.summary && <p>{proj.summary}</p>}
            {ranked.slice(0, 5).map((team) => (
              <div className="cop-reach" key={team.abbr}><span><TeamLogo team={team} size={28} /><span className="ax-ell">{team.name}</span></span><Reach now={team.pts} total={team.projPts} max={leader.projPts} color={team.color} /><b>{team.projPts}</b></div>
            ))}
            <p className="ax-cap" style={{ margin: "10px 0 0" }}>Bright is points now. The dot is the projected total.</p>
          </div>
          <div className="cop-hero__figures">{leader.roster.slice(0, 2).map((driver) => <Figure key={driver.code} code={driver.code} height={390} />)}</div>
        </section>
        <Card title="Share of all points" sub="Projected, end of season">
          <div className="share">
            {ranked.map((team) => {
              const share = team.projPts / total;
              return <div className="share__seg" key={team.abbr} title={`${team.name}, ${team.projPts} points`} style={{ flex: `${Math.max(1, team.projPts)} 1 0`, padding: share >= 0.06 ? undefined : 0, background: team.color, color: "#0a0d12" }}>{share >= 0.06 ? `${team.abbr} ${Math.round(share * 100)}%` : ""}</div>;
            })}
          </div>
        </Card>
        <Card title="Projected final order" sub={[updated && `Updated ${updated}`, proj.confidence > 0 && `${pct(proj.confidence)} sure`].filter(Boolean).join(", ")}>
          <table className="ax-table cop-table">
            <colgroup><col style={{ width: 48 }} /><col style={{ width: 190 }} /><col /><col style={{ width: 246 }} /><col style={{ width: 84 }} /><col style={{ width: 70 }} /><col style={{ width: 70 }} /></colgroup>
            <thead><tr><th>Pos</th><th>Team</th><th>Why</th><th>From each driver</th><th className="is-num">Title chance</th><th className="is-num">Now</th><th className="is-num">Final</th></tr></thead>
            <tbody>{ranked.map((team, index) => (
              <tr key={team.abbr}>
                <td>{index + 1}</td><td><TeamCell team={team} /></td><td style={{ whiteSpace: "normal" }}><span className="cop-why">{team.reason || NO_VALUE}</span></td>
                <td><span className="contrib">{team.split.slice(0, 2).map((item) => <span className="contrib__seg" key={item.code} title={model.byCode.get(item.code)?.name}><Portrait code={item.code} size={30} /><span>{item.code} <b>{projPtsText(item.points)}</b></span></span>)}</span></td>
                <td className="is-num">{winText(team.chance)}</td><td className="is-num">{team.pts}</td><td className="is-num ax-med">{team.projPts}</td>
              </tr>
            ))}</tbody>
          </table>
          {proj.caveat && <p className="ax-cap" style={{ marginTop: 12 }}>{proj.caveat}</p>}
        </Card>
      </React.Fragment>
    );
  }

  function TeamCell({ team }) {
    return <span className="ax-who"><TeamLogo team={team} size={32} /><span className="ax-ell"><b>{team.name}</b></span></span>;
  }

  /* ---------------- this weekend and next weekend ---------------- */

  // Values come straight from the AI page's own lists.
  function predictionPicks(page, model, kind) {
    const list = Array.isArray(page?.predictions?.[kind]) ? page.predictions[kind] : [];
    return list.slice(0, 4).map((item) => {
      const code = String(item.code || "").toUpperCase();
      const driver = model.byCode.get(code);
      return { code, name: driver?.name || item.label || code, last: driver?.last || item.label || code, team: driver?.team || "", prob: finite(item.probability), reason: item.reason || "" };
    });
  }

  function PicksCard({ title, picks, sub, note }) {
    const best = Math.max(0.01, ...picks.map((pick) => pick.prob));
    return (
      <Card title={title} sub={sub}>
        <div style={{ margin: "-10px 0 -8px" }}>
          {picks.map((pick) => (
            <div className="cop-pick" key={pick.code}>
              <Portrait code={pick.code} size={36} />
              <div>
                <div className="cop-pick__top"><span className="ax-med">{pick.name}</span><b>{winText(pick.prob)}</b></div>
                <div className="cop-pick__bar"><i style={{ width: `${(pick.prob / best) * 100}%` }} /></div>
                <span className="cop-why">{[note?.(pick), pick.reason].filter(Boolean).join(" ")}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  function OrderCard({ proj, model, title }) {
    return (
      <Card title={title} className="cop-order">
        <ol className="ax-list">
          {proj.order.slice(0, 6).map((code, index) => {
            const driver = model.byCode.get(code);
            return <li key={code}><span className="ax-list__n">{index + 1}</span><Portrait code={code} size={30} /><span className="ax-ell">{driver?.name || proj.candidates.get(code)?.label || code}</span></li>;
          })}
        </ol>
      </Card>
    );
  }

  function averageFinish(form) {
    const places = form.slice(-5).map((place) => (Number(place) > 0 ? Number(place) : 21));
    return places.length ? places.reduce((sum, place) => sum + place, 0) / places.length : 99;
  }

  function formRanked(model) {
    return model.drivers.filter((row) => row.form.length).sort((a, b) => averageFinish(a.form) - averageFinish(b.form)).slice(0, 6);
  }

  function FormCard({ rows }) {
    return (
      <Card title="Form coming in" sub="Best average, last five">
        <div className="ax-list">{rows.map((row) => <div key={row.code}><Dot color={row.color} /><span className="ax-ell">{row.last}</span><span className="ax-list__end"><FormChips form={row.form} /></span></div>)}</div>
      </Card>
    );
  }

  function watchNotes(proj) {
    return [...proj.alerts.map((item) => [item.title || item.label, item.body || item.detail || item.text]), ...proj.watchlist.map((item) => [item.label, item.reason || item.prediction])]
      .filter(([title, body]) => title || body).slice(0, 5);
  }

  function WatchCard({ notes }) {
    return <Card title="What could change it"><div style={{ margin: "-10px 0 -8px" }}>{notes.map(([title, body], index) => <div className="cop-note" key={index}>{title && <b className="ax-med">{title}</b>}<span className="cop-why">{body}</span></div>)}</div></Card>;
  }

  function StrategyCard({ page, race, facts }) {
    const viz = page?.visualization;
    const rows = Array.isArray(viz?.rows) ? viz.rows.filter((row) => Array.isArray(row.stints) && row.stints.length) : [];
    if (!rows.length) return null;
    const isActual = String(viz.stintMode || "projected").toLowerCase() === "actual";
    const laps = race?.laps || facts.laps;
    return (
      <Card title={isActual ? "Strategy" : "Projected strategy"} sub={laps ? `${laps} laps` : viz.subtitle} aside={<span className="ax-cap">{rows.some((row) => finite(row.confidence) > 0) ? "How sure" : ""}</span>}>
        {rows.slice(0, 6).map((row, index) => (
          <div className="cop-plan" key={`${row.code}-${index}`}>
            <Who code={String(row.code || "").toUpperCase()} sub={stopsText(row)} />
            <Stints stints={row.stints} />
            <span className="cop-why">{row.recommendation || row.label}</span>
            <b>{finite(row.confidence) > 0 ? pct(row.confidence) : ""}</b>
          </div>
        ))}
        {Array.isArray(viz.notes) && viz.notes.length > 0 && <p className="ax-cap" style={{ marginTop: 12 }}>{viz.notes.join(" ")}</p>}
      </Card>
    );
  }

  // pitStops can arrive as prose such as "2 projected".
  function stopsText(row) {
    const parsed = parseInt(row.pitStops, 10);
    const stops = Number.isFinite(parsed) && parsed >= 0 ? parsed : Math.max(0, row.stints.length - 1);
    return stops === 1 ? "One stop" : `${stops} stops`;
  }

  function WeekendTab({ model, page, race, isNext, notice }) {
    const proj = aiProjection(page);
    const facts = raceFacts(race);
    const raceName = race?.name && race.name !== "Formula 1" ? race.name : "";
    if (!proj.available && !proj.summary) return notice(isNext ? "the next Grand Prix" : "this weekend’s race", model.drivers.map((row) => row.code), false);

    const winners = predictionPicks(page, model, "winner");
    const podium = predictionPicks(page, model, "podium");
    const podiumChance = new Map(podium.map((pick) => [pick.code, pick.prob]));
    const favourite = winners[0] || podium[0];
    const weather = race?.weather || {};
    const degrees = (value) => (value ? `${String(value).replace(/\s*°.*$/, "")}°` : "");
    const notes = watchNotes(proj);
    const form = formRanked(model);
    const cards = [
      winners.length > 0 && <PicksCard title="Win chance" picks={winners} note={(pick) => (podiumChance.get(pick.code) > 0 ? `Podium ${pct(podiumChance.get(pick.code))}.` : "")} />,
      !winners.length && podium.length > 0 && <PicksCard title="Podium chance" picks={podium} />,
      proj.order.length > 0 && <OrderCard proj={proj} model={model} title="Projected order" />,
      notes.length > 0 && <WatchCard notes={notes} />,
      form.length > 0 && <FormCard rows={form} />,
      !isNext && !proj.available && <Card title="Conditions" sub={race?.circuit}><Facts rows={[["Air", degrees(weather.air)], ["Track", degrees(weather.track)], ["Sky", weather.cond], ["Rain", weather.rain], ["Wind", weather.wind], ["Humidity", weather.humidity]]} /></Card>,
    ].filter(Boolean);
    const stats = isNext
      ? [{ label: "Length", value: facts.length && `${facts.length} km` }, { label: "Laps", value: race?.laps || facts.laps }, { label: "Turns", value: facts.turns }, { label: "Lap record", value: facts.record, note: facts.recordBy }]
      : [{ label: "Laps", value: race?.laps || facts.laps }, { label: "Air", value: degrees(weather.air) }, { label: "Track", value: degrees(weather.track) }, { label: "Rain", value: weather.rain, note: weather.cond }];
    return (
      <React.Fragment>
        <section className="ax-card cop-hero">
          <div className="cop-hero__copy">
            <h2 className="ax-title">{favourite ? `${favourite.last} is the pick for ${raceName ? `the ${raceName}` : "the race"}` : raceName || (isNext ? "Next weekend" : "This weekend")}</h2>
            <p>{proj.summary}</p>
            <Stats items={stats} />
          </div>
          {isNext ? <div style={{ alignSelf: "center", padding: "24px 0" }}><Circuit race={race} width={360} height={200} strokeWidth={3} dot={6} /></div>
            : <div className="cop-hero__figures">{(winners.length ? winners : model.drivers).slice(0, 2).map((pick) => <Figure key={pick.code} code={pick.code} height={330} />)}</div>}
        </section>
        <StrategyCard page={page} race={race} facts={facts} />
        <div className="cop-cards" data-n={cards.length} style={{ "--n": cards.length }}>{cards.map((card, index) => <React.Fragment key={index}>{card}</React.Fragment>)}</div>
        {proj.caveat && <p className="ax-cap">{proj.caveat}</p>}
      </React.Fragment>
    );
  }

  /* ---------------- ask ---------------- */

  function StrategyVisualization({ visualization }) {
    const rows = Array.isArray(visualization?.rows) ? visualization.rows.slice(0, 8) : [];
    if (!rows.length) return null;
    const valueOf = (row) => Math.max(finite(row.value), finite(row.probability), finite(row.confidence));
    const max = Math.max(...rows.map(valueOf)) || 1;
    const isShare = max <= 1;
    return (
      <Card className="cop-vis" title={visualization.title || "At a glance"} sub={visualization.subtitle}>
        {rows.map((row, index) => {
          const driver = (window.PW_DATA?.byCode || {})[row.code];
          const name = driver ? surname(driver.name) : row.label || row.code;
          return Array.isArray(row.stints) && row.stints.length
            ? <div className="cop-plan" key={index}><span className="ax-med ax-ell">{name}</span><Stints stints={row.stints} /><span className="ax-cap">{stopsText(row)}</span></div>
            : <div className="cop-reach" key={index}><span>{driver && <Portrait code={row.code} size={30} />}<span className="ax-ell">{name}</span></span><Reach total={valueOf(row)} max={isShare ? 1 : max} color={driver?.color || row.color || "var(--text-1)"} /><b>{isShare ? pct(valueOf(row)) : Math.round(valueOf(row))}</b></div>;
        })}
      </Card>
    );
  }

  function copilotThinkingStage(seconds) {
    const elapsed = Number(seconds) || 0;
    if (elapsed < 4) return "Getting the latest data";
    if (elapsed < 10) return "Reading standings, timing, form and news";
    if (elapsed < 22) return "Asking your AI";
    if (elapsed < 45) return "Still working on it";
    return "Hard questions can take up to 90 seconds";
  }

  function ChatTab({ messages, typing, thinkingSeconds, draft, setDraft, send, retry, suggested, msgsRef, providerName }) {
    return (
      <div className="cop-ask">
        <div className="cop-ask__log" ref={msgsRef}>
          {!messages.length && <div className="cop-ask__empty"><h2 className="ax-title">What do you want to know?</h2><p className="ax-dim" style={{ marginTop: 8 }}>Answers use the standings, timing, form and news in Apexline right now.</p></div>}
          {messages.map((message, index) => (
            message.who === "me" ? <div className="cop-msg is-me" key={index}>{message.text}</div>
              : message.failed ? <Card key={index}><Empty title={`${providerName} didn’t answer`} actions={<Btn small icon="refresh" onClick={() => retry(index)} disabled={typing}>Try again</Btn>}>{message.text}</Empty></Card>
              : <React.Fragment key={index}><div className="cop-msg">{message.text}</div>{message.visualization && <StrategyVisualization visualization={message.visualization} />}</React.Fragment>
          ))}
          {typing && <div className="cop-msg is-wait" role="status" aria-live="polite"><Dot /><span>{copilotThinkingStage(thinkingSeconds)}</span>{thinkingSeconds >= 10 && <span className="ax-cap" aria-hidden="true">{thinkingSeconds}s</span>}</div>}
        </div>
        {messages.length <= 2 && <div className="cop-ask__tips">{suggested.map((question) => <Btn small key={question} onClick={() => send(question)} disabled={typing}>{question}</Btn>)}</div>}
        <form className="cop-ask__box" onSubmit={(event) => { event.preventDefault(); send(); }}>
          <input aria-label="Ask Copilot" placeholder="Ask about any driver, race or season" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <span className="ax-cap">{providerName}</span>
          <button type="submit" className="ax-btn is-primary cop-ask__send" aria-label="Send" disabled={!draft.trim() || typing}><Icon name="arrowUp" size={18} /></button>
        </form>
      </div>
    );
  }

  /* ---------------- main ---------------- */

  const INSIGHT_TABS = [
    { id: "drivers-championship", label: "Drivers", title: "The drivers’ title" },
    { id: "constructors-championship", label: "Constructors", title: "The constructors’ title" },
    { id: "current-weekend", label: "This weekend", title: "This weekend" },
    { id: "next-weekend", label: "Next weekend", title: "Next weekend" },
    { id: "ask-copilot", label: "Ask" },
  ];
  const TAB_TITLES = Object.fromEntries(INSIGHT_TABS.map((tab) => [tab.id, tab.title]));

  function runProgress(daily) {
    const progress = daily.progress || {};
    const state = daily.status === "ready" ? "computed" : daily.status === "failed" ? "failed" : "waiting";
    const items = Array.isArray(progress.items) && progress.items.length
      ? progress.items
      : INSIGHT_TABS.filter((tab) => tab.title).map((tab) => ({ id: tab.id, title: tab.title, status: state }));
    const total = Math.max(1, Number(progress.totalPages || items.length || 1));
    return { items, total, error: progress.error || "", completed: clamp(Number(progress.completedPages || (daily.status === "ready" ? total : 0)), 0, total) };
  }

  function providerLabel() {
    const selected = localStorage.getItem("pw-ai-model") || "";
    return selected.startsWith("grok") ? "Grok" : selected.startsWith("codex") ? "ChatGPT" : "Your AI";
  }

  function Copilot({ onNavigate }) {
    const { data: D, connection, dataSource, refreshData } = window.PW.usePitWall();
    const daily = D.copilot?.daily || { status: connection.aiConfigured ? "pending" : "not_configured", pages: [] };
    const [activeTab, setActiveTab] = React.useState(() => {
      try { return localStorage.getItem("pw-copilot-tab") || "drivers-championship"; } catch { return "drivers-championship"; }
    });

    const model = React.useMemo(() => buildModel(D), [D]);

    const nextRace = React.useMemo(() => {
      const schedule = Array.isArray(D.schedule) ? D.schedule : [];
      const round = finite(D.race?.round, 0);
      return schedule.find((r) => finite(r.rnd) === round + 1)
        || schedule.find((r) => r.status === "upcoming" && finite(r.rnd) > round)
        || schedule.find((r) => r.status === "upcoming")
        || null;
    }, [D.schedule, D.race]);

    // chat plumbing (preserved from prior implementation)
    const suggested = [
      "Who wins the next race?",
      "How tight is the fight for second?",
      "Who is in the best form?",
    ];
    const [messages, setMessages] = React.useState([]);
    const [draft, setDraft] = React.useState("");
    const [typing, setTyping] = React.useState(false);
    const [thinkingSeconds, setThinkingSeconds] = React.useState(0);
    const [rerunningScope, setRerunningScope] = React.useState("");
    const [progressOpen, setProgressOpen] = React.useState(false);
    const msgsRef = React.useRef(null);
    const rerunning = Boolean(rerunningScope);
    const dailyPending = daily.status === "pending";

    React.useEffect(() => {
      try { localStorage.setItem("pw-copilot-tab", activeTab); } catch {}
    }, [activeTab]);

    React.useEffect(() => {
      if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    }, [messages, typing, activeTab]);

    React.useEffect(() => {
      if (daily.status !== "pending" || !refreshData) return undefined;
      const timer = setInterval(() => refreshData(), 5000);
      return () => clearInterval(timer);
    }, [daily.status, refreshData]);

    React.useEffect(() => {
      if (!typing) {
        setThinkingSeconds(0);
        return undefined;
      }
      setThinkingSeconds(0);
      const timer = setInterval(() => setThinkingSeconds((seconds) => seconds + 1), 1000);
      return () => clearInterval(timer);
    }, [typing]);

    function aiSnapshot() {
      return {
        race: D.race,
        seasonSummary: D.seasonSummary,
        drivers: D.drivers.slice(0, 22),
        standings: D.standings.slice(0, 22),
        constructors: D.constructors.slice(0, 11),
        driverForm: D.driverForm || {},
        formRounds: (D.formRounds || []).slice(0, 30),
        sessions: D.sessions || [],
        timing: (D.timing || []).slice(0, 22),
        battlePairs: D.battlePairs || [],
        strategyContext: D.strategyContext || null,
        news: (D.news || []).slice(0, 8),
        source: dataSource,
      };
    }

    function canned(q) {
      const s = q.toLowerCase();
      if (s.includes("standings") || s.includes("leader") || s.includes("title")) return D.standings.length ? `Current leader: ${D.byCode[D.standings[0].code]?.name || D.standings[0].code} on ${D.standings[0].pts} points.` : "Current standings have not loaded yet.";
      if (s.includes("next")) return nextRace?.name ? `Next event: ${nextRace.name} at ${nextRace.circuit || nextRace.loc || "the listed circuit"}.` : "The schedule feed has not loaded yet.";
      return "Copilot can only answer from the desktop app. Here it knows the standings and the schedule.";
    }

    async function send(text) {
      const q = (text || draft).trim();
      if (!q || typing) return;
      setMessages((m) => [...m, { who: "me", text: q }]);
      setDraft("");
      setTyping(true);
      if (!connection.aiConfigured || !window.pitwall?.ai?.ask) {
        setTyping(false);
        setMessages((m) => [...m, { who: "ai", text: canned(q) }]);
        return;
      }
      try {
        const answer = await window.pitwall.ai.ask(aiRequestOptions({ prompt: q, snapshot: aiSnapshot() }));
        setMessages((m) => [...m, { who: "ai", text: answer.summary || canned(q), visualization: answer.visualization || null }]);
      } catch (error) {
        setMessages((m) => [...m, { who: "ai", failed: true, text: error.message || "No reply came back. Check your connection, then try again." }]);
      } finally {
        setTyping(false);
      }
    }

    // Ask the question above a failed answer again, in its place.
    function retry(index) {
      const question = messages[index - 1]?.text;
      if (!question || typing) return;
      setMessages((current) => current.filter((_, position) => position !== index && position !== index - 1));
      send(question);
    }

    function openAiSettings() {
      window.PW.openSettings?.("ai");
      onNavigate?.("settings");
    }

    function newChat() {
      setMessages([]);
      setDraft("");
      setTyping(false);
    }

    async function rerunAnalysis(scope = "all") {
      if (!refreshData || rerunning || dailyPending) return;
      const scoped = scope === "tab" && activeTab !== "ask-copilot";
      setRerunningScope(scoped ? "tab" : "all");
      try {
        await refreshData({ forceRefresh: true, forceCopilotRefresh: true, forceCopilotPageId: scoped ? activeTab : "" });
      } finally {
        setRerunningScope("");
      }
    }

    const run = runProgress(daily);
    const isWorking = dailyPending || rerunning;
    const updated = timeLabel(daily.generatedAt || daily.updatedAt);
    const isAsk = activeTab === "ask-copilot";
    const status = { connected: Boolean(connection.aiConfigured) };
    const notice = (what, codes, hasMore) => (isWorking && status.connected
      ? <RunView run={run} race={nextRace || D.race} />
      : <Notice status={status} daily={daily} what={what} codes={codes} isShort={hasMore && status.connected} onRun={() => rerunAnalysis("tab")} onConnect={openAiSettings} />);
    const page = getPage(daily, activeTab);

    return (
      <div className="ax cop">
        <TopControls>
          <Seg label="Copilot views" value={activeTab} onChange={setActiveTab} options={INSIGHT_TABS.map((tab) => ({ value: tab.id, label: tab.label }))} />
          {status.connected && isAsk && messages.length > 0 && <Btn small icon="plus" onClick={newChat}>New chat</Btn>}
          {status.connected && !isAsk && isWorking && <Btn small onClick={() => setProgressOpen((open) => !open)} aria-expanded={progressOpen}><Dot color="var(--accent)" />{run.completed} of {run.total} done</Btn>}
          {status.connected && !isAsk && !isWorking && <React.Fragment><Btn small icon="refresh" onClick={() => rerunAnalysis("tab")} aria-label="Run this view again"><span className="cop-again">Run again</span></Btn><Btn small kind="ghost" onClick={() => rerunAnalysis("all")}>Run all</Btn></React.Fragment>}
        </TopControls>
        {progressOpen && isWorking && !isAsk && page?.predictions?.available && <RunSteps run={run} />}
        {activeTab === "drivers-championship" && <DriversTab model={model} page={page} updated={updated} notice={notice} />}
        {activeTab === "constructors-championship" && <ConstructorsTab model={model} page={page} driversPage={getPage(daily, "drivers-championship")} updated={updated} notice={notice} />}
        {activeTab === "current-weekend" && <WeekendTab model={model} page={page} race={D.race} notice={notice} />}
        {activeTab === "next-weekend" && <WeekendTab model={model} page={page} race={nextRace} isNext notice={notice} />}
        {isAsk && (status.connected ? (
          <ChatTab messages={messages} typing={typing} thinkingSeconds={thinkingSeconds} draft={draft} setDraft={setDraft} send={send} retry={retry} suggested={suggested} msgsRef={msgsRef} providerName={providerLabel()} />
        ) : notice("", model.drivers.map((row) => row.code), false))}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Copilot = Copilot;
})();
