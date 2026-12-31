/* Apexline Teams. window.PW.Teams */
(function () {
  const { Glide, Card, Dot, Figure, TeamLogo, Who, Stats, Facts, Empty, lastSeasonOf } = window.PW.ui;

  const STYLE_ID = "pw-tm-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
    el.textContent = `
    .team-rail .ax-item { min-height: 62px; }
    .team-rail__n { width: 18px; flex: none; }
    .tm-hero { display: flex; align-items: stretch; gap: 24px; padding: 0 32px; overflow: hidden; }
    .tm-hero__copy { flex: 1; min-width: 0; display: flex; flex-direction: column; padding: 32px 0; }
    .tm-hero__copy h2 { font-size: 46px; letter-spacing: -0.035em; line-height: 1.02; }
    .tm-hero__logo { align-self: flex-start; max-width: 110px; max-height: 52px; margin-bottom: 22px; }
    .tm-hero__pair { display: flex; align-items: flex-end; }
    .tm-hero__pair button { appearance: none; -webkit-appearance: none; display: block; padding: 0; border: 0; background: none; cursor: pointer; }
    .tm-cols { display: grid; grid-template-columns: 1fr 1fr; }
    @media (max-width: 1240px) { .tm-hero__pair .ax-figure { zoom: 0.72; } .tm-hero__copy h2 { font-size: 36px; } .tm-hero { gap: 12px; } }
    `;
  }

  function Teams({ onNavigate = () => {} }) {
    const { data: D } = window.PW.usePitWall();
    const teams = D.teamProfiles || [];
    const profiles = D.driverProfiles || {};
    const [sel, setSel] = React.useState(() => {
      const focus = localStorage.getItem("pw-team-focus");
      if (focus) localStorage.removeItem("pw-team-focus");
      return focus && teams.some((t) => t.abbr === focus) ? focus : (teams[0] && teams[0].abbr);
    });
    const t = teams.find((x) => x.abbr === sel) || teams[0] || {};
    if (!t.abbr) return <Card><Empty center title="No teams yet">They load with the live data.</Empty></Card>;
    const roster = (t.drivers || []).map((c) => profiles[c]).filter(Boolean);

    function openDriver(code) {
      localStorage.setItem("pw-search-focus", code);
      onNavigate("drivers");
    }

    return (
      <div className="ax-grid ax-split">
        <section className="ax-card ax-rail-list team-rail" aria-label="Teams">
          <Glide on={t.abbr} />
          {teams.map((row, index) => (
            <button type="button" className="ax-item" key={row.abbr} data-on={row.abbr === t.abbr} aria-current={row.abbr === t.abbr ? "true" : undefined} onClick={() => setSel(row.abbr)}>
              <span className="ax-cap team-rail__n">{row.seasonPos || index + 1}</span>
              <TeamLogo team={row} size={34} />
              <span className="ax-med">{row.name}</span>
              <span className="ax-cap">{row.seasonPts}</span>
            </button>
          ))}
        </section>
        <div className="ax-col">
          <section className="ax-card tm-hero">
            <div className="tm-hero__copy">
              {t.logo && <img className="tm-hero__logo ax-logo-img" src={t.logo} alt="" />}
              <h2>{t.name}</h2>
              <p className="ax-row ax-dim" style={{ gap: 9, marginTop: 12 }}><Dot color={t.color} />{t.full}</p>
              {t.blurb && <p className="ax-dim" style={{ maxWidth: "52ch", marginTop: 12 }}>{t.blurb}</p>}
              <Stats isClose style={{ marginTop: "auto", paddingTop: 26 }} items={[
                { label: lastSeasonOf(D) ? `${lastSeasonOf(D)} finish` : "Championship", value: t.seasonPos ? "P" + t.seasonPos : "" },
                { label: "Points", value: t.seasonPts },
                { label: "First entry", value: t.firstEntry },
                { label: "Best finish", value: t.bestFinish },
              ]} />
            </div>
            <div className="tm-hero__pair">
              {roster.slice(0, 2).map((d, index) => (
                <button type="button" key={d.code} aria-label={"Open " + d.name} onClick={() => openDriver(d.code)}><Figure code={d.code} height={290} style={{ marginTop: 22 }} /></button>
              ))}
            </div>
          </section>
          <div className="ax-grid is-even tm-cols">
            <Card title="Profile" sub={D.gridSeason ? `${D.gridSeason} season` : ""}><Facts rows={[["Full name", t.full], ["Base", t.base], ["Team principal", t.chief], ["Technical chief", t.techChief], ["Power unit", t.power], ["Chassis", t.chassis || "Not announced"]]} /></Card>
            <div className="ax-col">
              <Card title="Drivers">
                <div className="ax-list">
                  {roster.map((d) => (
                    <button type="button" key={d.code} onClick={() => openDriver(d.code)}>
                      <Who code={d.code} driver={d} size={34} sub={[d.num && `Number ${d.num}`, d.seasonPos && `P${d.seasonPos} in ${lastSeasonOf(D) || "the championship"}`].filter(Boolean).join(", ")} />
                      <span className="ax-list__end">{d.seasonPts}</span>
                    </button>
                  ))}
                </div>
              </Card>
              <Card title="Honours" sub="Through 2026"><Stats items={[{ label: "World titles", value: t.titles }, { label: "Wins", value: t.careerWins }, { label: "Poles", value: t.poles }, { label: "Podiums", value: t.podiums }]} /></Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Teams = Teams;
})();
