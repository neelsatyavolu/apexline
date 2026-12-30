#!/usr/bin/env node
// What the app shows between seasons: last season's final standings until the new one has
// points, the right numbers for each year, and the new calendar as soon as it exists.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const mainSource = fs.readFileSync(path.join(root, "electron/main.cjs"), "utf8");
const read = (name) => fs.readFileSync(path.join(root, "ui_kits/pitwall", name), "utf8");

// Top-level functions in this repo end at the first closing brace in column 0 (two spaces inside the renderer's wrapper).
function extract(source, name, indent = "") {
  const start = source.search(new RegExp(`^${indent}(async )?function ${name}\\(`, "m"));
  assert.ok(start >= 0, `${name} should exist`);
  return source.slice(start, source.indexOf(`\n${indent}}\n`, start) + indent.length + 3);
}

const NAMES = [
  "scheduleSeason", "championshipSeason", "latestResultsSeason", "recentFormSchedule", "priorScheduleWinners", "scheduleWinners",
  "driverDisplayName", "seasonDriverLookup", "parseOpenF1DriverStandings", "championshipStandingRows", "championshipPositionDelta", "championshipRowPosition", "championshipStandingNumber", "championshipRowPoints",
  "finiteNumber", "teamAbbr", "standingsAreLastSeason", "championshipCurrentPointsTotal", "driverResultsUrl", "fetchRecentDriverResults",
  "resolveF1TvSeasonPageId", "f1TvCmsPageUrl", "f1TvCmsSeasonPageUrl", "parseOpenF1Schedule", "openF1SessionKindLabel", "ensureSeasonCalendar", "openF1ApiUrl", "normalizeOpenF1SessionKind",
];
const requested = [];
const context = vm.createContext({
  requested, console, URL, URLSearchParams,
  requestMaybeOpenF1Json: async (url) => { requested.push(url); return { MRData: { RaceTable: { Races: [{ round: url.match(/2026\/(\d+)/)?.[1], Results: [{ position: "1" }] }] } } }; },
  requestOpenF1Json: async (url) => {
    requested.push(url);
    return url.includes("/meetings") ? [{ meeting_key: 9, meeting_name: "Abu Dhabi Grand Prix", date_start: `${new Date().getFullYear() - 1}-12-10T00:00:00Z` }] : [];
  },
  fetchF1TvCmsJson: async (url) => { requested.push(url); return { links: ["/page/12343/2026-season-highlights", "/page/15001/2027-season"] }; },
  writePitWallDebugLog() {},
});
vm.runInContext(`
  let liveDataCache = null;
  let lastSeasonCalendar = null;
  const recentDriverResultsCache = new Map();
  const RECENT_DRIVER_RESULTS_CACHE_MS = 1000;
  const JOLPICA_ERGAST_BASE_URL = "https://api.jolpi.ca/ergast/f1";
  const F1TV_SEASON_PAGE_IDS = { 2026: "12343" };
  const F1TV_CMS_FORMAT = "WEB_DASH", F1TV_CMS_ENTITLEMENT = "PREMIUM", F1TV_CMS_GROUP_ID = "2";
  ${NAMES.map((name) => extract(mainSource, name)).join("\n")}
  function setCache(data) { liveDataCache = { data }; }
`, context);

const seed = { window: {} };
vm.runInNewContext(read("data.js"), seed);
const bundled = seed.window.PW_DATA;
const at = (iso) => Date.parse(iso);
const race = (rnd, startsAt, status, meetingKey, fp1) => ({ rnd, name: `Round ${rnd} Grand Prix`, startsAt, status, meetingKey, sessions: [{ kind: "Practice 1", startsAt: fp1 }] });
const winter = [race(1, "2027-03-14T15:00:00Z", "upcoming", 1400, "2027-03-12T11:30:00Z"), race(2, "2027-03-21T17:00:00Z", "upcoming", 1401, "2027-03-19T13:30:00Z")];
const afterRoundOne = [{ ...winter[0], status: "done" }, winter[1]];
const lastYearsRows = { openF1DriverStandings: [{ driver_number: 12, points_current: 442, position_current: 1, meeting_key: 1302 }] };

async function main() {
  // Which season the points belong to.
  assert.equal(context.championshipSeason(lastYearsRows, winter), "2026", "Before round 1 the points are last season's, not a 2027 lead");
  assert.equal(context.championshipSeason({ openF1DriverStandings: [] }, winter), "2026", "Testing has no points, so last season stays");
  assert.equal(context.championshipSeason({ openF1DriverStandings: [{ driver_number: 12, points_current: 8, meeting_key: 1400 }] }, winter), "2027", "Sprint points at round 1 start the new championship");
  assert.equal(context.championshipSeason({ openF1DriverStandings: [{ driver_number: 12, points_current: 0, meeting_key: 1400 }] }, winter), "2026", "A round 1 practice where everyone is on 0 does not");
  assert.equal(context.championshipSeason(lastYearsRows, afterRoundOne), "2027", "A finished race belongs to its own season");
  const meetings = [{ meeting_key: 1399 }, { meeting_key: 1400 }, { meeting_key: 1401 }];
  assert.equal(context.championshipSeason({ ...lastYearsRows, openF1Meetings: meetings }, afterRoundOne), "2026", "Last season's rows stay labelled as such until OpenF1 moves on");
  assert.equal(context.championshipSeason({ openF1DriverStandings: [{ points_current: 25, meeting_key: 1399 }], openF1Meetings: meetings }, afterRoundOne), "2027", "Rows from a test session are this season's");
  const carry = vm.runInNewContext(`const SEEDED_CONSTRUCTOR_ROWS = [];${extract(read("DataProvider.jsx"), "withoutOldSeason", "  ")}withoutOldSeason`);
  const oldData = { standings: [1], formRounds: [1], seasonSummary: { standingsSeason: "2026" } };
  assert.equal(carry(oldData, { seasonSummary: { standingsSeason: "2027" } }).standings.length, 0, "Last season's points must not fill in for this season's");
  assert.equal(carry(oldData, { seasonSummary: { standingsSeason: "2026" } }), oldData);

  // What replays and analytics open on.
  assert.equal(context.latestResultsSeason(winter, at("2027-01-15T00:00:00Z")), "2026");
  assert.equal(context.latestResultsSeason(winter, at("2027-03-12T12:00:00Z")), "2027", "The new season takes over with its first practice");
  assert.equal(context.latestResultsSeason(winter.map((row) => ({ ...row, startsAt: row.startsAt.replace("2027", "2028"), sessions: [] })), at("2028-01-05T00:00:00Z")), "2027", "The same rule carries into 2028");

  // Recent form, winners and Copilot across the change.
  const summary = { season: "2027", standingsSeason: "2026", standingsRound: 23 };
  assert.deepEqual(Array.from(context.recentFormSchedule(winter, summary), (row) => row.rnd), [19, 20, 21, 22, 23]);
  assert.equal(context.recentFormSchedule(afterRoundOne, { season: "2027", standingsSeason: "2027" }), afterRoundOne);
  const form = await context.fetchRecentDriverResults(context.recentFormSchedule(winter, summary), 5, 2026);
  assert.equal(form?.MRData.RaceTable.Races.length, 5, "Recent form should load every requested round");
  assert.ok(requested.every((url) => url.includes("/2026/")), "Recent form should ask for the season the rounds belong to");
  context.setCache({ schedule: [{ ...race(1, "2026-03-08T04:00:00Z", "done", 1280, ""), winner: "George Russell" }] });
  assert.equal(context.priorScheduleWinners("2026").length, 1);
  assert.equal(context.priorScheduleWinners("2027").length, 0, "Last year's round 1 winner must not appear on this year's round 1");
  const lastSeason = { seasonSummary: summary, standings: [{ code: "ANT", pts: 442 }] };
  assert.equal(context.championshipCurrentPointsTotal(lastSeason, "drivers-championship"), 0, "Projections for a new season start everyone on 0");

  // Numbers belong to a season.
  const codeFor = (season, num, session) => context.seasonDriverLookup(bundled, season, session).find((driver) => driver.num === num)?.code;
  assert.deepEqual([codeFor("2026", 1), codeFor("2026", 50), codeFor("2026", 51), codeFor("2027", 4), codeFor("2027", 50)], ["NOR", "HIR", "CAM", "NOR", "CAM"]);
  assert.equal(codeFor("2028", 99, [{ driver_number: 99, name_acronym: "NEW", full_name: "Some ROOKIE" }]), "NEW", "Drivers the app has never heard of come from the session's entry list");
  const rows = context.parseOpenF1DriverStandings([{ driver_number: 98, points_current: 0, position_current: 22 }, { driver_number: 12, points_current: 25, position_current: 1 }], context.seasonDriverLookup(bundled, "2027"), "2027");
  assert.deepEqual(Array.from(rows.standings, (row) => row.code), ["ANT"], "A pointless stand-in with no known name should not show as a bare number");
  assert.equal(context.driverDisplayName("Andrea Kimi ANTONELLI"), "Andrea Kimi Antonelli");
  assert.equal(context.driverDisplayName("Pato O'WARD"), "Pato O'Ward");
  assert.equal(context.driverDisplayName("Nico HÜLKENBERG"), "Nico Hülkenberg");

  // Calendar.
  const calendar = context.parseOpenF1Schedule([
    { meeting_key: 1, meeting_name: "Bahrain Grand Prix", date_start: "2027-03-12T00:00:00Z", is_cancelled: true },
    { meeting_key: 2, meeting_name: "Turkish Grand Prix", date_start: "2027-10-01T00:00:00Z", is_cancelled: false },
    { meeting_key: 3, meeting_name: "Pre-Season Testing", date_start: "2027-02-24T00:00:00Z" },
  ], [], at("2027-01-15T00:00:00Z"));
  assert.deepEqual(Array.from(calendar, (row) => `${row.rnd}:${row.name}`), ["1:Turkish Grand Prix"], "Cancelled races and testing are not rounds");
  const thisYear = [{ meeting_key: 2, meeting_name: "Turkish Grand Prix", date_start: `${new Date().getFullYear()}-10-01T00:00:00Z` }];
  await context.ensureSeasonCalendar({ openF1Meetings: thisYear, openF1Sessions: [] }, []);
  const failed = await context.ensureSeasonCalendar({}, ["HTTP 503 for https://api.openf1.org/v1/meetings?year=2027"]);
  assert.deepEqual(failed.openF1Meetings, thisYear, "One failed calendar request should not empty the calendar");
  const errors = ["HTTP 404 for https://api.openf1.org/v1/meetings?year=2028", "HTTP 404 for https://api.openf1.org/v1/sessions?year=2028", "HTTP 500 for something else"];
  const unpublished = await context.ensureSeasonCalendar({}, errors);
  assert.equal(unpublished.openF1Meetings[0].meeting_name, "Abu Dhabi Grand Prix", "Last year's calendar stays until the new one is published");
  assert.deepEqual(errors, ["HTTP 500 for something else"], "An unpublished calendar is not a source error");
  await context.resolveF1TvSeasonPageId("2027", {});
  assert.match(context.f1TvCmsSeasonPageUrl("2027"), /PAGE\/15001\//, "A new season's F1 TV page is found without an app update");

  // The bundled 2027 circuits.
  const circuitSandbox = { window: {} };
  vm.runInNewContext(read("trackmap-circuits.js"), circuitSandbox);
  const circuits = circuitSandbox.window.PW_TRACKMAP_CIRCUITS;
  const kit = vm.runInNewContext(`${extract(read("Kit.jsx"), "circuitFor", "  ")}${extract(read("Kit.jsx"), "raceLaps", "  ")}({ circuitFor, raceLaps })`, { window: circuitSandbox.window });
  const trackMap = vm.runInNewContext(`${extract(read("TrackMap.jsx"), "resolveCircuit", "  ")}resolveCircuit`, { CIRCUITS: circuits, CIRCUIT_ORDER: circuitSandbox.window.PW_TRACKMAP_ORDER });
  for (const [place, id] of [
    [{ name: "Spanish Grand Prix", circuit: "Madring", loc: "Madrid, Spain" }, "madrid"],
    [{ name: "Spanish Grand Prix", circuit: "Catalunya", loc: "Barcelona, Spain" }, "barcelona"],
    [{ name: "Portuguese Grand Prix", circuit: "Algarve International Circuit", loc: "Portimão, Portugal" }, "portugal"],
    [{ name: "Turkish Grand Prix", circuit: "Istanbul", loc: "Istanbul, Türkiye" }, "turkey"],
    [{ name: "Bahrain Grand Prix", circuit: "Sepang", loc: "Kuala Lumpur, Malaysia" }, "sepang"],
  ]) {
    assert.equal(kit.circuitFor(place)?.id, id, `${place.name} in ${place.loc}`);
    assert.equal(trackMap(place)?.id, id, `Track Map: ${place.name} in ${place.loc}`);
  }
  assert.equal(kit.raceLaps(circuits.bahrain, { startsAt: "2026-04-12T15:00:00Z" }), 57);
  assert.equal(kit.raceLaps(circuits.bahrain, { startsAt: "2027-03-14T15:00:00Z" }), "About 54", "2027 races are shortened to about 290 km");
  assert.equal(kit.raceLaps(circuits.monaco, { startsAt: "2027-06-06T13:00:00Z" }), 78);

  // An app left open over New Year asks for the new calendar.
  assert.match(mainSource, /get openF1Meetings\(\) \{ return `[^`]*meetings\?year=\$\{new Date\(\)\.getFullYear\(\)\}`/);
  // Offline must not wipe saved data, and coming back online must refresh at once.
  assert.match(mainSource, /!data\.standings\.length && \(isCoreDown \|\| !data\.schedule\.length\)\) throw/);
  assert.match(read("DataProvider.jsx"), /addEventListener\("online", refreshNow\)/);
  assert.match(read("DataProvider.jsx"), /addEventListener\("focus", refreshIfStale\)/);
  process.stdout.write("Season rollover smoke test passed\n");
}

main().catch((error) => {
  process.stderr.write(`${error?.stack || error}\n`);
  process.exit(1);
});
