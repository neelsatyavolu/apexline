/* Apexline Leaderboards. window.PW.Leaderboards */
(function () {
  const { Card, Seg, SelectBox, TopControls, Portrait, Figure, Podium, TeamLogo, Move, Icon, SkeletonRows, lastSeasonOf, surname } = window.PW.ui;

  const STYLE_ID = "pw-lb-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
    el.textContent = `
    .lb-table th:nth-child(1) { width: 7%; } .lb-table th:nth-child(2) { width: 32%; } .lb-table th:nth-child(4) { width: 10%; }
    .lb-table th:nth-child(5), .lb-table th:nth-child(6) { width: 9%; }
    .lb-table tr[data-focus="true"] > * { background: var(--surface-raised); }
    .lb-table tbody > tr { cursor: pointer; }
    .lb-table tbody > tr:hover .lb-name { text-decoration: underline; text-decoration-color: var(--line-3); text-underline-offset: 3px; }
    .lb-name { font-weight: 500; overflow: hidden; text-overflow: ellipsis; }
    .lb-track { display: block; position: relative; height: 2px; margin-right: 16px; background: var(--line-1); }
    .lb-track span { position: absolute; inset: 0 auto 0 0; background: var(--line-3); }
    .lb-track i { position: absolute; top: -4px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; }
    .lb-side { display: grid; grid-template-columns: minmax(0, 1fr) 380px; }
    .lb-duo { display: flex; justify-content: space-between; max-width: 460px; margin: 0 auto; align-items: flex-end; border-bottom: 1px solid var(--line-1); }
    .lb-duo > div { align-self: center; text-align: center; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .lb-h2h > div { display: flex; align-items: center; height: 38px; }
    .lb-h2h > div + div { border-top: 1px solid var(--line-1); }
    .lb-h2h b, .lb-h2h em { width: 76px; font-style: normal; font-weight: 500; color: var(--text-2); }
    .lb-h2h em { text-align: right; }
    .lb-h2h [data-better="true"] { color: var(--text-1); font-weight: 600; }
    .lb-h2h span { flex: 1; text-align: center; }
    .lb-side > .ax-col { align-self: stretch; }
    .lb-filter { position: sticky; top: 4px; }
    .lb-teams { margin: 0 -10px -10px; }
    .lb-pairs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .lb-pairs > section { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; padding: 0 10px 0 20px; overflow: hidden; }
    .lb-pairs__text { align-self: stretch; padding: 20px 0; }
    .lb-pairs__figs { display: flex; align-items: flex-end; flex: none; margin-top: 18px; }
    .lb-pairs__figs > :last-child:not(:first-child) { margin-left: -34px; }
    .lb-pairs h3 { margin-top: 2px; font-size: 20px; letter-spacing: -0.02em; line-height: 1.2; }
    .lb-pairs p { margin-top: 14px; font-size: 30px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; }
    .lb-drivers { display: flex; gap: 18px; }
    .lb-drivers > span { flex: 0 1 160px; min-width: 0; }
    @media (max-width: 1240px) { .lb-side { grid-template-columns: minmax(0, 1fr) 330px; } .lb-pairs .ax-figure { zoom: 0.7; } .lb-drivers .ax-portrait { display: none; } }
    `;
  }

  function PointsTrack({ share, color }) {
    const at = Math.max(1, Math.min(98, share * 98)) + "%";
    return <span className="lb-track"><span style={{ width: at }} /><i style={{ left: at, background: color || "var(--text-3)" }} /></span>;
  }

  function DriversTable({ D, rows, followed, focusCode, hasMoves, onOpen }) {
    const maxPts = D.standings[0]?.pts || 1;
    return (
      <table className="ax-table lb-table">
        <thead><tr><th>Pos</th><th>Driver</th><th aria-label="Share of the leader’s points" /><th className="is-num">Points</th><th className="is-num">Wins</th>{hasMoves && <th className="is-num">Move</th>}</tr></thead>
        <tbody>
          {rows.map((s) => {
            const d = D.byCode[s.code];
            return (
              <tr key={s.code} data-focus={focusCode === s.code} onClick={() => onOpen(s.code)}>
                <td>{s.pos}</td>
                <td>
                  <span className="ax-row" style={{ gap: 11 }}>
                    <Portrait code={s.code} size={32} />
                    <span className="lb-name">{d?.name || s.code}</span>
                    {followed.has(s.code) && <span className="ax-followed" title="You follow this driver" style={{ display: "inline-flex" }}><Icon name="star" size={13} /></span>}
                  </span>
                </td>
                <td><PointsTrack share={s.pts / maxPts} color={d?.color} /></td>
                <td className="is-num"><b>{s.pts}</b></td>
                <td className="is-num">{Number(s.wins) ? s.wins : <span className="ax-cap">0</span>}</td>
                {hasMoves && <td className="is-num"><Move value={s.delta} /></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  function finishStats(form) {
    const places = (form || []).map(Number).filter((place) => Number.isFinite(place) && place > 0);
    if (!places.length) return { average: null, best: null };
    return { average: places.reduce((sum, place) => sum + place, 0) / places.length, best: Math.min(...places) };
  }

  function HeadToHead({ D, initial }) {
    const [pair, setPair] = React.useState(initial);
    const options = D.standings.map((row) => ({ value: row.code, label: surname(D.byCode[row.code]?.name) || row.code }));
    const [a, b] = pair.map((code) => ({ row: D.standings.find((item) => item.code === code) || {}, form: finishStats(D.driverForm?.[code]) }));
    const count = (D.formRounds || []).length;
    const rows = [
      ["Points", a.row.pts, b.row.pts, 1],
      ["Championship", a.row.pos, b.row.pos, -1],
      ["Wins", Number(a.row.wins) || 0, Number(b.row.wins) || 0, 1],
      ["Average finish", a.form.average, b.form.average, -1],
      ["Best recent finish", a.form.best, b.form.best, -1],
    ].filter(([, left, right]) => left != null && right != null);
    const show = (value) => Number.isInteger(value) ? value : value.toFixed(1);
    return (
      <Card title="Head to head" sub={count ? `Form over the last ${count} rounds` : ""}>
        <div className="lb-duo">
          <Figure code={pair[0]} height={112} />
          <div>
            <SelectBox label="First driver" value={pair[0]} options={options.filter((o) => o.value !== pair[1])} onChange={(code) => setPair([code, pair[1]])} style={{ width: 142 }} />
            <span className="ax-cap">against</span>
            <SelectBox label="Second driver" value={pair[1]} options={options.filter((o) => o.value !== pair[0])} onChange={(code) => setPair([pair[0], code])} style={{ width: 142 }} />
          </div>
          <Figure code={pair[1]} height={112} />
        </div>
        <div className="lb-h2h" style={{ marginTop: 6 }}>
          {rows.map(([label, left, right, direction]) => (
            <div key={label}>
              <b data-better={(left - right) * direction > 0}>{show(left)}</b>
              <span className="ax-cap">{label}</span>
              <em data-better={(right - left) * direction > 0}>{show(right)}</em>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  function TeamFilter({ D, value, onChange }) {
    return (
      <Card title="Teams" sub="Filter the table" className="lb-filter">
        <div className="lb-teams">
          <button type="button" className="ax-item" data-on={!value} aria-pressed={!value} onClick={() => onChange(null)}>All teams<span className="ax-cap">{D.standings.length} drivers</span></button>
          {D.constructors.map((team) => (
            <button type="button" className="ax-item" key={team.abbr} data-on={value === team.abbr} aria-pressed={value === team.abbr} onClick={() => onChange(value === team.abbr ? null : team.abbr)}>
              <TeamLogo team={team} size={28} />{team.name}<span className="ax-cap">{team.pts}</span>
            </button>
          ))}
        </div>
      </Card>
    );
  }

  function teamDrivers(D, abbr) {
    return D.standings.filter((row) => D.byCode[row.code]?.abbr === abbr);
  }

  function ConstructorsView({ D, title, onOpen }) {
    const maxPts = Math.max(1, ...D.constructors.map((team) => team.pts || 0));
    return (
      <div className="ax-col">
        <div className="lb-pairs">
          {D.constructors.slice(0, 3).map((team, index) => (
            <section className="ax-card" key={team.abbr}>
              <div className="lb-pairs__text"><span className="ax-cap">{index + 1}</span><h3>{team.name}</h3><p>{team.pts}</p><span className="ax-cap">points</span></div>
              <span className="lb-pairs__figs">
                {teamDrivers(D, team.abbr).slice(0, 2).map((row) => <Figure key={row.code} code={row.code} height={170} />)}
              </span>
            </section>
          ))}
        </div>
        <Card title={title}>
          <table className="ax-table lb-table">
            <thead><tr><th>Pos</th><th style={{ width: "24%" }}>Team</th><th style={{ width: "36%" }}>Drivers</th><th aria-label="Share of the leader’s points" style={{ width: "23%" }} /><th className="is-num" style={{ width: "10%" }}>Points</th></tr></thead>
            <tbody>
              {D.constructors.map((team) => (
                <tr key={team.abbr} onClick={() => onOpen(team.abbr)}>
                  <td>{team.pos}</td>
                  <td><span className="ax-row"><TeamLogo team={team} size={36} /><span className="lb-name">{team.name}</span></span></td>
                  <td>
                    <span className="lb-drivers">
                      {teamDrivers(D, team.abbr).slice(0, 2).map((row) => (
                        <span className="ax-row" key={row.code} style={{ gap: 9 }}><Portrait code={row.code} size={32} /><span className="ax-ell"><b>{surname(D.byCode[row.code]?.name)}</b><small>{row.pts}</small></span></span>
                      ))}
                    </span>
                  </td>
                  <td><PointsTrack share={(team.pts || 0) / maxPts} color={team.color} /></td>
                  <td className="is-num"><b>{team.pts}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }

  function Leaderboards({ onNavigate = () => {} }) {
    const { data: D, profile } = window.PW.usePitWall();
    const [view, setView] = React.useState("drivers");
    const [teamFilter, setTeamFilter] = React.useState(null);
    const [focusCode] = React.useState(() => {
      const code = localStorage.getItem("pw-search-focus");
      if (code) localStorage.removeItem("pw-search-focus");
      return code;
    });
    const seasonSummary = D.seasonSummary || {};
    const roundsDone = D.schedule.filter((race) => race.status === "done").length || seasonSummary.round;
    const title = lastSeasonOf(D) ? `Final ${lastSeasonOf(D)} standings` : roundsDone ? `After round ${roundsDone}` : `${seasonSummary.season || ""} standings`.trim();
    const rows = teamFilter ? teamDrivers(D, teamFilter) : D.standings;
    const hasMoves = D.standings.some((row) => row.delta);
    const wins = (row) => Number(row.wins) ? `points, ${row.wins} ${Number(row.wins) === 1 ? "win" : "wins"}` : "points";

    function open(screen, key, value) {
      localStorage.setItem(key, value);
      onNavigate(screen);
    }

    return (
      <div className="lb">
        <TopControls><Seg label="Championship" value={view} onChange={setView} options={[{ value: "drivers", label: "Drivers" }, { value: "constructors", label: "Constructors" }]} /></TopControls>
        {!D.standings.length ? (
          <Card title="Waiting for the standings" sub="They load with the live data"><SkeletonRows rows={10} portrait /></Card>
        ) : view === "constructors" ? (
          <ConstructorsView D={D} title={title} onOpen={(abbr) => open("teams", "pw-team-focus", abbr)} />
        ) : (
          <div className="ax-col">
            {D.standings.length > 2 && <Podium rows={D.standings.slice(0, 3).map((row) => ({ code: row.code, value: row.pts, note: wins(row) }))} />}
            <div className="ax-grid lb-side is-stack">
              <div className="ax-col">
                <Card title={title} sub={teamFilter ? D.constructors.find((team) => team.abbr === teamFilter)?.name : ""}>
                  <DriversTable D={D} rows={rows} followed={new Set(profile.favoriteDrivers)} focusCode={focusCode} hasMoves={hasMoves} onOpen={(code) => open("drivers", "pw-search-focus", code)} />
                </Card>
                {teamFilter && rows.length > 1 && <HeadToHead key={teamFilter} D={D} initial={[rows[0].code, rows[1].code]} />}
              </div>
              <div className="ax-col">
                {!teamFilter && D.standings.length > 1 && <HeadToHead D={D} initial={[D.standings[0].code, D.standings[1].code]} />}
                <TeamFilter D={D} value={teamFilter} onChange={setTeamFilter} />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Leaderboards = Leaderboards;
})();
