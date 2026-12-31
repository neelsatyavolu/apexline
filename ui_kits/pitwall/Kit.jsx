/* Apexline component kit. window.PW.ui
   Small, shared pieces every screen uses. Styles: tokens/ui.css (ax- classes).
   Rules for what goes where: DESIGN.md. */
(function () {
  const ICONS = {
    home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    flag: "M5 21V4M5 4h13l-2.5 4.5L18 13H5",
    play: "M7 4.5v15l12-7.5z",
    pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
    trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 5H4.500c0 3 1.200 4.500 3.800 5M16 5h3.500c0 3-1.200 4.500-3.800 5M12 14v4M8.500 20.500h7",
    calendar: "M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6",
    grid: "M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z",
    news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.500 9h6M7.500 12.500h6M7.500 16H11",
    chart: "M4 4v16h16M8.500 16v-4M13 16V8M17.500 16v-6",
    chat: "M4 5h16v11.500H11L6.500 20v-3.500H4z",
    settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    bell: "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4",
    bookmark: "M7 4h10v16l-5-4-5 4z",
    chevronRight: "M9.500 6l6 6-6 6",
    chevronDown: "M6 9.500l6 6 6-6",
    chevronLeft: "M14.500 6l-6 6 6 6",
    close: "M6 6l12 12M18 6L6 18",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    star: "M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2",
    layers: "M12 4l8.500 4.500L12 13 3.500 8.500zM3.500 13L12 17.500 20.500 13",
    users: "M9 12a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c.7-3.500 3.200-5 6.500-5s5.800 1.500 6.500 5M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.900c2 .7 3.100 2.200 3.500 4.600",
    send: "M12 19V5M6 11l6-6 6 6",
    volume: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",
    expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
    refresh: "M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 4v4h-4",
    check: "M5 12.500l4.500 4.500L19 7.500",
    arrowUp: "M12 19V5M6.500 10.500L12 5l5.500 5.500",
    arrowDown: "M12 5v14M6.500 13.500L12 19l5.500-5.500",
    key: "M8 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h8.500M17.500 12v3",
    radio: "M12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM8 16a5.600 5.600 0 0 1 0-8M16 8a5.600 5.600 0 0 1 0 8M5.200 18.800a9.600 9.600 0 0 1 0-13.600M18.800 5.200a9.600 9.600 0 0 1 0 13.600",
    external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
    copy: "M8.500 8.500H20V20H8.500zM15.500 8.500V4H4v11.500h4.500",
    zap: "M13 3L5 13.500h6L10.500 21 19 10.500h-6z",
    pencil: "M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z",
    pause: "M8 5v14M16 5v14",
  };

  // Outline of each driver inside their 720px-wide full-length photo:
  // [left, top, right, bottom, center of head and shoulders]. Measured from the
  // 2026 "right" photos, so every figure stands at the same height and every
  // portrait is framed the same way.
  const PHOTO_WIDTH = 720;
  const PHOTO_BOX = {
    ALB: [146, 27, 698, 2028, 388],
    ALO: [56, 7, 649, 1967, 357],
    ANT: [147, 17, 666, 1940, 380],
    BEA: [100, 14, 622, 2041, 390],
    BOR: [80, 10, 619, 2008, 383],
    BOT: [48, 10, 672, 2007, 377],
    CAM: [81, 31, 588, 1995, 382],
    COL: [68, 21, 644, 1963, 369],
    GAS: [76, 12, 644, 2010, 341],
    HAD: [80, 8, 657, 2001, 384],
    HAM: [88, 17, 631, 2025, 362],
    HIR: [118, 77, 656, 1267, 329],
    HUL: [102, 10, 644, 2046, 380],
    LAW: [125, 19, 672, 1996, 397],
    LEC: [99, 5, 717, 2035, 378],
    LIN: [85, 18, 678, 2019, 385],
    NOR: [90, 14, 604, 2011, 380],
    OCO: [96, 18, 678, 2052, 394],
    PER: [77, 13, 643, 1992, 355],
    PIA: [116, 26, 642, 2019, 389],
    RUS: [129, 25, 643, 2039, 378],
    SAI: [89, 31, 634, 2009, 383],
    STR: [94, 7, 638, 2015, 396],
    TSU: [56, 15, 648, 1917, 374],
    VER: [97, 13, 633, 2041, 363],
  };
  const PHOTO_BOX_DEFAULT = [95, 16, 645, 2015, 380];
  const PORTRAIT_CROP = { width: 540, height: 660, headroom: 18 };
  const FIGURE_CROP = { width: 590, height: 690 };

  function cx() {
    return Array.from(arguments).filter(Boolean).join(" ");
  }

  function Icon({ name, size = 17, style }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", ...style }}>
        <path d={ICONS[name] || ""} />
      </svg>
    );
  }

  function Btn({ children, icon, iconRight, kind, small, className, ...rest }) {
    return (
      <button type="button" className={cx("ax-btn", kind && "is-" + kind, small && "is-small", className)} {...rest}>
        {icon && <Icon name={icon} size={16} />}
        {children}
        {iconRight && <Icon name={iconRight} size={15} />}
      </button>
    );
  }

  function IconBtn({ icon, label, size = 17, active, className, ...rest }) {
    return (
      <button type="button" className={cx("ax-iconbtn", className)} aria-label={label} title={label} data-active={active ? "true" : undefined} {...rest}>
        <Icon name={icon} size={size} />
      </button>
    );
  }

  /* ---- Motion ----
     Entrances are CSS, in tokens/motion.css. These cover what CSS can't: exits after React
     removes an element, moves between two places, and the highlight on the selected item. */
  const SPRING_MS = 420;
  const LEAVES = {
    menu: { ms: 130, to: { scale: "0.97" } },
    dialog: { ms: 160, to: {}, panelTo: { translate: "0 10px" } },
    toast: { ms: 180, to: { translate: "32px 0" } },
    notice: { ms: 160, to: { translate: "0 -10px" } },
  };

  function isMotionReduced() {
    return document.documentElement.dataset.reduceMotion === "true" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  }

  function motionToken(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function look(el) {
    const { opacity, translate, scale } = getComputedStyle(el);
    return { opacity, translate, scale };
  }

  // React takes the real element away at once, so nobody waits. A lifeless copy plays the exit
  // beside where it was, starting from however far its entrance had got.
  function leave(el, kind) {
    if (!el?.isConnected || isMotionReduced()) return;
    const { ms, to, panelTo } = LEAVES[kind];
    const from = look(el);
    const panelFrom = panelTo && look(el.firstElementChild);
    const copy = el.cloneNode(true);
    copy.inert = true;
    copy.setAttribute("aria-hidden", "true");
    copy.dataset.leaving = "true";
    [copy, ...copy.querySelectorAll("[id], [role], [aria-live]")].forEach((node) => ["id", "role", "aria-live", "aria-modal"].forEach((name) => node.removeAttribute(name)));
    copy.querySelectorAll("iframe, video").forEach((node) => node.remove());
    if (!/absolute|fixed/.test(getComputedStyle(el).position)) {
      el.getAnimations().forEach((animation) => animation.cancel());
      const box = el.getBoundingClientRect();
      Object.assign(copy.style, { position: "fixed", margin: 0, left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, boxSizing: "border-box" });
    }
    const scrolled = [...el.querySelectorAll("*")].map((node, index) => [index, node.scrollTop]).filter(([, top]) => top > 0);
    el.after(copy);
    const inside = copy.querySelectorAll("*");
    scrolled.forEach(([index, top]) => { if (inside[index]) inside[index].scrollTop = top; });
    const timing = { duration: ms, easing: motionToken("--ease-leave"), fill: "forwards" };
    const done = () => copy.remove();
    if (panelTo) copy.firstElementChild.animate([panelFrom, panelTo], timing);
    copy.animate([from, { ...to, opacity: 0 }], timing).finished.then(done, done);
    setTimeout(done, ms + 200); // a hidden window never finishes its animations
  }

  // Anything that floats in and out. `kind` is a key of LEAVES; without one it doesn't animate.
  function Layer({ kind, as: Tag = "div", ...props }) {
    const ref = React.useRef(null);
    React.useLayoutEffect(() => {
      const el = ref.current;
      return () => { if (kind) leave(el, kind); };
    }, []);
    return <Tag ref={ref} data-enter={kind} {...props} />;
  }

  // Slide an element that just moved by `by` pixels. Adds any slide still running, so an
  // interrupted move carries on from where it is.
  function slideFrom(node, by) {
    if (isMotionReduced()) return false;
    const from = by + (parseFloat(getComputedStyle(node).translate.split(" ")[1]) || 0);
    node.getAnimations().filter((animation) => animation.id === "slide").forEach((animation) => animation.cancel());
    if (Math.abs(from) < 1) return false;
    node.animate([{ translate: `0 ${from}px` }, { translate: "0 0" }], { id: "slide", duration: SPRING_MS, easing: motionToken("--ease-spring") });
    return true;
  }

  // Toasts stacked up from the bottom. When one arrives or leaves, the others slide to make room.
  function ToastStack({ className, children }) {
    const ref = React.useRef(null);
    const places = React.useRef(new Map());
    React.useLayoutEffect(() => {
      const stack = ref.current;
      const next = new Map([...stack.children].filter((el) => !el.dataset.leaving).map((el) => [el, el.offsetTop - stack.offsetHeight]));
      next.forEach((top, el) => {
        const before = places.current.get(el);
        if (before !== undefined && before !== top) slideFrom(el, before - top);
      });
      places.current = next;
    });
    return <div className={className} ref={ref}>{children}</div>;
  }

  // The highlight behind the selected item. Put it first in a positioned, isolated container;
  // it glides when `on` changes and just follows when the layout does.
  function Glide({ on }) {
    const ref = React.useRef(null);
    const placed = React.useRef({});
    const place = (value) => {
      const bar = ref.current;
      const box = bar.parentElement;
      const target = box.querySelector("[aria-pressed='true'], [data-active='true'], [data-on='true']");
      const last = box.lastElementChild;
      const right = target ? target.offsetLeft + target.offsetWidth : 0;
      const bottom = target ? target.offsetTop + target.offsetHeight : 0;
      const clip = target
        ? `inset(${target.offsetTop}px calc(100% - ${right}px) calc(100% - ${bottom}px) ${target.offsetLeft}px round ${getComputedStyle(target).borderRadius})`
        : "inset(50%)";
      bar.style.width = `${last.offsetLeft + last.offsetWidth}px`;
      bar.style.height = `${last.offsetTop + last.offsetHeight}px`;
      if (clip === placed.current.clip) return;
      const isMove = target && placed.current.hasTarget && placed.current.on !== value;
      bar.style.transition = isMove ? "" : "none";
      bar.style.clipPath = clip;
      placed.current = { clip, on: value, hasTarget: Boolean(target) };
    };
    const latest = React.useRef(place);
    React.useLayoutEffect(() => {
      latest.current = () => place(on);
      place(on);
    });
    React.useLayoutEffect(() => {
      const observer = new ResizeObserver(() => latest.current());
      observer.observe(ref.current.parentElement);
      return () => observer.disconnect();
    }, []);
    return <i className="ax-glide" aria-hidden="true" ref={ref} />;
  }

  function Seg({ options, value, onChange, label = "View" }) {
    return (
      <div className="ax-seg" role="group" aria-label={label}>
        <Glide on={value} />
        {options.map((option) => (
          <button type="button" key={option.value} disabled={option.disabled} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
            {option.color && <Dot color={option.color} />}
            {option.label}
          </button>
        ))}
      </div>
    );
  }

  function SelectBox({ options, value, onChange, label, ...rest }) {
    return (
      <span className="ax-select">
        <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} {...rest}>
          {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
        </select>
        <Icon name="chevronDown" size={15} />
      </span>
    );
  }

  function Switch({ checked, onChange, label, disabled }) {
    return (
      <button type="button" role="switch" className="ax-switch" aria-checked={Boolean(checked)} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}>
        <i />
      </button>
    );
  }

  function Card({ title, sub, aside, children, className, style }) {
    return (
      <section className={cx("ax-card", className)} style={style}>
        {title && (
          <header className="ax-card__head">
            <h2>{title}</h2>
            {sub && <span className="ax-cap">{sub}</span>}
            {aside && <span className="ax-end">{aside}</span>}
          </header>
        )}
        {children}
      </section>
    );
  }

  function Dot({ color }) {
    return <i className="ax-dot" style={{ background: color || "var(--text-3)" }} />;
  }

  function driverByCode(code) {
    const { data } = window.PW.usePitWall();
    return (data.byCode && data.byCode[code]) || (window.PW_DATA?.byCode || {})[code] || { code, name: code };
  }

  // The full-length photos all follow one URL pattern. Anything else (an older
  // headshot from a live feed) is shown whole instead of cropped with PHOTO_BOX.
  function photoSource(driver, width) {
    const url = String(driver.remoteImage || "");
    const isFullLength = /\/common\/f1\/\d{4}\/.*right\.(webp|png)/.test(url);
    return {
      url: isFullLength ? url.replace(/w_720/, "w_" + width) : url,
      box: isFullLength ? PHOTO_BOX[driver.code] || PHOTO_BOX_DEFAULT : null,
    };
  }

  // Waist-up race-suit portrait on a neutral tile, for rows and lists.
  function Portrait({ code, driver: given, size = 32 }) {
    const found = driverByCode(code);
    const driver = given || found;
    const [failedUrl, setFailedUrl] = React.useState("");
    const width = Math.round(size * 1.15);
    const height = Math.round(width * 1.2);
    const { url, box } = photoSource(driver, size > 60 ? 720 : 320);
    const scale = height / PORTRAIT_CROP.height;
    const style = box
      ? { width: PHOTO_WIDTH * scale, left: width / 2 - box[4] * scale, top: (PORTRAIT_CROP.headroom - box[1]) * scale }
      : { width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" };
    return (
      <span className="ax-portrait" style={{ width, height }}>
        {url && url !== failedUrl
          ? <img src={url} alt="" loading="lazy" decoding="async" style={style} onError={() => setFailedUrl(url)} />
          : <span className="ax-portrait__code">{driver.code}</span>}
      </span>
    );
  }

  // The portrait's waist-up crop at large sizes, cut out with no tile. Set it flush
  // with the bottom of its card, which hides the cut at the waist.
  function Figure({ code, height, style }) {
    const driver = driverByCode(code);
    const [failedUrl, setFailedUrl] = React.useState("");
    const { url, box } = photoSource(driver, height > 200 ? 720 : 480);
    if (!url || url === failedUrl) return null;
    const [left, top, right] = box || [0, 0, PHOTO_WIDTH];
    const scale = height / FIGURE_CROP.height;
    const width = Math.round(FIGURE_CROP.width * scale);
    const imageStyle = box
      ? { width: PHOTO_WIDTH * scale, left: width / 2 - ((left + right) / 2) * scale, top: -top * scale }
      : { width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%" };
    return (
      <span className="ax-figure" style={{ width, height, ...style }}>
        <img src={url} alt={`${driver.name}, in race suit`} decoding="async" style={imageStyle} onError={() => setFailedUrl(url)} />
      </span>
    );
  }

  function Who({ code, driver: given, size = 32, sub }) {
    const found = driverByCode(code);
    const driver = given || found;
    return (
      <span className="ax-who">
        <Portrait code={code} driver={driver} size={size} />
        <span className="ax-ell">
          <b>{driver.name || code}</b>
          <small>{sub === undefined ? driver.team : sub}</small>
        </span>
      </span>
    );
  }

  function TeamLogo({ team, size = 30 }) {
    const [failedUrl, setFailedUrl] = React.useState("");
    const url = team?.logo || "";
    return (
      <span className="ax-logo" style={{ width: size, height: size }}>
        {url && url !== failedUrl
          ? <img src={url} alt="" style={{ maxWidth: size * 0.68, maxHeight: size * 0.62 }} onError={() => setFailedUrl(url)} />
          : team?.abbr}
      </span>
    );
  }

  function Move({ value }) {
    if (!Number.isFinite(value) || value === 0) return <span className="ax-cap">–</span>;
    const gained = value > 0;
    return (
      <span className={cx("ax-row", gained ? "ax-up" : "ax-down")} style={{ gap: 2, display: "inline-flex" }}>
        <Icon name={gained ? "arrowUp" : "arrowDown"} size={12} />{Math.abs(value)}
      </span>
    );
  }

  // Three on the podium, first place a little larger.
  function Podium({ rows }) {
    return (
      <div className="ax-podium">
        {rows.map((row, index) => {
          const name = String(row.name || driverByCode(row.code).name || row.code);
          return (
            <section className="ax-card" key={row.code}>
              <div className="ax-podium__text">
                <span className="ax-cap">{index + 1}</span>
                <h3>{name.split(" ")[0]}<br />{name.split(" ").slice(1).join(" ")}</h3>
                <p>{row.value}</p>
                <span className="ax-cap">{row.note}</span>
              </div>
              <Figure code={row.code} height={210} style={{ marginTop: 18 }} />
            </section>
          );
        })}
      </div>
    );
  }

  // `isClose` keeps the numbers together beside a photo instead of spreading them over a wide card.
  function Stats({ items, columns = 4, isClose, style }) {
    return (
      <div className={cx("ax-stats", isClose && "is-close")} style={{ gridTemplateColumns: isClose ? `repeat(${columns}, minmax(max-content, 150px))` : `repeat(${columns}, minmax(0, 1fr))`, ...style }}>
        {items.map((item) => (
          <div key={item.label}>
            <span className="ax-cap">{item.label}</span>
            <b>{item.value === "" || item.value == null ? "–" : item.value}</b>
            {item.note && <span className="ax-cap">{item.note}</span>}
          </div>
        ))}
      </div>
    );
  }

  function Facts({ rows }) {
    return (
      <dl className="ax-kv">
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value === "" || value == null ? "–" : value}</dd></div>)}
      </dl>
    );
  }

  const COMPOUND_NAMES = { S: "Soft", M: "Medium", H: "Hard", I: "Intermediate", W: "Wet" };
  function Tyre({ compound, size = 20 }) {
    const letter = String(compound || "").trim().charAt(0).toUpperCase();
    if (!COMPOUND_NAMES[letter]) return <span className="ax-cap">–</span>;
    return (
      <span className="ax-tyre" data-c={letter} title={COMPOUND_NAMES[letter]} style={{ width: size, height: size, fontSize: Math.round(size * 0.52) }}>{letter}</span>
    );
  }

  // Tyre stints as bars sized by laps. AI plans may give laps as prose; those share the space evenly.
  function Stints({ stints, total }) {
    const bars = stints.map((stint) => {
      const span = Number(stint.lapEnd) - (Number(stint.lapStart) || 1) + 1;
      const parsed = parseInt(stint.laps, 10);
      const letter = String(stint.compound || "").trim().charAt(0).toUpperCase();
      return { letter, name: letter === "I" ? "Inter" : COMPOUND_NAMES[letter] || "Tyre", laps: span > 0 ? span : Number.isFinite(parsed) ? parsed : null, text: stint.laps };
    });
    const all = total || bars.reduce((sum, bar) => sum + (bar.laps || 10), 0) || 1;
    return (
      <div className="ax-stints">
        {bars.map((bar, index) => {
          const share = (bar.laps || 10) / all;
          return <div key={index} data-c={bar.letter} title={[bar.name, bar.laps ? `${bar.laps} laps` : bar.text].filter(Boolean).join(", ")} style={{ width: `${share * 100}%` }}>{share > 0.15 && <span>{bar.name}</span>}{bar.laps && <small>{bar.laps}</small>}</div>;
        })}
      </div>
    );
  }

  const FLAG_COLORS = {
    green: "var(--flag-green)", clear: "var(--flag-green)", yellow: "var(--flag-yellow)", "double-yellow": "var(--flag-double-yellow)",
    red: "var(--flag-red)", sc: "var(--flag-sc)", vsc: "var(--flag-vsc)", blue: "var(--flag-blue)", chequered: "var(--flag-chequered)",
  };
  function Flag({ status, label }) {
    return <span className="ax-flag"><i style={{ background: FLAG_COLORS[status] || "var(--text-3)" }} />{label}</span>;
  }

  function Live({ children = "Live" }) {
    return <span className="ax-live"><i />{children}</span>;
  }

  // Stops along a line. `progress` (0 to 100) places the one highlight dot.
  function Line({ stops, progress }) {
    const at = Math.max(0, Math.min(100, progress));
    return (
      <div className="ax-line">
        <div className="ax-rail" style={{ "--at": at }}><span /><i /></div>
        <ol style={{ gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))` }}>
          {stops.map((stop) => <li key={stop.label} data-done={stop.done ? "true" : undefined}><em /><b>{stop.label}</b><span className="ax-cap">{stop.note}</span></li>)}
        </ol>
      </div>
    );
  }

  // Session stops sit in the middle of equal columns, so stop i is at (i + 0.5) / n.
  function sessionProgress(sessions) {
    const count = sessions.length || 1;
    const live = sessions.findIndex((session) => session.status === "live");
    if (live >= 0) return ((live + 0.5) / count) * 100;
    const done = sessions.filter((session) => session.status === "done").length;
    if (!done) return 3;
    return done >= count ? 100 : (done / count) * 100;
  }

  function Clock({ to, small, doneLabel = "Starting now" }) {
    const target = Date.parse(to || "");
    const [now, setNow] = React.useState(() => Date.now());
    React.useEffect(() => {
      const timer = setInterval(() => setNow(Date.now()), 1000);
      return () => clearInterval(timer);
    }, []);
    if (!Number.isFinite(target)) return null;
    const left = Math.floor((target - now) / 1000);
    if (left <= 0) return <div className={cx("ax-clock", small && "is-small")} style={{ letterSpacing: "-0.02em" }}>{doneLabel}</div>;
    const days = Math.floor(left / 86400);
    const two = (value) => String(value).padStart(2, "0");
    return (
      <div className={cx("ax-clock", small && "is-small")} role="timer">
        {days > 0 && <React.Fragment>{days}<small>d</small></React.Fragment>}
        {two(Math.floor(left / 3600) % 24)}<small>h</small>
        {two(Math.floor(left / 60) % 60)}<small>m</small>
        {two(left % 60)}<small>s</small>
      </div>
    );
  }

  /* ---- Circuits ---- */
  function circuitFor(race) {
    const circuits = window.PW_TRACKMAP_CIRCUITS || {};
    const matchIn = (text) => {
      const hay = String(text || "").toLowerCase();
      if (!hay.trim()) return null;
      return Object.values(circuits).find((circuit) => (circuit.match || []).some((word) => hay.includes(word))) || null;
    };
    // The place decides before the race name: "Spanish Grand Prix" has moved.
    return race ? matchIn(`${race.circuit || ""} ${race.loc || ""}`) || matchIn(race.name) : null;
  }

  // From 2027 a race runs just over 290 km instead of 305 km, so the listed lap counts only
  // fit earlier seasons. Monaco keeps its own shorter distance.
  function raceLaps(circuit, race) {
    const facts = circuit?.facts;
    const year = new Date(race?.startsAt || Date.now()).getUTCFullYear();
    const lapKm = parseFloat(facts?.length);
    if (!facts || year < 2027 || !lapKm || circuit.id === "monaco") return facts?.laps || "";
    return `About ${Math.floor(290 / lapKm) + 1}`;
  }

  // The year on standings that belong to a finished season, or "" once this season has its own.
  function lastSeasonOf(D) {
    const { season, standingsSeason } = D?.seasonSummary || {};
    return standingsSeason && String(standingsSeason) !== String(season) ? String(standingsSeason) : "";
  }

  function rotatePoint([x, y], degrees) {
    const radians = (degrees * Math.PI) / 180;
    return [x * Math.cos(radians) - y * Math.sin(radians), x * Math.sin(radians) + y * Math.cos(radians)];
  }

  function bounds(points) {
    const xs = points.map((point) => point[0]);
    const ys = points.map((point) => point[1]);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }

  // Turn each outline to fill a landscape frame, the same way on every screen.
  const rotationCache = new Map();
  function circuitRotation(circuit) {
    if (!rotationCache.has(circuit.id)) {
      let best = { degrees: 0, scale: 0 };
      for (let degrees = -90; degrees < 90; degrees += 2) {
        const box = bounds(circuit.points.map((point) => rotatePoint(point, degrees)));
        const scale = Math.min(2.2 / box.w, 1 / box.h);
        if (scale > best.scale * 1.0001) best = { degrees, scale };
      }
      rotationCache.set(circuit.id, best.degrees);
    }
    return rotationCache.get(circuit.id);
  }

  function smoothPath(points) {
    const middle = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    const last = points.length - 1;
    const curves = points.map((point, index) => `Q${point[0].toFixed(1)} ${point[1].toFixed(1)} ${middle(point, points[index === last ? 0 : index + 1])}`);
    return `M${middle(points[last], points[0])}${curves.join("")}Z`;
  }

  function fitCircuit(circuit, width, height, pad) {
    const degrees = circuitRotation(circuit);
    const box = bounds(circuit.points.map((point) => rotatePoint(point, degrees)));
    const scale = Math.min((width - 2 * pad) / box.w, (height - 2 * pad) / box.h);
    const project = (point) => {
      const [x, y] = rotatePoint(point, degrees);
      return [(width - scale * box.w) / 2 + (x - box.x) * scale, (height - scale * box.h) / 2 + (y - box.y) * scale];
    };
    return { points: circuit.points.map(project), project, scale, degrees };
  }

  function Circuit({ race, circuit: given, width, height, pad = 8, stroke = "var(--text-1)", strokeWidth = 2, dot = 0, style }) {
    const circuit = given || circuitFor(race);
    const fitted = React.useMemo(() => (circuit ? fitCircuit(circuit, width, height, pad) : null), [circuit, width, height, pad]);
    if (!fitted) return null;
    const start = fitted.points[0];
    return (
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`${circuit.name} outline`} style={{ display: "block", maxWidth: "100%", flex: "none", ...style }}>
        <path d={smoothPath(fitted.points)} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        {dot > 0 && <circle cx={start[0]} cy={start[1]} r={dot} fill="var(--accent)" />}
      </svg>
    );
  }

  // Loading: the dot laps the next circuit.
  function LapLoader({ race, label, detail, width = 260, height = 160 }) {
    const circuit = circuitFor(race) || (window.PW_TRACKMAP_CIRCUITS || {}).silverstone;
    const { path, start } = React.useMemo(() => {
      const points = circuit ? fitCircuit(circuit, width, height, 12).points : [];
      return { path: points.length ? smoothPath(points) : "", start: points[0] };
    }, [circuit, width, height]);
    const isStill = isMotionReduced();
    return (
      <div className="ax-loader" role="status" aria-live="polite">
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
          <path d={path} fill="none" stroke="var(--line-3)" strokeWidth="2.5" strokeLinejoin="round" />
          {isStill && start
            ? <circle cx={start.x ?? start[0]} cy={start.y ?? start[1]} r="7" fill="var(--accent)" />
            : <circle r="7" fill="var(--accent)"><animateMotion dur="3.2s" repeatCount="indefinite" path={path} /></circle>}
        </svg>
        <div><p className="ax-med" style={{ color: "var(--text-1)" }}>{label}</p>{detail && <p>{detail}</p>}</div>
      </div>
    );
  }

  function Empty({ title, children, actions, center }) {
    return (
      <div className={cx("ax-empty", center && "is-center")}>
        {title && <b>{title}</b>}
        {children && <span>{children}</span>}
        {actions && <div className="ax-row">{actions}</div>}
      </div>
    );
  }

  function Skeleton({ width = "100%", height = 14, style }) {
    return <span className="ax-skeleton" style={{ width, height, ...style }} />;
  }

  function SkeletonRows({ rows = 5, portrait }) {
    return (
      <div className="ax-list" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index}>
            {portrait && <Skeleton width={37} height={44} style={{ borderRadius: 8 }} />}
            <Skeleton width={`${62 - (index % 3) * 9}%`} />
            <Skeleton width={36} style={{ marginLeft: "auto" }} />
          </div>
        ))}
      </div>
    );
  }

  function WeatherStats({ weather, columns = 4 }) {
    const wx = weather || {};
    const degrees = (value) => (value == null || value === "" ? "" : String(value).replace(/\s*°?\s*C?$/i, "") + "°");
    return <Stats columns={columns} style={columns === 4 ? { gridTemplateColumns: "repeat(4, auto)", justifyContent: "space-between" } : undefined} items={[
      { label: "Air", value: degrees(wx.air) },
      { label: "Track", value: degrees(wx.track) },
      { label: "Rain", value: wx.rain },
      { label: "Wind, km/h", value: wx.wind == null ? "" : String(wx.wind).replace(/\s*km\/?h$/i, "") },
    ]} />;
  }

  function surname(name) {
    return String(name || "").trim().split(/\s+/).slice(1).join(" ") || String(name || "");
  }

  // A screen's own controls, shown beside the page title. AppShell owns the slot.
  function TopControls({ children }) {
    const [slot, setSlot] = React.useState(null);
    React.useLayoutEffect(() => setSlot(document.getElementById("pw-top-controls")), []);
    return slot ? ReactDOM.createPortal(children, slot) : null;
  }

  /* ---- Saved news stories: shared by News and the top bar ---- */
  const BOOKMARKS_KEY = "pw-news-bookmarks";
  const BOOKMARKS_MAX = 60;
  const bookmarkListeners = new Set();
  function readBookmarks() {
    try {
      const saved = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter((story) => story && story.id && story.title) : [];
    } catch {
      return [];
    }
  }

  // Open one story in News from anywhere, whether or not News is on screen.
  const STORY_KEY = "pw-news-focus";
  function openStory(story, onNavigate) {
    if (story?.id) localStorage.setItem(STORY_KEY, story.id);
    onNavigate("news");
    window.dispatchEvent(new Event(STORY_KEY));
  }

  function takeOpenedStory() {
    const id = localStorage.getItem(STORY_KEY);
    if (id) localStorage.removeItem(STORY_KEY);
    return id;
  }

  function useBookmarks() {
    const [stories, setStories] = React.useState(readBookmarks);
    React.useEffect(() => {
      bookmarkListeners.add(setStories);
      return () => { bookmarkListeners.delete(setStories); };
    }, []);
    function toggle(story) {
      const saved = readBookmarks();
      const next = saved.some((item) => item.id === story.id)
        ? saved.filter((item) => item.id !== story.id)
        : [story, ...saved].slice(0, BOOKMARKS_MAX);
      try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next)); } catch {}
      bookmarkListeners.forEach((listener) => listener(next));
    }
    return { stories, toggle, has: (id) => stories.some((story) => story.id === id) };
  }

  window.PW = window.PW || {};
  window.PW.ui = {
    cx, isMotionReduced, slideFrom, SPRING_MS, Layer, ToastStack, Glide, Icon, Btn, IconBtn, Seg, SelectBox, Switch, Card, Dot, Portrait, Figure, Who, Podium, TeamLogo, Move, Stats, Facts, Tyre, Stints, Flag, Live,
    Line, sessionProgress, Clock, circuitFor, raceLaps, lastSeasonOf, circuitRotation, rotatePoint, smoothPath, fitCircuit, Circuit, LapLoader, Empty, Skeleton,
    SkeletonRows, WeatherStats, surname, TopControls, useBookmarks, openStory, takeOpenedStory,
  };
})();
