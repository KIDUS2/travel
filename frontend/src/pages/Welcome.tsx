import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, Geometry } from 'geojson';
import { useEffect, useMemo, useState } from 'react';
import { signIn } from '../auth/keycloak';
import { TeguwazLogo } from '../components/TeguwazLogo';
import { config } from '../config';

/** The Northern Historic Route, drawn on the hero map: the trip most Ethiopian travel starts with. */
const ROUTE = [
  { en: 'Addis Ababa', am: 'አዲስ አበባ', lat: 9.03, lng: 38.74, side: 'left' },
  { en: 'Lalibela', am: 'ላሊበላ', lat: 12.03, lng: 39.04, side: 'right' },
  { en: 'Gondar', am: 'ጎንደር', lat: 12.61, lng: 37.47, side: 'left' },
  { en: 'Axum', am: 'አክሱም', lat: 14.12, lng: 38.72, side: 'right' },
] as const;

const STEPS = [
  { am: 'በጉዞ ላይ', title: 'On the road', text: 'Snap photos as usual. Save a moment even with no network; it uploads when you are back online.' },
  { am: 'ቤት ሲደርሱ', title: 'Back home', text: 'Import the trip in one go. Teguwaz reads where and when each photo was taken and sorts it by day.' },
  { am: 'ካርታዎ', title: 'Your map fills in', text: 'Every place lands on your map, so you can see how much of Ethiopia, and the world, you have seen.' },
  { am: 'መደርደሪያዎ ላይ', title: 'On your shelf', text: 'Turn the trip into a photo book and have it printed, paid with telebirr or card.' },
];

const W = 460;
const H = 400;

function useEthiopia() {
  const [shape, setShape] = useState<Feature<Geometry> | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/geo/ethiopia-border.geojson').then((r) => r.json()).then((f: Feature<Geometry>) => { if (live) setShape(f); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return shape;
}

/** Ethiopia with the route drawn across it, and one saved memory pinned near Lalibela. */
function RouteMap() {
  const shape = useEthiopia();
  const geo = useMemo(() => {
    if (!shape) return null;
    const projection = geoMercator().fitExtent([[8, 8], [W - 8, H - 8]], shape);
    const outline = geoPath(projection)(shape) ?? '';
    const pts = ROUTE.map((p) => {
      const [x, y] = projection([p.lng, p.lat])!;
      return { ...p, x, y };
    });
    const d = pts.map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const prev = pts[i - 1];
      const mx = (prev.x + p.x) / 2 + (p.y - prev.y) * 0.18;
      const my = (prev.y + p.y) / 2 - (p.x - prev.x) * 0.18;
      return `Q${mx},${my} ${p.x},${p.y}`;
    }).join(' ');
    return { outline, pts, d };
  }, [shape]);

  return (
    <figure className="wl-map" aria-label="Map of Ethiopia with a trip from Addis Ababa to Lalibela, Gondar and Axum">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {geo ? (
          <>
            <path d={geo.outline} className="wl-land" />
            <path d={geo.d} className="wl-route" pathLength={1} />
            {geo.pts.map((p, i) => (
              <g key={p.en} className="wl-stop" style={{ animationDelay: `${0.35 + i * 0.32}s` }}>
                <circle cx={p.x} cy={p.y} r={i === 0 ? 7 : 6} className={i === 0 ? 'wl-pin home' : 'wl-pin'} />
                <text x={p.side === 'left' ? p.x - 12 : p.x + 12} y={p.y - 2} textAnchor={p.side === 'left' ? 'end' : 'start'} className="wl-label-am">{p.am}</text>
                <text x={p.side === 'left' ? p.x - 12 : p.x + 12} y={p.y + 13} textAnchor={p.side === 'left' ? 'end' : 'start'} className="wl-label-en">{p.en}</text>
              </g>
            ))}
          </>
        ) : null}
      </svg>
      <figcaption className="wl-memory">
        <span className="wl-memory-photo" aria-hidden="true">
          <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice">
            <rect width="120" height="80" fill="#e9b872" />
            <circle cx="92" cy="22" r="11" fill="#fcdd09" opacity="0.9" />
            <path d="M0 62 L30 44 L52 56 L80 36 L120 58 V80 H0Z" fill="#9c6b3c" />
            <path d="M38 80 V58 L60 44 L82 58 V80Z" fill="#7a4a24" />
            <path d="M54 80 V64 H66 V80Z M57 56 H63 V52 H57Z" fill="#4a2a12" />
          </svg>
        </span>
        <span className="wl-memory-text">
          <strong>Bete Giyorgis at sunrise</strong>
          <span>Lalibela, ጥቅምት 18</span>
        </span>
      </figcaption>
    </figure>
  );
}

/** The first page a visitor sees: what Teguwaz does, and how to get in. */
export function Welcome() {
  const go = (fn: () => Promise<void>) => () => {
    if (config.demoMode) {
      window.location.assign('/');
      return;
    }
    void fn();
  };
  const invited = window.location.pathname.startsWith('/join/');
  const google = config.googleSignIn || config.demoMode;

  return (
    <div className="wl">
      <section className="wl-hero">
        <header className="wl-top">
          <TeguwazLogo size={40} />
          <button type="button" className="wl-signin" onClick={go(signIn.email)}>Sign in</button>
        </header>

        <div className="wl-hero-grid">
          <div className="wl-copy">
            {invited ? <p className="welcome-invite" role="status">You were invited to a trip. Sign in or create a free account to join it.</p> : null}
            <h1 className="wl-title">
              <span className="wl-title-am" lang="am">ጉዞህን<br />አስታውስ።</span>
              <span className="wl-title-en">Remember every journey.</span>
            </h1>
            <p className="wl-lead">
              Keep the photos and stories from every trip, watch your map of Ethiopia fill in, and turn the best trips into printed books.
            </p>
            <div className="wl-actions">
              {google ? (
                <button type="button" className="wl-btn google" onClick={go(signIn.google)}>
                  <span className="wl-g" aria-hidden="true">G</span>Continue with Google
                </button>
              ) : null}
              <button type="button" className="wl-btn primary" onClick={go(signIn.register)}>Create a free account</button>
              {!google ? <button type="button" className="wl-btn ghost" onClick={go(signIn.email)}>Sign in with email</button> : null}
            </div>
            <p className="wl-fine">Free. Memories are private unless you choose to share them.</p>
          </div>
          <RouteMap />
        </div>
        <div className="tibeb" />
      </section>

      <section className="wl-steps" aria-labelledby="wl-steps-title">
        <h2 id="wl-steps-title" className="wl-steps-title">From the first photo to the book on your shelf</h2>
        <ol className="wl-route-list">
          {STEPS.map((s) => (
            <li key={s.title}>
              <span className="wl-dot" aria-hidden="true" />
              <span className="wl-step-am" lang="am">{s.am}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wl-creators">
        <div>
          <h2>Make travel videos too?</h2>
          <p>See your YouTube, TikTok and Instagram numbers side by side, next to the trips they came from.</p>
        </div>
        <button type="button" className="wl-btn dark" onClick={go(signIn.register)}>Start free</button>
      </section>

      <footer className="wl-footer">
        <span>Teguwaz (ተጓዥ), made in Addis Ababa</span>
        <nav aria-label="Legal">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </div>
  );
}
