/* Apexline Analytics. window.PW.Analytics
   Compare one driver, two, several or a team over one session. */
(function () {
  const {
    cx, Btn, IconBtn, Seg, SelectBox, Card, Dot, Portrait, Figure, TeamLogo, Move, Stats, Facts, Stints, LapLoader, Empty, Who, Icon, TopControls, surname,
  } = window.PW.ui;

  const STYLE_ID = "pw-analytics-styles";
  {
    const el = document.getElementById(STYLE_ID) || document.head.appendChild(Object.assign(document.createElement("style"), { id: STYLE_ID }));
    el.textContent = `
    .an { display: flex; flex-direction: column; gap: 16px; }
    .an__pick { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2px; padding: 10px; }
    .an__entity { appearance: none; -webkit-appearance: none; display: flex; flex-direction: column; align-items: center; gap: 5px; min-width: 0; padding: 7px 2px 6px; border: 0; border-radius: 10px; background: none; color: var(--text-3); font: inherit; font-size: var(--text-xs); cursor: pointer; }
    .an__entity:hover { background: var(--surface-raised); }
    .an__entity[aria-pressed="true"] { background: var(--surface-raised); color: var(--text-1); font-weight: 600; }
    .an__entity > span:last-child { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .an__grid { grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr); }
    .an__two { flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .an__three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }

    .an-start { display: flex; align-items: flex-end; gap: 24px; min-height: max(420px, calc(100vh - 236px)); padding: 0 48px; overflow: hidden; }
    .an-start__copy { flex: 1; min-width: 0; align-self: center; padding: 36px 0; }
    .an-start__copy p { max-width: 44ch; margin: 10px 0 24px; color: var(--text-2); text-wrap: pretty; }
    .an-start__figures { display: flex; align-items: flex-end; gap: 10px; padding-right: 24px; }
    .an-solo { grid-template-columns: 230px minmax(0, 1fr); }
    .an-solo__photo { display: flex; align-items: flex-end; justify-content: center; padding: 20px 0 0; overflow: hidden; }
    .an-lineup { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; padding: 0 20px; overflow: hidden; }
    .an-lineup > div { display: flex; align-items: flex-end; gap: 8px; min-width: 0; }
    .an-lineup > div > div { min-width: 0; padding-bottom: 22px; }
    .an-lineup b { display: block; font-size: 20px; letter-spacing: -0.02em; line-height: 1.25; }
    .an-team { display: flex; align-items: flex-end; gap: 28px; padding: 0 32px; overflow: hidden; }
    .an-team > div:first-child { flex: 1; min-width: 0; align-self: center; padding: 28px 0; }

    .an-legend { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: var(--text-sm); }
    .an-legend span { display: inline-flex; align-items: center; gap: 7px; }
    .an-chart { position: relative; }
    .an-chart svg { display: block; width: 100%; overflow: visible; }
    .an-chart text { font-size: 12px; fill: var(--text-3); }
    .an-chart__tip { position: absolute; top: 0; z-index: 2; min-width: 132px; padding: 9px 11px; border-radius: 10px; background: var(--surface-overlay); box-shadow: var(--shadow-popover); font-size: var(--text-sm); pointer-events: none; }
    .an-chart__tip div { display: flex; align-items: center; gap: 7px; white-space: nowrap; }
    .an-chart__tip b { margin-left: auto; padding-left: 14px; font-weight: 500; }
    .stint { display: grid; grid-template-columns: 104px minmax(0, 1fr); align-items: center; gap: 12px; min-height: 38px; }
    .stint > span { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .compare__top { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 4px; border-bottom: 1px solid var(--line-1); }
    .compare__lead { align-self: center; text-align: center; }
    .compare__faces { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .compare__faces > span { display: flex; align-items: center; gap: 10px; font-weight: 500; }
    .compare__row { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 36px; color: var(--text-3); }
    .compare__row + .compare__row { border-top: 1px solid var(--line-1); }
    .compare__row > :last-child { text-align: right; }
    .compare__row > [data-best="true"] { color: var(--text-1); font-weight: 600; }
    .sector-detail small { margin-left: 6px; font-size: var(--text-xs); color: var(--text-3); }
    .an-result tr[data-on="true"] > * { font-weight: 600; }
    .an-presets { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .an-presets .ax-h { margin-right: auto; }
    .an-insight { margin: 14px 0 0; padding-top: 14px; border-top: 1px solid var(--line-1); color: var(--text-2); text-wrap: pretty; }
    @media (max-width: 1240px) { .an-start { padding: 0 28px; } .stint { grid-template-columns: 92px minmax(0, 1fr); } }
    `;
  }

  const NO_VALUE = "–";
  const standardSessions = ["Practice 1", "Practice 2", "Practice 3", "Sprint", "Qualifying", "Race"];
  const COMPARE_METRICS = [
    { label: "Best lap", read: (row) => row.fastestLap, format: formatLap, lower: true },
    { label: "Average lap", read: (row) => row.avgLap, format: formatLap, lower: true },
    { label: "Best five laps", read: (row) => row.consistency?.bestFiveAvg, format: formatLap, lower: true },
    { label: "Top speed", read: (row) => row.topSpeed, format: formatSpeed, lower: false },
    { label: "Pit loss", read: (row) => row.pitLoss, format: formatSeconds, lower: true },
    { label: "Overtakes", read: (row) => row.racecraft?.overtakes ?? row.overtakes, format: formatCount, lower: false },
    { label: "Places gained", read: (row) => row.racecraft?.positionDelta, format: formatPositionDelta, lower: false },
  ];
  const VERDICT_METRICS = [
    { label: "Fastest lap", read: (row) => row.fastestLap, lower: true },
    { label: "Average pace", read: (row) => row.avgLap, lower: true },
    { label: "Consistency", read: (row) => row.consistency?.spread, lower: true },
    { label: "Tyre wear", read: (row) => row.tyreDeg, lower: true },
    { label: "Pit stops", read: (row) => row.pitLoss, lower: true },
    { label: "Racecraft", read: (row) => row.racecraft?.positionDelta, lower: false },
  ];

  function num(value) {
    if (value === null || value === undefined || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function avg(values) {
    const clean = values.filter((value) => value != null && Number.isFinite(value));
    return clean.length ? clean.reduce((sum, value) => sum + value, 0) / clean.length : null;
  }

  function formatLap(value) {
    const seconds = num(value);
    if (seconds == null) return NO_VALUE;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${(seconds - minutes * 60).toFixed(3).padStart(6, "0")}`;
  }

  function formatDelta(value) {
    const seconds = num(value);
    if (seconds == null) return NO_VALUE;
    return `${seconds >= 0 ? "+" : ""}${seconds.toFixed(3)}`;
  }

  function formatSector(value) {
    const seconds = num(value);
    return seconds == null ? NO_VALUE : seconds.toFixed(3);
  }

  function formatSeconds(value) {
    const seconds = num(value);
    return seconds == null ? NO_VALUE : `${seconds.toFixed(2)}s`;
  }

  function formatSpeed(value) {
    const speed = num(value);
    return speed == null ? NO_VALUE : `${Math.round(speed)}`;
  }

  function formatDeg(value) {
    const slope = num(value);
    return slope == null ? NO_VALUE : `${Math.max(0, slope).toFixed(2)}`;
  }

  function racesFromData(D) {
    if (D.schedule?.length) return D.schedule;
    return [{
      rnd: "current",
      name: D.race?.name || "Current session",
      circuit: D.race?.circuit || "",
      loc: D.race?.loc || "",
      meetingKey: "",
      sessions: D.sessions?.length ? D.sessions : standardSessions.map((kind) => ({ kind })),
    }];
  }

  function sessionKindLabel(sessionItem) {
    return sessionItem?.kind || sessionItem?.session_name || sessionItem?.name || sessionItem || "";
  }

  function sessionsForRace(race, D) {
    const sessions = race?.sessions?.length ? race.sessions : D.sessions;
    return (sessions?.length ? sessions : standardSessions.map((kind) => ({ kind })))
      .map(sessionKindLabel)
      .filter(Boolean);
  }

  function sessionMetaForKind(race, kind) {
    return (race?.sessions || []).find((sessionItem) => {
      const label = sessionKindLabel(sessionItem);
      return String(label) === String(kind);
    }) || null;
  }

  function defaultAnalyticsRace(races) {
    const list = races || [];
    const hasSessionStatus = (race, status) => (race.sessions || []).some((sessionItem) => sessionItem.status === status);
    const live = list.find((race) => race.status === "live" || hasSessionStatus(race, "live"));
    if (live) return live;
    const current = list.find((race) => hasSessionStatus(race, "done") && (hasSessionStatus(race, "upcoming") || hasSessionStatus(race, "unknown")));
    if (current) return current;
    const done = list.filter((race) => race.status === "done" || hasSessionStatus(race, "done")).at(-1);
    return done || list.find((race) => race.status === "upcoming" || hasSessionStatus(race, "upcoming")) || list[0] || {};
  }

  function defaultAnalyticsSessionKind(race, D) {
    const sessions = race?.sessions?.length ? race.sessions : D.sessions;
    const list = sessions?.length ? sessions : standardSessions.map((kind) => ({ kind }));
    const live = list.find((sessionItem) => sessionItem.status === "live");
    const done = list.filter((sessionItem) => sessionItem.status === "done").at(-1);
    return sessionKindLabel(live || done || list[0]) || "Race";
  }

  function sessionStartsInFuture(sessionItem) {
    const startsAt = Date.parse(sessionItem?.startsAt || "");
    if (Number.isFinite(startsAt) && startsAt > Date.now() + 60000) return true;
    return sessionItem?.status === "upcoming" && Number.isFinite(startsAt);
  }

  function formatSessionStart(sessionItem) {
    const startsAt = Date.parse(sessionItem?.startsAt || "");
    if (!Number.isFinite(startsAt)) return "";
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(startsAt);
  }

  function fallbackRows(D) {
    const driverRows = D.standings?.length
      ? D.standings.map((row) => ({ code: row.code, position: row.pos, championshipPoints: row.pts, wins: row.wins }))
      : (D.drivers || []).map((driver, index) => ({ code: driver.code, position: index + 1 }));
    return driverRows.map((row) => {
      const driver = D.byCode?.[row.code] || D.drivers?.find((item) => item.code === row.code) || {};
      return {
        code: row.code,
        number: driver.num,
        name: driver.name || row.code,
        team: driver.team || "",
        teamAbbr: driver.abbr || "",
        color: driver.color || "var(--accent)",
        image: driver.remoteImage || driver.image || "",
        position: row.position,
        championshipPoints: row.championshipPoints,
        wins: row.wins,
        laps: 0,
        fastestLap: null,
        avgLap: null,
        sectors: { s1: null, s2: null, s3: null },
        topSpeed: null,
        tyreDeg: null,
        lapTrace: [],
        consistency: { medianLap: null, bestFiveAvg: null, spread: null, cleanLapCount: 0 },
        tyreCurve: [],
        racecraft: { startPosition: null, endPosition: row.position, positionDelta: null, overtakes: 0, pitStops: 0 },
        stints: [],
        pitStops: 0,
        pitLoss: null,
        overtakes: 0,
      };
    });
  }

  function mergeRows(rows, D) {
    return (rows || []).map((row) => {
      const driver = D.byCode?.[row.code] || {};
      return {
        ...row,
        name: row.name || driver.name || row.code,
        team: row.team || driver.team || "",
        teamAbbr: row.teamAbbr || driver.abbr || "",
        color: row.color || driver.color || "var(--accent)",
        image: row.image || driver.remoteImage || driver.image || "",
        number: row.number || driver.num,
      };
    });
  }

  function bestRow(rows, key, higherBetter = false) {
    const clean = rows.filter((row) => num(row[key]) != null);
    if (!clean.length) return null;
    return clean.sort((a, b) => higherBetter ? num(b[key]) - num(a[key]) : num(a[key]) - num(b[key]))[0];
  }

  function formatCount(value) {
    const count = num(value);
    return count == null ? NO_VALUE : String(Math.round(count));
  }

  function formatPositionDelta(value) {
    const delta = num(value);
    if (delta == null) return NO_VALUE;
    if (delta === 0) return "0";
    return `${delta > 0 ? "+" : ""}${Math.round(delta)}`;
  }

  // The best row for a metric, or null when nobody has it or the top two are level.
  function metricLeader(rows, read, lowerBetter = true) {
    const ranked = rows.filter((row) => num(read(row)) != null)
      .sort((a, b) => (lowerBetter ? 1 : -1) * (num(read(a)) - num(read(b))));
    if (ranked.length < 2 || num(read(ranked[0])) === num(read(ranked[1]))) return null;
    return ranked[0];
  }

  function verdictFor(rows) {
    const metrics = VERDICT_METRICS.map((metric) => ({ label: metric.label, leader: metricLeader(rows, metric.read, metric.lower) })).filter((item) => item.leader);
    const wins = rows.map((row) => ({ row, count: metrics.filter((item) => item.leader.code === row.code).length })).sort((a, b) => b.count - a.count);
    const isSplit = wins.length > 1 && wins[0].count === wins[1].count;
    return { metrics, leader: metrics.length && !isSplit ? wins[0].row : null, count: wins[0]?.count || 0 };
  }

  // Teammates share a colour, so the second one's line is dashed.
  function withLineStyle(rows) {
    return rows.map((row, index) => ({ ...row, dashed: rows.slice(0, index).some((other) => other.color === row.color) }));
  }

  function sumSectors(sectors) {
    const values = [sectors?.s1, sectors?.s2, sectors?.s3].map(num);
    return values.includes(null) ? null : values.reduce((sum, value) => sum + value, 0);
  }

  function useWidth() {
    const ref = React.useRef(null);
    const [width, setWidth] = React.useState(640);
    React.useLayoutEffect(() => {
      const node = ref.current;
      if (!node) return undefined;
      setWidth(node.clientWidth || 640);
      const observer = new ResizeObserver(() => setWidth(node.clientWidth || 640));
      observer.observe(node);
      return () => observer.disconnect();
    }, []);
    return [ref, width];
  }

  function axisTicks(min, max, count) {
    const rough = (max - min) / count;
    const step = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].find((value) => value >= rough) || 100;
    const first = Math.ceil(min / step - 1e-6);
    return Array.from({ length: Math.max(0, Math.floor(max / step + 1e-6) - first + 1) }, (_, index) => (first + index) * step);
  }

  function tickLabel(seconds) {
    return `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(2).padStart(5, "0").replace(/0$/, "")}`;
  }

  // Lap times over laps or tyre age. Quicker is higher. A missing lap breaks the line.
  function LapChart({ series, xLabel, height = 240, summary }) {
    const [ref, width] = useWidth();
    const [hoverX, setHoverX] = React.useState(null);
    const all = series.flatMap((line) => line.points);
    const xs = all.map((point) => point.x);
    const ys = all.map((point) => point.y);
    const [xMin, xMax] = [Math.min(...xs), Math.max(...xs)];
    const pad = Math.max(0.1, (Math.max(...ys) - Math.min(...ys)) * 0.12);
    const [yMin, yMax] = [Math.min(...ys) - pad, Math.max(...ys) + pad];
    const plot = { left: 52, right: width - 6, top: 8, bottom: height - 26 };
    const px = (x) => plot.left + ((x - xMin) / Math.max(1, xMax - xMin)) * (plot.right - plot.left);
    const py = (y) => plot.top + ((y - yMin) / (yMax - yMin)) * (plot.bottom - plot.top);
    const path = (points) => points.map((point, index) => `${index && point.x - points[index - 1].x <= 1.5 ? "L" : "M"}${px(point.x).toFixed(1)} ${py(point.y).toFixed(1)}`).join("");
    const xTicks = [xMin, ...axisTicks(xMin, xMax, 5).filter((tick) => Number.isInteger(tick) && tick - xMin > (xMax - xMin) * 0.06 && xMax - tick > (xMax - xMin) * 0.06), xMax];
    const onMove = (event) => {
      const at = event.clientX - event.currentTarget.getBoundingClientRect().left;
      const value = xMin + ((at - plot.left) / Math.max(1, plot.right - plot.left)) * (xMax - xMin);
      setHoverX(Math.max(xMin, Math.min(xMax, Math.round(value))));
    };
    const tipOnLeft = hoverX != null && px(hoverX) > width / 2;
    return (
      <div className="an-chart" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHoverX(null)}>
        <svg height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary}>
          {axisTicks(yMin, yMax, 4).map((tick) => (
            <g key={tick}><line x1={plot.left} x2={plot.right} y1={py(tick)} y2={py(tick)} stroke="var(--line-1)" /><text x="0" y={py(tick) + 4}>{tickLabel(tick)}</text></g>
          ))}
          {Array.from(new Set(xTicks)).map((tick) => <text key={tick} x={px(tick)} y={height - 5} textAnchor={tick === xMax ? "end" : tick === xMin ? "start" : "middle"}>{tick}</text>)}
          {hoverX != null && <line x1={px(hoverX)} x2={px(hoverX)} y1={plot.top} y2={plot.bottom} stroke="var(--line-3)" />}
          {series.map((line) => <path key={line.code} d={path(line.points)} fill="none" stroke={line.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={line.dashed ? "5 5" : undefined} />)}
          {hoverX != null && series.map((line) => {
            const point = line.points.find((item) => item.x === hoverX);
            return point ? <circle key={line.code} cx={px(point.x)} cy={py(point.y)} r="4" fill={line.color} stroke="var(--surface-card)" strokeWidth="2" /> : null;
          })}
        </svg>
        {hoverX != null && (
          <div className="an-chart__tip" style={tipOnLeft ? { right: width - px(hoverX) + 12 } : { left: px(hoverX) + 12 }}>
            <span className="ax-cap">{xLabel} {hoverX}</span>
            {series.map((line) => <div key={line.code}><Dot color={line.color} />{surname(line.name)}<b>{formatLap(line.points.find((item) => item.x === hoverX)?.y)}</b></div>)}
          </div>
        )}
      </div>
    );
  }

  function LineKey({ row }) {
    return <span><svg width="18" height="8" aria-hidden="true"><path d="M1 4H17" stroke={row.color} strokeWidth="2.4" strokeLinecap="round" strokeDasharray={row.dashed ? "4 5" : undefined} /></svg>{surname(row.name)}</span>;
  }

  function ChartCard({ rows, title, sub, field, xKey, xLabel, height, emptyText }) {
    const series = withLineStyle(rows)
      .map((row) => ({ ...row, points: (row[field] || []).map((point) => ({ x: num(point[xKey]), y: num(point.duration) })).filter((point) => point.x != null && point.y != null).sort((a, b) => a.x - b.x) }))
      .filter((row) => row.points.length > 1);
    return (
      <Card title={title} sub={sub} aside={series.length > 1 && series.length < 3 && height > 200 ? <span className="an-legend">{series.map((row) => <LineKey key={row.code} row={row} />)}</span> : null}>
        {series.length ? (
          <React.Fragment>
            <LapChart series={series} xLabel={xLabel} height={height} summary={`${title}: ${series.map((row) => row.name).join(", ")}. Quicker laps are higher.`} />
            {(series.length > 2 || (series.length > 1 && height <= 200)) && <div className="an-legend" style={{ marginTop: 12 }}>{series.map((row) => <LineKey key={row.code} row={row} />)}</div>}
          </React.Fragment>
        ) : <Empty>{emptyText}</Empty>}
      </Card>
    );
  }

  function LapPace({ rows, height = 240 }) {
    return <ChartCard rows={rows} title="Lap pace" sub="Clean laps, quicker is higher" field="lapTrace" xKey="lap" xLabel="Lap" height={height} emptyText="Lap times aren’t in for this session." />;
  }

  function TyreAge({ rows }) {
    return <ChartCard rows={rows} title="Tyre age" sub="Lap time by laps on the tyre" field="tyreCurve" xKey="tyreAge" xLabel="Tyre age" height={190} emptyText="No tyre data for this session." />;
  }

  function DriverCell({ row }) {
    return <span className="ax-row" style={{ gap: 9 }}><Dot color={row.color} /><span className="ax-med" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{surname(row.name)}</span></span>;
  }

  function SectorCard({ rows, sectorComparisonRows }) {
    const hasSectors = sectorComparisonRows.some((sector) => sector.entries.length);
    return (
      <Card title="Sectors" sub={rows.length > 1 ? "Best times and the gap to the quickest" : "Best times"}>
        {hasSectors ? (
          <table className="ax-table sector-detail">
            <thead><tr><th>Driver</th>{sectorComparisonRows.map((sector) => <th key={sector.key} className="is-num">{sector.label}</th>)}</tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.code}>
                  <td><DriverCell row={row} /></td>
                  {sectorComparisonRows.map((sector) => {
                    const entry = sector.entries.find((item) => item.row.code === row.code);
                    const isFastest = entry && entry.delta === 0 && sector.entries.length > 1;
                    return <td key={sector.key} className={cx("is-num", isFastest && "ax-best")}>{formatSector(entry?.value)}{entry?.delta > 0 && <small>{formatDelta(entry.delta)}</small>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>Sector times aren’t in for this session.</Empty>}
      </Card>
    );
  }

  function StrategyCard({ rows, sessionKind }) {
    const withStints = rows.filter((row) => row.stints?.length);
    const maxLap = Math.max(1, ...withStints.flatMap((row) => row.stints.map((stint) => num(stint.lapEnd) || 0)));
    return (
      <Card title="Tyre strategy" sub={withStints.length ? `${sessionKind}, ${maxLap} laps` : ""}>
        {withStints.length ? withStints.map((row) => (
          <div className="stint" key={row.code}>
            <DriverCell row={row} />
            <Stints stints={row.stints} total={maxLap} />
          </div>
        )) : <Empty>No tyre data for this session.</Empty>}
      </Card>
    );
  }

  function ConsistencyCard({ rows }) {
    const steady = rows.filter((row) => row.consistency?.cleanLapCount);
    return (
      <Card title="Consistency" sub="A smaller spread is steadier">
        {steady.length ? (
          <table className="ax-table">
            <thead><tr><th>Driver</th><th className="is-num" style={{ width: 84 }}>Median</th><th className="is-num" style={{ width: 72 }}>Spread</th></tr></thead>
            <tbody>{steady.map((row) => (
              <tr key={row.code}><td><DriverCell row={row} /></td><td className="is-num">{formatLap(row.consistency.medianLap)}</td><td className="is-num">{formatSeconds(row.consistency.spread)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty>This needs a few clean laps from each driver.</Empty>}
      </Card>
    );
  }

  function RacecraftCard({ rows }) {
    const raced = rows.filter((row) => row.racecraft);
    return (
      <Card title="Racecraft">
        {raced.length ? (
          <table className="ax-table">
            <thead><tr><th>Driver</th><th className="is-num" style={{ width: 62 }}>Places</th><th className="is-num" style={{ width: 62 }}>Passes</th><th className="is-num" style={{ width: 56 }}>Stops</th></tr></thead>
            <tbody>{raced.map((row) => (
              <tr key={row.code}><td><DriverCell row={row} /></td><td className="is-num"><Move value={num(row.racecraft.positionDelta)} /></td><td className="is-num">{formatCount(row.racecraft.overtakes)}</td><td className="is-num">{formatCount(row.racecraft.pitStops)}</td></tr>
            ))}</tbody>
          </table>
        ) : <Empty>No race data for this session.</Empty>}
      </Card>
    );
  }

  function CompareCard({ rows, verdict, withFigures }) {
    const [left, right] = rows;
    const areTeammates = left.teamAbbr && left.teamAbbr === right.teamAbbr;
    return (
      <Card title={areTeammates ? "Teammates" : "Head to head"} sub={areTeammates && withFigures ? left.team : ""}>
        {withFigures ? (
          <div className="compare__top">
            <Figure code={left.code} height={220} />
            <div className="compare__lead"><b>{verdict.leader ? surname(verdict.leader.name) : "All square"}</b>{verdict.metrics.length > 0 && <p className="ax-cap">{verdict.leader ? `leads ${verdict.count} of ${verdict.metrics.length}` : `${verdict.count} each`}</p>}</div>
            <Figure code={right.code} height={220} />
          </div>
        ) : (
          <div className="compare__faces">
            <span><Portrait code={left.code} size={34} />{surname(left.name)}</span>
            <span>{surname(right.name)}<Portrait code={right.code} size={34} /></span>
          </div>
        )}
        {COMPARE_METRICS.map((metric) => {
          const best = metricLeader(rows.slice(0, 2), metric.read, metric.lower);
          return (
            <div className="compare__row" key={metric.label}>
              <span data-best={best?.code === left.code}>{metric.format(metric.read(left))}</span>
              <span className="ax-cap">{metric.label}</span>
              <span data-best={best?.code === right.code}>{metric.format(metric.read(right))}</span>
            </div>
          );
        })}
      </Card>
    );
  }

  function VerdictCard({ verdict }) {
    return (
      <Card title="Who was best at what">
        {verdict.metrics.length ? <Facts rows={verdict.metrics.map((metric) => [metric.label, surname(metric.leader.name)])} /> : <Empty>There isn’t enough data to call it.</Empty>}
      </Card>
    );
  }

  function WeatherCard({ weather, place }) {
    const degrees = (value) => (value == null || value === "" ? "" : String(value).replace(/\s*°?\s*C?$/i, "") + "°");
    return (
      <Card title="Weather" sub={place}>
        <Facts rows={[
          ["Air", degrees(weather.air) || NO_VALUE], ["Track", degrees(weather.track) || NO_VALUE], ["Sky", weather.cond || NO_VALUE],
          ["Rain", weather.rain || NO_VALUE], ["Wind", weather.wind ? `${String(weather.wind).replace(/\s*km\/?h$/i, "")} km/h` : NO_VALUE], ["Humidity", weather.humidity || NO_VALUE],
        ]} />
      </Card>
    );
  }

  function ResultCard({ rows, selectedCodes, sessionKind, limit }) {
    const ordered = rows.slice().sort((a, b) => (num(a.position) || 99) - (num(b.position) || 99));
    const top = ordered.slice(0, limit);
    const shown = [...top, ...ordered.slice(limit).filter((row) => selectedCodes.includes(row.code))];
    return (
      <Card title={/race|sprint$/i.test(sessionKind) ? "Result" : "Order"} sub={sessionKind}>
        <table className="ax-table is-dense an-result">
          <colgroup><col style={{ width: 44 }} /><col /><col style={{ width: 104 }} /><col style={{ width: 104 }} /><col style={{ width: 60 }} /></colgroup>
          <thead><tr><th>Pos</th><th>Driver</th><th className="is-num">Fastest lap</th><th className="is-num">Average lap</th><th className="is-num">Laps</th></tr></thead>
          <tbody>{shown.map((row) => (
            <tr key={row.code} data-on={selectedCodes.includes(row.code)}><td>{row.position || NO_VALUE}</td><td><DriverCell row={row} /></td><td className="is-num">{formatLap(row.fastestLap)}</td><td className="is-num">{formatLap(row.avgLap)}</td><td className="is-num">{row.laps || NO_VALUE}</td></tr>
          ))}</tbody>
        </table>
      </Card>
    );
  }

  function EntityPicker({ D, isTeam, selectedTeam, selectedCodes, onTeam, onDriver }) {
    const order = D.standings?.length ? D.standings.map((row) => row.code) : [];
    const drivers = (D.drivers || []).slice().sort((a, b) => (order.indexOf(a.code) + 1 || 99) - (order.indexOf(b.code) + 1 || 99));
    return (
      <div className="ax-card an__pick an__entity-grid" role="group" aria-label={isTeam ? "Team" : "Drivers"}>
        {isTeam ? D.constructors.map((team) => (
          <button type="button" className="an__entity" key={team.abbr} title={team.name} aria-pressed={selectedTeam === team.abbr} onClick={() => onTeam(team.abbr)}>
            <TeamLogo team={team} size={36} /><span>{team.name}</span>
          </button>
        )) : drivers.map((driver) => (
          <button type="button" className="an__entity" key={driver.code} title={driver.name} aria-pressed={selectedCodes.includes(driver.code)} onClick={() => onDriver(driver.code)}>
            <Portrait code={driver.code} size={30} /><span>{driver.code}</span>
          </button>
        ))}
      </div>
    );
  }

  function SoloTop({ row, kpis }) {
    const start = num(row.racecraft?.startPosition);
    return (
      <div className="an-solo ax-grid is-even">
        <section className="ax-card an-solo__photo"><Figure code={row.code} height={430} /></section>
        <div className="ax-col">
          <Card>
            <h2 className="ax-title" style={{ fontSize: 30 }}>{row.name}</h2>
            <p className="ax-dim" style={{ margin: "4px 0 20px" }}>{[row.position && `P${row.position}`, start && `from P${start} on the grid`, row.team].filter(Boolean).join(", ")}</p>
            <Stats items={kpis.map((kpi) => ({ ...kpi, note: kpi.unit }))} />
          </Card>
          <LapPace rows={[row]} height={224} />
        </div>
      </div>
    );
  }

  function LineUp({ rows }) {
    return (
      <section className="ax-card an-lineup">
        {rows.map((row) => (
          <div key={row.code}>
            <Figure code={row.code} height={rows.length > 4 ? 210 : 240} style={{ marginTop: 18 }} />
            <div><span className="ax-med">{surname(row.name)}</span><b>{formatLap(row.avgLap)}</b><span className="ax-cap">average lap</span></div>
          </div>
        ))}
      </section>
    );
  }

  function TeamTop({ team, rows, kpis, selectedSession }) {
    const places = rows.map((row) => num(row.position)).filter(Boolean).sort((a, b) => a - b);
    return (
      <section className="ax-card an-team">
        <div>
          <h2 className="ax-title">{team.name}</h2>
          <p className="ax-dim" style={{ margin: "6px 0 26px" }}>{places.length ? `${places.map((place) => "P" + place).join(" and ")} in the ${selectedSession.toLowerCase()}` : rows.map((row) => row.name).join(" and ")}</p>
          <Stats items={kpis} />
        </div>
        {rows.slice(0, 2).map((row) => <Figure key={row.code} code={row.code} height={290} style={{ marginTop: 20 }} />)}
      </section>
    );
  }

  // Before a session is loaded, while it loads, and when it can't be.
  function StartCard({ race, sessionKind, codes, names, loading, listLoading, error, onLoad }) {
    if (listLoading) return <section className="ax-card an-start" style={{ alignItems: "center", justifyContent: "center" }}><LapLoader race={race} label="Getting the list of weekends" /></section>;
    if (loading) return <section className="ax-card an-start" style={{ alignItems: "center", justifyContent: "center" }}><LapLoader race={race} label={`Loading ${sessionKind.toLowerCase()}`} detail="Laps, sectors and tyres for the whole field." /></section>;
    return (
      <section className="ax-card an-start">
        <div className="an-start__copy">
          <h2 className="ax-title">{error || `${String(race.name || "Pick a weekend").replace(/ Grand Prix$/, "")}, ${sessionKind.toLowerCase()}`}</h2>
          <p>{error ? "Pick another session above, or try this one again." : `Compare ${names || "drivers"} lap by lap: pace, sectors, tyres and racecraft.`}</p>
          <Btn kind="primary" icon={error ? "refresh" : "chart"} onClick={onLoad}>{error ? "Try again" : "Load session"}</Btn>
        </div>
        <div className="an-start__figures">{codes.slice(0, 5).map((code) => <Figure key={code} code={code} height={codes.length > 3 ? 380 : 500} style={{ marginTop: 24 }} />)}</div>
      </section>
    );
  }

  function Analytics() {
    const { data: D } = window.PW.usePitWall();
    const [analyticsLibrary, setAnalyticsLibrary] = React.useState(null);
    const [libraryLoading, setLibraryLoading] = React.useState(false);
    const analyticsSeason = D.seasonSummary?.resultsSeason || D.seasonSummary?.season || new Date().getFullYear();
    const libraryRaces = analyticsLibrary?.races || [];
    const races = React.useMemo(() => {
      const liveRaces = racesFromData(D);
      if (libraryRaces.length) return libraryRaces;
      return String(analyticsSeason) === String(D.seasonSummary?.season) ? liveRaces : [];
    }, [D, libraryRaces, analyticsSeason]);
    const defaultRace = defaultAnalyticsRace(races);
    const defaultRound = String(defaultRace?.rnd || "");
    const [selectedRound, setSelectedRound] = React.useState(defaultRound);
    const selectedRace = races.find((race) => String(race.rnd) === String(selectedRound)) || races[0] || {};
    const sessionKinds = sessionsForRace(selectedRace, D);
    const defaultSessionKind = defaultAnalyticsSessionKind(selectedRace, D);
    const [selectedSessionKind, setSelectedSessionKind] = React.useState(defaultSessionKind);
    const selectedSessionMeta = sessionMetaForKind(selectedRace, selectedSessionKind);
    const [comparisonScope, setComparisonScope] = React.useState("pair");
    const defaultCodes = (D.standings?.length ? D.standings.map((row) => row.code) : D.drivers.map((driver) => driver.code)).slice(0, 2);
    const [selectedDriverCodes, setSelectedDriverCodes] = React.useState(defaultCodes);
    const [selectedTeam, setSelectedTeam] = React.useState(D.constructors?.[0]?.abbr || "");
    const [sessionData, setSessionData] = React.useState(null);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const [insight, setInsight] = React.useState(null);
    const loadRequestRef = React.useRef(0);
    const autoSelectedRoundRef = React.useRef(true);
    const autoSelectedSessionRef = React.useRef(true);

    React.useEffect(() => {
      let cancelled = false;
      async function loadLibrary() {
        if (!window.pitwall?.analytics?.library) return;
        setLibraryLoading(true);
        try {
          const library = await window.pitwall.analytics.library({ season: analyticsSeason });
          if (!cancelled) setAnalyticsLibrary(library);
        } catch (libraryError) {
          if (!cancelled) setError((current) => current || libraryError?.message || "The list of weekends didn’t load.");
        } finally {
          if (!cancelled) setLibraryLoading(false);
        }
      }
      loadLibrary();
      return () => {
        cancelled = true;
      };
    }, [analyticsSeason]);

    React.useEffect(() => {
      const hasSelectedRound = races.some((race) => String(race.rnd) === String(selectedRound));
      if (defaultRound && autoSelectedRoundRef.current && selectedRound !== defaultRound) {
        setSelectedRound(defaultRound);
      } else if (defaultRound && (!selectedRound || !hasSelectedRound)) {
        autoSelectedRoundRef.current = true;
        setSelectedRound(defaultRound);
      }
    }, [defaultRound, selectedRound, races.length]);

    React.useEffect(() => {
      if (!sessionKinds.length) return;
      if (autoSelectedSessionRef.current && selectedSessionKind !== defaultSessionKind) {
        setSelectedSessionKind(defaultSessionKind);
      } else if (!sessionKinds.includes(selectedSessionKind)) {
        autoSelectedSessionRef.current = true;
        setSelectedSessionKind(defaultSessionKind);
      }
    }, [defaultSessionKind, sessionKinds.join("|"), selectedSessionKind]);

    React.useEffect(() => {
      const validCodes = new Set((D.drivers || []).map((driver) => driver.code));
      setSelectedDriverCodes((current) => {
        const kept = current.filter((code) => validCodes.has(code));
        return kept.length ? kept : defaultCodes;
      });
      if (!selectedTeam && D.constructors?.[0]?.abbr) setSelectedTeam(D.constructors[0].abbr);
    }, [D.drivers.length, D.standings.length, D.constructors.length]);

    async function loadSession() {
      const requestId = loadRequestRef.current + 1;
      loadRequestRef.current = requestId;
      const isCurrentLoad = () => loadRequestRef.current === requestId;
      const loadMeetingKey = selectedRace.meetingKey;
      const loadSessionKind = selectedSessionKind;
      const loadSessionMeta = selectedSessionMeta;
      const loadSeason = analyticsSeason;
      setInsight(null);
      setError("");
      if (!window.pitwall?.analytics?.session) {
        setSessionData(null);
        setLoading(false);
        setError("Session data only loads in the desktop app");
        return;
      }
      if (!loadMeetingKey) {
        setSessionData(null);
        setLoading(false);
        setError(window.pitwall?.analytics?.library && (libraryLoading || !analyticsLibrary)
          ? "The list of sessions is still loading"
          : "No timing is out for this weekend yet");
        return;
      }
      if (sessionStartsInFuture(loadSessionMeta)) {
        const startText = formatSessionStart(loadSessionMeta);
        setSessionData(null);
        setLoading(false);
        setError(`${loadSessionKind} hasn’t started yet${startText ? `. It starts ${startText}` : ""}`);
        return;
      }
      setLoading(true);
      setSessionData(null);
      try {
        const data = await window.pitwall.analytics.session({
          meetingKey: loadMeetingKey,
          sessionKind: loadSessionKind,
          season: loadSeason,
          raceName: selectedRace.name || "",
          raceStartsAt: selectedRace.startsAt || "",
          sessionStartsAt: loadSessionMeta?.startsAt || "",
        });
        if (!isCurrentLoad()) return;
        setSessionData(data);
        if (data.errors?.length && !data.drivers?.length) setError(data.errors[0]);
      } catch (loadError) {
        if (!isCurrentLoad()) return;
        setSessionData(null);
        setError(loadError.message || "This session didn’t load");
      } finally {
        if (isCurrentLoad()) setLoading(false);
      }
    }

    React.useEffect(() => {
      loadRequestRef.current += 1;
      setSessionData(null);
      setError("");
      setInsight(null);
      setLoading(false);
    }, [selectedRound, selectedSessionKind, selectedRace.meetingKey]);

    function handleScope(nextScope) {
      setComparisonScope(nextScope);
      setSelectedDriverCodes((current) => {
        const pool = (D.standings?.length ? D.standings.map((row) => row.code) : D.drivers.map((driver) => driver.code));
        const kept = current.length ? current : pool;
        if (nextScope === "single") return kept.slice(0, 1);
        if (nextScope === "pair") return kept.slice(0, 2);
        if (nextScope === "multi") return kept.slice(0, 4);
        return kept;
      });
    }

    function toggleDriver(code) {
      setSelectedDriverCodes((current) => {
        if (comparisonScope === "single") return [code];
        const limit = comparisonScope === "pair" ? 2 : 5;
        if (current.includes(code)) {
          const next = current.filter((item) => item !== code);
          return next.length ? next : [code];
        }
        return [...current, code].slice(-limit);
      });
    }

    async function runContextQuery() {
      setInsight({ title: "", body: "Looking through past seasons." });
      const query = `${selectedRace.name || "Selected weekend"} ${selectedSessionKind} ${selectedDriverCodes.join(" vs ")}`;
      if (!window.pitwall?.history?.query) {
        setInsight({ title: query, body: "Past seasons only load in the desktop app." });
        return;
      }
      try {
        const historical = await window.pitwall.history.query({ query, mode: "analytics", season: analyticsSeason });
        setInsight({ title: query, body: historical.summary });
      } catch (queryError) {
        setInsight({ title: query, body: queryError.message || "Past seasons didn’t load. Try again in a moment." });
      }
    }

    const allRows = mergeRows(sessionData?.drivers?.length ? sessionData.drivers : fallbackRows(D), D);
    const rowByCode = new Map(allRows.map((row) => [row.code, row]));
    const selectedCodes = comparisonScope === "team"
      ? D.drivers.filter((driver) => driver.abbr === selectedTeam).map((driver) => driver.code)
      : selectedDriverCodes;
    const selectedRows = selectedCodes.map((code) => rowByCode.get(code)).filter(Boolean);
    const fastest = bestRow(selectedRows, "fastestLap");
    const avgPace = avg(selectedRows.map((row) => row.avgLap));
    const topSpeed = bestRow(selectedRows, "topSpeed", true);
    const tyreDeg = avg(selectedRows.map((row) => row.tyreDeg));
    const raceOptions = races.map((race) => ({ value: String(race.rnd), label: `${race.rnd === "current" ? "" : `Round ${race.rnd}, `}${String(race.name).replace(/ Grand Prix$/, "")}` }));
    const sessionOptions = sessionKinds.map((kind) => ({ value: kind, label: kind }));
    const selectedTeamInfo = D.constructors.find((team) => team.abbr === selectedTeam) || {};
    const sectorComparisonRows = [
      { label: "Sector 1", key: "s1" },
      { label: "Sector 2", key: "s2" },
      { label: "Sector 3", key: "s3" },
    ].map((sector) => {
      const entries = selectedRows
        .map((row) => ({ row, value: num(row.sectors?.[sector.key]) }))
        .filter((entry) => entry.value != null)
        .sort((a, b) => a.value - b.value);
      const fastest = entries[0] || null;
      return {
        ...sector,
        entries: entries.map((entry) => ({
          ...entry,
          delta: fastest ? entry.value - fastest.value : null,
        })),
      };
    });
    const weather = sessionData?.weather || {};
    const verdict = verdictFor(selectedRows);
    const missing = sessionData ? selectedCodes.filter((code) => !rowByCode.has(code)).map((code) => surname(D.byCode?.[code]?.name || code)) : [];
    const isPartial = Boolean(sessionData?.errors?.length || missing.length);
    const kpis = [
      { label: "Fastest lap", value: formatLap(fastest?.fastestLap), note: fastest && surname(fastest.name) },
      { label: "Average pace", value: formatLap(avgPace), note: "Clean laps" },
      { label: "Top speed", value: topSpeed ? `${formatSpeed(topSpeed.topSpeed)} km/h` : NO_VALUE, note: topSpeed && surname(topSpeed.name) },
      { label: "Tyre wear", value: tyreDeg == null ? NO_VALUE : `${formatDeg(tyreDeg)}s`, unit: "Lost per lap", note: "Lost per lap" },
    ];
    const single = comparisonScope === "single" ? selectedRows[0] : null;
    const isTeam = comparisonScope === "team";
    const topCodes = (count) => (D.standings || []).slice(0, count).map((row) => row.code);
    const presets = [
      ["Championship top two", () => { handleScope("pair"); setSelectedDriverCodes(topCodes(2)); }],
      ["Championship top three", () => { handleScope("multi"); setSelectedDriverCodes(topCodes(3)); }],
      ["Leading constructor", () => { handleScope("team"); setSelectedTeam(D.constructors?.[0]?.abbr || selectedTeam); }],
      ["Past seasons here", runContextQuery],
    ];
    const presetsCard = (
      <Card>
        <div className="an-presets">
          <h3 className="ax-h">Quick comparisons</h3>
          {presets.map(([label, run]) => <Btn small key={label} onClick={run}>{label}</Btn>)}
        </div>
        {insight && <p className="an-insight" role="status">{insight.body}</p>}
      </Card>
    );
    const strategy = <StrategyCard rows={selectedRows} sessionKind={selectedSessionKind} />;
    const hasWeather = Object.values(weather).some((value) => value != null && value !== "");
    const weatherCard = hasWeather && <WeatherCard weather={weather} place={sessionData?.session?.location || selectedRace.loc} />;
    const resultCard = <ResultCard rows={allRows} selectedCodes={selectedCodes} sessionKind={selectedSessionKind} limit={6} />;
    const isMulti = comparisonScope === "multi";

    return (
      <div className="ax an">
        <TopControls>
          {races.length > 0 && <SelectBox label="Weekend" value={String(selectedRound)} options={raceOptions} onChange={(round) => {
            autoSelectedRoundRef.current = false;
            autoSelectedSessionRef.current = true;
            setSelectedRound(round);
          }} />}
          {races.length > 0 && <SelectBox label="Session" value={selectedSessionKind} options={sessionOptions} onChange={(kind) => {
            autoSelectedSessionRef.current = false;
            setSelectedSessionKind(kind);
          }} />}
          <Seg label="How many to compare" value={comparisonScope} onChange={handleScope} options={[
            { value: "single", label: "1" }, { value: "pair", label: "2" }, { value: "multi", label: "3+" }, { value: "team", label: "Team" },
          ]} />
          {sessionData && !isPartial && <IconBtn icon="refresh" label="Reload session" disabled={loading} onClick={loadSession} />}
        </TopControls>

        <EntityPicker D={D} isTeam={isTeam} selectedTeam={selectedTeam} selectedCodes={selectedDriverCodes} onTeam={setSelectedTeam} onDriver={toggleDriver} />

        {sessionData && isPartial && (
          <div className="ax-banner" role="status">
            <Icon name="zap" /><span>{missing.length ? `${missing.join(" and ")} ${missing.length === 1 ? "has" : "have"} no data in this session.` : "Only part of this session is out. This is what there is."}</span>
            <span className="ax-end"><Btn small icon="refresh" onClick={loadSession}>Try again</Btn></span>
          </div>
        )}

        {!sessionData || !selectedRows.length ? (
          <StartCard race={selectedRace} sessionKind={selectedSessionKind} loading={loading} listLoading={!races.length && libraryLoading} error={sessionData ? "No data for this choice" : error} onLoad={loadSession}
            codes={selectedCodes} names={selectedCodes.map((code) => surname(D.byCode?.[code]?.name || code)).join(" and ").replace(/ and (?=.* and )/g, ", ")} />
        ) : single ? (
          <React.Fragment>
            <SoloTop row={single} kpis={kpis} />
            <div className="an__three">
              <Card title="Sectors"><Facts rows={sectorComparisonRows.map((sector) => [sector.label, formatSector(single.sectors?.[sector.key])]).concat([["Total", formatLap(sumSectors(single.sectors))]])} /></Card>
              <Card title="Racecraft"><Facts rows={[["Places gained", <Move value={num(single.racecraft?.positionDelta)} />], ["Overtakes", formatCount(single.racecraft?.overtakes)], ["Pit stops", formatCount(single.racecraft?.pitStops)], ["Pit loss", formatSeconds(single.pitLoss)]]} /></Card>
              <Card title="Consistency"><Facts rows={[["Median lap", formatLap(single.consistency?.medianLap)], ["Best five laps", formatLap(single.consistency?.bestFiveAvg)], ["Spread", formatSeconds(single.consistency?.spread)], ["Clean laps", formatCount(single.consistency?.cleanLapCount)]]} /></Card>
            </div>
            {strategy}
            <TyreAge rows={selectedRows} />
          </React.Fragment>
        ) : (
          <React.Fragment>
            {isTeam ? <TeamTop selectedSession={selectedSessionKind} team={selectedTeamInfo} rows={selectedRows} kpis={kpis} />
              : comparisonScope === "multi" ? <LineUp rows={selectedRows} />
              : <Card><Stats items={kpis} /></Card>}
            <div className="an__grid ax-grid is-even is-stack">
              <div className="ax-col">
                <LapPace rows={selectedRows} height={comparisonScope === "pair" ? 240 : 270} />
                <SectorCard rows={selectedRows} sectorComparisonRows={sectorComparisonRows} />
                {strategy}
                {comparisonScope === "pair" && <div className="an__two"><TyreAge rows={selectedRows} /><ConsistencyCard rows={selectedRows} /></div>}
              </div>
              <div className="ax-col">
                {selectedRows.length >= 2 && !isMulti && <CompareCard rows={selectedRows} verdict={verdict} withFigures={!isTeam} />}
                <VerdictCard verdict={verdict} />
                {!isTeam && <RacecraftCard rows={selectedRows} />}
                {isMulti && <ConsistencyCard rows={selectedRows} />}
              </div>
            </div>
            {isTeam && <div className="an__three"><TyreAge rows={selectedRows} /><ConsistencyCard rows={selectedRows} /><RacecraftCard rows={selectedRows} /></div>}
            {isMulti && <TyreAge rows={selectedRows} />}
          </React.Fragment>
        )}

        {sessionData && selectedRows.length > 0 && (
          <div className={hasWeather ? "an__grid ax-grid is-even is-stack" : undefined}>{resultCard}{weatherCard}</div>
        )}
        {sessionData && presetsCard}
      </div>
    );
  }

  window.PW = window.PW || {};
  window.PW.Analytics = Analytics;
})();
