/* Apexline Schedule. window.PW.Schedule
   Opening a weekend goes to its recap in Weekend. */
(function () {
  const { Card, Btn, Clock, Circuit, Facts, Dot, Live, Empty, surname } = window.PW.ui;
  const SETTINGS_STORAGE_KEY = "pw-settings";
  const REMINDER_LEAD_MS = 5 * 60 * 1000;

  const STYLE_ID = "pw-sched-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
    el.textContent = `
    .sched__hero { padding: 28px; }
    .sched__top { display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(240px, 0.8fr); align-items: center; gap: 36px; }
    .sched__season { position: relative; margin-top: 30px; }
    .sched__season .ax-rail { margin: 0 0 12px; }
    .sched__season em { position: absolute; top: -3px; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: var(--surface-card); box-shadow: inset 0 0 0 2px var(--text-3); }
    .sched__season em[data-done="true"] { background: var(--text-1); box-shadow: none; }
    .sched__ends { display: flex; justify-content: space-between; }
    .sched__group h2 { margin-bottom: 12px; font-size: 16px; }
    .sched__tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(208px, 1fr)); gap: 12px; }
    .sched__tiles.is-done { grid-template-columns: repeat(auto-fill, minmax(172px, 1fr)); }
    .race { appearance: none; -webkit-appearance: none; display: block; min-width: 0; padding: 14px 16px; border: 0; border-radius: 14px; background: var(--surface-card); color: inherit; font: inherit; text-align: left; cursor: pointer; transition: var(--tr-control); }
    .race:hover { background: var(--surface-raised); }
    :root[data-mode="light"] .race:hover { background: var(--surface-hover); }
    .race__map { display: grid; place-items: center; height: 112px; }
    .is-done .race__map { height: 84px; }
    @media (max-width: 1240px) { .sched__top { gap: 24px; grid-template-columns: auto minmax(0, 1fr) 216px; } }
    `;
  }

  function readNotificationPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");
      return { lightsOut: true, ...(saved.notifications || {}) };
    } catch {
      return { lightsOut: true };
    }
  }

  function reminderId(round) {
    return `race-${round}`;
  }

  function reminderAt(startsAt) {
    const startMs = Date.parse(startsAt || "");
    return Number.isFinite(startMs) ? new Date(startMs - REMINDER_LEAD_MS).toISOString() : "";
  }

  function reminderSessionForRace(race = {}) {
    const sessions = race.sessions || [];
    return sessions.find((session) => /race/i.test(session.kind || "") && session.status !== "done" && session.startsAt)
      || sessions.find((session) => session.status !== "done" && session.startsAt)
      || null;
  }

  function shortName(race) {
    return String(race.name || "").replace(/\s*Grand Prix$/i, "") || "Race";
  }

  function RaceTile({ race, D, hasReminder, onOpen }) {
    const isDone = race.status === "done";
    const winner = D.byCode[race.winner];
    return (
      <button type="button" className="race" data-status={race.status} onClick={() => onOpen(race)}>
        <span className="ax-row ax-cap" style={{ justifyContent: "space-between" }}><span>{race.rnd}</span>{race.status === "live" ? <Live /> : <span>{race.date}</span>}</span>
        <span className="race__map">
          <Circuit race={race} width={isDone ? 110 : 150} height={isDone ? 64 : 88} pad={4} strokeWidth={isDone ? 1.6 : 2} stroke={isDone ? "var(--text-3)" : "var(--text-1)"} />
        </span>
        <span className="ax-ell">
          <b>{shortName(race)}</b>
          {isDone && race.winner
            ? <small>{winner && <span style={{ marginRight: 6 }}><Dot color={winner.color} /></span>}{surname(winner?.name) || race.winner} won</small>
            : <small>{hasReminder ? "Reminder on" : race.loc || race.circuit}</small>}
        </span>
      </button>
    );
  }

  function SeasonLine({ races, done }) {
    const at = (index) => races.length > 1 ? (index / (races.length - 1)) * 100 : 0;
    const next = races.findIndex((race) => race.status !== "done");
    const now = next < 0 ? 100 : at(next);
    const month = (race) => race?.startsAt ? new Date(race.startsAt).toLocaleDateString(undefined, { month: "long" }) : "";
    return (
      <div className="sched__season">
        <div className="ax-rail">
          <span style={{ width: now + "%" }} />
          {races.map((race, index) => index === next ? null : <em key={race.rnd || index} data-done={race.status === "done"} title={race.name} style={{ left: at(index) + "%" }} />)}
          <i style={{ left: now + "%" }} />
        </div>
        <div className="sched__ends ax-cap"><span>{month(races[0])}</span><span>{done} of {races.length} rounds done</span><span>{month(races[races.length - 1])}</span></div>
      </div>
    );
  }

  // Once every round is done, whoever leads each table has won it.
  function seasonFacts(D, lastRace) {
    return [
      ["Drivers’ champion", D.byCode[D.standings[0]?.code]?.name],
      ["Constructors’ champion", D.constructors[0]?.name],
      ["Last race won by", lastRace.winner && (D.byCode[lastRace.winner]?.name || lastRace.winner)],
    ].filter(([, value]) => value);
  }

  function Schedule({ onNavigate } = {}) {
    const { data: D, refreshData } = window.PW.usePitWall();
    const selectedRace = D.schedule.find((r) => r.status === "live") || D.schedule.find((r) => r.status === "upcoming") || D.schedule[D.schedule.length - 1] || {};
    const [reminders, setReminders] = React.useState([]);
    const [reminderNote, setReminderNote] = React.useState("");
    const selectedSessions = selectedRace.sessions || [];
    const nextSession = selectedSessions.find((s) => s.status === "live") || selectedSessions.find((s) => s.status === "upcoming") || null;
    const countdownTo = nextSession?.startsAt || selectedRace.startsAt;
    const isSeasonOver = D.schedule.length > 0 && D.schedule.every((race) => race.status === "done");
    const upcoming = D.schedule.filter((race) => race.status !== "done" && race !== selectedRace);
    const done = D.schedule.filter((race) => race.status === "done");

    function toggleReminder(round) {
      const race = D.schedule.find((item) => item.rnd === round) || selectedRace;
      if (reminders.includes(round)) {
        window.pitwall?.notifications?.cancel?.(reminderId(round)).catch(() => {});
        setReminders((current) => current.filter((r) => r !== round));
        return;
      }
      if (!readNotificationPrefs().lightsOut) {
        setReminderNote("Turn on lights out reminders in Settings first.");
        return;
      }
      setReminderNote("");
      const notifications = window.pitwall?.notifications;
      if (!notifications?.schedule) return;
      const targetSession = reminderSessionForRace(race);
      const startsAt = targetSession?.startsAt || race.startsAt;
      const at = reminderAt(startsAt);
      if (!at) return;
      notifications.schedule({
        id: reminderId(round),
        title: "Apexline race reminder",
        body: `${race.name || "Formula 1"}${targetSession?.kind ? " - " + targetSession.kind : ""} starts soon.`,
        at,
      }).then((result) => {
        if (result?.scheduled) setReminders((current) => current.includes(round) ? current : [...current, round]);
      }).catch(() => {});
    }

    function openWeekendRecap(race) {
      const params = new URLSearchParams(window.location.search || "");
      params.set("screen", "weekend");
      if (race?.rnd) params.set("weekendRound", String(race.rnd));
      params.set("weekendMode", "recap");
      window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}${window.location.hash || ""}`);
      if (onNavigate) onNavigate("weekend");
    }

    if (!D.schedule.length) {
      return <Card><Empty center title="The calendar hasn’t loaded" actions={<Btn icon="refresh" onClick={() => refreshData({ forceRefresh: true })}>Try again</Btn>}>Check your connection, then try again.</Empty></Card>;
    }

    const tile = (race) => <RaceTile key={race.rnd || race.name} race={race} D={D} hasReminder={reminders.includes(race.rnd)} onOpen={openWeekendRecap} />;
    return (
      <div className="ax-col" style={{ gap: 28 }}>
        <section className="ax-card sched__hero">
          <div className="sched__top">
            <Circuit race={selectedRace} width={270} height={200} pad={10} strokeWidth={3} dot={7} />
            <div style={{ gridColumn: 2 }}>
              <h2 className="ax-title">{isSeasonOver ? `The ${D.seasonSummary.season} season is over` : selectedRace.name}</h2>
              <p className="ax-dim" style={{ margin: "8px 0 24px" }}>{isSeasonOver ? `It ended with the ${selectedRace.name}.` : `Round ${selectedRace.rnd || "–"}. ${selectedRace.circuit || selectedRace.loc || ""}`}</p>
              {!isSeasonOver && (nextSession?.status === "live" ? <Live>{nextSession.kind} live now</Live> : countdownTo && (
                <React.Fragment>
                  <p className="ax-cap" style={{ marginBottom: 6 }}>{nextSession?.kind || "Race"} starts in</p>
                  <Clock small to={countdownTo} />
                </React.Fragment>
              ))}
              <div className="ax-row" style={{ gap: 8, marginTop: 22 }}>
                {!isSeasonOver && nextSession?.status !== "live" && <Btn icon={reminders.includes(selectedRace.rnd) ? "check" : "bell"} aria-pressed={reminders.includes(selectedRace.rnd)} onClick={() => toggleReminder(selectedRace.rnd)}>{reminders.includes(selectedRace.rnd) ? "Reminder on" : "Remind me"}</Btn>}
                <Btn kind="ghost" iconRight="chevronRight" onClick={() => openWeekendRecap(selectedRace)}>Open weekend</Btn>
              </div>
              {reminderNote && <p className="ax-cap" role="status" style={{ marginTop: 8 }}>{reminderNote}</p>}
            </div>
            {isSeasonOver && seasonFacts(D, selectedRace).length ? <Facts rows={seasonFacts(D, selectedRace)} /> : selectedRace.sessions?.length
              ? <Facts rows={selectedRace.sessions.map((s) => [s.kind, s.status === "live" ? <Live key="live" /> : s.status === "done" ? <span className="ax-cap" key="done">Done</span> : [s.day && s.day.charAt(0) + s.day.slice(1).toLowerCase(), s.time].filter(Boolean).join(" ")])} />
              : <p className="ax-cap">Session times aren’t out yet.</p>}
          </div>
          <SeasonLine races={D.schedule} done={done.length} />
        </section>
        {upcoming.length > 0 && <div className="sched__group"><h2>Coming up</h2><div className="sched__tiles">{upcoming.map(tile)}</div></div>}
        {done.length > 0 && <div className="sched__group"><h2>Done</h2><div className="sched__tiles is-done">{done.map(tile)}</div></div>}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Schedule = Schedule;
})();
