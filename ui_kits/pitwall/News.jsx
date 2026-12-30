/* Apexline News: feed, search, saved stories and an in-app reader. window.PW.News */
(function () {
  const { Card, Btn, IconBtn, Seg, SelectBox, TopControls, Icon, Empty, Skeleton, useBookmarks, takeOpenedStory } = window.PW.ui;
  const TEAM_FILTERS = [
    { value: "mclaren", label: "McLaren", color: "var(--team-mclaren)" },
    { value: "ferrari", label: "Ferrari", color: "var(--team-ferrari)" },
  ];

  const STYLE_ID = "pw-news-styles";
  {
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
    el.textContent = `
    .news2 { grid-template-columns: minmax(0, 1fr) 340px; gap: 20px; }
    .news2__side { gap: 16px; }
    .news2__search { background: var(--surface-card); }
    .lead { cursor: pointer; }
    .lead__img { width: 100%; height: 320px; border-radius: 16px; }
    .lead__title { max-width: 34ch; margin-top: 18px !important; font-size: 30px; letter-spacing: -0.025em; line-height: 1.12; }
    .lead__lead { max-width: 78ch; margin-top: 8px !important; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .feed__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 20px; }
    .item { min-width: 0; cursor: pointer; content-visibility: auto; contain-intrinsic-size: 240px; }
    .item__img { width: 100%; height: 160px; border-radius: 12px; }
    .item__title { margin-top: 12px !important; font-size: 16px; line-height: 1.32; }
    .item:hover .item__title, .lead:hover .lead__title { text-decoration: underline; text-decoration-color: var(--line-3); text-decoration-thickness: 1px; text-underline-offset: 4px; }
    .news-img { display: grid; place-items: center; overflow: hidden; background: var(--surface-card); color: var(--text-3); }
    .news-img img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
    .news-open { appearance: none; -webkit-appearance: none; display: block; width: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
    .news-row { align-items: flex-start !important; padding: 11px 0 !important; line-height: 1.4; }
    .news-reader { grid-template-columns: minmax(0, 1fr) 340px; gap: 40px; }
    .news-reader__article { width: 100%; max-width: 720px; margin: 0 auto; }
    .news-reader__title { font-size: 38px; letter-spacing: -0.03em; line-height: 1.1; }
    .news-reader__hero { width: 100%; height: 320px; border-radius: 16px; }
    .news-reader__body { display: flex; flex-direction: column; gap: 18px; margin-top: 26px; font-size: 17px; line-height: 1.62; }
    .news-reader__gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 26px; }
    .news-reader__gallery img { display: block; width: 100%; height: 190px; object-fit: cover; border-radius: 12px; }
    .news-reader__source { margin-top: 26px; padding: 24px; }
    .news-reader__source h3 { font-size: 18px; letter-spacing: -0.01em; }
    .news-filter-wide { display: inline-flex; min-width: 0; }
    .news-filter-narrow { display: none; }
    @media (max-width: 1500px) { .news-filter-wide { display: none; } .news-filter-narrow { display: inline-flex; } }
    @media (max-width: 1240px) { .news2 { grid-template-columns: minmax(0, 1fr) 300px; } .news-reader { grid-template-columns: minmax(0, 1fr) 280px; gap: 28px; } }
    `;
  }

  function articleParagraphs(story) {
    const leadText = String(story?.lead || "").replace(/\s+/g, " ").trim();
    const bodyText = String(story?.body || story?.articleText || story?.summary || "").replace(/\r/g, "").trim();
    const rawText = bodyText.startsWith(leadText) ? bodyText.slice(leadText.length).trim() : bodyText;
    if (!rawText && leadText) return [];
    if (!rawText) return ["This source only supplied a headline. Open the source for the full article."];
    const sourceParagraphs = rawText.split(/\n{2,}/).map((text) => text.replace(/\s+/g, " ").trim()).filter(Boolean);
    if (sourceParagraphs.length > 1) return sourceParagraphs;
    const words = rawText.split(/\s+/);
    if (words.length <= 58) return [rawText];
    const paragraphs = [];
    for (let index = 0; index < words.length; index += 72) {
      paragraphs.push(words.slice(index, index + 72).join(" "));
    }
    return paragraphs;
  }

  function readTime(story) {
    const words = String(story?.body || story?.lead || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 220));
  }

  function deriveNewsStories(news) {
    return (Array.isArray(news) ? news : [])
      .filter((story) => story && typeof story === "object")
      .map((story, index) => ({ ...story, id: story.id || "story-" + index }));
  }

  function deriveNewsFilters(stories) {
    return ["All", ...Array.from(new Set(stories.map((story) => story.tag).filter(Boolean)))];
  }

  function deriveFilteredNewsStories(stories, filter, query) {
    const normalizedQuery = String(query || "").trim().toLowerCase();
    return stories.filter((story) => {
      const matchesFilter = filter === "All" || story.tag === filter;
      const haystack = [story.title, story.lead, story.source, story.tag, story.team].join(" ").toLowerCase();
      return matchesFilter && (!normalizedQuery || haystack.includes(normalizedQuery));
    });
  }

  function deriveTrendingNewsStories(stories) {
    return stories.map((story, index) => ({ story, rank: index + 1 }));
  }

  function hasFullText(story) {
    return Boolean(String(story?.body || story?.articleText || story?.summary || "").trim());
  }

  function age(story) {
    const time = String(story.time || "");
    return [story.source, /^\d+\s*[a-z]+$/i.test(time) ? time + " ago" : time].filter(Boolean).join(", ");
  }

  function StoryImage({ src, className }) {
    const [failedSrc, setFailedSrc] = React.useState("");
    return (
      <div className={"news-img " + className}>
        {src && src !== failedSrc ? <img src={src} alt="" loading="lazy" onError={() => setFailedSrc(src)} /> : <Icon name="news" size={26} />}
      </div>
    );
  }

  function SaveButton({ story, saved, onToggle }) {
    return <IconBtn icon="bookmark" size={16} label={saved ? "Remove from saved" : "Save story"} aria-pressed={saved} className={saved ? "ax-followed" : ""} onClick={(event) => { event.stopPropagation(); onToggle(story); }} />;
  }

  function StoryItem({ story, saved, onOpen, onToggle }) {
    return (
      <article className="item" onClick={() => onOpen(story)}>
        <StoryImage src={story.image} className="item__img" />
        <button type="button" className="news-open"><h3 className="item__title">{story.title}</h3></button>
        <div className="ax-row" style={{ justifyContent: "space-between", marginTop: 4 }}>
          <span className="ax-cap">{story.tag === "Breaking" && <span className="ax-warn">Breaking, </span>}{age(story)}</span>
          <SaveButton story={story} saved={saved} onToggle={onToggle} />
        </div>
      </article>
    );
  }

  function StoryRows({ stories, numbered, onOpen }) {
    return (
      <div className="ax-list">
        {stories.map((story, index) => (
          <button type="button" className="news-row" key={story.id} onClick={() => onOpen(story)}>
            {numbered && <span className="ax-list__n">{index + 1}</span>}
            <span className="ax-list__title">{story.title}</span>
          </button>
        ))}
      </div>
    );
  }

  function FeedLoading() {
    return (
      <div className="ax-col news-refresh-loading" style={{ gap: 24 }} role="progressbar" aria-label="Loading F1 news" aria-busy="true">
        <Skeleton height={320} style={{ borderRadius: 16, background: "var(--surface-card)" }} />
        <Skeleton width="62%" height={28} style={{ background: "var(--surface-card)" }} />
        <div className="feed__grid">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} height={160} style={{ borderRadius: 12, background: "var(--surface-card)" }} />)}
        </div>
      </div>
    );
  }

  function Reader({ story, others, saved, onToggle, onOpen, onOpenSource }) {
    const readerParagraphs = React.useMemo(() => articleParagraphs(story), [story]);
    const readerImages = React.useMemo(() => Array.from(new Set([story.image, ...(story.images || [])].filter(Boolean))), [story]);
    const isComplete = hasFullText(story);
    return (
      <div className="ax-grid is-stack news-reader">
        <article className="news-reader__article">
          <h2 className="news-reader__title">{story.title}</h2>
          <div className="ax-row" style={{ margin: "16px 0 22px" }}>
            <span className="ax-cap">{age(story)}{isComplete ? `, ${readTime(story)} min read` : ""}</span>
            <span className="ax-end">
              <Btn kind="ghost" small icon="bookmark" aria-pressed={saved} className={saved ? "ax-followed" : ""} onClick={() => onToggle(story)}>{saved ? "Saved" : "Save"}</Btn>
              {story.url && isComplete && <Btn small icon="external" onClick={() => onOpenSource(story.url)}>Open source</Btn>}
            </span>
          </div>
          {story.image && <StoryImage src={story.image} className="news-reader__hero" />}
          <div className="news-reader__body">
            {story.lead && <p>{story.lead}</p>}
            {isComplete && readerParagraphs.map((paragraph, index) => <p className="ax-dim" key={index}>{paragraph}</p>)}
          </div>
          {!isComplete && (
            <section className="ax-card news-reader__source">
              <h3>{story.source || "The publisher"} keeps this story on its own site</h3>
              <p className="ax-dim" style={{ margin: "6px 0 18px" }}>Apexline can’t show the full text here. {story.url ? "It opens in your browser." : "There’s no link to it either."}</p>
              {story.url && <Btn kind="primary" icon="external" onClick={() => onOpenSource(story.url)}>Read at {story.source || "the source"}</Btn>}
            </section>
          )}
          {readerImages.length > 1 && (
            <div className="news-reader__gallery">
              {readerImages.slice(1).map((image) => <img key={image} src={image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />)}
            </div>
          )}
        </article>
        {others.length > 0 && <Card title="Up next"><StoryRows stories={others} onOpen={onOpen} /></Card>}
      </div>
    );
  }

  function News() {
    const { data: D, refreshData } = window.PW.usePitWall();
    const stories = React.useMemo(() => deriveNewsStories(D?.news), [D?.news]);
    const [filter, setFilter] = React.useState("All");
    const [query, setQuery] = React.useState("");
    const [readerStory, setReaderStory] = React.useState(null);
    const [refreshing, setRefreshing] = React.useState(false);
    const feedScroll = React.useRef(0);
    const { stories: savedStories, toggle: toggleBookmark, has: isSaved } = useBookmarks();
    const filters = React.useMemo(() => deriveNewsFilters(stories), [stories]);
    const filtered = React.useMemo(() => deriveFilteredNewsStories(stories, filter, query), [stories, filter, query]);
    const trendingStories = React.useMemo(() => deriveTrendingNewsStories(stories), [stories]);
    const [lead, ...rest] = filtered;
    const teamFilter = TEAM_FILTERS.find((team) => team.value === query.toLowerCase());

    React.useEffect(() => {
      function openRequested() {
        const id = takeOpenedStory();
        const story = id && (stories.find((item) => item.id === id) || savedStories.find((item) => item.id === id));
        if (story) openReader(story);
      }
      openRequested();
      window.addEventListener("pw-news-focus", openRequested);
      return () => window.removeEventListener("pw-news-focus", openRequested);
    }, [stories, savedStories]);

    function scrollFeed(top) {
      requestAnimationFrame(() => document.querySelector(".pw-body")?.scrollTo(0, top));
    }

    function openReader(story) {
      if (!story) return;
      if (!readerStory) feedScroll.current = document.querySelector(".pw-body")?.scrollTop || 0;
      setReaderStory(story);
      scrollFeed(0);
    }

    function closeReader() {
      setReaderStory(null);
      scrollFeed(feedScroll.current);
    }

    function pickFilter(value) {
      const isTeam = TEAM_FILTERS.some((team) => team.value === value);
      setFilter(isTeam ? "All" : value);
      setQuery(isTeam ? value : "");
    }

    function openExternal(url) {
      if (!url) return;
      if (window.pitwall?.external?.openExternal) window.pitwall.external.openExternal(url);
      else window.open(url, "_blank", "noopener");
    }

    async function refreshNews() {
      if (refreshing) return;
      setRefreshing(true);
      try {
        let snapshot = await refreshData({ forceRefresh: true });
        for (let attempt = 0; snapshot?.enrichmentPending && attempt < 4; attempt += 1) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          snapshot = await refreshData();
        }
      } finally {
        setRefreshing(false);
      }
    }

    const filterProps = {
      value: teamFilter ? teamFilter.value : filter,
      onChange: pickFilter,
      options: [...filters.map((value) => ({ value, label: value === "All" ? "All stories" : value })), ...TEAM_FILTERS],
    };

    if (readerStory) {
      return (
        <React.Fragment>
          <TopControls><Btn kind="ghost" icon="chevronLeft" onClick={closeReader}>All stories</Btn></TopControls>
          <Reader story={readerStory} others={stories.filter((story) => story.id !== readerStory.id).slice(0, 8)} saved={isSaved(readerStory.id)} onToggle={toggleBookmark} onOpen={openReader} onOpenSource={openExternal} />
        </React.Fragment>
      );
    }

    return (
      <React.Fragment>
        <TopControls>
          {stories.length > 0 && <span className="news-filter-wide"><Seg label="Filter stories" {...filterProps} /></span>}
          {stories.length > 0 && <span className="news-filter-narrow"><SelectBox label="Filter stories" {...filterProps} /></span>}
          <Btn kind="ghost" icon="refresh" disabled={refreshing} onClick={refreshNews}>{refreshing ? "Refreshing…" : "Refresh"}</Btn>
        </TopControls>
        <div className="ax-grid is-stack news2">
          <div className="ax-col feed" style={{ gap: 24 }}>
            {refreshing ? <FeedLoading /> : lead ? (
              <article className="lead" onClick={() => openReader(lead)}>
                <StoryImage src={lead.image} className="lead__img" />
                <button type="button" className="news-open"><h2 className="lead__title">{lead.title}</h2></button>
                {lead.lead && <p className="ax-dim lead__lead">{lead.lead}</p>}
                <div className="ax-row" style={{ justifyContent: "space-between", marginTop: 4 }}>
                  <span className="ax-cap">{lead.tag === "Breaking" && <span className="ax-warn">Breaking, </span>}{age(lead)}</span>
                  <SaveButton story={lead} saved={isSaved(lead.id)} onToggle={toggleBookmark} />
                </div>
              </article>
            ) : (
              <Card>
                {stories.length
                  ? <Empty center title={query ? `No stories about “${query}”` : `No ${filter.toLowerCase()} stories right now`} actions={<Btn onClick={() => pickFilter("All")}>Show every story</Btn>}>Try a driver, a team or a shorter phrase.</Empty>
                  : <Empty center title="News didn’t load" actions={<Btn icon="refresh" onClick={refreshNews}>Try again</Btn>}>Check your connection, then try again.</Empty>}
              </Card>
            )}
            {!refreshing && rest.length > 0 && (
              <div className="feed__grid">
                {rest.map((story) => <StoryItem key={story.id} story={story} saved={isSaved(story.id)} onOpen={openReader} onToggle={toggleBookmark} />)}
              </div>
            )}
          </div>
          <div className="ax-col news2__side">
            <label className="ax-input news2__search"><Icon name="search" size={16} /><input type="search" aria-label="Search news" placeholder="Search news" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            {trendingStories.length > 0 && <Card title="Trending"><StoryRows numbered stories={trendingStories.slice(0, 10).map(({ story }) => story)} onOpen={openReader} /></Card>}
            <Card title="Saved">{savedStories.length ? <StoryRows stories={savedStories} onOpen={openReader} /> : <p className="ax-dim">Stories you save stay here.</p>}</Card>
          </div>
        </div>
      </React.Fragment>
    );
  }

  window.PW = window.PW || {};
  window.PW.News = News;
})();
