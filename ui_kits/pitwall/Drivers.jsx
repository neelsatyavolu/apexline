/* Apexline Drivers. window.PW.Drivers */
(function () {
  const { Glide, Card, Seg, TopControls, Btn, Dot, Portrait, Figure, TeamLogo, Stats, Facts, Empty, Skeleton, lastSeasonOf, surname } = window.PW.ui;

  const STYLE_ID = "pw-dv-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
    el.textContent = `
    /* The detail sets the height; the list scrolls inside it. */
    .dv-rail { contain: size; overflow-y: auto; scrollbar-width: thin; }
    .dv .ax-split > .ax-col { min-height: calc(100vh - 100px); }
    .dv-rail .ax-item { min-height: 46px; padding: 4px 10px; }
    .dv-rail .ax-med { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dv-rail__n { width: 18px; flex: none; }
    .dv-hero { display: flex; align-items: flex-end; gap: 24px; padding: 0 32px; overflow: hidden; }
    .dv-hero__copy { flex: 1; min-width: 0; align-self: stretch; display: flex; flex-direction: column; padding: 30px 0; }
    .dv-hero h2 { font-size: 46px; letter-spacing: -0.035em; line-height: 1.02; }
    .dv-hero__none { align-self: center; font-size: 120px; font-weight: 600; letter-spacing: -0.05em; color: var(--text-3); }
    .dv-cols { display: grid; grid-template-columns: 1fr 1.3fr; flex: 1; }
    .dv-cols > .ax-card { display: flex; flex-direction: column; }
    .dv-cols .ax-kv { flex: 1; display: flex; flex-direction: column; } .dv-cols .ax-kv > div { flex: 1; }
    .dv-cols .ax-stats { flex: 1; align-content: space-evenly; }
    .dv-teams { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .dv-team { padding: 18px 18px 10px; }
    .dv-team h2 { font-size: 16px; }
    .dv-team__pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px -8px 0; }
    .dv-team__pair button { appearance: none; -webkit-appearance: none; display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 0; padding: 10px 4px; border: 0; border-radius: 10px; background: none; color: inherit; font: inherit; line-height: 1.35; cursor: pointer; }
    .dv-team__pair button:hover { background: var(--surface-raised); }
    .dv-compare { display: flex; flex-direction: column; justify-content: center; align-self: stretch; padding: 28px; }
    .dv-compare h2 { font-size: 22px; letter-spacing: -0.02em; line-height: 1.2; }
    @media (max-width: 1240px) { .dv-teams { grid-template-columns: repeat(3, minmax(0, 1fr)); } .dv-hero h2 { font-size: 40px; } .dv-hero .ax-figure { zoom: 0.8; } .dv-hero { gap: 12px; } .dv-rail .ax-item { gap: 8px; padding: 4px 8px; } .dv-rail__n { width: 16px; } }
    `;
  }

  function shown(value) {
    return value == null || value === "" ? "–" : value;
  }

  // Finishing positions along a line; the latest is filled.
  function FormLine({ places, labels }) {
    const values = places.map((place) => Number(place)).map((place) => Number.isFinite(place) && place > 0 ? place : null);
    const worst = Math.max(6, ...values.filter(Boolean));
    const last = places.length - 1;
    const x = (index) => last ? 6 + (index * 88) / last : 50;
    const y = (place) => 12 + ((place - 1) * 76) / (worst - 1);
    const line = values.map((place, index) => (place ? [x(index), y(place)] : null)).filter(Boolean);
    return (
      <div className="ax-form" role="img" aria-label={"Finishing positions: " + places.map(shown).join(", ")}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={line.length > 1 ? "M" + line.map((point) => point.join(" ")).join("L") : ""} fill="none" stroke="var(--line-3)" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
        {places.map((place, index) => (
          <React.Fragment key={labels[index] + index}>
            <span data-last={index === last ? "true" : undefined} style={{ left: x(index) + "%", top: y(values[index] || worst) * 1.0 }}>{shown(place)}</span>
            <small style={{ left: x(index) + "%" }}>{labels[index]}</small>
          </React.Fragment>
        ))}
      </div>
    );
  }

  function DriverRail({ rows, selected, onSelect }) {
    const listRef = React.useRef(null);
    const order = rows.map((row) => row.code).join();
    React.useEffect(() => {
      const list = listRef.current;
      const item = list?.querySelector("[data-on='true']");
      if (!item) return;
      const top = item.offsetTop - list.offsetTop;
      if (top < list.scrollTop || top + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top - list.clientHeight / 2;
    }, [selected, order]);
    return (
      <section ref={listRef} className="ax-card ax-rail-list dv-rail" aria-label="Drivers">
        <Glide on={selected} />
        {rows.map((row) => (
          <button type="button" className="ax-item" key={row.code} data-on={row.code === selected} aria-current={row.code === selected ? "true" : undefined} onClick={() => onSelect(row.code)}>
            <span className="ax-cap dv-rail__n">{row.lead}</span>
            <Portrait code={row.code} driver={row} size={28} />
            <span className="ax-med">{row.name}</span>
            <span className="ax-cap">{row.seasonPts}</span>
          </button>
        ))}
      </section>
    );
  }

  function TeamsGrid({ D, profiles, onSelect, onCompare }) {
    return (
      <div className="ax-grid dv-teams">
        {D.constructors.map((team) => (
          <section className="ax-card dv-team" key={team.abbr}>
            <header className="ax-row" style={{ gap: 10 }}><TeamLogo team={team} size={30} /><h2>{team.name}</h2><span className="ax-cap ax-end">{team.pts}</span></header>
            <div className="dv-team__pair">
              {Object.values(profiles).filter((driver) => driver.abbr === team.abbr).slice(0, 2).map((driver) => (
                <button type="button" key={driver.code} onClick={() => onSelect(driver.code)}>
                  <Portrait code={driver.code} driver={driver} size={84} />
                  <span><span className="ax-med">{surname(driver.name)}</span><br /><span className="ax-cap">{driver.num}, {driver.seasonPts || 0} pts</span></span>
                </button>
              ))}
            </div>
          </section>
        ))}
        <section className="ax-card dv-compare">
          <h2>Put two side by side</h2>
          <p className="ax-dim" style={{ margin: "8px 0 20px" }}>Pace, tyres and racecraft from any session.</p>
          <div><Btn kind="primary" onClick={onCompare}>Compare drivers</Btn></div>
        </section>
      </div>
    );
  }

  function DriverDetail({ driver: d, rounds, isFormLoading, lastSeason, isFollowed, onFollow }) {
    const names = (d.name || d.code).split(" ");
    const recent = rounds.slice(-6);
    const places = (d.form || []).slice(-recent.length);
    const hasForm = recent.length > 0 && places.some((place) => place != null && place !== "");
    return (
      <div className="ax-col">
        <section className="ax-card dv-hero">
          <div className="dv-hero__copy">
            <div className="ax-row" style={{ flexWrap: "wrap", gap: "12px 20px" }}>
              <h2>{names[0]}<br />{names.slice(1).join(" ")}</h2>
              <Btn icon="star" className={isFollowed ? "ax-followed" : ""} aria-pressed={isFollowed} onClick={onFollow}>{isFollowed ? "Following" : "Follow"}</Btn>
            </div>
            <p className="ax-row ax-dim" style={{ gap: 9, marginTop: 14 }}><Dot color={d.color} />{d.team}{d.num ? `, number ${d.num}` : ""}</p>
            {d.blurb && <p className="ax-dim" style={{ maxWidth: "52ch", marginTop: 12 }}>{d.blurb}</p>}
            <Stats isClose style={{ marginTop: "auto", paddingTop: 26 }} items={[
              { label: lastSeason ? `${lastSeason} finish` : "Championship", value: d.seasonPos ? "P" + d.seasonPos : "" },
              { label: "Points", value: d.seasonPts },
              { label: "Wins", value: d.seasonWins },
              { label: "In F1 since", value: d.since },
            ]} />
          </div>
          {d.remoteImage ? <Figure code={d.code} height={390} style={{ marginTop: 24 }} /> : <span className="dv-hero__none">{d.num}</span>}
        </section>
        <Card title="Recent form" sub="Finishing position">
              {hasForm
                ? <FormLine places={places} labels={recent.map((round) => String(round.gp || "").replace(/\s*(GP|Grand Prix)$/i, "") || "R" + round.rnd)} />
                : isFormLoading ? <Skeleton height={120} /> : <Empty>Results show here after the first race.</Empty>}
        </Card>
        <div className="ax-grid is-even dv-cols">
          <Card title="Personal"><Facts rows={[["Nationality", d.nat], ["Born", d.dob], ["Birthplace", d.pob], ["Car number", d.num]]} /></Card>
          <Card title="Career" sub="Every season"><Stats items={[
            { label: "Grands prix", value: d.gp }, { label: "Wins", value: d.careerWins }, { label: "Podiums", value: d.podiums }, { label: "Poles", value: d.poles },
            { label: "Fastest laps", value: d.fl }, { label: "World titles", value: d.titles }, { label: "Best finish", value: d.bestFinish }, { label: "Best grid", value: d.bestGrid },
          ]} /></Card>
        </div>
      </div>
    );
  }

  function Drivers({ onNavigate = () => {} }) {
    const { data: D, profile, updateProfile } = window.PW.usePitWall();
    const profiles = D.driverProfiles || {};
    const ranked = (D.standings || []).map((row) => row.code).filter((code) => profiles[code]);
    const order = ranked.concat(Object.keys(profiles).filter((code) => !ranked.includes(code)));
    const [sort, setSort] = React.useState("champ");
    const [sel, setSel] = React.useState(() => {
      const focus = localStorage.getItem("pw-search-focus");
      if (focus) localStorage.removeItem("pw-search-focus");
      return focus && profiles[focus] ? focus : order[0];
    });
    const base = profiles[sel] || profiles[order[0]] || {};
    const [careers, setCareers] = React.useState({});
    React.useEffect(() => {
      const fetchCareers = window.pitwall?.data?.driverCareers;
      if (typeof fetchCareers !== "function") return;
      let cancelled = false;
      fetchCareers().then((result) => {
        if (!cancelled && result?.ok) setCareers(result.careers || {});
      }).catch(() => {});
      return () => { cancelled = true; };
    }, []);
    // Live all-time stats from Jolpica replace the bundled reference once loaded.
    const d = careers[base.code] ? { ...base, ...careers[base.code] } : base;
    if (!d.code) return <Card><Empty center title="No drivers yet">The grid loads with the live data.</Empty></Card>;

    const rows = order.map((code, index) => ({ ...profiles[code], champPos: profiles[code].seasonPos || index + 1 }));
    const railRows = sort === "number"
      ? [...rows].sort((a, b) => a.num - b.num).map((row) => ({ ...row, lead: row.num }))
      : rows.map((row) => ({ ...row, lead: row.champPos }));
    const followed = profile.favoriteDrivers || [];
    const isFollowed = followed.includes(d.code);

    function select(code) {
      setSel(code);
      if (sort === "team") setSort("champ");
      document.querySelector(".pw-body")?.scrollTo(0, 0);
    }

    return (
      <div className="dv">
        <TopControls><Seg label="Sort by" value={sort} onChange={setSort} options={[{ value: "champ", label: "Points" }, { value: "number", label: "Number" }, { value: "team", label: "Team" }]} /></TopControls>
        {sort === "team" ? <TeamsGrid D={D} profiles={profiles} onSelect={select} onCompare={() => onNavigate("analytics")} /> : (
          <div className="ax-grid ax-split">
            <DriverRail rows={railRows} selected={d.code} onSelect={select} />
            <DriverDetail driver={d} rounds={D.formRounds || []} lastSeason={lastSeasonOf(D)} isFormLoading={Boolean(D.enrichmentPending)} isFollowed={isFollowed}
              onFollow={() => updateProfile({ favoriteDrivers: isFollowed ? followed.filter((code) => code !== d.code) : [...followed, d.code] })} />
          </div>
        )}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Drivers = Drivers;
})();
