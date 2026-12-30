/* Apexline Dashboard. window.PW.Dashboard
   The next session leads. Then the driver you follow, the news and the title race. */
(function () {
  const {
    Btn, Card, Portrait, Figure, Who, TeamLogo, Move, Stats, Flag, Live, Line, sessionProgress, Clock, Circuit,
    Empty, SkeletonRows, WeatherStats, surname, lastSeasonOf, Icon, openStory,
  } = window.PW.ui;

  const STYLE_ID = "pw-dash-styles";
  {
    const el = document.getElementById(STYLE_ID) || document.head.appendChild(Object.assign(document.createElement("style"), { id: STYLE_ID }));
    el.textContent = `
    .dash { grid-template-columns: minmax(0, 1fr) 380px; }
    .dash__col { grid-template-rows: auto; }
    .hero { padding: 28px 28px 24px; }
    .hero__top { display: flex; align-items: flex-start; gap: 24px; }
    .hero__copy { flex: 1 1 290px; min-width: 0; }
    .hero__meta { margin-top: 8px !important; color: var(--text-2); }
    .hero__label { margin: 34px 0 8px !important; }
    .hero__actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 26px; }
    .hero__line { margin-top: 30px; }
    .hero--figure { padding: 0 24px 0 28px; overflow: hidden; }
    .hero--figure .hero__top { align-items: flex-end; }
    .hero--figure .hero__copy { align-self: stretch; display: flex; flex-direction: column; padding: 28px 0; }
    .hero--figure .hero__actions { margin-top: auto; padding-top: 22px; }
    .hero__lap { font-size: 44px; font-weight: 600; letter-spacing: -0.035em; line-height: 1; }
    .hero__lap small { margin-left: 7px; font-size: 18px; font-weight: 400; letter-spacing: 0; color: var(--text-3); }
    .you { padding: 0 28px 0 12px; overflow: hidden; }
    .you__row { display: flex; align-items: flex-end; gap: 20px; container-type: inline-size; }
    .you__body { flex: 1; min-width: 0; align-self: center; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 18px 24px; padding: 20px 0; }
    .you__body > .ax-stats { grid-row: 2; grid-column: 1 / -1; }
    @container (max-width: 480px) { .you__body { grid-template-columns: minmax(0, 1fr); } .you__body > .ax-stats { grid-row: auto; } }
    @container (min-width: 860px) { .you__body { grid-template-columns: minmax(0, 1fr) minmax(330px, 1.3fr) auto; } .you__body > .ax-stats { grid-row: 1; grid-column: 2; } }
    .you__name { font-size: 28px; letter-spacing: -0.02em; line-height: 1.15; }
    .you__form { display: flex; flex-direction: column; gap: 8px; }
    .picks { padding: 24px 28px; }
    .picks__grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin: 14px -10px -10px; }
    .picks__driver { appearance: none; -webkit-appearance: none; display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 0; padding: 10px 4px; border: 0; border-radius: 10px; background: none; color: inherit; font: inherit; font-weight: 500; cursor: pointer; }
    .picks__driver:hover { background: var(--surface-raised); }
    .dash__col > .ax-card:has(> .ax-list) { flex: 1 1 auto; display: flex; flex-direction: column; }
    .dash__col > .ax-card:has(> .ax-list) ~ .ax-card:not(:has(> .ax-list)) { flex: none; }
    .dash__col .ax-list { flex: 1; display: flex; flex-direction: column; }
    .dash__col .ax-list > * { flex: 1 1 auto; max-height: 96px; }
    .dash__lead { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
    @media (max-width: 1759px) { .dash__lead[data-pair="true"] ~ .ax-card .ax-list > :nth-child(n+6) { display: none; } }
    @media (min-width: 1760px) { .dash__lead[data-pair="true"] { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); } .dash__lead[data-pair="true"] .you__row { height: 100%; } .dash__lead[data-pair="true"] .hero__top { height: 100%; } }
    .dash__when { white-space: nowrap; }
    @media (max-width: 1240px) { .dash { grid-template-columns: minmax(0, 1fr) 340px; } }
    `;
  }

  function dashboardSessionCandidate(session) {
    const status = String(session?.status || "").toLowerCase();
    if (status === "live" || status === "upcoming" || status === "scheduled") return true;
    if (status === "done" || status === "completed") return false;
    const startsAt = Date.parse(session?.startsAt || session?.dateStart || session?.date_start || "");
    return Number.isFinite(startsAt) && startsAt > Date.now();
  }

  function dashboardNextSession(D) {
    const currentSession = (D.sessions || []).find((session) => String(session?.status || "").toLowerCase() === "live") ||
      (D.sessions || []).find(dashboardSessionCandidate);
    if (currentSession) {
      return { race: D.race || {}, session: currentSession, startsAt: currentSession.startsAt || D.race?.startsAt || "" };
    }

    const scheduledRace = (D.schedule || []).find((item) => (item.sessions || []).some(dashboardSessionCandidate)) ||
      (D.schedule || []).find((item) => ["live", "upcoming", "scheduled"].includes(String(item?.status || "").toLowerCase()));
    const race = scheduledRace || (dashboardSessionCandidate(D.race) ? D.race : null);
    const session = (race?.sessions || []).find((item) => String(item?.status || "").toLowerCase() === "live") ||
      (race?.sessions || []).find(dashboardSessionCandidate) ||
      null;
    const startsAt = session?.startsAt || race?.startsAt || "";
    return startsAt ? { race: race || D.race || {}, session, startsAt } : null;
  }

  function dashboardHeroRace(D, nextSession) {
    return nextSession?.race || D.race || {};
  }

  function dashboardHeroSessions(D, nextSession) {
    const raceSessions = nextSession?.race?.sessions;
    return Array.isArray(raceSessions) && raceSessions.length ? raceSessions : D.sessions || [];
  }

  function dashboardCountdownLabel(nextSession) {
    const kind = nextSession?.session?.kind;
    if (!nextSession?.startsAt) return "Schedule status";
    if (String(nextSession.session?.status || "").toLowerCase() === "live") return kind ? `${kind} on track` : "On track";
    return kind ? `${kind} starts in` : "Starts in";
  }

  function dashboardTrackConditionsSubtitle(race) {
    const weatherLoc = race?.weatherLoc && race.weatherLoc !== "Latest session" ? race.weatherLoc : "";
    return race?.circuit || weatherLoc || race?.loc || "";
  }

  function dashboardSeasonOver(D) {
    const races = D.schedule || [];
    return races.length > 1 && races.every((race) => race.status === "done") && Boolean(D.standings?.length);
  }

  function HeroNext({ D, nextSession, onNavigate }) {
    const { dataSource } = window.PW.usePitWall();
    const heroRace = dashboardHeroRace(D, nextSession);
    const heroSessions = dashboardHeroSessions(D, nextSession);
    const startsAt = nextSession?.startsAt || "";
    const round = heroRace.round || heroRace.rnd;
    const place = [heroRace.circuit, heroRace.loc].filter(Boolean).join(", ");
    return (
      <section className="ax-card hero">
        <div className="hero__top">
          <div className="hero__copy">
            <h2 className="ax-title hero__name">{heroRace.name || "Formula 1"}</h2>
            <p className="hero__meta">{round ? `Round ${round}${D.seasonSummary.totalRounds ? ` of ${D.seasonSummary.totalRounds}` : ""}. ` : ""}{place || dataSource}</p>
            <p className="ax-cap hero__label">{startsAt ? dashboardCountdownLabel(nextSession) : "The next session time isn’t out yet"}</p>
            {startsAt && <Clock to={startsAt} />}
            <div className="hero__actions">
              <Btn kind="primary" onClick={() => onNavigate("weekend")}>Open weekend</Btn>
              <Btn icon="pin" onClick={() => onNavigate("trackmap")}>Track map</Btn>
            </div>
          </div>
          <Circuit race={heroRace} width={330} height={236} pad={12} strokeWidth={3} dot={7} />
        </div>
        <div className="hero__line">
          {heroSessions.length
            ? <Line progress={sessionProgress(heroSessions)} stops={heroSessions.map((s) => ({ label: s.kind, note: s.status === "done" ? "Done" : [titleDay(s.day), s.time].filter(Boolean).join(" "), done: s.status === "done" }))} />
            : <p className="ax-cap">Session times appear here once they’re published.</p>}
        </div>
      </section>
    );
  }

  function titleDay(day) {
    const text = String(day || "");
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  function HeroLive({ D, nextSession, onNavigate }) {
    const race = dashboardHeroRace(D, nextSession);
    const leaders = D.timing.slice(0, 3);
    const kind = nextSession.session?.kind || "Session";
    return (
      <section className="ax-card hero hero--figure">
        <div className="hero__top">
          <div className="hero__copy">
            <Live>{kind} live</Live>
            <h2 className="ax-title" style={{ marginTop: 8 }}>{race.name || "Formula 1"}</h2>
            <div className="ax-row" style={{ gap: 28, margin: "24px 0" }}>
              {D.race.lap ? <span className="hero__lap">{D.race.lap}{D.race.laps ? <small>of {D.race.laps}</small> : null}</span> : null}
              {D.race.flag && <Flag status={D.race.flag} label={titleDay(D.race.flag) + " flag"} />}
            </div>
            <div className="ax-list">
              {leaders.map((row, index) => (
                <div key={row.code} style={{ minHeight: 40 }}>
                  <span className="ax-list__n">{row.pos || index + 1}</span>
                  <Portrait code={row.code} size={24} />
                  <span className="ax-med">{D.byCode[row.code]?.name || row.code}</span>
                  <span className="ax-list__end">{index === 0 ? <span className="ax-cap">Leader</span> : row.gap}</span>
                </div>
              ))}
            </div>
            <div className="hero__actions">
              <Btn kind="primary" icon="play" onClick={() => onNavigate("live")}>Watch live</Btn>
              <Btn onClick={() => onNavigate("weekend")}>Open timing</Btn>
            </div>
          </div>
          {leaders[0]
            ? <Figure code={leaders[0].code} height={330} style={{ marginTop: 22 }} />
            : <Circuit race={race} width={330} height={236} pad={12} strokeWidth={3} dot={7} style={{ alignSelf: "center" }} />}
        </div>
      </section>
    );
  }

  function HeroSeasonOver({ D, onNavigate }) {
    const [champion, second] = D.standings;
    const name = D.byCode[champion.code]?.name || champion.code;
    const gap = second ? champion.pts - second.pts : 0;
    const wins = Number(champion.wins) || 0;
    return (
      <section className="ax-card hero hero--figure">
        <div className="hero__top">
          <div className="hero__copy">
            <h2 className="ax-title">{name}<br />is world champion</h2>
            <Stats isClose columns={3} style={{ marginTop: 22 }} items={[
              { label: "Points", value: champion.pts },
              { label: `Wins in ${D.schedule.length} rounds`, value: wins },
              ...(second && gap > 0 ? [{ label: `Clear of ${surname(D.byCode[second.code]?.name || second.code)}`, value: gap }] : []),
            ]} />
            <div className="hero__actions">
              <Btn kind="primary" onClick={() => onNavigate("leaderboards")}>See the season</Btn>
              <Btn icon="play" onClick={() => onNavigate("live")}>Watch a past race</Btn>
            </div>
          </div>
          <Figure code={champion.code} height={270} style={{ marginTop: 20 }} />
        </div>
      </section>
    );
  }

  // " 5 minutes ago", " on 12 Dec", or " last" when it isn't known.
  function savedAgo(fetchedAt) {
    const minutes = Math.round((Date.now() - Date.parse(fetchedAt || "")) / 60000);
    if (!(minutes >= 0)) return " last";
    if (minutes < 1) return " just now";
    if (minutes < 60) return ` ${minutes} minute${minutes === 1 ? "" : "s"} ago`;
    if (minutes < 24 * 60) return ` ${Math.round(minutes / 60)} hour${Math.round(minutes / 60) === 1 ? "" : "s"} ago`;
    return ` on ${new Date(fetchedAt).toLocaleDateString([], { day: "numeric", month: "short" })}`;
  }

  function YourDriver({ D, code }) {
    const driver = D.byCode[code];
    const index = D.standings.findIndex((row) => row.code === code);
    const standing = D.standings[index];
    const ahead = D.standings[index - 1];
    const form = (D.driverForm?.[code] || []).slice(-5);
    return (
      <section className="ax-card you">
        <div className="you__row">
          <Figure code={code} height={200} style={{ marginTop: 18 }} />
          <div className="you__body">
            <div>
              <span className="ax-cap">Your driver</span>
              <h2 className="you__name">{driver.name}</h2>
              <p className="ax-dim" style={{ marginTop: 2 }}>{driver.team}{driver.num ? `, number ${driver.num}` : ""}</p>
            </div>
            <Stats isClose columns={3} items={[
              { label: lastSeasonOf(D) ? `${lastSeasonOf(D)} finish` : "Championship", value: standing ? "P" + (standing.pos || index + 1) : "" },
              { label: "Points", value: standing?.pts },
              ahead
                ? { label: "To next place", value: `${ahead.pts - standing.pts} pts` }
                : { label: "Lead", value: standing && D.standings[1] ? `${standing.pts - D.standings[1].pts} pts` : "" },
            ]} />
            {form.some((place) => place != null && place !== "") && (
              <div className="you__form">
                <span className="ax-cap">Last {form.length === 1 ? "race" : form.length}</span>
                <span className="ax-chips">{form.map((place, i) => <span key={i}>{place == null || place === "" ? "–" : place}</span>)}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  function PickDriver({ D, onPick, onNavigate }) {
    const codes = (D.standings.length ? D.standings : D.drivers).slice(0, 6).map((row) => row.code);
    if (!codes.length) return null;
    return (
      <section className="ax-card picks">
        <div className="ax-row">
          <div>
            <h2 style={{ fontSize: 22, letterSpacing: "-0.02em" }}>Who do you follow?</h2>
            <p className="ax-dim" style={{ marginTop: 3 }}>They lead your dashboard and onboards.</p>
          </div>
          <span className="ax-end"><Btn kind="ghost" small iconRight="chevronRight" onClick={() => onNavigate("drivers")}>See everyone</Btn></span>
        </div>
        <div className="picks__grid">
          {codes.map((code) => (
            <button type="button" className="picks__driver" key={code} aria-label={"Follow " + (D.byCode[code]?.name || code)} onClick={() => onPick(code)}>
              <Portrait code={code} size={78} />
              <span>{surname(D.byCode[code]?.name || code)}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  function LatestNews({ D, count, onNavigate }) {
    const { refreshData } = window.PW.usePitWall();
    return (
      <Card title="Latest" aside={<Btn kind="ghost" small iconRight="chevronRight" onClick={() => onNavigate("news")}>All news</Btn>}>
        {D.news.length ? (
          <div className="ax-list">
            {D.news.slice(0, count).map((story, index) => (
              <button type="button" key={story.id || index} onClick={() => openStory(story, onNavigate)}>
                <span className="ax-ell" style={{ flex: 1 }}><b>{story.title}</b></span>
                <span className="ax-cap dash__when">{story.tag === "Breaking" && <span className="ax-warn">Breaking, </span>}{[story.source, story.time].filter(Boolean).join(", ")}</span>
              </button>
            ))}
          </div>
        ) : <Empty actions={<Btn small icon="refresh" onClick={() => refreshData({ forceRefresh: true })}>Try again</Btn>}>News hasn’t loaded yet.</Empty>}
      </Card>
    );
  }

  function openWithFocus(onNavigate, screen, key, value) {
    localStorage.setItem(key, value);
    onNavigate(screen);
  }

  function TitleRace({ D, onNavigate }) {
    return (
      <Card title="Drivers’ championship" aside={<Btn kind="ghost" small iconRight="chevronRight" onClick={() => onNavigate("leaderboards")}>{D.seasonSummary.standingsSeason || D.seasonSummary.season}</Btn>}>
        {D.standings.length ? (
          <div className="ax-list">
            {D.standings.slice(0, 8).map((row, index) => (
              <button type="button" key={row.code} onClick={() => openWithFocus(onNavigate, "drivers", "pw-search-focus", row.code)}>
                <span className="ax-list__n">{row.pos || index + 1}</span>
                <Who code={row.code} />
                <span className="ax-list__end">{row.pts}</span>
                {D.standings.some((item) => item.delta) && <span style={{ width: 26, textAlign: "right" }}><Move value={row.delta} /></span>}
              </button>
            ))}
          </div>
        ) : <SkeletonRows rows={8} portrait />}
      </Card>
    );
  }

  // The top six, giving up sixth place when the favorite team sits lower.
  function TeamRace({ D, favorite, onNavigate }) {
    const ranked = D.constructors.filter((team) => team.pts != null);
    const lowerFavorite = ranked.slice(6).find((team) => team.abbr === favorite);
    const teams = lowerFavorite ? [...ranked.slice(0, 5), lowerFavorite] : ranked.slice(0, 6);
    if (!teams.length) return null;
    return (
      <Card title="Constructors’ championship">
        <div className="ax-list">
          {teams.map((team, index) => (
            <button type="button" key={team.abbr} onClick={() => openWithFocus(onNavigate, "teams", "pw-team-focus", team.abbr)}>
              <span className="ax-list__n">{team.pos || index + 1}</span>
              <TeamLogo team={team} size={36} />
              <span className="ax-ell"><b>{team.name}</b></span>
              <span className="ax-list__end">{team.pts}</span>
            </button>
          ))}
        </div>
      </Card>
    );
  }

  function Dashboard({ onNavigate = () => {} }) {
    const { data: D, profile, updateProfile, refreshData } = window.PW.usePitWall();
    const nextSession = dashboardNextSession(D);
    const isLive = String(nextSession?.session?.status || "").toLowerCase() === "live";
    const favoriteCode = profile.favoriteDrivers.find((code) => D.byCode[code]);
    // On wide windows the champion and your driver share a row, which leaves room for more news.
    const isPair = !isLive && dashboardSeasonOver(D) && Boolean(favoriteCode);
    const weather = D.race.weather || {};
    const hasWeather = [weather.air, weather.track, weather.rain, weather.wind].some((value) => value != null && value !== "");
    return (
      <div className="dash ax-grid is-even is-stack">
        {D.source === "error" && (
          <div className="ax-banner" role="status" style={{ gridColumn: "1 / -1" }}>
            <Icon name="refresh" size={18} /><span>Can’t reach live data. Showing what was saved{savedAgo(D.fetchedAt)}.</span>
            <span className="ax-end"><Btn small onClick={() => refreshData({ forceRefresh: true })}>Try again</Btn></span>
          </div>
        )}
        <div className="dash__col ax-col">
          <div className="dash__lead" data-pair={isPair}>
            {isLive ? <HeroLive D={D} nextSession={nextSession} onNavigate={onNavigate} />
              : dashboardSeasonOver(D) ? <HeroSeasonOver D={D} onNavigate={onNavigate} />
              : <HeroNext D={D} nextSession={nextSession} onNavigate={onNavigate} />}
            {favoriteCode
              ? <YourDriver D={D} code={favoriteCode} />
              : <PickDriver D={D} onNavigate={onNavigate} onPick={(code) => updateProfile({ favoriteDrivers: [code] })} />}
          </div>
          <LatestNews D={D} count={isPair ? 10 : 5} onNavigate={onNavigate} />
        </div>
        <div className="dash__col ax-col">
          <TitleRace D={D} onNavigate={onNavigate} />
          <TeamRace D={D} favorite={profile.favoriteTeams?.[0]} onNavigate={onNavigate} />
          {hasWeather && <Card title="Track conditions" sub={dashboardTrackConditionsSubtitle(D.race)}><WeatherStats weather={weather} /></Card>}
        </div>
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Dashboard = Dashboard;
})();
