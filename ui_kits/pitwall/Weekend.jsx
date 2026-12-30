/* Apexline Weekend. window.PW.Weekend
   Live timing while a session runs, the recap between sessions, and what's
   coming before the first one. */
(function () {
  const {
    Btn, Card, Seg, Dot, Portrait, Figure, Who, Podium, Facts, Tyre, Flag, Live, Line, sessionProgress, Clock, Circuit, circuitFor, raceLaps, lastSeasonOf,
    Empty, Skeleton, WeatherStats, TopControls,
  } = window.PW.ui;

  const STYLE_ID = "pw-weekend-styles";
  const F1_LIVE_TIMING_POLL_INTERVAL_MS = 1000;
  const RACE_CONTROL_ROWS = 9;
  const CLOSE_BATTLE_SECONDS = 1.5;
  {
    const el = document.getElementById(STYLE_ID) || document.head.appendChild(Object.assign(document.createElement("style"), { id: STYLE_ID }));
    el.textContent = `
    .wk { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
    .wk, .wk > *, .wk__cols > *, .wk__rail { min-width: 0; }
    .wk__cols { grid-template-columns: minmax(0, 1fr) minmax(280px, 380px); }
    .wk__rail { display: flex; flex-direction: column; gap: 16px; }
    .wk__rail > .ax-card:last-child { flex: 1; }
    .wk__thirds { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .wk-hero { padding: 28px; }
    .wk-hero__top { display: flex; align-items: center; gap: 28px; }
    .wk-hero__copy { flex: 1; min-width: 0; }
    .wk-hero__meta { margin-top: 8px !important; color: var(--text-2); }
    .wk-hero__line { margin-top: 32px; }
    .wk-hero__actions { display: flex; gap: 8px; margin-top: 26px; }
    .wk-hero__lap { display: block; font-size: 34px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.2; white-space: nowrap; }
    .wk-hero__lap small { margin-left: 6px; font-size: 18px; font-weight: 400; letter-spacing: 0; color: var(--text-3); }
    .wk-hero__fact { display: flex; flex-direction: column; gap: 2px; }
    .wk-hero__fact .ax-flag { min-height: 40px; font-size: 16px; }
    .wk-recap-scroll { min-width: 0; max-width: 100%; overflow-x: auto; }
    .wk-recap-loading > span { margin-top: 12px; border-radius: 8px; }
    .wk-stories > div { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 14px; padding: 12px 0; }
    .wk-stories > div + div { border-top: 1px solid var(--line-1); }
    .wk-stories > div:last-child { padding-bottom: 0; }
    .wk-stories p { color: var(--text-2); text-wrap: pretty; }
    .wk-fast { display: flex; align-items: flex-end; padding: 0 16px 0 20px; overflow: hidden; }
    .wk-fast > div { flex: 1; min-width: 0; align-self: flex-start; padding: 20px 0; }
    .wk-fast h2 { font-size: var(--text-lg); line-height: 1.35; }
    .wk-fast__big { margin: 10px 0 14px !important; font-size: 32px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; }
    .wk-fast__name { margin: 10px 0 8px !important; font-size: 24px; letter-spacing: -0.02em; line-height: 1.15; }
    .wk-battle__line { position: relative; height: 2px; margin: 18px 6px; border-radius: 2px; background: var(--line-3); }
    .wk-battle__line i { position: absolute; top: -6px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; box-shadow: 0 0 0 3px var(--surface-card); }
    .wk-battle__gap { font-size: 20px; font-weight: 600; letter-spacing: -0.015em; }
    .wk-control > * { align-items: flex-start; padding: 10px 0; min-height: 0; }
    .wk-control > * > :first-child { flex: 0 0 28px; }
    .wk-control p { flex: 1; min-width: 0; line-height: 1.4; }
    .wk-control .ax-cap { line-height: 1.5; }
    @media (max-width: 1240px) { .wk__cols { grid-template-columns: minmax(0, 1fr) 312px; } .wk-detail { display: none; } }
    `;
  }

  function sentenceCase(value) {
    const text = String(value || "");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  }

  function pickRace(D, requestedRound) {
    const schedule = D.schedule || [];
    const requested = requestedRound ? schedule.find((race) => String(race.rnd || "") === String(requestedRound)) : null;
    return requested ||
      schedule.find((race) => race.status === "live") ||
      schedule.find((race) => race.status === "upcoming") ||
      schedule.at(-1) ||
      { name: D.race?.name || "Formula 1", circuit: D.race?.circuit || "", loc: D.race?.loc || "", rnd: Number(requestedRound) || D.race?.round || 0, sessions: D.sessions || [], startsAt: D.race?.startsAt || "" };
  }

  function pickSession(selectedRace, D, requestedSessionKind) {
    const sessions = selectedRace.sessions?.length ? selectedRace.sessions : (D.sessions || []);
    const requested = requestedSessionKind ? sessions.find((s) => raceMatchText(s.kind) === raceMatchText(requestedSessionKind)) : null;
    return requested || sessions.find((s) => s.status === "live") || sessions.find((s) => s.status === "upcoming") || sessions[0] || null;
  }

  function timingRows(D) {
    if (D.timing?.length) return D.timing;
    return (D.standings || []).map((row) => ({
      pos: row.pos,
      code: row.code,
      last: "",
      state: null,
      gap: row.pos === 1 ? "LEADER" : row.pts + " pts",
      interval: row.pos === 1 ? "LEADER" : "",
      trend: "flat",
      comp: "",
      age: "",
      pits: "",
    }));
  }

  // Change signal for live timing polls: fetchedAt and main-process diagnostics
  // differ on every response but nothing on this page renders them.
  function liveTimingChangeSignature(data) {
    if (!data || typeof data !== "object") return String(data);
    const { fetchedAt, diagnostics, ...rest } = data;
    return JSON.stringify(rest);
  }
  function liveSessionTimingRows(D, hasLiveTiming, liveTimingData) {
    if (!hasLiveTiming) return [];
    if (liveTimingData?.timing?.length) return liveTimingData.timing;
    return timingRows(D);
  }

  function liveLapCountLabel(sessionClock, race) {
    const lap = Number(sessionClock?.lapCount?.lap || race?.lap || 0);
    const laps = Number(sessionClock?.lapCount?.laps || race?.laps || 0);
    if (!Number.isFinite(lap) || lap <= 0) return "";
    return `${lap}/${Number.isFinite(laps) && laps > 0 ? laps : "—"}`;
  }

  function weekendSessionFlagFromClock(clock, fallback) {
    const fallbackFlag = fallback || { status: "green", label: "Green flag" };
    const trackCode = String(clock?.trackStatus?.status || "").trim();
    const trackMessage = String(clock?.trackStatus?.message || "").trim();
    const trackText = `${trackCode} ${trackMessage}`.toLowerCase();
    if (trackCode === "5" || /\bred\b/.test(trackText)) return { status: "red", label: "Red flag" };
    if (trackCode === "4" || /\bsafety\s*car\b|\bsc\b/.test(trackText)) return { status: "sc", label: "Safety car" };
    if (trackCode === "6" || trackCode === "7" || /\bvsc\b|virtual\s+safety\s+car/.test(trackText)) return { status: "vsc", label: "VSC" };
    if (trackCode === "2" || trackCode === "3" || /\byellow\b/.test(trackText)) return { status: "yellow", label: "Yellow flag" };
    if (trackCode === "1" || /all\s*clear|\bgreen\b/.test(trackText)) return { status: "green", label: "Green flag" };

    const sessionText = String(clock?.status || "").trim().toLowerCase();
    if (/aborted|red|suspended|stopped|interrupted/.test(sessionText)) return { status: "red", label: "Red flag" };
    if (/yellow/.test(sessionText)) return { status: "yellow", label: "Yellow flag" };
    if (/started|resumed|active|running|green/.test(sessionText)) return { status: "green", label: "Green flag" };
    return fallbackFlag;
  }

  function recapDefaultSessionKind(sessions, selectedRaceSession) {
    const live = sessions.find((s) => s.status === "live");
    const done = sessions.filter((s) => s.status === "done").at(-1);
    return live?.kind || done?.kind || selectedRaceSession?.kind || sessions[0]?.kind || "";
  }

  function sessionHasStarted(session, nowMs) {
    if (!session) return true;
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const startsAt = Date.parse(session.startsAt || session.dateStart || session.date_start || "");
    if (Number.isFinite(startsAt) && startsAt > now) return false;
    if (Number.isFinite(startsAt) && startsAt <= now) return true;
    const status = raceMatchText(session.status);
    if (status === "done" || status === "live" || status === "completed") return true;
    if (status === "upcoming" || status === "scheduled") return false;
    return true;
  }

  function sessionCountdownState(session, race, nowMs) {
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const status = raceMatchText(session?.status);
    const raceStatus = raceMatchText(race?.status);
    const startsAt = Date.parse(session?.startsAt || session?.dateStart || session?.date_start || "");
    const endsAt = Date.parse(session?.endsAt || session?.dateEnd || session?.date_end || "");
    if (status === "live") return "live";
    if (status === "done" || status === "completed" || raceStatus === "done" || raceStatus === "completed") return "done";
    if (Number.isFinite(endsAt) && endsAt <= now) return "done";
    if (Number.isFinite(startsAt) && startsAt > now) return "upcoming";
    if (Number.isFinite(startsAt) && startsAt <= now) return "done";
    return "unknown";
  }

  function raceMatchText(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function matchAnalyticsLibraryRace(selectedRace, analyticsLibrary) {
    const races = analyticsLibrary?.races || [];
    if (!races.length) return null;
    const round = String(selectedRace?.rnd || "");
    if (round) {
      const roundMatch = races.find((race) => String(race.rnd || "") === round);
      if (roundMatch) return roundMatch;
    }
    const selectedText = raceMatchText([selectedRace?.name, selectedRace?.circuit, selectedRace?.loc].filter(Boolean).join(" "));
    if (!selectedText) return null;
    return races.find((race) => {
      const raceText = raceMatchText([race.name, race.circuit, race.loc].filter(Boolean).join(" "));
      return raceText && (raceText.includes(selectedText) || selectedText.includes(raceText));
    }) || null;
  }

  function formatSeconds(value) {
    if (value == null || value === "") return "—";
    const seconds = Number(value);
    if (!Number.isFinite(seconds)) return "—";
    const whole = Math.floor(seconds);
    const millis = Math.round((seconds - whole) * 1000);
    const sec = String(whole % 60).padStart(2, "0");
    const min = Math.floor(whole / 60) % 60;
    const hour = Math.floor(whole / 3600);
    return hour ? `${hour}:${String(min).padStart(2, "0")}:${sec}.${String(millis).padStart(3, "0")}` : `${min}:${sec}.${String(millis).padStart(3, "0")}`;
  }

  function resultMetric(...values) {
    for (const value of values) {
      const seconds = Number(value);
      if (Number.isFinite(seconds) && seconds > 0) return seconds;
    }
    return null;
  }

  function computedGapValue(driver, leader, previous, options) {
    const useFastestLapFallback = options?.useFastestLapFallback !== false;
    const driverTime = resultMetric(driver?.resultDuration, useFastestLapFallback ? driver?.fastestLap : null);
    const leaderTime = resultMetric(leader?.resultDuration, useFastestLapFallback ? leader?.fastestLap : null);
    const previousTime = resultMetric(previous?.resultDuration, useFastestLapFallback ? previous?.fastestLap : null);
    return {
      gap: driverTime != null && leaderTime != null ? Math.max(0, driverTime - leaderTime) : null,
      interval: driverTime != null && previousTime != null ? Math.max(0, driverTime - previousTime) : null,
    };
  }

  function numericGap(value) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && /^[-+]?\d+(\.\d+)?$/.test(value.trim())) return Number(value);
    return null;
  }

  function formatGap(value, index) {
    if (index === 0) return "LEADER";
    const numeric = numericGap(value);
    if (numeric != null) return `+${numeric.toFixed(3)}s`;
    return value != null && value !== "" ? String(value) : "—";
  }

  function formatInterval(current, previous, index) {
    if (index === 0) return "LEADER";
    const currentGap = numericGap(current);
    const previousGap = numericGap(previous) || 0;
    return currentGap != null ? `+${Math.max(0, currentGap - previousGap).toFixed(3)}s` : "—";
  }

  function formatLapDelta(currentLaps, referenceLaps, options) {
    const current = Number(currentLaps);
    const reference = Number(referenceLaps);
    if (!Number.isFinite(current) || !Number.isFinite(reference) || current < 0 || reference <= 0) return "";
    const delta = Math.round(reference - current);
    if (delta > 0) return `+${delta} LAP${delta === 1 ? "" : "S"}`;
    return options?.sameLap && delta === 0 ? "SAME LAP" : "";
  }

  function sessionRequiresOfficialResult(sessionLabel) {
    const text = raceMatchText(sessionLabel);
    if (!text || text.includes("practice")) return false;
    return /\brace\b|\bsprint\b|qualifying|shootout/.test(text);
  }

  function sessionResultRows(D, analytics, fallbackRows, selectedSession, options) {
    if (options?.loading) return [];
    if (!sessionHasStarted(selectedSession)) return [];
    const drivers = analytics?.drivers || [];
    if (drivers.length) {
      const sessionLabel = String([analytics?.session?.name, analytics?.session?.type].filter(Boolean).join(" ")).toLowerCase();
      const useRaceClassification = /race/.test(sessionLabel);
      const usePracticeLapOrder = /practice/.test(sessionLabel);
      const useLapOrder = /practice|qualifying/.test(sessionLabel);
      const sessionResultCount = Number(analytics?.counts?.sessionResult);
      if (!/formula 1/i.test(String(analytics?.source || "")) && sessionRequiresOfficialResult(sessionLabel) && Number.isFinite(sessionResultCount) && sessionResultCount <= 0) return [];
      const ordered = drivers.slice().sort((a, b) => {
        const aMetric = resultMetric(a.resultDuration, a.fastestLap);
        const bMetric = resultMetric(b.resultDuration, b.fastestLap);
        const aPosition = Number(a.position);
        const bPosition = Number(b.position);
        const aHasPosition = Number.isFinite(aPosition) && aPosition > 0;
        const bHasPosition = Number.isFinite(bPosition) && bPosition > 0;
        if (useRaceClassification) {
          if (aHasPosition && bHasPosition) return aPosition - bPosition;
          if (aHasPosition !== bHasPosition) return aHasPosition ? -1 : 1;
          const aLaps = Number(a.laps) || 0;
          const bLaps = Number(b.laps) || 0;
          if (aLaps !== bLaps) return bLaps - aLaps;
        }
        if (usePracticeLapOrder && (aMetric != null || bMetric != null)) {
          if (aMetric == null) return 1;
          if (bMetric == null) return -1;
          return aMetric - bMetric;
        }
        if (a.position && b.position) return a.position - b.position;
        if (useLapOrder && aMetric != null && bMetric != null) return aMetric - bMetric;
        if (aMetric != null && bMetric != null) return aMetric - bMetric;
        return String(a.code || "").localeCompare(String(b.code || ""));
      });
      return ordered.map((driver, index) => {
        const previous = ordered[index - 1];
        const leader = ordered[0];
        const gapOptions = { useFastestLapFallback: !useRaceClassification };
        const computed = computedGapValue(driver, leader, previous, gapOptions);
        const previousComputed = previous ? computedGapValue(previous, leader, ordered[index - 2], gapOptions) : {};
        const rawGap = numericGap(driver.gapToLeader);
        const previousRawGap = numericGap(previous?.gapToLeader);
        const hasTextGap = driver.gapToLeader != null && driver.gapToLeader !== "" && rawGap == null;
        const previousHasTextGap = previous?.gapToLeader != null && previous.gapToLeader !== "" && previousRawGap == null;
        const hasClassifiedPosition = Number.isFinite(Number(driver.position)) && Number(driver.position) > 0;
        const previousHasClassifiedPosition = Number.isFinite(Number(previous?.position)) && Number(previous.position) > 0;
        const lapGap = useRaceClassification && hasClassifiedPosition ? formatLapDelta(driver.laps, leader.laps) : "";
        const previousLapGap = useRaceClassification && previousHasClassifiedPosition ? formatLapDelta(previous.laps, leader.laps) : "";
        const gapValue = useRaceClassification
          ? index === 0 ? 0 : rawGap != null && rawGap > 0 ? rawGap : hasTextGap ? driver.gapToLeader : lapGap || (computed.gap != null && computed.gap > 0 ? computed.gap : "")
          : rawGap != null && rawGap > 0 ? rawGap : (computed.gap != null ? computed.gap : driver.gapToLeader);
        const previousGapValue = useRaceClassification
          ? !previous ? null : previousRawGap != null && previousRawGap > 0 ? previousRawGap : previousHasTextGap ? previous.gapToLeader : previousLapGap || (previousComputed.gap != null && previousComputed.gap > 0 ? previousComputed.gap : "")
          : previousRawGap != null && previousRawGap > 0 ? previousRawGap : (previousComputed.gap != null ? previousComputed.gap : previous?.gapToLeader);
        const timeMetric = useRaceClassification ? resultMetric(driver.resultDuration) : resultMetric(driver.resultDuration, driver.fastestLap);
        const fastestLapMetric = resultMetric(driver.fastestLap);
        const raceStatusTime = useRaceClassification && index > 0 ? formatGap(gapValue, index) : "—";
        const intervalValue = useRaceClassification
          ? (() => {
            if (computed.interval != null && (previousGapValue == null || gapValue == null || previousGapValue === "" || gapValue === "")) return formatGap(computed.interval, index);
            const formatted = formatInterval(gapValue, previousGapValue, index);
            if (formatted !== "—") return formatted;
            return hasClassifiedPosition ? formatLapDelta(driver.laps, previous?.laps, { sameLap: true }) || "—" : "—";
          })()
          : computed.interval != null && (previousGapValue == null || gapValue == null)
            ? formatGap(computed.interval, index)
            : formatInterval(gapValue, previousGapValue, index);
        return {
          pos: usePracticeLapOrder ? index + 1 : driver.position || index + 1,
          code: driver.code,
          name: driver.name || driver.code,
          number: driver.number,
          color: driver.color || D.byCode[driver.code]?.color || "var(--accent)",
          time: timeMetric != null ? formatSeconds(timeMetric) : raceStatusTime,
          gap: formatGap(gapValue, index),
          interval: intervalValue,
          laps: driver.laps || "—",
          fastestLap: formatSeconds(fastestLapMetric),
          detail: [driver.stints?.length ? `${driver.stints.length} stint${driver.stints.length === 1 ? "" : "s"}` : "", driver.pitStops ? `${driver.pitStops} pit` : "", driver.overtakes ? `${driver.overtakes} moves` : ""].filter(Boolean).join(" · ") || "session data",
        };
      });
    }
    if (analytics) return [];
    return (fallbackRows || []).map((row, index) => {
      const driver = D.byCode[row.code] || {};
      return {
        pos: row.pos || index + 1,
        code: row.code,
        name: driver.name || row.code,
        number: driver.num,
        color: driver.color || "var(--accent)",
        time: row.last || (row.pts != null ? row.pts + " pts" : "—"),
        gap: index === 0 ? "LEADER" : row.gap || "—",
        interval: index === 0 ? "LEADER" : row.interval || "—",
        laps: row.laps || row.age || "—",
        fastestLap: row.last || "—",
        detail: D.timing?.length ? "live timing" : "standings fallback",
      };
    });
  }

  function roundLabel(D, race) {
    const round = race.rnd || race.round || D.seasonSummary?.round;
    const total = D.seasonSummary?.totalRounds;
    return round ? `Round ${round}${total ? ` of ${total}` : ""}` : "";
  }

  function sessionStop(session) {
    const done = session.status === "done";
    const when = [sentenceCase(String(session.day || "").toLowerCase()), session.time].filter(Boolean).join(" ");
    return { label: session.kind, note: done ? "Done" : session.status === "live" ? "On track" : when || "Time to come", done };
  }

  function weatherHasValues(weather) {
    return [weather?.air, weather?.track, weather?.rain, weather?.wind].some((value) => value != null && value !== "");
  }

  function ConditionsCard({ D, selectedRace, weather, title = "Track conditions", place = D.race?.weatherLoc || selectedRace.loc }) {
    if (!weatherHasValues(weather)) return null;
    return <Card title={title} sub={place}><WeatherStats weather={weather} /></Card>;
  }

  // Race control writes in capitals. Keep only the abbreviations and driver codes that way.
  function raceControlText(text) {
    const kept = /^(DRS|FIA|VSC|SC|PU|T\d+|\([A-Z]{3}\))$/;
    const words = String(text || "").trim().split(/\s+/).map((word) => (kept.test(word.replace(/[.,:;]$/, "")) ? word : word.toLowerCase()));
    return sentenceCase(words.join(" "));
  }

  function raceControlTime(utc) {
    const text = String(utc || "");
    const at = new Date(/z$|[+-]\d\d:?\d\d$/i.test(text) ? text : text + "Z");
    return Number.isNaN(at.getTime()) ? "" : at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  }

  function gapText(value) {
    if (value === "LEADER") return <span className="ax-cap">Leader</span>;
    return String(value || "–").replace("SAME LAP", "Same lap").replace(/ LAP(S?)$/, (_, s) => " lap" + s.toLowerCase()).replace(/^—$/, "–");
  }

  function LiveTable({ D, rows }) {
    return (
      <div className="wk-recap-scroll">
        <table className="ax-table is-dense" style={{ minWidth: 560 }}>
          <colgroup><col style={{ width: 40 }} /><col /><col style={{ width: 82 }} /><col style={{ width: 104 }} /><col style={{ width: 100 }} /><col style={{ width: 100 }} /></colgroup>
          <thead><tr><th>Pos</th><th>Driver</th><th>Tyre</th><th className="is-num">Last lap</th><th className="is-num">Gap</th><th className="is-num">Interval</th></tr></thead>
          <tbody>
            {rows.map((row) => {
              const driver = D.byCode[row.code] || {};
              return (
                <tr key={row.code}>
                  <td>{row.pos}</td>
                  <td><Dot color={driver.color} /><span className="ax-med" style={{ marginLeft: 9 }}>{driver.name || row.code}</span></td>
                  <td>{row.comp ? <span className="ax-row" style={{ gap: 7 }}><Tyre compound={row.comp} /><span className="ax-cap">{row.age}</span></span> : <span className="ax-cap">–</span>}</td>
                  <td className={"is-num" + (row.state === "fastest" ? " ax-best" : row.state === "pb" ? " ax-up" : "")}>{row.last || "–"}</td>
                  <td className="is-num">{gapText(row.gap)}</td>
                  <td className="is-num">{Number(row.pos) === 1 ? "" : gapText(row.interval)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  // The detected battle if there is one, otherwise the closest two on track.
  function closestBattle(D, rows) {
    const byInterval = rows.slice(1).map((row, index) => ({ a: rows[index].code, b: row.code, gap: Math.abs(parseFloat(row.interval)) }))
      .filter((pair) => pair.gap > 0)
      .sort((x, y) => x.gap - y.gap)[0];
    if (byInterval) return byInterval;
    const detected = D.battlePairs?.[0];
    return detected ? { ...detected, gap: Math.abs(parseFloat(detected.gap)) } : null;
  }

  const TYRE_WORDS = { S: "softs", M: "mediums", H: "hards", I: "intermediates", W: "wets" };
  function BattleCard({ D, rows }) {
    const pair = closestBattle(D, rows);
    if (!pair) return null;
    const note = (code) => {
      const row = rows.find((item) => item.code === code) || {};
      const tyre = TYRE_WORDS[String(row.comp || "").charAt(0).toUpperCase()];
      return [row.pos && "P" + row.pos, tyre && (row.age ? `${tyre}, ${row.age} laps` : tyre)].filter(Boolean).join(", ") || D.byCode[code]?.team;
    };
    const behind = 88 - Math.min(1, pair.gap / 2) * 76;
    return (
      <Card title="Closest battle" sub={pair.gap <= CLOSE_BATTLE_SECONDS ? "" : "Nobody within range yet"}>
        <div className="ax-row"><Who code={pair.a} size={36} sub={note(pair.a)} /><span className="ax-end wk-battle__gap">{pair.gap.toFixed(3)}s</span></div>
        <div className="wk-battle__line" aria-hidden="true">
          <i style={{ left: behind + "%", background: D.byCode[pair.b]?.color || "var(--text-3)" }} />
          <i style={{ left: "92%", background: D.byCode[pair.a]?.color || "var(--text-3)" }} />
        </div>
        <Who code={pair.b} size={36} sub={note(pair.b)} />
      </Card>
    );
  }

  function RaceControlCard({ messages, flagStatus }) {
    const latest = (messages || []).slice(-RACE_CONTROL_ROWS).reverse();
    return (
      <Card title="Race control" aside={<Flag status={flagStatus.status} label={flagStatus.label} />}>
        {latest.length ? (
          <div className="ax-list wk-control">
            {latest.map((message, index) => (
              <div key={message.utc + index}>
                <span className="ax-cap">{message.lap != null ? "L" + message.lap : ""}</span>
                <p>{raceControlText(message.text)}</p>
                <span className="ax-cap">{raceControlTime(message.utc)}</span>
              </div>
            ))}
          </div>
        ) : <Empty>Messages from race control appear here.</Empty>}
      </Card>
    );
  }

  function LiveTiming({ D, selectedRace, selectedRaceSession, rows, onGoLive, raceWeather, sessionClock, messages, note }) {
    const weather = raceWeather || D.race?.weather || {};
    const lapCountLabel = liveLapCountLabel(sessionClock, D.race);
    const [lap, laps] = lapCountLabel.split("/");
    const flagStatus = weekendSessionFlagFromClock(sessionClock, {
      status: weather.cond === "Rain" ? "yellow" : "green",
      label: weather.cond === "Rain" ? "Yellow flag" : "Green flag",
    });
    return (
      <React.Fragment>
        <section className="ax-card wk-hero">
          <div className="wk-hero__top">
            <div className="wk-hero__copy">
              <Live>{selectedRaceSession?.kind || "Session"} live</Live>
              <h2 className="ax-title wk__title" style={{ marginTop: 8 }}>{selectedRace.name || D.race?.name || "Formula 1 weekend"}</h2>
            </div>
            {lap && <div className="wk-hero__fact"><span className="ax-cap">Lap</span><span className="wk-hero__lap">{lap}{laps && laps !== "—" && <small>of {laps}</small>}</span></div>}
            <div className="wk-hero__fact"><span className="ax-cap">Track</span><Flag status={flagStatus.status} label={flagStatus.label} /></div>
            <Btn kind="primary" icon="play" onClick={onGoLive}>Watch live</Btn>
          </div>
        </section>
        <div className="wk__cols ax-grid is-even is-stack">
          <Card title="Live timing" sub={rows.length ? "Full field" : ""}>
            {rows.length ? <LiveTable D={D} rows={rows} /> : <Empty title="Timing hasn’t started yet">{note || "It appears here as soon as Formula 1 sends it."}</Empty>}
          </Card>
          <div className="wk__rail">
            <BattleCard D={D} rows={rows} />
            <RaceControlCard messages={messages} flagStatus={flagStatus} />
            <ConditionsCard D={D} selectedRace={selectedRace} weather={weather} />
          </div>
        </div>
      </React.Fragment>
    );
  }

  function CircuitCard({ race }) {
    const circuit = circuitFor(race);
    const facts = circuit?.facts;
    if (!facts) return null;
    return (
      <Card title="Circuit" sub={race.circuit}>
        <Facts rows={[
          ["Lap length", facts.length],
          ["Race", facts.laps ? raceLaps(circuit, race) + " laps" : ""],
          ["Corners", facts.corners],
          ["Lap record", facts.lapRecord],
          ["First grand prix", facts.firstGp],
        ]} />
      </Card>
    );
  }

  function LeaderCard({ D }) {
    const leader = D.standings?.[0];
    if (!leader) return null;
    const driver = D.byCode[leader.code] || {};
    const second = D.standings[1];
    return (
      <section className="ax-card wk-fast">
        <div>
          <h2>{lastSeasonOf(D) ? `${lastSeasonOf(D)} champion` : "Leading the championship"}</h2>
          <h3 className="wk-fast__name">{driver.name || leader.code}</h3>
          <p className="ax-cap">{leader.pts} points{second ? `, ${leader.pts - second.pts} ahead` : ""}</p>
        </div>
        <Figure code={leader.code} height={196} style={{ marginTop: 20 }} />
      </section>
    );
  }

  function SessionPlan({ sessions }) {
    if (!sessions.length) return null;
    return (
      <Card title="Session plan" sub="Your time zone">
        <div className="ax-list">
          {sessions.map((session) => (
            <div key={session.kind} style={{ minHeight: 42 }}>
              <span className="ax-cap" style={{ flex: "0 0 48px" }}>{sentenceCase(String(session.day || "").toLowerCase())}</span>
              <span className="ax-med">{session.kind}</span>
              <span className="ax-list__end">{session.status === "done" ? <span className="ax-cap">Done</span> : session.status === "live" ? <Live /> : session.time || <span className="ax-cap">Time to come</span>}</span>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // Nothing on track: what comes next, and where.
  function NotLive({ D, selectedRace, onGoLive }) {
    const sessions = selectedRace.sessions?.length ? selectedRace.sessions : (D.sessions || []);
    const next = sessions.find((session) => sessionCountdownState(session, selectedRace) === "upcoming");
    const isFinished = !next && sessions.length > 0;
    return (
      <React.Fragment>
        <section className="ax-card wk-hero">
          <div className="wk-hero__top">
            <div className="wk-hero__copy">
              <h2 className="ax-title wk__title">{selectedRace.name || "Formula 1 weekend"}</h2>
              <p className="wk-hero__meta">{[roundLabel(D, selectedRace), isFinished ? "This weekend is over" : "Not live yet"].filter(Boolean).join(". ")}.</p>
              {next && <React.Fragment><p className="ax-cap" style={{ margin: "30px 0 8px" }}>{next.kind} starts in</p><Clock to={next.startsAt} /></React.Fragment>}
              <div className="wk-hero__actions"><Btn kind="primary" icon="play" onClick={onGoLive}>{isFinished ? "Watch replay" : "Watch a past race"}</Btn></div>
            </div>
            <Circuit race={selectedRace} width={400} height={236} pad={12} strokeWidth={3} dot={7} />
          </div>
          {sessions.length > 0 && <div className="wk-hero__line"><Line progress={sessionProgress(sessions)} stops={sessions.map(sessionStop)} /></div>}
        </section>
        <div className="wk__thirds">
          <LeaderCard D={D} />
          <CircuitCard race={selectedRace} />
          <SessionPlan sessions={sessions} />
        </div>
        <ConditionsCard D={D} selectedRace={selectedRace} weather={D.race?.weather} title="Latest track conditions" />
      </React.Fragment>
    );
  }

  function ResultTable({ D, rows }) {
    const hasDetail = rows.some((row) => /pit|moves/.test(row.detail || ""));
    return (
      <table className="ax-table wk-recap-table" style={{ minWidth: 520 }}>
        <colgroup><col style={{ width: 44 }} /><col /><col style={{ width: 106 }} /><col style={{ width: 88 }} /><col style={{ width: 88 }} /><col style={{ width: 52 }} />{hasDetail && <col className="wk-detail" style={{ width: 128 }} />}</colgroup>
        <thead><tr><th>Pos</th><th>Driver</th><th className="is-num">Time</th><th className="is-num">Gap</th><th className="is-num">Interval</th><th className="is-num">Laps</th>{hasDetail && <th className="is-num wk-detail">Stops and moves</th>}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr className="wk-recap-row" key={`${row.code}-${index}`}>
              <td>{row.pos || index + 1}</td>
              <td><Who code={row.code} driver={{ ...(D.byCode[row.code] || {}), code: row.code, name: row.name || row.code }} /></td>
              <td className="is-num ax-med">{gapText(row.time)}</td>
              <td className="is-num">{gapText(row.gap)}</td>
              <td className="is-num">{index === 0 ? "" : gapText(row.interval)}</td>
              <td className="is-num">{gapText(row.laps)}</td>
              {hasDetail && <td className="is-num ax-cap wk-detail">{stopsAndMoves(row.detail)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  function stopsAndMoves(detail) {
    const parts = String(detail || "").split(" · ").filter((part) => !/stint|session data/.test(part));
    return parts.map((part) => part.replace(/^(\d+) pit$/, (_, n) => `${n} ${n === "1" ? "stop" : "stops"}`).replace(/^1 moves$/, "1 move")).join(", ") || "–";
  }

  function FastestCard({ D, rows, sessionKind }) {
    const timed = rows.filter((row) => /^\d+:\d\d\.\d/.test(row.fastestLap || ""));
    const fastest = timed.sort((a, b) => a.fastestLap.localeCompare(b.fastestLap))[0];
    if (!fastest) return null;
    return (
      <section className="ax-card wk-fast">
        <div>
          <h2>Fastest lap</h2>
          <p className="wk-fast__big">{fastest.fastestLap}</p>
          <p className="ax-med">{D.byCode[fastest.code]?.name || fastest.name}</p>
          <p className="ax-cap">{sessionKind}</p>
        </div>
        <Figure code={fastest.code} height={160} style={{ marginTop: 14 }} />
      </section>
    );
  }

  function ChampionshipCard({ D, rows }) {
    if (!D.standings?.length) return null;
    return (
      <Card title="Championship now">
        <div className="ax-list">
          {D.standings.slice(0, rows).map((row, index) => (
            <div key={row.code}><span className="ax-list__n">{row.pos || index + 1}</span><Who code={row.code} /><span className="ax-list__end">{row.pts}</span></div>
          ))}
        </div>
      </Card>
    );
  }

  function degreesText(value) {
    return value == null || value === "" ? "not known" : String(value).replace(/\s*°?\s*C?$/i, "") + "°";
  }

  function storylines(D, selectedRace, rows) {
    const stories = [];
    const seenNewsSources = new Set();
    for (const story of D.news || []) {
      const source = story.source || "News";
      const key = raceMatchText(source);
      if (!story.title || seenNewsSources.has(key)) continue;
      seenNewsSources.add(key);
      stories.push({ tag: source, text: story.title });
      if (stories.length >= 2) break;
    }
    if (D.race?.weather?.cond && selectedRace.name === D.race.name) {
      stories.push({ tag: "Weather", text: `${D.race.weather.cond}. Air ${degreesText(D.race.weather.air)}, track ${degreesText(D.race.weather.track)}.` });
    }
    if (!stories.length) {
      stories.push({ tag: "Data", text: "Stories and conditions appear here as the weekend goes on." });
    }
    return stories.slice(0, 4);
  }

  function Recap({ D, selectedRace, selectedRaceSession, rows, onGoLive, requestedSessionKind }) {
    const analyticsSeason = D.seasonSummary?.season || new Date().getFullYear();
    const [analyticsLibrary, setAnalyticsLibrary] = React.useState(null);
    const [libraryLoading, setLibraryLoading] = React.useState(false);
    const libraryRace = matchAnalyticsLibraryRace(selectedRace, analyticsLibrary);
    const recapRace = libraryRace || selectedRace;
    const sessions = recapRace.sessions?.length ? recapRace.sessions : (D.sessions || []);
    const requestedRecapSession = requestedSessionKind ? sessions.find((s) => raceMatchText(s.kind) === raceMatchText(requestedSessionKind)) : null;
    const defaultSessionKind = requestedRecapSession?.kind || requestedSessionKind || recapDefaultSessionKind(sessions, selectedRaceSession);
    const [selectedSessionKind, setSelectedSessionKind] = React.useState(defaultSessionKind);
    const selectedRecapSession = sessions.find((s) => s.kind === selectedSessionKind) || selectedRaceSession || sessions[0] || null;
    const recapMeetingKey = recapRace.meetingKey || "";
    const directRound = recapRace.rnd || selectedRace.rnd || "";
    const analyticsSessionKey = directRound ? `round:${directRound}` : recapMeetingKey;
    const analyticsKey = [analyticsSeason, analyticsSessionKey || "", selectedSessionKind].join(":");
    const leaderboardCacheRef = React.useRef(null);
    if (!leaderboardCacheRef.current) {
      window.PW = window.PW || {};
      leaderboardCacheRef.current = window.PW.weekendLeaderboardCache || (window.PW.weekendLeaderboardCache = new Map());
    }
    const [retryCount, setRetryCount] = React.useState(0);
    const [analyticsState, setAnalyticsState] = React.useState({ key: "", loading: false, data: null, error: "" });
    const cachedAnalytics = leaderboardCacheRef.current.get(analyticsKey) || null;
    const selectedAnalytics = (analyticsState.key === analyticsKey ? analyticsState.data : null) || cachedAnalytics;
    const selectedSessionStarted = sessionHasStarted(selectedRecapSession);
    const resolveLoading = !analyticsSessionKey && libraryLoading;
    const analyticsRequestReady = Boolean(selectedSessionStarted && analyticsSessionKey && selectedSessionKind && window.pitwall?.analytics?.session);
    const leaderboardLoading = !selectedAnalytics && (
      resolveLoading ||
      (analyticsState.key === analyticsKey && analyticsState.loading) ||
      (analyticsRequestReady && analyticsState.key !== analyticsKey && !cachedAnalytics)
    );
    const fallbackRows = analyticsState.error ? [] : rows;
    const resultRows = sessionResultRows(D, selectedAnalytics, fallbackRows, selectedRecapSession, { loading: leaderboardLoading });
    const emptyLeaderboardMessage = analyticsState.error || (/race/.test(raceMatchText(selectedSessionKind || selectedRecapSession?.kind || "")) ? "The official race result isn’t out yet." : "The result for this session isn’t out yet.");
    const loadingLabel = resolveLoading ? "Finding this weekend’s sessions" : "Loading the result";
    const shouldDeferLibrary = !selectedRace.meetingKey && directRound && !selectedAnalytics?.drivers?.length && !analyticsState.error;

    React.useEffect(() => {
      if (defaultSessionKind && !sessions.some((s) => s.kind === selectedSessionKind)) setSelectedSessionKind(defaultSessionKind);
    }, [defaultSessionKind, selectedSessionKind, sessions.map((s) => s.kind).join("|")]);

    React.useEffect(() => {
      if (selectedRace.meetingKey || shouldDeferLibrary || !window.pitwall?.analytics?.library) {
        setAnalyticsLibrary(null);
        setLibraryLoading(false);
        return;
      }
      let active = true;
      setLibraryLoading(true);
      window.pitwall.analytics.library({ season: analyticsSeason }).then((library) => {
        if (active) setAnalyticsLibrary(library);
      }).catch(() => {
        if (active) setAnalyticsLibrary(null);
      }).finally(() => {
        if (active) setLibraryLoading(false);
      });
      return () => { active = false; };
    }, [selectedRace.meetingKey, analyticsSeason, shouldDeferLibrary]);

    React.useEffect(() => {
      if (!selectedSessionStarted || !analyticsSessionKey || !selectedSessionKind || !window.pitwall?.analytics?.session) {
        setAnalyticsState({
          key: analyticsKey,
          loading: resolveLoading,
          data: null,
          error: selectedSessionStarted && resolveLoading ? "Finding this weekend’s sessions." : "",
        });
        return;
      }
      let active = true;
      const cached = leaderboardCacheRef.current.get(analyticsKey);
      setAnalyticsState((current) => ({
        key: analyticsKey,
        loading: !cached,
        data: cached || (current.key === analyticsKey ? current.data : null),
        error: "",
      }));
      window.pitwall.analytics.session({
        meetingKey: recapMeetingKey,
        sessionKey: selectedRecapSession?.sessionKey || "",
        sessionKind: selectedSessionKind,
        season: analyticsSeason,
        round: recapRace.rnd || selectedRace.rnd || "",
        raceName: recapRace.name || "",
        raceStartsAt: recapRace.startsAt || "",
        sessionStartsAt: selectedRecapSession?.startsAt || "",
        scope: "leaderboard",
      }).then((data) => {
        leaderboardCacheRef.current.set(analyticsKey, data);
        if (active) setAnalyticsState({ key: analyticsKey, loading: false, data, error: "" });
      }).catch(() => {
        if (active) setAnalyticsState({ key: analyticsKey, loading: false, data: null, error: "The result for this session didn’t load." });
      });
      return () => { active = false; };
    }, [selectedSessionStarted, analyticsSessionKey, selectedSessionKind, analyticsSeason, resolveLoading, directRound, recapRace.name, recapRace.startsAt, selectedRace.rnd, selectedRecapSession?.startsAt, analyticsKey, retryCount]);

    const startedSessions = sessions.filter((session) => sessionHasStarted(session));
    const isRaceResult = /^(race|sprint)$/.test(raceMatchText(selectedSessionKind)) && !leaderboardLoading && Boolean(selectedAnalytics);
    const isWeekendOver = sessions.length > 0 && sessions.every((session) => session.status === "done");
    const upcoming = sessions.find((session) => sessionCountdownState(session, recapRace) === "upcoming");
    const weather = selectedAnalytics?.weather;
    const source = selectedAnalytics?.source || (resultRows.length ? "Live timing" : "");

    function retryResult() {
      leaderboardCacheRef.current.delete(analyticsKey);
      setRetryCount((count) => count + 1);
    }

    return (
      <React.Fragment>
        <section className="ax-card wk-hero">
          <div className="wk-hero__top">
            <div className="wk-hero__copy">
              <h2 className="ax-title wk__title">{recapRace.name || D.race?.name || "Formula 1 weekend"}</h2>
              <p className="wk-hero__meta">{[roundLabel(D, selectedRace), recapRace.loc || D.race?.loc].filter(Boolean).join(", ")}{isWeekendOver ? ". Weekend finished." : ""}</p>
            </div>
            {upcoming && <div className="wk-hero__fact"><span className="ax-cap">{upcoming.kind} starts in</span><Clock small to={upcoming.startsAt} /></div>}
            <Btn kind="primary" icon="play" onClick={onGoLive}>Watch replay</Btn>
          </div>
          <div className="wk-hero__line">
            {sessions.length ? <Line progress={sessionProgress(sessions)} stops={sessions.map(sessionStop)} /> : <p className="ax-cap">Session times appear here once they’re published.</p>}
          </div>
        </section>

        {isRaceResult && resultRows.length >= 3 && (
          <Podium rows={resultRows.slice(0, 3).map((row) => ({ code: row.code, name: row.name, value: gapText(row.time), note: D.byCode[row.code]?.team || "" }))} />
        )}

        <div className="wk__cols ax-grid is-even is-stack">
          <Card title={selectedSessionKind || "Session"} sub={source}
            aside={startedSessions.length > 1 && <span className="wk-sessions"><Seg label="Session" value={selectedSessionKind} onChange={setSelectedSessionKind} options={startedSessions.map((session) => ({ value: session.kind, label: shortSession(session.kind) }))} /></span>}>
            {leaderboardLoading ? (
              <div className="wk-recap-loading" role="progressbar" aria-label={loadingLabel}>
                {Array.from({ length: 12 }, (_, index) => <Skeleton key={index} height={44} />)}
              </div>
            ) : resultRows.length ? (
              <div className="wk-recap-scroll">
                <ResultTable D={D} rows={resultRows} />
              </div>
            ) : <Empty center title={emptyLeaderboardMessage} actions={analyticsState.error ? <Btn small icon="refresh" onClick={retryResult}>Try again</Btn> : null}>{analyticsState.error ? "Check your connection and try again." : "It appears here as soon as it’s published."}</Empty>}
          </Card>

          <div className="wk__rail">
            <Card title="So far this weekend">
              <div className="wk-stories">
                {storylines(D, selectedRace, rows).map((story, index) => <div key={index}><span className="ax-cap">{story.tag}</span><p>{story.text}</p></div>)}
              </div>
            </Card>
            <FastestCard D={D} rows={resultRows} sessionKind={selectedSessionKind} />
            <ConditionsCard D={D} selectedRace={selectedRace} weather={weatherHasValues(weather) ? weather : D.race?.weather} title={weatherHasValues(weather) ? "Track conditions" : "Latest conditions"} place={weatherHasValues(weather) ? selectedRace.loc : D.race?.weatherLoc || D.race?.loc} />
            {!isWeekendOver && <SessionPlan sessions={sessions} />}
            <ChampionshipCard D={D} rows={resultRows.length < 15 ? 5 : isWeekendOver ? 10 : 8} />
          </div>
        </div>
      </React.Fragment>
    );
  }

  function shortSession(kind) {
    return String(kind || "").replace(/^Practice (\d)$/, "P$1").replace("Sprint Qualifying", "Sprint quali").replace(/^Sprint Shootout$/, "Shootout");
  }

  function Weekend({ onGoLive }) {
    const { data: D } = window.PW.usePitWall();
    const query = new URLSearchParams(window.location.search || "");
    const requestedRound = query.get("weekendRound") || "";
    const requestedSessionKind = query.get("weekendSession") || "";
    const requestedMode = query.get("weekendMode") || "";
    const selectedRace = pickRace(D, requestedRound);
    const selectedRaceSession = pickSession(selectedRace, D, requestedSessionKind);
    const hasLiveTiming = Boolean(selectedRaceSession?.status === "live");
    const [liveTimingData, setLiveTimingData] = React.useState(null);
    const liveTimingInFlightRef = React.useRef(false);
    const liveTimingRequestIdRef = React.useRef(0);
    const liveTimingSignatureRef = React.useRef({ data: null, signature: "" });
    const liveRows = liveSessionTimingRows(D, hasLiveTiming, liveTimingData);
    const recapRows = timingRows(D);
    const liveWeather = liveTimingData?.weather && Object.values(liveTimingData.weather).some((value) => value !== "" && value !== null && value !== undefined)
      ? liveTimingData.weather
      : null;
    const [mode, setMode] = React.useState(requestedMode === "recap" ? "recap" : hasLiveTiming ? "live" : "recap");

    React.useEffect(() => {
      setMode(requestedMode === "recap" ? "recap" : hasLiveTiming ? "live" : "recap");
    }, [hasLiveTiming, requestedMode]);

    React.useEffect(() => {
      if (!hasLiveTiming || !window.pitwall?.data?.liveTiming) {
        setLiveTimingData(null);
        return undefined;
      }
      let cancelled = false;
      const loadLiveTiming = async () => {
        if (document.hidden || liveTimingInFlightRef.current) return;
        const requestId = liveTimingRequestIdRef.current + 1;
        liveTimingRequestIdRef.current = requestId;
        liveTimingInFlightRef.current = requestId;
        try {
          const data = await window.pitwall.data.liveTiming({ source: "f1", targetLatencySeconds: 0 });
          if (cancelled) return;
          const signature = liveTimingChangeSignature(data);
          setLiveTimingData((current) => {
            const next = data?.timing?.length ? data : current?.timing?.length ? current : data || null;
            if (next === current) return current;
            const cached = liveTimingSignatureRef.current;
            if (current && current === cached.data && cached.signature === signature) return current;
            liveTimingSignatureRef.current = { data: next, signature };
            return next;
          });
        } catch {
          if (!cancelled) setLiveTimingData({ ok: false, timing: [], weather: {}, sourceLabel: "Formula 1 live timing unavailable", message: "Formula 1 live timing is unavailable." });
        } finally {
          if (liveTimingInFlightRef.current === requestId) liveTimingInFlightRef.current = false;
        }
      };
      loadLiveTiming();
      const timer = setInterval(loadLiveTiming, F1_LIVE_TIMING_POLL_INTERVAL_MS);
      return () => {
        cancelled = true;
        liveTimingRequestIdRef.current += 1;
        clearInterval(timer);
      };
    }, [hasLiveTiming, selectedRaceSession?.kind]);

    const weekendSessions = selectedRace.sessions?.length ? selectedRace.sessions : (D.sessions || []);
    const hasRecap = requestedMode === "recap" || weekendSessions.some((session) => sessionHasStarted(session));
    return (
      <div className="ax wk">
        <TopControls>
          <Seg label="Weekend view" value={hasRecap ? mode : "live"} onChange={setMode}
            options={[{ value: "live", label: "Session live" }, { value: "recap", label: "Weekend recap", disabled: !hasRecap }]} />
        </TopControls>
        {hasRecap && mode === "recap"
          ? <Recap D={D} selectedRace={selectedRace} selectedRaceSession={selectedRaceSession} rows={recapRows} onGoLive={onGoLive} requestedSessionKind={requestedSessionKind} />
          : hasLiveTiming
            ? <LiveTiming D={D} selectedRace={selectedRace} selectedRaceSession={selectedRaceSession} rows={liveRows} onGoLive={onGoLive} raceWeather={liveWeather} sessionClock={liveTimingData?.sessionClock} messages={liveTimingData?.raceControlMessages} note={liveTimingData?.message} />
            : <NotLive D={D} selectedRace={selectedRace} onGoLive={onGoLive} />}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Weekend = Weekend;
})();
