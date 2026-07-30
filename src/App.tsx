import { useEffect, useMemo, useRef, useState } from 'react'

/* ---------- profile (EDIT THESE) ---------- */
const PROFILE = {
  name: 'Sahil Kaushik',
  greeting: 'Hi, I\u2019m Sahil Kaushik \uD83D\uDC4B',
  email: 'skaushik9313@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sahil-kaushik-a39978a2',
  github: 'https://github.com/sahil9313',
  resume: `${import.meta.env.BASE_URL}resume.html`,
}

/* asset URL helper — respects the Vite base path (e.g. /Portfolio/ on GitHub Pages) */
const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`

/* ---------- data ---------- */
type Sect = { p: string; label: string; x: number; hue: string; icon: string }
const SECTS: Sect[] = [
  { p: 'about', label: 'About', x: 300, hue: '#FFC46B', icon: '\u2605' },
  { p: 'work', label: 'Work', x: 600, hue: '#8B5CF6', icon: '\u2699' },
  { p: 'projects', label: 'Projects', x: 900, hue: '#22D3EE', icon: '\u25B6' },
  { p: 'education', label: 'Education', x: 1200, hue: '#FB7BB5', icon: '\u2637' },
  { p: 'contact', label: 'Contact', x: 1500, hue: '#54D6C4', icon: '\u2709' },
]
const WORLD_W = 1980
const FLAG_X = 1760
const GRAV = 0.9, JUMP = -18, SPEED = 6
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/* ---------- sound (tiny WebAudio, no assets) ---------- */
const sfx = (() => {
  let ctx: AudioContext | null = null
  let muted = false
  const ac = () => (ctx ||= new (window.AudioContext || (window as any).webkitAudioContext)())
  const tone = (freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06, delay = 0) => {
    if (muted) return
    try {
      const c = ac(), t0 = c.currentTime + delay
      const o = c.createOscillator(), g = c.createGain()
      o.type = type; o.frequency.setValueAtTime(freq, t0)
      g.gain.setValueAtTime(vol, t0)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
      o.connect(g); g.connect(c.destination)
      o.start(t0); o.stop(t0 + dur)
    } catch {}
  }
  return {
    setMuted: (m: boolean) => { muted = m },
    jump: () => tone(520, 0.14, 'square', 0.05),
    coin: () => { tone(988, 0.08, 'square', 0.05); tone(1319, 0.14, 'square', 0.05, 0.07) },
    bonk: () => tone(180, 0.16, 'sawtooth', 0.06),
    finish: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, i * 0.12)) },
  }
})()

const coinXs: number[] = (() => {
  const xs: number[] = []
  for (let g = 0; g < SECTS.length - 1; g++) {
    const x0 = SECTS[g].x + 40, x1 = SECTS[g + 1].x - 40
    for (let k = 1; k <= 2; k++) xs.push(x0 + ((x1 - x0) * k) / 3)
  }
  xs.push(SECTS[SECTS.length - 1].x + 150, SECTS[SECTS.length - 1].x + 210)
  return xs
})()

const CLOUDS = [
  { x: 180, y: 80, w: 150, h: 46, s: 0.35 },
  { x: 520, y: 140, w: 110, h: 34, s: 0.28 },
  { x: 820, y: 70, w: 180, h: 54, s: 0.4 },
  { x: 1180, y: 130, w: 120, h: 38, s: 0.3 },
  { x: 1520, y: 90, w: 160, h: 48, s: 0.36 },
  { x: 1820, y: 150, w: 100, h: 32, s: 0.26 },
]
const HILLS = [
  { x: 120, w: 360, h: 190, c: '#1a2760', s: 0.5 },
  { x: 640, w: 460, h: 250, c: '#16204f', s: 0.62 },
  { x: 1200, w: 400, h: 210, c: '#1a2760', s: 0.54 },
  { x: 1640, w: 420, h: 240, c: '#16204f', s: 0.6 },
]

function useDims() {
  const calc = () => {
    const gH = 92, floorTop = window.innerHeight - gH - 116
    const blockBottomY = floorTop - 112
    return { floorTop, blockBottomY, blockTopY: blockBottomY - 70, coinY: floorTop + 28 }
  }
  const [d, setD] = useState(calc)
  useEffect(() => {
    const on = () => setD(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return d
}

/* ---------- robot ---------- */
function Robot({ headRef, pupilRefs }: { headRef: React.RefObject<SVGGElement>; pupilRefs: React.MutableRefObject<(SVGCircleElement | null)[]> }) {
  return (
    <svg className="robot" viewBox="0 0 200 250" width={88} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2C3570" /><stop offset="1" stopColor="#1A2148" /></linearGradient>
        <radialGradient id="rg" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFC46B" /><stop offset="1" stopColor="#FFC46B" stopOpacity="0" /></radialGradient>
      </defs>
      <rect className="legL" x="82" y="196" width="12" height="34" rx="6" fill="#2C3570" />
      <rect className="legR" x="106" y="196" width="12" height="34" rx="6" fill="#2C3570" />
      <line x1="100" y1="42" x2="100" y2="20" stroke="#4A5799" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="15" r="9" fill="url(#rg)" /><circle cx="100" cy="15" r="3.6" fill="#FFC46B" />
      <rect x="62" y="150" width="76" height="52" rx="18" fill="url(#rb)" stroke="#4A5799" strokeWidth="2" /><circle cx="100" cy="172" r="4" fill="#22D3EE" />
      <g className="head" ref={headRef} style={{ transformBox: 'fill-box', transformOrigin: '100px 96px' } as React.CSSProperties}>
        <rect x="48" y="42" width="104" height="102" rx="28" fill="url(#rb)" stroke="#5A68A8" strokeWidth="2" /><rect x="58" y="54" width="84" height="72" rx="20" fill="#0B1030" />
        <rect x="42" y="76" width="8" height="28" rx="4" fill="#4A5799" /><rect x="150" y="76" width="8" height="28" rx="4" fill="#4A5799" />
        <g><circle cx="84" cy="88" r="14" fill="#EEF1FB" /><circle ref={(el) => (pupilRefs.current[0] = el)} cx="84" cy="88" r="7" fill="#1A2148" /><circle cx="81" cy="85" r="2.3" fill="#fff" /></g>
        <g><circle cx="116" cy="88" r="14" fill="#EEF1FB" /><circle ref={(el) => (pupilRefs.current[1] = el)} cx="116" cy="88" r="7" fill="#1A2148" /><circle cx="113" cy="85" r="2.3" fill="#fff" /></g>
        <path d="M86 112 Q100 120 114 112" stroke="#22D3EE" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/* ---------- panels ---------- */
function WorkPanel() {
  const cards = [
    { h: '#8B5CF6', t: 'ML · Classification', name: 'Call-need classifier', d: 'Predicts which bookings need a proactive call.', m: '−15% wasted calls', more: ['Calibrated gradient-boosted trees (XGBoost)', 'Leakage-safe, as-of features from outcomes', 'Validated in shadow mode + A/B test', 'Drift monitoring in production'] },
    { h: '#22D3EE', t: 'ML · Time-series', name: 'Impulse detector', d: 'Learned anomaly detection over bookings.', m: '−35% false positives', more: ['Forecast-residual model; lag/rolling features', 'Leakage-safe time-series validation', 'Online inference; scheduled retraining', 'Large multi-component React dashboard'] },
    { h: '#FB7BB5', t: 'GenAI · Agentic', name: 'Switchboard', d: 'Backend behind an autonomous voice agent.', m: '~10K calls/week', more: ['Kafka ingestion + DynamoDB state machine', 'Orchestration Lambdas → Amazon Connect', 'LLM layer: Amazon Q in Connect + Claude', 'React operational UI with a kill switch'] },
    { h: '#8B5CF6', t: 'Platform · MLOps', name: 'Observability platform', d: 'Org-wide time-series metrics platform.', m: '5B series (design)', more: ['Sole architect; multi-region, active/active', 'VictoriaMetrics on Kubernetes/EKS', 'Consistent-hash sharding, RF=2 HA', 'GitOps (Helm + Argo CD), cross-region DR'] },
  ]
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <div className="eyebrow">Selected work @ Expedia</div><h2>What I&rsquo;ve shipped</h2>
      <p style={{ marginBottom: 12, color: 'var(--muted)', fontSize: 13 }}>Tap a card to expand.</p>
      <div className="cardgrid">
        {cards.map((c, i) => (
          <div key={i} className={'mini' + (open === i ? ' open' : '')} style={{ ['--hue' as any]: c.h }} onClick={() => setOpen(open === i ? null : i)}>
            <div className="t">{c.t}</div>
            <h3>{c.name}<span className="caret">&#9656;</span></h3>
            <p>{c.d}</p><span className="m">{c.m}</span>
            <ul className="more">{c.more.map((x, j) => <li key={j}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
    </>
  )
}

function ProjectsPanel({ onZoom }: { onZoom: (src: string) => void }) {
  const [view, setView] = useState<null | 'travel' | 'lyssa'>(null)
  if (view) {
    return (
      <>
        <button className="back" onClick={() => setView(null)}>&larr; back to projects</button>
        {view === 'travel' ? (
          <div>
            <h2>TravelHelper</h2>
            <p>An AI-powered travel management platform. Spring Boot (Java) backend with a React/TypeScript frontend; a Cerebras AI (LLaMA 3.1-8b) assistant gives real-time, personalized trip recommendations and chat. Dual-layer security (JWT + Google OAuth2 SSO), automated email verification &amp; recovery via JavaMailSender/SMTP, budgeting dashboards, PostgreSQL + Hibernate/JPA, and a Cloudinary media pipeline.</p>
            <img className="shot phone" src="/travelhelper.jpg" alt="Travel Helper login" onClick={() => onZoom('/travelhelper.jpg')} />
            <div className="chips"><span className="chip">Spring Boot</span><span className="chip">React/TS</span><span className="chip">Cerebras LLaMA 3.1</span><span className="chip">JWT + OAuth2</span><span className="chip">PostgreSQL/JPA</span><span className="chip">Cloudinary</span></div>
          </div>
        ) : (
          <div>
            <h2>Lyssa</h2>
            <p>A native music player built to be an aesthetic addition to any desktop &mdash; as easy and suckless as possible to use and to work with. A modern, beautiful frontend with one goal: make listening to music amazing, visually and audibly.</p>
            <img className="shot" src={asset('lyssa.jpg')} alt="Lyssa player" onClick={() => onZoom(asset('lyssa.jpg'))} />
            <ul className="featgrid">
              {['Creating multiple playlists', 'Playing mp3 music files', 'Playlist controls', 'Adjusting UI for different window resolutions', 'Deleting playlists', 'Deleting files in a playlist', 'Loading files into playlists dynamically', 'Downloading playlists from streaming services', 'Playlist shuffle mode', 'Replay mode for tracks', 'Fullscreened tracks', 'Searching playlists for files', 'Moving files in playlists'].map((f, i) => <li key={i}>{f}</li>)}
            </ul>
            <div className="chips"><span className="chip">native</span><span className="chip">suckless</span><span className="chip">UI/UX</span><span className="chip">audio</span></div>
          </div>
        )}
      </>
    )
  }
  return (
    <>
      <div className="eyebrow">Personal projects</div><h2>Pick one to explore</h2>
      <div className="projlist">
        <button className="projbtn" onClick={() => setView('travel')}><div className="t">Full-stack · AI</div><h3>TravelHelper</h3><p>AI-powered travel management platform.</p><span className="go">open &rarr;</span></button>
        <button className="projbtn" onClick={() => setView('lyssa')}><div className="t">Native app · Design</div><h3>Lyssa</h3><p>An aesthetic native music player.</p><span className="go">open &rarr;</span></button>
      </div>
    </>
  )
}

function EducationPanel() {
  const [open, setOpen] = useState<number | null>(null)
  const books = [
    { h: '#8B5CF6', role: 'M.Tech · AI & Machine Learning', org: 'BITS Pilani — WILP (UGC-recognized)', when: 'Apr 2026 – Expected 2028', title: <>M.Tech<br />AI / ML</> },
    { h: '#22D3EE', role: 'B.Tech · Computer Science', org: 'Netaji Subhas Institute of Technology, Delhi — CGPA 7.83/10', when: '2017 – 2021', title: <>B.Tech<br />Computer<br />Science</> },
  ]
  return (
    <>
      <div className="eyebrow">Education</div><h2>What I&rsquo;m studying</h2>
      <div className="ebooks">
        {books.map((b, i) => (
          <div key={i} className={'ebook' + (open === i ? ' open' : '')} style={{ ['--hue' as any]: b.h }} onClick={() => setOpen(open === i ? null : i)}>
            <div className="epage"><div className="role">{b.role}</div><div className="org">{b.org}</div><div className="when">{b.when}</div></div>
            <div className="ecover"><span className="spine" /><span className="title">{b.title}</span></div>
          </div>
        ))}
      </div>
    </>
  )
}

function AboutPanel() {
  const chips = [
    ['Python', 'Primary language for ML pipelines, data work, and services.'],
    ['Java/Spring', 'Backend microservices, REST APIs, high-throughput systems.'],
    ['React/TS', 'Full-stack UIs — Impulse dashboard, Switchboard controls, TravelHelper.'],
    ['XGBoost', 'Calibrated gradient-boosted models for classification & forecasting.'],
    ['RAG', 'Retrieval-augmented generation + function calling in production.'],
    ['Kubernetes', 'Multi-region platforms, GitOps, autoscaling, DR.'],
    ['AWS', 'Lambda, DynamoDB, Connect, S3, EKS across the stack.'],
  ]
  const [sel, setSel] = useState<number | null>(null)
  return (
    <>
      <div className="eyebrow">About</div><h2>{PROFILE.greeting}</h2>
      <p>AI/ML engineer with 5 years shipping production systems. I train and evaluate models, build LLM-powered applications, and run them on reliable, observable infrastructure — end to end, from messy data to the live dashboard.</p>
      <p style={{ marginTop: 12, color: 'var(--muted)', fontSize: 13 }}>Tap a skill:</p>
      <div className="chips">{chips.map(([c], i) => <span key={i} className={'chip click' + (sel === i ? ' on' : '')} onClick={() => setSel(i)}>{c}</span>)}</div>
      <div className="chipinfo">{sel !== null ? chips[sel][1] : '\u00A0'}</div>
    </>
  )
}

function ContactPanel() {
  const email = PROFILE.email
  const [copied, setCopied] = useState(false)
  return (
    <>
      <div className="eyebrow">Contact</div><h2>Let&rsquo;s build something.</h2>
      <p>Open to AI/ML, GenAI, and applied-ML engineering roles.</p>
      <div className="links">
        <button className="btn primary" onClick={() => { navigator.clipboard?.writeText(email).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400) }}>{copied ? 'Copied!' : 'Copy email'}</button>
        <a className="btn" href={`mailto:${PROFILE.email}`}>Email</a>
        <a className="btn" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className="btn" href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
        <a className="btn" href={PROFILE.resume} target="_blank" rel="noreferrer" download>Resume (PDF)</a>
      </div>
    </>
  )
}

/* ---------- app ---------- */
export default function App() {
  const dims = useDims()
  const [activePanel, setActivePanel] = useState<string | null>(null)
  const [coins, setCoins] = useState(0)
  const [collected, setCollected] = useState<boolean[]>(() => coinXs.map(() => false))
  const [finished, setFinished] = useState(false)
  const [lb, setLb] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [hintHidden, setHintHidden] = useState(false)
  const [muted, setMuted] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const hillsRef = useRef<HTMLDivElement>(null)
  const cloudsRef = useRef<HTMLDivElement>(null)
  const flipRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const pupilRefs = useRef<(SVGCircleElement | null)[]>([])
  const blockRefs = useRef<(HTMLDivElement | null)[]>([])
  const stationRefs = useRef<(HTMLDivElement | null)[]>([])
  const poleRef = useRef<HTMLDivElement>(null)
  const coinhudRef = useRef<HTMLDivElement>(null)

  const coinsRef = useRef(coinXs.map((x) => ({ x, y: dims.coinY, got: false })))
  const coinCountRef = useRef(0)
  const pausedRef = useRef(false)
  const finishedRef = useRef(false)
  const keysRef = useRef({ l: false, r: false })
  const mouseRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2, t: Date.now() })
  const gameRef = useRef({ x: 100, y: dims.floorTop, vy: 0, onGround: true, facing: 1, prevTop: dims.floorTop })
  const dimsRef = useRef(dims)

  useEffect(() => { dimsRef.current = dims; coinsRef.current.forEach((c) => (c.y = dims.coinY)); if (gameRef.current.onGround) gameRef.current.y = dims.floorTop }, [dims])
  useEffect(() => { pausedRef.current = activePanel !== null }, [activePanel])
  useEffect(() => { finishedRef.current = finished }, [finished])

  const jump = () => { const g = gameRef.current; if (pausedRef.current || finishedRef.current || !g.onGround) return; g.vy = JUMP; g.onGround = false; sfx.jump() }

  const collectCoin = (i: number) => {
    setCollected((prev) => { const n = [...prev]; n[i] = true; return n })
    coinCountRef.current += 1; setCoins(coinCountRef.current)
    sfx.coin()
    const h = coinhudRef.current; if (h) { h.classList.add('pulse'); setTimeout(() => h.classList.remove('pulse'), 150) }
  }
  const doFinish = () => {
    if (finishedRef.current) return
    finishedRef.current = true; keysRef.current = { l: false, r: false }
    poleRef.current?.classList.add('lower')
    sfx.finish()
    setFinished(true)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.r = true
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.l = true
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); jump() }
      if (e.key === 'Escape') { setActivePanel(null); setLb(null) }
      setHintHidden(true)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.r = false
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.l = false
    }
    const onMouse = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY, t: Date.now() } }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('mousemove', onMouse)
    const hintTimer = setTimeout(() => setHintHidden(true), 9000)

    let raf = 0, px = 0, py = 0
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const frame = () => {
      const g = gameRef.current, D = dimsRef.current
      if (!pausedRef.current && !finishedRef.current) {
        let vx = 0
        if (keysRef.current.r) vx = SPEED
        if (keysRef.current.l) vx = -SPEED
        if (vx !== 0) g.facing = vx > 0 ? 1 : -1
        g.x = clamp(g.x + vx, 20, WORLD_W - 90)
        g.vy += GRAV; g.y += g.vy
        if (g.y >= D.floorTop) { g.y = D.floorTop; g.vy = 0; g.onGround = true } else g.onGround = false
        if (g.vy < 0) {
          for (let i = 0; i < SECTS.length; i++) {
            const s = SECTS[i]
            const overlap = g.x + 74 > s.x + 6 && g.x + 14 < s.x + 70 - 6
            if (overlap && g.prevTop >= D.blockBottomY && g.y <= D.blockBottomY) {
              g.y = D.blockBottomY; g.vy = 4
              const el = blockRefs.current[i]
              if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit', 'used') }
              sfx.bonk()
              setActivePanel(s.p); break
            }
          }
        }
        g.prevTop = g.y
        const hc = g.x + 44
        SECTS.forEach((s, i) => {
          const near = Math.abs(hc - (s.x + 35)) < 150
          blockRefs.current[i]?.classList.toggle('near', near)
          stationRefs.current[i]?.classList.toggle('near', near)
        })
        coinsRef.current.forEach((c, i) => {
          if (!c.got && g.x < c.x + 24 && g.x + 88 > c.x && g.y < c.y + 24 && g.y + 112 > c.y) { c.got = true; collectCoin(i) }
        })
        if (heroRef.current) { heroRef.current.classList.toggle('run', vx !== 0 && g.onGround); heroRef.current.style.left = g.x + 'px'; heroRef.current.style.top = g.y + 'px' }
        if (flipRef.current) flipRef.current.style.transform = `scaleX(${g.facing})`
        const cam = clamp(g.x + 44 - window.innerWidth / 2, 0, Math.max(0, WORLD_W - window.innerWidth))
        if (stageRef.current) stageRef.current.style.transform = `translateX(${-cam}px)`
        if (hillsRef.current) hillsRef.current.style.transform = `translateX(${cam * 0.55}px)`
        if (cloudsRef.current) cloudsRef.current.style.transform = `translateX(${cam * 0.72}px)`
        if (g.x + 44 >= FLAG_X) doFinish()
      }
      // eyes
      const now = Date.now()
      let tx: number, ty: number
      if (now - mouseRef.current.t > 2600) { tx = g.facing * 0.6; ty = 0 }
      else if (headRef.current) {
        const r = headRef.current.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
        const dx = mouseRef.current.x - cx, dy = mouseRef.current.y - cy, dd = Math.max(Math.hypot(dx, dy), 1)
        tx = clamp((dx / (dd * 0.5 + 150)) * 3, -1, 1) * g.facing; ty = clamp((dy / (dd * 0.5 + 150)) * 3, -1, 1)
      } else { tx = 0; ty = 0 }
      px = lerp(px, tx * 6, 0.12); py = lerp(py, ty * 6, 0.12)
      pupilRefs.current.forEach((pp) => pp?.setAttribute('transform', `translate(${px.toFixed(2)},${py.toFixed(2)})`))
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); clearTimeout(hintTimer); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('mousemove', onMouse) }
  }, [])

  const confetti = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ left: Math.random() * 100, bg: ['#8B5CF6', '#22D3EE', '#FB7BB5', '#FFC46B'][i % 4], dur: 2 + Math.random() * 2, delay: Math.random() * 0.6 })), [])
  const press = (side: 'l' | 'r', v: boolean) => () => { keysRef.current[side] = v; setHintHidden(true) }

  return (
    <>
      <div className="hud">
        <div className="brand">{PROFILE.name}</div>
        <div className="menuwrap">
          <button className="menubtn" onClick={() => { const m = !muted; setMuted(m); sfx.setMuted(m) }} aria-label={muted ? 'Unmute' : 'Mute'} title={muted ? 'Unmute' : 'Mute'}>{muted ? '\u{1F507}' : '\u{1F50A}'}</button>
          <button className="menubtn" onClick={() => setMenuOpen((o) => !o)}>&#9776; Sections</button>
          {menuOpen && <div className="menulist">{SECTS.map((s) => <button key={s.p} onClick={() => { setMenuOpen(false); setActivePanel(s.p) }}>{s.label}</button>)}</div>}
        </div>
      </div>
      <div className="coinhud" ref={coinhudRef}>&#9673; {coins}</div>

      <div id="game">
        <div className="sky" />
        <div id="stage" ref={stageRef}>
          <div className="players hills" ref={hillsRef}>
            {HILLS.map((h, i) => (
              <div key={'h' + i} className="hill" style={{ left: h.x, width: h.w, height: h.h, background: h.c }} />
            ))}
          </div>
          <div className="players clouds" ref={cloudsRef}>
            {CLOUDS.map((c, i) => (
              <div key={'cl' + i} className="cloud" style={{ left: c.x, top: c.y, width: c.w, height: c.h }} />
            ))}
          </div>
          {SECTS.map((s, i) => (
            <div key={'st' + i}>
              <div className="station" ref={(el) => (stationRefs.current[i] = el)} style={{ left: s.x + 35 - 88, ['--hue' as any]: s.hue }} onClick={() => setActivePanel(s.p)}>
                <span className="senter">&#9650; jump!</span><span className="sicon">{s.icon}</span><span className="sname">{s.label}</span>
              </div>
              <div className="block" ref={(el) => (blockRefs.current[i] = el)} style={{ left: s.x, top: dims.blockTopY, ['--hue' as any]: s.hue }} onClick={() => setActivePanel(s.p)}><span className="q">?</span></div>
            </div>
          ))}
          {coinXs.map((cx, i) => <div key={'c' + i} className={'coin' + (collected[i] ? ' got' : '')} style={{ left: cx, top: dims.coinY }} />)}
          <div className="pole" ref={poleRef} style={{ left: FLAG_X }}><div className="knob" /><div className="flag" /><div className="base" /></div>
          <div className="finishsign" style={{ left: FLAG_X }}>Finish</div>
          <div id="hero" ref={heroRef} style={{ left: 100, top: dims.floorTop }}><div className="flip" ref={flipRef}><Robot headRef={headRef} pupilRefs={pupilRefs} /></div></div>
        </div>
        <div className="ground" />
      </div>

      {!hintHidden && <div className="hint"><b>&larr; &rarr;</b> run &middot; <b>&uarr; / space</b> jump &amp; hit the <b>?</b> box &middot; grab coins</div>}
      <div className="pad l"><button onPointerDown={press('l', true)} onPointerUp={press('l', false)} onPointerLeave={press('l', false)}>&#9664;</button></div>
      <div className="pad r"><button onPointerDown={() => { jump(); setHintHidden(true) }}>&#9650;</button><button onPointerDown={press('r', true)} onPointerUp={press('r', false)} onPointerLeave={press('r', false)}>&#9654;</button></div>

      {activePanel && (
        <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) setActivePanel(null) }}>
          <div className="sheet">
            <button className="close" onClick={() => setActivePanel(null)}>&times;</button>
            {activePanel === 'about' && <AboutPanel />}
            {activePanel === 'work' && <WorkPanel />}
            {activePanel === 'projects' && <ProjectsPanel onZoom={setLb} />}
            {activePanel === 'education' && <EducationPanel />}
            {activePanel === 'contact' && <ContactPanel />}
          </div>
        </div>
      )}

      {lb && <div className="lb" onClick={() => setLb(null)}><img src={lb} alt="enlarged" /></div>}

      {finished && (
        <div className="finish">
          {confetti.map((c, i) => <div key={i} className="confetti" style={{ left: c.left + 'vw', background: c.bg, animationDuration: c.dur + 's', animationDelay: c.delay + 's' }} />)}
          <div className="fcard">
            <div className="flagemoji">&#127937;</div>
            <h2>Level complete!</h2>
            <p>Thanks for exploring my portfolio.</p>
            <div className="coinsum">&#9673; coins collected: {coins}</div>
            <div className="links" style={{ justifyContent: 'center' }}>
              <button className="btn primary" onClick={() => { setFinished(false); setActivePanel('contact') }}>Contact me</button>
              <a className="btn" href={PROFILE.resume} target="_blank" rel="noreferrer">Resume</a>
              <button className="btn" onClick={() => window.location.reload()}>Play again</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
