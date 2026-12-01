import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { live, joinUrl } from './live.js';
import { motion, AnimatePresence, LayoutGroup, Reorder, MotionConfig, animate, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import * as D from './data.js';

const LET = ['A', 'B', 'C', 'D'];
const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
async function toggleFull(onFail) {
  const d = document.documentElement;
  try {
    if (fsEl()) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = d.requestFullscreen || d.webkitRequestFullscreen;
    if (!req) throw new Error('no');
    await req.call(d, { navigationUI: 'hide' });
  } catch (e) { onFail && onFail(); }
}
function useFull() {
  const [on, setOn] = useState(!!fsEl());
  useEffect(() => { const f = () => setOn(!!fsEl()); document.addEventListener('fullscreenchange', f); document.addEventListener('webkitfullscreenchange', f); return () => { document.removeEventListener('fullscreenchange', f); document.removeEventListener('webkitfullscreenchange', f); }; }, []);
  return on;
}
function FullHint({ show, onClose }) {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return <AnimatePresence>{show && <motion.div className="fsHint" role="alert" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
    <p><b>Este navegador no permite la pantalla completa desde la página.</b> {ios ? 'En iPhone o iPad: toca Compartir y luego «Agregar a inicio»; al abrirla desde el ícono se ve en pantalla completa.' : 'Presiona F11 en Windows, o Control + Comando + F en Mac. Si la página está dentro de Claude, ábrela en una pestaña propia.'}</p>
    <button onClick={onClose}>Entendido</button></motion.div>}</AnimatePresence>;
}
const Ctx = createContext(null);
const useGame = () => useContext(Ctx);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const spring = { type: 'spring', stiffness: 420, damping: 30 };
const party = (n = 120) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; try { confetti({ particleCount: n, spread: 85, origin: { y: .7 }, colors: ['#7C3AED', '#C4F82A', '#a78bfa', '#111827'] }); } catch (e) { } };
const chime = () => { try { const A = new (window.AudioContext || window.webkitAudioContext)(); [660, 880, 1320].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.connect(g); g.connect(A.destination); const t = A.currentTime + i * .12; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.start(t); o.stop(t + .4); }); } catch (e) { } };

/* ---------- piezas comunes ---------- */
function Book({ children, light }) { return <span className={'book' + (light ? ' bookLight' : '')}>{children}</span>; }
function Steps() { return <div className="steps"><span>Aprendo</span><span>Veo</span><span>Practico</span></div>; }
function Src({ k }) { const s = D.src[k]; if (!s) return null; return <a className="src" href={s[1]} target="_blank" rel="noopener noreferrer">Fuente: {s[0]}</a>; }
function Guide({ g }) {
  const { teacher } = useGame(); const G = D.guides[g];
  if (!teacher || !G) return null;
  return <motion.details className="guideBox" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} open>
    <summary><span className="gLock" aria-hidden="true">●</span> Guía docente · {G.t} min sugeridos</summary>
    <p><b>Objetivo:</b> {G.obj}</p>
    {G.how.length > 0 && <><p className="gk">Cómo facilitar</p><ol>{G.how.map((h, i) => <li key={i}>{h}</li>)}</ol></>}
    {G.disc.map((d, i) => <div key={i} className="gq"><p><b>Pregunta para discusión:</b> {d}</p><p><b>Respuesta esperada:</b> {G.ans[i]}</p></div>)}
  </motion.details>;
}
function Module({ id, n, title, book, tone, children }) {
  return <section id={id} className={'band mod ' + (tone || '')}><div className="wrap">
    <div className="modHead"><div><p className="modNum">Módulo {n}</p><h2>{title}</h2></div><Steps /></div>
    {book && <Book>{book}</Book>}
    <Guide g={id} />
    {children}
  </div></section>;
}
function Game({ title, hint, children }) {
  return <motion.div className="game block" whileHover={{ y: -2 }} transition={spring}>
    <h3><span className="gIcon" aria-hidden="true" />{title}</h3>{hint && <p className="small mt">{hint}</p>}{children}
  </motion.div>;
}
function Flip({ front, back, h = 170 }) {
  const [o, setO] = useState(false);
  return <button className="flip" style={{ height: h }} onClick={() => setO(!o)} aria-label={front + ': ' + back} aria-pressed={o}>
    <motion.span className="fIn" animate={{ rotateY: o ? 180 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
      <span className="f">{front}</span><span className="b">{back}</span>
    </motion.span>
  </button>;
}
function Tabs({ items, value, onChange, id }) {
  return <div className="tabs" role="tablist">{items.map((t, i) =>
    <button key={i} role="tab" aria-selected={value === i} className={value === i ? 'tab on' : 'tab'} onClick={() => onChange(i)}>
      {value === i && <motion.span layoutId={'pill-' + id} className="pill" transition={spring} />}<span className="tt">{t}</span>
    </button>)}</div>;
}

/* ---------- opción múltiple ---------- */
function MCQ({ items, mod, pts = 10, cols, livePrefix }) {
  const { addXp, finish } = useGame();
  const [ans, setAns] = useState({});
  const pick = (i, j) => {
    if (i in ans) return;
    const nx = { ...ans, [i]: j }; setAns(nx);
    if (j === items[i].c) addXp(pts);
    if (Object.keys(nx).length === items.length) { finish(mod); if (items.every((it, k) => nx[k] === it.c)) party(); }
  };
  return <div className={cols ? 'grid2 mt' : 'mcqList mt'}>{items.map((it, i) => {
    const a = ans[i];
    return <motion.div key={i} className="card bgw" layout>
      <p style={{ fontWeight: 600 }}>{it.q}</p>
      <div className="opts">{it.o.map((o, j) => {
        const cls = a === undefined ? '' : j === it.c ? 'ok' : j === a ? 'no' : 'dim';
        return <motion.button key={j} className={cls} disabled={a !== undefined} onClick={() => pick(i, j)} whileTap={{ scale: .97 }}
          animate={cls === 'no' ? { x: [0, -8, 8, -5, 5, 0] } : cls === 'ok' ? { scale: [1, 1.04, 1] } : {}} transition={{ duration: .4 }}><span className="lt">{LET[j]}</span>{o}</motion.button>;
      })}</div>
      <AnimatePresence>{a !== undefined && <motion.p className="fb" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        {a === it.c ? 'Correcto. ' : 'Revisa: '}{it.f}</motion.p>}</AnimatePresence>
      {livePrefix && <LiveBar qKey={livePrefix + '-' + i} n={it.o.length} correct={it.c} />}
    </motion.div>;
  })}</div>;
}

/* ---------- juego de clasificar con arrastre ---------- */
function SortGame({ id, bins, items, pts, mod }) {
  const { addXp, finish } = useGame();
  const init = useMemo(() => shuffle(items.map((it, i) => i)), [items]);
  const [place, setPlace] = useState(() => Object.fromEntries(items.map((_, i) => [i, null])));
  const [order] = useState(init);
  const [sel, setSel] = useState(null);
  const [checked, setChecked] = useState(false);
  const [msg, setMsg] = useState('');
  const scored = useRef(false);
  const move = (i, k) => { setPlace(p => ({ ...p, [i]: k })); setChecked(false); setSel(null); };
  const drop = (i, e, info) => {
    const x = e && e.clientX !== undefined ? e.clientX : info.point.x - window.scrollX;
    const y = e && e.clientY !== undefined ? e.clientY : info.point.y - window.scrollY;
    const el = document.elementsFromPoint(x, y).find(n => n.dataset && n.dataset.drop && n.dataset.game === id);
    if (el) move(i, el.dataset.drop === 'pool' ? null : el.dataset.drop);
  };
  const check = () => {
    const left = items.filter((_, i) => place[i] === null).length;
    const ok = items.filter((it, i) => place[i] === it[1]).length;
    setChecked(true);
    if (left) setMsg(`${ok} correctas. Aún quedan ${left} fichas por ubicar.`);
    else if (ok === items.length) { setMsg('¡Excelente! Todo bien clasificado.'); finish(mod); party(); if (!scored.current) { scored.current = true; addXp(pts); } }
    else setMsg(`${ok} de ${items.length} correctas. Mueve las rojas y vuelve a comprobar.`);
  };
  const reset = () => { setPlace(Object.fromEntries(items.map((_, i) => [i, null]))); setChecked(false); setMsg(''); setSel(null); };
  const chip = i => {
    const st = checked && place[i] !== null ? (place[i] === items[i][1] ? ' good' : ' wrong') : '';
    return <motion.button key={i} layoutId={id + '-' + i} layout className={'chip' + (sel === i ? ' sel' : '') + st}
      drag dragSnapToOrigin dragElastic={0.9} whileDrag={{ scale: 1.08, zIndex: 50, boxShadow: '0 12px 0 rgba(17,24,39,.25)' }}
      onDragEnd={(e, info) => drop(i, e, info)} onClick={() => setSel(sel === i ? null : i)} transition={spring}>{items[i][0]}</motion.button>;
  };
  return <LayoutGroup id={id}>
    <div className="pool" data-drop="pool" data-game={id} onClick={e => { if (sel !== null && e.target === e.currentTarget) move(sel, null); }}>
      {order.filter(i => place[i] === null).map(chip)}
      {order.every(i => place[i] !== null) && <span className="small">Todas las fichas están ubicadas.</span>}
    </div>
    <div className="bins">{bins.map(([k, label]) =>
      <motion.div key={k} className={'bin' + (sel !== null ? ' ready' : '')} data-drop={k} data-game={id} onClick={() => { if (sel !== null) move(sel, k); }} whileHover={{ scale: sel !== null ? 1.02 : 1 }}>
        <h4 data-drop={k} data-game={id}>{label}</h4>
        <div className="binIn" data-drop={k} data-game={id}>{order.filter(i => place[i] === k).map(chip)}</div>
      </motion.div>)}</div>
    <div className="row mt"><button className="dark" onClick={check}>Comprobar</button><button onClick={reset}>Reiniciar</button></div>
    <AnimatePresence mode="wait">{msg && <motion.p key={msg} className="fb" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{msg}</motion.p>}</AnimatePresence>
  </LayoutGroup>;
}

/* ---------- ruleta ---------- */
const segCol = [['#7C3AED', '#ffffff'], ['#C4F82A', '#111827'], ['#111827', '#ffffff'], ['#ede4fd', '#2e1065'], ['#a78bfa', '#111827'], ['#ffffff', '#111827']];
function Wheel() {
  const [active, setActive] = useState(D.people);
  const [current, setCurrent] = useState(null);
  const [q, setQ] = useState('Presiona GIRAR. La pregunta no es de la materia: es para conocernos mejor.');
  const [spinning, setSpinning] = useState(false);
  const [remove, setRemove] = useState(true);
  const rot = useMotionValue(0);
  const cv = useRef(null);
  const lastQ = useRef(-1);
  const resRef = useRef(null);
  const reduce = useReducedMotion();
  const draw = useCallback(() => {
    const c = cv.current; if (!c) return; const S = c.clientWidth; if (!S) return;
    const d = window.devicePixelRatio || 1; c.width = S * d; c.height = S * d;
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); const r = S / 2, n = active.length; x.clearRect(0, 0, S, S);
    if (!n) { x.fillStyle = '#ede4fd'; x.beginPath(); x.arc(r, r, r, 0, 7); x.fill(); return; }
    const seg = 2 * Math.PI / n, fs = S < 420 ? 10.5 : S < 500 ? 12 : 13.5, c0 = n % 6 === 1 ? 5 : 6;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i * seg, col = segCol[i % c0];
      x.beginPath(); x.moveTo(r, r); x.arc(r, r, r, a0, a0 + seg); x.closePath(); x.fillStyle = col[0]; x.fill(); x.strokeStyle = 'rgba(17,24,39,.35)'; x.lineWidth = 1; x.stroke();
      x.save(); x.translate(r, r); x.rotate(a0 + seg / 2); x.fillStyle = col[1]; x.font = `600 ${fs}px 'Schibsted Grotesk',Arial,sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(active[i][0], r - 14, 0); x.restore();
    }
  }, [active]);
  useEffect(() => { draw(); const ro = new ResizeObserver(draw); ro.observe(cv.current); if (document.fonts) document.fonts.ready.then(draw); return () => ro.disconnect(); }, [draw]);
  const pickQ = () => { let k; do { k = Math.floor(Math.random() * D.ice.length); } while (k === lastQ.current); lastQ.current = k; return D.ice[k]; };
  const spin = () => {
    if (spinning) return;
    let list = active;
    if (current && remove) { list = active.filter(p => p !== current); setActive(list); rot.set(0); setCurrent(null); }
    if (!list.length) { setCurrent(['', 'Ya participaron todas las personas']); setQ('Usa «Restablecer» para empezar otra ronda.'); return; }
    const n = list.length, seg = 360 / n, i = Math.floor(Math.random() * n);
    const cur = rot.get(), target = -((i + .5) * seg) + (Math.random() - .5) * seg * .6;
    const end = cur + 360 * 6 + ((((target - cur) % 360) + 360) % 360);
    setSpinning(true); setCurrent(null); setQ('¿A quién le tocará?');
    animate(rot, end, { duration: reduce ? .01 : 5.5, ease: [0.12, 0.75, 0.1, 1], onComplete: () => { setSpinning(false); setCurrent(list[i]); setQ(pickQ()); chime(); party(150); if (window.innerWidth < 820 && resRef.current) resRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
  };
  const resetAll = () => { if (spinning) return; setActive(D.people); setCurrent(null); rot.set(0); setQ('Presiona GIRAR.'); };
  return <div className="wheelZone">
    <div className="wheelBox">
      <motion.div className="pointer" aria-hidden="true" animate={spinning ? { rotate: [0, -14, 0] } : { rotate: 0 }} transition={spinning ? { repeat: Infinity, duration: .18 } : {}} />
      <motion.canvas ref={cv} id="wheel" style={{ rotate: rot }} role="img" aria-label="Ruleta con los nombres del grupo" />
      <motion.button id="spin" onClick={spin} whileHover={{ scale: 1.08 }} whileTap={{ scale: .92 }} disabled={spinning}>GIRAR</motion.button>
    </div>
    <div className="result" aria-live="polite" ref={resRef}>
      <p className="small">Ruleta rompehielos · {active.length} de {D.people.length} personas en la ruleta</p>
      <AnimatePresence mode="wait">
        <motion.p key={current ? current[1] : spinning ? 'spin' : 'idle'} className="who" initial={{ opacity: 0, y: 20, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
          {current ? current[1] : spinning ? 'Girando…' : '¿A quién le tocará?'}
        </motion.p>
      </AnimatePresence>
      <AnimatePresence mode="wait"><motion.p key={q} className="q" initial={{ opacity: 0, rotateX: -60 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0 }}>{q}</motion.p></AnimatePresence>
      <div className="row mt2"><button onClick={() => current && current[0] && setQ(pickQ())}>Otra pregunta</button><button className="dark" onClick={spin} disabled={spinning}>Girar de nuevo</button></div>
      <label className="check mt"><input type="checkbox" checked={remove} onChange={e => setRemove(e.target.checked)} /> Retirar de la ruleta a quien ya participó</label>
      <button onClick={resetAll} className="thin mt">Restablecer los 29 nombres</button>
    </div>
  </div>;
}

/* ---------- barra superior ---------- */
function TopBar() {
  const { teams, active, setTeacher, teacher, openCard } = useGame();
  const t = teams[active] || { name: '', pts: 0 };
  const { askFull } = useGame(); const isFull = useFull();
  return <div className="top"><div className="in">
    <div className="tools">
      <motion.a href="#marcador" key={t.pts + '-' + active} className="xp" initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} title="Equipo que juega ahora">★ {t.name}: {t.pts}</motion.a>
      <button className="tb" onClick={openCard}>Tarjeta</button>
      <button className={'tb' + (teacher ? ' on' : '')} onClick={() => setTeacher(!teacher)} aria-pressed={teacher}>{teacher ? 'Docente ✓' : 'Docente'}</button>
      <button className={'tb fsBtn' + (isFull ? ' on' : '')} onClick={askFull} aria-pressed={isFull} title="Pantalla completa (tecla F)"><span className="fsIco" aria-hidden="true" />{isFull ? 'Salir' : 'Pantalla completa'}</button>
    </div>
    <nav className="scroll" aria-label="Módulos"><a href="#ruleta">Ruleta</a><a href="#marcador">Marcador</a><a href="#sala">Sala en vivo</a><a href="#ruta">Ruta</a>{D.mods.map(m => <a key={m[0]} href={'#' + m[0]}>{m[1]}</a>)}<a href="#eval">Evaluación</a><a href="#fuentes">Fuentes</a></nav>
  </div></div>;
}

/* ---------- marcador por equipos ---------- */
const teamCols = ['#7C3AED', '#C4F82A', '#111827', '#a78bfa', '#f472b6', '#38bdf8'];
function Scoreboard() {
  const { teams, setTeams, active, setActive } = useGame();
  const [pick, setPick] = useState(false);
  const [zero, setZero] = useState(false);
  const max = Math.max(10, ...teams.map(t => t.pts));
  const setN = n => { const nt = Array.from({ length: n }, (_, i) => teams[i] || { name: 'Equipo ' + (i + 1), pts: 0 }); setTeams(nt); if (active >= n) setActive(0); };
  const add = (i, d) => setTeams(teams.map((t, k) => k === i ? { ...t, pts: Math.max(0, t.pts + d) } : t));
  const rename = (i, v) => setTeams(teams.map((t, k) => k === i ? { ...t, name: v.slice(0, 18) } : t));
  const random = () => { if (pick) return; setPick(true); let k = 0; const tm = setInterval(() => { setActive(Math.floor(Math.random() * teams.length)); if (++k > 14) { clearInterval(tm); setPick(false); party(60); } }, 90); };
  const order = teams.map((t, i) => i).sort((x, y) => teams[y].pts - teams[x].pts);
  return <section className="band" id="marcador"><div className="wrap">
    <h2>Marcador por equipos</h2>
    <p className="lead">Formen equipos. El equipo que juega acumula los puntos de los juegos de la página; también puedes sumar o restar a mano.</p>
    <div className="row mt2"><span className="small">Número de equipos:</span>{[2, 3, 4, 5, 6].map(n => <button key={n} className={'nBtn' + (teams.length === n ? ' on' : '')} onClick={() => setN(n)}>{n}</button>)}</div>
    <div className="row mt"><motion.button className="dark big2" onClick={random} whileTap={{ scale: .95 }}>{pick ? 'Eligiendo…' : '¿Qué equipo responde?'}</motion.button><button onClick={() => { if (!zero) { setZero(true); setTimeout(() => setZero(false), 3000); return; } setZero(false); setTeams(teams.map(t => ({ ...t, pts: 0 }))); }}>{zero ? '¿Seguro? Toca de nuevo' : 'Poner en cero'}</button></div>
    <LayoutGroup><div className="board mt2">{order.map((i, rank) => { const t = teams[i]; return <motion.div layout key={i} className={'team' + (i === active ? ' act' : '')} transition={spring} onClick={() => setActive(i)}>
      <span className="rank">{rank + 1}</span>
      <div className="tMid"><input aria-label={'Nombre del equipo ' + (i + 1)} value={t.name} onClick={e => e.stopPropagation()} onChange={e => rename(i, e.target.value)} />
        <div className="tBar"><motion.i style={{ background: teamCols[i] }} animate={{ width: (100 * t.pts / max) + '%' }} transition={spring} /></div>
        {i === active && <span className="playing">Juega ahora</span>}</div>
      <span className="tPts">{t.pts}</span>
      <div className="tBtns"><button onClick={e => { e.stopPropagation(); add(i, 10); }} aria-label="Sumar 10">+10</button><button onClick={e => { e.stopPropagation(); add(i, -10); }} aria-label="Restar 10">−10</button></div>
    </motion.div>; })}</div></LayoutGroup>
    <p className="small mt">Toca un equipo para que juegue. El marcador se guarda en este navegador.</p>
  </div></section>;
}

/* ---------- tarjeta de respuesta ---------- */
const cardCols = [['#7C3AED', '#fff'], ['#C4F82A', '#111827'], ['#111827', '#fff'], ['#f472b6', '#111827']];
function AnswerCard({ onClose }) {
  const [sel, setSel] = useState(null);
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  return <motion.div className="cardOv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Tarjeta de respuesta">
    <AnimatePresence mode="wait">{sel === null ? <motion.div key="pick" className="cardPick" initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .9, opacity: 0 }}>
      <p className="cardH">Elige tu respuesta y levanta el celular</p>
      <div className="cardGrid">{LET.map((l, i) => <motion.button key={l} style={{ background: cardCols[i][0], color: cardCols[i][1] }} onClick={() => setSel(i)} whileTap={{ scale: .92 }}>{l}</motion.button>)}</div>
      <div className="row" style={{ justifyContent: 'center' }}><button className="sel2" onClick={() => setSel(4)}>Sí</button><button className="sel2" onClick={() => setSel(5)}>No</button><button className="sel2" onClick={onClose}>Cerrar</button></div>
    </motion.div> : <motion.button key="show" className="cardBig" style={{ background: sel < 4 ? cardCols[sel][0] : sel === 4 ? '#C4F82A' : '#7C3AED', color: sel < 4 ? cardCols[sel][1] : sel === 4 ? '#111827' : '#fff' }} initial={{ scale: .6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} onClick={() => setSel(null)} aria-label="Cambiar respuesta">
      <span>{sel < 4 ? LET[sel] : sel === 4 ? 'SÍ' : 'NO'}</span><small>Toca para cambiar</small></motion.button>}</AnimatePresence>
  </motion.div>;
}

/* ---------- sala en vivo ---------- */
function LivePanel() {
  const { session, setSession } = useGame();
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [qr, setQr] = useState('');
  useEffect(() => { if (!session) { setQr(''); return; } QRCode.toDataURL(joinUrl(session.code), { width: 360, margin: 1, color: { dark: '#111827', light: '#ffffff' } }).then(setQr).catch(() => setQr('')); }, [session]);
  const create = async e => { e.preventDefault(); if (pin.length < 4) { setMsg('El PIN debe tener al menos 4 caracteres.'); return; } setBusy(true); setMsg('');
    try { const code = await live.create(pin); setSession({ code, pin }); setPin(''); } catch (err) { setMsg('No se pudo crear la sala. Revisa la conexión.'); } setBusy(false); };
  const copy = async () => { try { await navigator.clipboard.writeText(joinUrl(session.code)); setMsg('Enlace copiado.'); } catch (e) { setMsg('Copia el enlace manualmente.'); } };
  return <section className="band liveBand" id="sala"><div className="wrap">
    <h2>Sala en vivo</h2>
    <p className="lead">Los estudiantes responden desde su celular, sin crear cuenta. Tú ves los resultados al instante en esta pantalla.</p>
    {!session ? <form className="liveForm mt2" onSubmit={create}>
      <label>Crea un PIN docente (solo tú lo sabrás)<input id="pin" type="password" value={pin} onChange={e => setPin(e.target.value.slice(0, 20))} placeholder="Mínimo 4 caracteres" autoComplete="off" /></label>
      <button className="dark big2" disabled={busy}>{busy ? 'Creando…' : 'Abrir sala'}</button>
      <p className="small" aria-live="polite">{msg}</p>
    </form> : <div className="liveOn mt2">
      <motion.div className="qrBox" initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>{qr ? <img src={qr} alt={'Código QR para entrar a la sala ' + session.code} width="240" height="240" /> : <span className="small">Generando QR…</span>}</motion.div>
      <div>
        <p className="small">Código de la sala</p><p className="roomCode">{session.code}</p>
        <p className="mt">Pide que escaneen el QR o que entren a <b className="urlT">{joinUrl(session.code)}</b></p>
        {(location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)) && <p className="warnBox mt">Ojo: los celulares no pueden abrir «localhost» ni un archivo de tu computadora. Para que entren, abre esta página con la dirección de red que muestra la ventana negra al iniciar (por ejemplo http://192.168.1.20:5173), y el QR se actualizará solo. Tu computadora y los celulares deben estar en la misma red Wi-Fi.</p>}
        <div className="row mt"><button onClick={copy}>Copiar enlace</button><button className="thin" onClick={() => setSession(null)}>Cerrar sala en este equipo</button></div>
        <p className="small mt">Durante la clase, busca los botones «Enviar a los celulares» en el reto final, en el juego de síntomas y en los escenarios.</p>
        <p className="small" aria-live="polite">{msg}</p>
      </div>
    </div>}
  </div></section>;
}

function LiveBar({ qKey, n, correct }) {
  const { session } = useGame();
  const [on, setOn] = useState(false);
  const [res, setRes] = useState([]);
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (!session || !on) return; let alive = true; const tick = async () => { try { const r = await live.results(session.code, qKey); if (alive) setRes(r); } catch (e) { } }; tick(); const t = setInterval(tick, 2000); return () => { alive = false; clearInterval(t); }; }, [session, on, qKey]);
  if (!session) return null;
  const counts = Array.from({ length: n }, (_, i) => { const f = res.find(r => r.choice === i); return f ? Number(f.n) : 0; });
  const tot = counts.reduce((s, v) => s + v, 0);
  const send = async open => { setErr(''); try { const ok = await live.setQ(session.code, session.pin, qKey, open); if (!ok) { setErr('PIN o sala no válidos.'); return; } setOn(true); if (!open) setShow(true); else setShow(false); } catch (e) { setErr('Sin conexión.'); } };
  return <div className="liveBar">
    <div className="row"><button className="dark" onClick={() => send(true)}>Enviar a los celulares</button>{on && <button onClick={() => send(false)}>Cerrar y mostrar respuesta</button>}<span className="liveN"><motion.b key={tot} initial={{ scale: 1.4 }} animate={{ scale: 1 }}>{tot}</motion.b> respuestas</span></div>
    {on && <div className="tRows mt">{counts.map((v, i) => <div key={i} className="tRow"><span className="lt">{LET[i]}</span><div className="tTrack"><motion.i className={show && i === correct ? 'ok' : ''} animate={{ width: tot ? (100 * v / tot) + '%' : '0%' }} transition={spring} /></div><b>{v}{tot ? ` · ${Math.round(100 * v / tot)}%` : ''}</b></div>)}</div>}
    {err && <p className="small" role="alert">{err}</p>}
  </div>;
}

/* ---------- conteo del aula ---------- */
function Tally({ n, correct, reveal }) {
  const [c, setC] = useState(() => Array(n).fill(0));
  const tot = c.reduce((s, v) => s + v, 0);
  return <div className="tally"><p className="gk">Conteo del aula (cuántas tarjetas ves con cada letra)</p>
    <div className="tRows">{c.map((v, i) => <div key={i} className="tRow"><button onClick={() => setC(c.map((x, k) => k === i ? x + 1 : x))}>{LET[i]} +1</button>
      <div className="tTrack"><motion.i className={reveal && i === correct ? 'ok' : ''} animate={{ width: tot ? (100 * v / tot) + '%' : '0%' }} transition={spring} /></div><b>{v}{tot ? ` · ${Math.round(100 * v / tot)}%` : ''}</b></div>)}</div>
    <button className="thin mt" onClick={() => setC(Array(n).fill(0))}>Limpiar conteo</button></div>;
}

/* ---------- ruta ---------- */
function Route() {
  const { done } = useGame();
  return <ol className="route">{D.mods.map((m, i) =>
    <li key={m[0]}><a href={'#' + m[0]}>
      <motion.span className={'st' + (done[m[0]] ? ' done' : '')} whileHover={{ scale: 1.15, rotate: -6 }} animate={done[m[0]] ? { scale: [1, 1.3, 1] } : {}}>{done[m[0]] ? '✓' : i + 1}</motion.span>{m[1]}
    </a></li>)}</ol>;
}

/* ---------- ciclo en anillo ---------- */
function Cycle() {
  const [cur, setCur] = useState(0);
  const [tour, setTour] = useState(false);
  useEffect(() => { if (!tour) return; const t = setInterval(() => setCur(c => { if (c >= 5) { setTour(false); return c; } return c + 1; }), 2400); return () => clearInterval(t); }, [tour]);
  const pos = i => { const a = -Math.PI / 2 + i * Math.PI / 3; return { left: 50 + 40 * Math.cos(a) + '%', top: 50 + 40 * Math.sin(a) + '%' }; };
  const c = D.ciclo[cur];
  return <div className="cycWrap block">
    <div className="ring">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2 2.2" />
        <motion.circle cx="50" cy="50" r="40" fill="none" stroke="var(--em)" strokeWidth="2.6" strokeLinecap="round" transform="rotate(-90 50 50)" animate={{ pathLength: (cur + 1) / 6 }} transition={spring} /></svg>
      <div className="ringCenter"><p className="small">Investigación-acción</p><p className="bigNum">{cur + 1}<span>/6</span></p></div>
      {D.ciclo.map((s, i) => <motion.button key={i} className={'node' + (i === cur ? ' act' : '')} style={pos(i)} onClick={() => { setTour(false); setCur(i); }} whileHover={{ scale: 1.12 }} whileTap={{ scale: .95 }} aria-label={'Etapa ' + (i + 1) + ': ' + s[0]}>
        {i === cur && <motion.span layoutId="nodeGlow" className="glow" transition={spring} />}<span className="nn">{i + 1}</span>
      </motion.button>)}
    </div>
    <div>
      <AnimatePresence mode="wait"><motion.div key={cur} className="card bgw" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: .3 }}>
        <p className="kicker">Etapa {cur + 1} de 6</p><h3 className="h26">{c[0]}</h3><p className="mt">{c[1]}</p>
        <p className="kicker mt2">Pregunta clave</p><p>{c[2]}</p><p className="kicker mt2">Técnicas</p><p>{c[3]}</p>
      </motion.div></AnimatePresence>
      <div className="row mt"><button onClick={() => { setCur(Math.max(0, cur - 1)); setTour(false); }} disabled={cur === 0}>Anterior</button><button onClick={() => { setCur(Math.min(5, cur + 1)); setTour(false); }} disabled={cur === 5}>Siguiente</button><button className="dark" onClick={() => { if (!tour) setCur(0); setTour(!tour); }}>{tour ? 'Detener recorrido' : 'Recorrer el ciclo'}</button></div>
    </div>
  </div>;
}

function OrderGame() {
  const { addXp, finish } = useGame();
  const fresh = () => { let s; do { s = shuffle([0, 1, 2, 3, 4, 5]); } while (s.every((v, i) => v === i)); return s; };
  const [ord, setOrd] = useState(fresh);
  const [chk, setChk] = useState(false);
  const scored = useRef(false);
  const ok = ord.filter((v, i) => v === i).length;
  const mv = (k, d) => { const j = k + d; if (j < 0 || j > 5) return; const n = ord.slice(); [n[k], n[j]] = [n[j], n[k]]; setOrd(n); setChk(false); };
  const check = () => { setChk(true); if (ok === 6) { finish('m2'); party(); if (!scored.current) { scored.current = true; addXp(30); } } };
  return <Game title="Juego: ordena el ciclo" hint="Arrastra las etapas hacia arriba o abajo (o usa las flechas) hasta dejarlas en orden.">
    <Reorder.Group axis="y" values={ord} onReorder={v => { setOrd(v); setChk(false); }} className="reo">
      {ord.map((v, k) => <Reorder.Item key={v} value={v} className={'reoItem' + (chk ? (v === k ? ' good' : ' wrong') : '')} whileDrag={{ scale: 1.03, boxShadow: '0 10px 0 rgba(17,24,39,.2)' }}>
        <span className="grip" aria-hidden="true">⋮⋮</span><span style={{ flex: 1 }}>{D.ciclo[v][0]}</span>
        <button className="mini" onClick={() => mv(k, -1)} aria-label="Subir">↑</button><button className="mini" onClick={() => mv(k, 1)} aria-label="Bajar">↓</button>
      </Reorder.Item>)}
    </Reorder.Group>
    <div className="row mt"><button className="dark" onClick={check}>Comprobar</button><button onClick={() => { setOrd(fresh()); setChk(false); }}>Mezclar de nuevo</button></div>
    {chk && <motion.p className="fb" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{ok === 6 ? '¡Perfecto! El ciclo está completo.' : `${ok} de 6 en su lugar. Ajusta las rojas y vuelve a comprobar.`}</motion.p>}
  </Game>;
}

/* ---------- enfoques ---------- */
function Enfoques() {
  const [k, setK] = useState(0);
  const key = k ? 'dial' : 'diag';
  return <div className="block">
    <Tabs id="enf" items={['DO diagnóstico', 'DO dialógico']} value={k} onChange={setK} />
    <motion.div className={'card mt ' + (k ? 'pink' : 'bgw')} layout transition={spring}>
      <ul className="clean big">{D.enfoques[key].map((t, i) => <motion.li key={key + i} initial={{ opacity: 0, x: k ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .06 }}>{t}</motion.li>)}</ul>
    </motion.div>
  </div>;
}

/* ---------- apoyos pedagógicos ---------- */
function StepH({ n, children }) { return <div className="stepH"><span className="stepN">Paso {n}</span><h3>{children}</h3></div>; }
function Recap({ items }) {
  return <motion.div className="recap block" initial={{ opacity: .6 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
    <p className="recapT">Para recordar</p><ul>{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
  </motion.div>;
}
function Worked() {
  const steps = [
    ['Describe el síntoma sin culpar a nadie', 'En el centro de servicio al cliente de una transnacional, los casos pasan de un área a otra y nadie es responsable de cerrarlos. Los clientes esperan días.'],
    ['Hazte la pregunta de procesos humanos', '¿El problema está en cómo nos tratamos? Las personas se llevan bien entre sí: no es el origen principal.'],
    ['Hazte la pregunta tecnoestructural', '¿El problema está en cómo está organizado el trabajo? Sí: el proceso no asigna un responsable por caso y obliga a pasarlo entre áreas.'],
    ['Revisa las otras dos familias', 'Las metas y las recompensas existen y son claras (no es RR. HH.), y el rumbo de la empresa no está en duda (no es estratégica).'],
    ['Decide la familia y la intervención', 'Familia tecnoestructural: rediseñar el proceso para que un solo equipo sea dueño de cada caso de principio a fin, y medir el tiempo de cierre antes y después.']
  ];
  const [k, setK] = useState(0);
  return <div className="worked card bgw">
    <p className="kicker">Ejemplo resuelto · situación de ejemplo</p>
    <ol className="wSteps">{steps.slice(0, k + 1).map((s, i) => <motion.li key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .3 }} className={i === 4 ? 'final' : ''}>
      <b>{s[0]}</b><span>{s[1]}</span></motion.li>)}</ol>
    <div className="row mt">{k < steps.length - 1 ? <button className="dark" onClick={() => setK(k + 1)}>Siguiente paso ({k + 2} de {steps.length})</button> : <span className="small">Ahora te toca a ti en los juegos de abajo.</span>}{k > 0 && <button onClick={() => setK(0)}>Ver desde el inicio</button>}</div>
  </div>;
}

/* ---------- familias ---------- */
const ringOrder = [3, 1, 2, 0];
function FamRings({ i, setI }) {
  const R = [190, 146, 102, 58];
  const lab = ['Estratégicas', 'Tecnoestructurales', 'Adm. de RR. HH.', 'Procesos humanos'];
  return <svg viewBox="0 0 400 400" className="rings" role="group" aria-label="Diagrama de las cuatro familias">
    {ringOrder.map((fi, k) => { const f = D.fam[fi], on = i === fi; return <g key={fi} onClick={() => setI(fi)} style={{ cursor: 'pointer' }} role="button" tabIndex={0} aria-label={f.n} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(fi); } }}>
      <motion.circle cx="200" cy="200" r={R[k]} fill={f.col} stroke={on ? 'var(--yel)' : 'var(--bg)'} strokeWidth={on ? 7 : 3} animate={{ scale: on ? 1.025 : 1 }} style={{ transformOrigin: '200px 200px' }} transition={spring} />
      <text x="200" y={k === 3 ? 205 : 200 - R[k] + 27} textAnchor="middle" fill={f.ink} className="ringLab" style={{ fontWeight: on ? 800 : 600 }}>{lab[k]}</text>
    </g>; })}
  </svg>;
}
function Familias() {
  const [i, setI] = useState(0);
  const f = D.fam[i];
  return <div className="block">
    <StepH n={1}>Entiende la idea clave</StepH>
    <div className="famIntro card bgw">
      <p className="kicker">La idea clave</p>
      <p className="def" style={{ fontSize: 'clamp(20px,2.2vw,26px)' }}>Las cuatro familias se distinguen por <b>qué parte de la organización cambian</b>. Primero identifica dónde está el problema; luego eliges la familia.</p>
      <div className="famStrip mt">{D.fam.map((x, k) => <button key={k} className={'fs' + (i === k ? ' on' : '')} style={{ '--c': x.col, '--t': x.ink }} onClick={() => setI(k)}><b>{x.n}</b><span>cambia {x.short.toLowerCase()}</span></button>)}</div>
    </div>
    <StepH n={2}>Explora cada familia</StepH>
    <div className="famMain">
      <div className="ringBox"><FamRings i={i} setI={setI} /><p className="small" style={{ textAlign: 'center' }}>Esquema didáctico: del centro (personas) hacia afuera (organización y entorno). Toca un anillo.</p></div>
      <AnimatePresence mode="wait"><motion.div key={i} className="famCard" style={{ '--c': f.col, '--t': f.ink }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: .28 }}>
        <div className="famHead"><p className="small" style={{ color: 'inherit', opacity: .85 }}>Familia {i + 1} de 4 · Guízar, {f.b}</p><h3 className="h28">{f.n}</h3></div>
        <div className="famBody">
          <div className="fRow"><p className="kicker">¿Qué cambia?</p><p className="big1">{f.q}</p></div>
          <div className="fRow"><p className="kicker">¿Cuándo usarla? Síntomas típicos</p><div className="sym">{f.s.map((t, k) => <motion.span key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + k * .06 }}>{t}</motion.span>)}</div></div>
          <div className="fRow"><p className="kicker">Pregunta para diagnosticar</p><p className="guide">«{f.g}»</p></div>
          <div className="fRow"><p className="kicker">{f.exL}</p><p>{f.ex}</p></div>
          <div className="fRow ana"><p className="kicker">Si la organización fuera un equipo de fútbol…</p><p>{f.an}</p></div>
        </div>
      </motion.div></AnimatePresence>
    </div>
    <AnimatePresence mode="wait"><motion.div key={'c' + i} className="grid2 mt2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
      <div className="card bgw"><p className="kicker">De lo clásico a lo actual</p><div className="shift"><span className="old">{f.c}</span><span className="arrow">→</span><b>{f.a}</b></div></div>
      <div className="card pink"><span className="tag">Veo · caso real</span><h3 className="h26">{f.e}</h3><p className="mt">{f.x}</p><Src k={f.src} /></div>
    </motion.div></AnimatePresence>
    <div className="block"><StepH n={3}>Compara las cuatro de un vistazo</StepH>
      <div className="scroll"><table className="cmpT stack"><thead><tr><th>Familia</th><th>¿Qué cambia?</th><th>Pregunta para diagnosticar</th><th>En el fútbol sería…</th></tr></thead>
        <tbody>{D.fam.map((x, k) => <tr key={k} className={i === k ? 'hl' : ''} onClick={() => setI(k)}><td data-l="Familia"><span className="dot" style={{ background: x.col }} />{x.n}</td><td data-l="¿Qué cambia?">{x.short}</td><td data-l="Pregunta">{x.g}</td><td data-l="Fútbol">{x.an}</td></tr>)}</tbody></table></div>
      <div className="trap mt2"><p className="kicker">Error común: procesos humanos no es lo mismo que recursos humanos</p>
        <div className="grid2"><div><b>Procesos humanos</b><p>Trabaja la <u>interacción</u> entre personas: cómo se comunican, confían y deciden juntas.</p></div><div><b>Administración de recursos humanos</b><p>Trabaja los <u>sistemas formales</u> que la organización aplica a las personas: metas, evaluación, recompensas, carrera y bienestar.</p></div></div>
        <p className="small mt">Otro detalle del libro: Guízar ubica «sistemas abiertos y cultura corporativa» (cap. 14) dentro de la sección de recursos humanos, aunque otros autores la tratan como estratégica.</p></div>
    </div>
    <div className="block"><StepH n={4}>Mira cómo se razona: un ejemplo resuelto</StepH><Worked /></div>
    <div className="block"><StepH n={5}>Practica</StepH><p className="small">Primero diagnostica síntomas; después clasifica intervenciones. Cada juego suma puntos al grupo.</p></div>
  </div>;
}

/* ---------- temporizador ---------- */
function Timer() {
  const [pi, setPi] = useState(0), [left, setLeft] = useState(60), [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft(l => l - 1), 1000); return () => clearInterval(t); }, [run]);
  useEffect(() => { if (left > 0) return; chime(); if (pi < 3) { setPi(pi + 1); setLeft(D.phases[pi + 1][1]); } else { setRun(false); setLeft(0); } }, [left]);
  const go = i => { setPi(i); setLeft(D.phases[i][1]); };
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const frac = 1 - left / D.phases[pi][1];
  return <div className="grid2 mt2" style={{ alignItems: 'start' }}>
    <div className="card bgw timerCard">
      <p className="kicker">Dinámica 1-2-4-Todos (Liberating Structures)</p>
      <div className="tRing">
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" strokeWidth="7" /><motion.circle cx="50" cy="50" r="44" fill="none" stroke="var(--em)" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 50 50)" animate={{ pathLength: frac }} transition={{ duration: .5 }} /></svg>
        <div><p className="clock" role="timer">{fmt(left)}</p><p className="small">{pi === 3 && left === 0 ? 'Dinámica terminada' : `Fase ${pi + 1} · ${D.phases[pi][0]}`}</p></div>
      </div>
      <div className="row"><button className="dark" onClick={() => setRun(!run)}>{run ? 'Pausar' : 'Iniciar'}</button><button onClick={() => pi < 3 && go(pi + 1)}>Siguiente fase</button><button onClick={() => { setRun(false); go(0); }}>Reiniciar</button></div>
    </div>
    <ol className="phases">{D.phases.map((p, i) => <motion.li key={i} className={i === pi ? 'now' : ''} layout>
      {i === pi && <motion.span layoutId="phaseBg" className="phaseBg" transition={spring} />}
      <span className="pc"><b>{p[0]}</b><br /><span className="small" style={{ color: 'inherit' }}>{p[2]}</span></span><b className="pc">{fmt(p[1])}</b></motion.li>)}</ol>
  </div>;
}

/* ---------- caso ---------- */
function Caso() {
  const [rv, setRv] = useState(false);
  const items = [['Administración de recursos humanos:', ' en noviembre de 2013, aún antes de Nadella, eliminó el stack ranking: «no más curva» y más énfasis en el trabajo en equipo.'], ['Estratégica y cultural:', ' desde 2014, con Satya Nadella como CEO, impulsó la «mentalidad de crecimiento» (Carol Dweck): pasar de «saberlo todo» a «aprenderlo todo».'], ['Propósito:', ' en julio de 2015 presentó una nueva misión: empoderar a cada persona y organización del planeta para lograr más.'], ['Estrategia:', ' preparó a la empresa para un mundo de móvil y nube, con nuevas alianzas.']];
  return <div className="block">
    <h3 className="h28">Caso: Microsoft antes de 2014</h3>
    <p className="small mt">Caso real, resumido de información pública. Analícenlo en equipos con la dinámica 1-2-4-Todos antes de revelar qué hizo la empresa.</p>
    <div className="grid2 mt">
      <div className="card bgw"><p className="kicker">La situación</p><ul className="clean"><li>Un sistema de evaluación con curva forzada (<i>stack ranking</i>) obligaba a clasificar a una parte del equipo como bajo desempeño.</li><li>Competencia interna fuerte y divisiones en silos.</li><li>La empresa llegó tarde a la ola de los teléfonos inteligentes.</li></ul></div>
      <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Reto en equipos</p><ol className="clean"><li>Formulen dos hipótesis de diagnóstico.</li><li>Elijan una intervención de procesos humanos (Guízar, caps. 7-8) y una de recursos humanos o estratégica (caps. 11-15).</li><li>Definan dos indicadores para medir el impacto.</li></ol></div>
    </div>
    <Timer />
    <div className="row mt2"><motion.button className="dark" onClick={() => { setRv(!rv); if (!rv) party(60); }} whileTap={{ scale: .95 }}>{rv ? 'Ocultar lo que hizo Microsoft' : 'Revelar qué hizo Microsoft'}</motion.button></div>
    <AnimatePresence>{rv && <motion.div className="card bgw mt" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
      <p className="kicker">Lo que hizo la empresa</p>
      <ul className="clean">{items.map((it, i) => <motion.li key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 + i * .12 }}><b>{it[0]}</b>{it[1]}</motion.li>)}</ul>
      <p className="small mt">Para discutir: ¿qué coincidió con su análisis? ¿Qué faltó?</p><div className="srcs"><Src k="msRank" /><Src k="msMind" /></div>
    </motion.div>}</AnimatePresence>
  </div>;
}

/* ---------- lienzo práctico ---------- */
const canvasFields = [['org', 'Organización', 'Centro de servicios de una transnacional en Heredia'], ['sin', 'Síntoma observado', 'Dos equipos del mismo proceso se culpan por los atrasos en la atención al cliente.'], ['niv', 'Nivel', 'Intergrupal', ['Individuo', 'Equipo', 'Intergrupal', 'Organización']], ['fam', 'Familia (Guízar)', 'Procesos humanos', ['Procesos humanos', 'Tecnoestructurales', 'Administración de recursos humanos', 'Estratégicas']], ['int', 'Intervención propuesta', 'Taller de mapeo conjunto del proceso y acuerdos de trabajo entre equipos'], ['a', 'Indicador antes (línea base)', 'Tiempo promedio de resolución y encuesta de colaboración'], ['d', 'Indicador durante', 'Asistencia a sesiones y avance de acuerdos'], ['p', 'Indicador después', 'Variación del tiempo de resolución y de la encuesta']];
function Lienzo() {
  const [v, setV] = useState(() => Object.fromEntries(canvasFields.map(f => [f[0], f[2]])));
  const [msg, setMsg] = useState('');
  const copy = async () => { try { await navigator.clipboard.writeText(canvasFields.map(f => `${f[1]}: ${v[f[0]]}`).join('\n')); setMsg('Ficha copiada.'); } catch (e) { setMsg('No se pudo copiar; selecciónala manualmente.'); } };
  return <div className="block">
    <h3 className="h28">Práctica: diseña tu intervención</h3>
    <p className="small mt">Completa el lienzo con una organización real o imaginaria. La ficha se arma sola. Viene llena con un ejemplo para que veas cómo se usa.</p>
    <div className="grid2 mt">
      <form className="form" onSubmit={e => e.preventDefault()}>{canvasFields.map(f => <label key={f[0]}>{f[1]}
        {f[3] ? <select id={'c-' + f[0]} value={v[f[0]]} onChange={e => setV({ ...v, [f[0]]: e.target.value })}>{f[3].map(o => <option key={o}>{o}</option>)}</select>
          : <input id={'c-' + f[0]} value={v[f[0]]} onChange={e => setV({ ...v, [f[0]]: e.target.value })} />}</label>)}</form>
      <div><motion.div className="plan" layout>
        <p className="planK">Ficha de intervención</p>
        <AnimatePresence mode="wait"><motion.h3 key={v.int} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="h24">{v.int || 'Intervención por definir'}</motion.h3></AnimatePresence>
        <dl>{canvasFields.filter(f => f[0] !== 'int').map(f => <React.Fragment key={f[0]}><dt>{f[1]}</dt><dd>{v[f[0]] || '—'}</dd></React.Fragment>)}</dl>
      </motion.div><div className="row mt"><button onClick={copy}>Copiar ficha</button><span className="small" aria-live="polite">{msg}</span></div></div>
    </div>
  </div>;
}

/* ---------- reto final ---------- */
function Quiz() {
  const { addXp, finish, teacher, session } = useGame();
  const [qi, setQi] = useState(0), [score, setScore] = useState(0), [a, setA] = useState(null), [left, setLeft] = useState(20), [end, setEnd] = useState(false), [started, setStarted] = useState(false), [who, setWho] = useState('');
  const box = useRef(null);
  useEffect(() => { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) setStarted(true); }, { threshold: .35 }); io.observe(box.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!started || a !== null || end) return; const t = setInterval(() => setLeft(l => l - 1), 1000); return () => clearInterval(t); }, [started, a, end, qi]);
  useEffect(() => { if (left <= 0 && a === null) setA(-1); }, [left]);
  const q = D.quiz[qi];
  const answer = j => { if (a !== null) return; setA(j); if (j === q[2]) { setScore(s => s + 1); addXp(10); } };
  const next = () => { if (a === null) { setA(-1); return; } if (qi < D.quiz.length - 1) { setQi(qi + 1); setA(null); setLeft(20); setWho(''); } else { setEnd(true); finish('m8'); party(score >= 8 ? 250 : 110); } };
  const restart = () => { setQi(0); setScore(0); setA(null); setLeft(20); setEnd(false); setWho(''); };
  const pickWho = () => { let k = 0; const t = setInterval(() => { setWho(D.people[Math.floor(Math.random() * D.people.length)][1]); if (++k > 12) clearInterval(t); }, 70); };
  return <div className="game block" ref={box}><div className="quiz">
    <div>
      {end ? <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
        <p className="qText">Reto terminado: {score} de {D.quiz.length} aciertos.</p>
        <p className="fb">{score >= 8 ? '¡Nivel experto en intervenciones!' : score >= 5 ? '¡Buen trabajo! Repasen los módulos con fallos.' : 'Repasemos juntos los módulos y volvamos a intentarlo.'}</p>
      </motion.div> : <AnimatePresence mode="wait"><motion.div key={qi} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: .25 }}>
        <p className="small">Pregunta {qi + 1} de {D.quiz.length}</p>
        <p className="qText">{q[0]}</p>
        <div className="opts">{q[1].map((o, j) => { const cls = a === null ? '' : j === q[2] ? 'ok' : j === a ? 'no' : 'dim'; return <motion.button key={j} className={cls} disabled={a !== null} onClick={() => answer(j)} whileTap={{ scale: .97 }} animate={cls === 'no' ? { x: [0, -8, 8, -4, 4, 0] } : {}}><span className="lt">{LET[j]}</span>{o}</motion.button>; })}</div>
        {session ? <LiveBar key={'lq' + qi} qKey={'quiz-' + qi} n={q[1].length} correct={q[2]} /> : teacher && <Tally key={qi} n={q[1].length} correct={q[2]} reveal={a !== null} />}
        <p className="fb" aria-live="polite">{a === null ? '' : a === q[2] ? '¡Correcto!' : a === -1 ? 'Se acabó el tiempo.' : 'No es correcto.'}</p>
      </motion.div></AnimatePresence>}
      <div className="row mt">{!end && <button className="dark" onClick={next}>{a === null ? 'Mostrar respuesta' : qi === D.quiz.length - 1 ? 'Ver resultado' : 'Siguiente'}</button>}<button onClick={pickWho}>¿Quién responde?</button>
        <AnimatePresence mode="wait">{who && <motion.span key={who} className="whoPick" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{who}</motion.span>}</AnimatePresence></div>
    </div>
    <div className="side">
      <div className="tRing small2"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--line)" strokeWidth="9" /><motion.circle cx="50" cy="50" r="42" fill="none" stroke={left <= 5 ? '#e0115f' : 'var(--em)'} strokeWidth="9" strokeLinecap="round" transform="rotate(-90 50 50)" animate={{ pathLength: left / 20 }} transition={{ duration: .4 }} /></svg><p className="secs">{left}</p></div>
      <p className="small mt">Aciertos</p><AnimatePresence mode="wait"><motion.p key={score} className="score" initial={{ scale: 1.6, color: '#7C3AED' }} animate={{ scale: 1, color: 'var(--ink)' }}>{score}</motion.p></AnimatePresence>
      <button onClick={restart} className="mt">Reiniciar reto</button>
    </div>
  </div></div>;
}

function Exit() {
  const { session } = useGame();
  const [list, setList] = useState(null);
  const load = async () => { try { setList(await live.exits(session.code, session.pin)); } catch (e) { setList([]); } };
  const [t, setT] = useState(''), [m, setM] = useState('');
  const copy = async () => { if (!t.trim()) { setM('Escribe una respuesta primero.'); return; } try { await navigator.clipboard.writeText(t); setM('Copiada.'); } catch (e) { setM('No se pudo copiar; selecciónala manualmente.'); } };
  return <div className="card pink"><label htmlFor="exit"><h3>Pregunta de salida</h3></label><p className="small mt">¿Qué intervención aplicarías mañana en tu lugar de trabajo?</p>
    <textarea id="exit" value={t} onChange={e => setT(e.target.value)} placeholder="Escribe tu respuesta en una o dos frases" /><div className="row mt"><button onClick={copy}>Copiar respuesta</button><span className="small" aria-live="polite">{m}</span></div>
    {session && <div className="mt"><button className="dark" onClick={load}>Ver respuestas enviadas desde los celulares</button>
      {list && <ul className="exitList mt">{list.length === 0 ? <li>Aún no hay respuestas.</li> : list.map((x, i) => <motion.li key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .03 }}>{x.team && <b>{x.team}: </b>}{x.body}</motion.li>)}</ul>}</div>}</div>;
}

/* ---------- caso Intel ---------- */
function Intel() {
  return <div className="block">
    <h3 className="h28">Caso costarricense: Intel en Belén de Heredia</h3>
    <p className="small mt">Caso real, con hechos tomados de prensa nacional e internacional. Tema sensible: hubo pérdida de empleos; discútanlo con respeto.</p>
    <ol className="tl mt">{D.intel.map((e, i) => <motion.li key={i} initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }}>
      <span className="tlY">{e[0]}</span><div><p>{e[1]}</p><Src k={e[2]} /></div></motion.li>)}</ol>
    <div className="grid2 mt">
      <div className="card bgw"><p className="kicker">Preguntas para el equipo</p><ol className="clean"><li>¿A qué familia de Guízar corresponde la decisión de trasladar la operación? ¿Por qué?</li><li>¿Qué intervenciones de procesos humanos y de recursos humanos acompañarían a quienes se quedan en ingeniería y servicios?</li><li>¿Qué indicadores usarían para saber si el cambio se está gestionando bien con las personas?</li></ol></div>
      <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Pista</p><p>Separen dos cosas: la <b>decisión</b> (qué hace la empresa frente a su entorno) y el <b>acompañamiento</b> (cómo se gestiona el cambio con las personas). Cada una pide una familia distinta.</p></div>
    </div>
  </div>;
}

/* ---------- rúbrica ---------- */
function Rubrica() {
  const [sc, setSc] = useState(() => Array(D.rubric.length).fill(null));
  const tot = sc.reduce((s, v) => s + (v || 0), 0), max = D.rubric.length * 4, full = sc.every(v => v !== null);
  return <div className="block">
    <h3 className="h28">Rúbrica para evaluar el lienzo</h3>
    <p className="small mt">Toca el nivel que alcanzó el equipo en cada criterio. La nota se calcula sola sobre 100.</p>
    <div className="rub mt">{D.rubric.map((r, i) => <div key={i} className="rubRow">
      <p className="rubC">{r[0]}</p>
      <div className="rubLv">{D.levels.map((l, k) => <button key={k} className={'lv' + (sc[i] === l[1] ? ' on' : '')} onClick={() => setSc(sc.map((v, j) => j === i ? l[1] : v))} aria-pressed={sc[i] === l[1]}>
        <b>{l[0]} · {l[1]}</b><span>{r[1][k]}</span></button>)}</div>
    </div>)}</div>
    <div className="rubTot"><span>Puntaje: <b>{tot} / {max}</b></span><motion.span key={tot} className="nota" initial={{ scale: 1.3 }} animate={{ scale: 1 }}>Nota: {full ? Math.round(100 * tot / max) : '—'}</motion.span><button onClick={() => setSc(Array(D.rubric.length).fill(null))}>Limpiar</button></div>
  </div>;
}

/* ---------- evaluación ---------- */
function Evaluacion() {
  const { teacher } = useGame();
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');
  const text = () => 'Prueba corta · Intervenciones en Desarrollo Organizacional\nNombre: ____________________\n\n' + D.test.map((t, i) => `${i + 1}. ${t.q}` + (t.t === 'mc' ? '\n' + t.o.map((o, j) => `   ${LET[j]}) ${o}`).join('\n') : '\n   ______________________________________\n   ______________________________________')).join('\n\n');
  const copy = async () => { try { await navigator.clipboard.writeText(text()); setMsg('Prueba copiada: pégala en un documento para imprimir.'); } catch (e) { setMsg('No se pudo copiar.'); } };
  return <section className="band mod tint" id="eval"><div className="wrap">
    <div className="modHead"><div><p className="modNum">Cierre</p><h2>Evaluación: prueba corta con casos</h2></div></div>
    <Guide g="eval" />
    <p className="lead">Ocho preguntas basadas en casos. El solucionario solo se puede mostrar en modo docente.</p>
    <div className="row mt"><button onClick={copy}>Copiar la prueba para imprimir</button>{teacher && <button className="dark" onClick={() => setShow(!show)}>{show ? 'Ocultar solucionario' : 'Mostrar solucionario'}</button>}<span className="small" aria-live="polite">{msg}</span></div>
    <ol className="testL mt2">{D.test.map((t, i) => <li key={i} className="card bgw">
      <p style={{ fontWeight: 600 }}>{t.q}</p>
      {t.t === 'mc' ? <ul className="tOpts">{t.o.map((o, j) => <li key={j} className={show && j === t.c ? 'ok' : ''}><span className="lt">{LET[j]}</span>{o}</li>)}</ul> : <div className="lines" aria-hidden="true" />}
      <AnimatePresence>{show && teacher && <motion.p className="sol" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><b>Solucionario:</b> {t.t === 'mc' ? `${LET[t.c]}) ${t.o[t.c]}. ` : ''}{t.why}</motion.p>}</AnimatePresence>
    </li>)}</ol>
  </div></section>;
}

function Fuentes() {
  return <section className="band" id="fuentes"><div className="wrap">
    <h2>Fuentes de los casos</h2>
    <p className="lead">Los casos de empresas se verificaron con estas fuentes públicas.</p>
    <ul className="srcList mt">{Object.keys(D.src).map(k => <li key={k}><a href={D.src[k][1]} target="_blank" rel="noopener noreferrer">{D.src[k][0]}</a></li>)}</ul>
  </div></section>;
}

/* ---------- app ---------- */
const words = 'Intervenciones en Desarrollo Organizacional'.split(' ');
function App() {
  const [teams, setTeamsS] = useState(() => store.get('do-teams', [1, 2, 3, 4].map(i => ({ name: 'Equipo ' + i, pts: 0 }))));
  const [active, setActive] = useState(0);
  const [done, setDone] = useState({});
  const [teacher, setTeacher] = useState(false);
  const [card, setCard] = useState(false);
  const [fsFail, setFsFail] = useState(false);
  const askFull = () => toggleFull(() => setFsFail(true));
  useEffect(() => { const k = e => { if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) askFull(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const [session, setSessionS] = useState(() => store.get('do-session', null));
  const setSession = s => { setSessionS(s); store.set('do-session', s); };
  const setTeams = t => { setTeamsS(t); store.set('do-teams', t); };
  const ctx = useMemo(() => ({ done, teams, setTeams, active, setActive, teacher, setTeacher, session, setSession, askFull, openCard: () => setCard(true),
    addXp: n => setTeamsS(ts => { const nt = ts.map((t, k) => k === active ? { ...t, pts: t.pts + n } : t); store.set('do-teams', nt); return nt; }),
    finish: m => setDone(d => d[m] ? d : { ...d, [m]: 1 }) }), [done, teams, active, teacher, session]);
  return <MotionConfig reducedMotion="user"><Ctx.Provider value={ctx}>
    <header className="cover" id="inicio">
      <div className="shapes" aria-hidden="true">
        <motion.span className="sh sh1" animate={{ y: [0, -18, 0], rotate: [0, 8, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.span className="sh sh2" animate={{ y: [0, 14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.span className="sh sh3" animate={{ rotate: [0, 360] }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} />
        <motion.span className="sh sh4" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <div className="wrap coverIn">
        <motion.p className="coverK" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}>Clase de Desarrollo Organizacional · ULICORI</motion.p>
        <h1 className="coverT" aria-label="Intervenciones en Desarrollo Organizacional">{words.map((w, i) => <motion.span key={i} className="w" initial={{ y: 60, opacity: 0, rotate: 5 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ delay: .2 + i * .1, type: 'spring', stiffness: 180, damping: 15 }}>{w}</motion.span>)}</h1>
        <motion.p className="coverSub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .8 }}>Del cambio planeado a las prácticas actuales: teoría, casos reales de transnacionales y juegos de aprendizaje.</motion.p>
        <motion.div className="coverMeta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
          <div><span>Profesor</span><b>Bryan Gómez Mosquera</b></div>
          <div><span>Universidad</span><b>Universidad Libre de Costa Rica</b></div>
          <div><span>Lectura base</span><b>Guízar Montúfar, 4.ª ed.</b></div>
        </motion.div>
        <div className="coverBtns"><motion.a href="#ruleta" className="coverBtn" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2, type: 'spring' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }}>Comenzar con la ruleta rompehielos <motion.span animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>↓</motion.span></motion.a><motion.button className="coverFs" onClick={ctx.askFull} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3, type: 'spring' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }}><span className="fsIco" aria-hidden="true" />Pantalla completa</motion.button></div>
      </div>
    </header>
    <TopBar />
    <section className="band hero" id="ruleta"><div className="wrap">
      <h2>Rompehielos</h2>
      <p className="lead">Gira la ruleta y responde la pregunta que te toque. No es de la materia: es para conocernos mejor.</p>
      <Guide g="ruleta" />
      <Wheel />
    </div></section>
    <Scoreboard />
    <LivePanel />
    <main>
      <section className="band" id="ruta"><div className="wrap">
        <h2>Ruta de aprendizaje</h2>
        <p className="lead">Cada módulo tiene tres momentos: <b>Aprendo</b> (la idea), <b>Veo</b> (un caso real de una transnacional) y <b>Practico</b> (un juego que suma puntos al grupo). Las estaciones se marcan con ✓ al completar su juego.</p>
        <Route />
        <div className="card bookCard mt2">
          <p className="kicker">Lectura base</p><h3 className="h26">Guízar Montúfar, R. <i>Desarrollo organizacional: principios y aplicaciones</i> (4.ª ed.). McGraw-Hill.</h3>
          <p className="small mt">Así se conecta cada sección del libro con los módulos. Los módulos marcados como complemento actualizan el tema con prácticas recientes que van más allá del libro.</p>
          <div className="bookGrid mt">{D.book.map((b, i) => <motion.div key={i} className={'bk' + (i === 7 ? ' extra' : '')} whileHover={{ y: -4, rotate: i % 2 ? .6 : -.6 }} transition={spring}>
            <p className="bkSec">{b[0]}</p><p className="small">{b[1]}</p><p className="bkMod">Módulo {b[2]}</p></motion.div>)}</div>
        </div>
        <div className="grid3 mt2">{['Explicar qué es una intervención en DO y qué la hace efectiva.', 'Clasificar intervenciones por familia, nivel y enfoque, según Guízar.', 'Diseñar y medir una intervención para un caso real.'].map((t, i) => <div key={i} className="card"><span className="tag">Al terminar podrás</span><p>{t}</p></div>)}</div>
      </div></section>

      <Module id="m1" n={1} title="¿Qué es una intervención?" book="Guízar · Sección I, caps. 1 y 2">
        <div className="grid2 block">
          <div><p className="kicker">Aprendo</p><p className="def">Un conjunto de acciones planificadas y secuenciadas para ayudar a una organización a mejorar su efectividad.</p><p className="small mt">Definición basada en Cummings y Worley, <i>Organization Development and Change</i>; contrástenla con la definición de Guízar en el capítulo 1.</p></div>
          <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Tres criterios de Chris Argyris</p><ul className="clean"><li><b>Información válida:</b> decisiones basadas en datos reales del sistema.</li><li><b>Elección libre e informada:</b> las personas entienden el cambio y deciden cómo participar.</li><li><b>Compromiso interno:</b> el grupo se apropia del cambio y lo sostiene sin depender del consultor.</li></ul></div>
        </div>
        <div className="block"><p className="kicker">Glosario · toca cada tarjeta para voltearla</p><div className="flips">{D.terms.map(t => <Flip key={t[0]} front={t[0]} back={t[1]} />)}</div></div>
        <Game title="Juego: ¿es una intervención de DO?" hint="Decide para cada situación. Pista: piensa en los criterios de Argyris y en si hay un proceso, no un evento suelto."><MCQ items={D.yn} mod="m1" cols /></Game>
        <Recap items={['Una intervención es un proceso planificado, no un evento suelto.', 'Para que funcione necesita información válida, elección libre e informada y compromiso interno (Argyris).', 'Lectura: Guízar, capítulos 1 y 2.']} />
      </Module>

      <Module id="m2" n={2} title="El ciclo de una intervención" book="Guízar · cap. 3 (cambio planeado), cap. 5 (instrumentos para recopilar información) y cap. 6 (consultoría en DO)" tone="tint">
        <p className="lead">Se basa en la investigación-acción de Kurt Lewin. Toca cada estación del anillo o recórrelas en secuencia.</p>
        <Cycle /><OrderGame />
        <Recap items={['El ciclo tiene seis etapas: entrada, diagnóstico, retroalimentación, planificación, intervención y evaluación.', 'Devolver los datos a las personas ya genera cambio.', 'La evaluación alimenta un nuevo diagnóstico: el ciclo se repite.']} />
      </Module>

      <Module id="m3" n={3} title="Dos maneras de intervenir" book="Complemento actual, fuera del libro base">
        <p className="lead">Gervase Bushe y Robert Marshak distinguen el DO diagnóstico del DO dialógico. En la práctica se combinan: primero datos, luego conversaciones para co-crear.</p>
        <Enfoques />
        <Game title="Juego: ¿diagnóstico o dialógico?" hint="Arrastra cada ficha a su enfoque. En teléfono: toca una ficha y luego toca el recuadro."><SortGame id="g3" mod="m3" pts={30} bins={[['diag', 'DO diagnóstico'], ['dial', 'DO dialógico']]} items={[['Encuesta de clima con análisis de brechas', 'diag'], ['World Café sobre el futuro del área', 'dial'], ['El consultor entrega un informe con recomendaciones', 'diag'], ['Partir de la pregunta: ¿cómo somos en nuestro mejor momento?', 'dial'], ['Auditoría de procesos', 'diag'], ['Open Space con cientos de personas', 'dial']]} /></Game>
        <Recap items={['Diagnóstico: parte de un problema y de datos; quien facilita actúa como experto.', 'Dialógico: parte de una pregunta y de conversaciones; quien facilita es anfitrión.', 'En la práctica se combinan.']} />
      </Module>

      <Module id="m4" n={4} title="Cuatro familias de intervención" book="Guízar · Secciones III a VI, caps. 7 a 15" tone="tint">
        <p className="lead">Guízar organiza las intervenciones en cuatro familias, en línea con la clasificación de Cummings y Worley. Aquí aprenderás a reconocer cada una por lo que cambia y por los síntomas que atiende.</p>
        <Familias />
        <Game title="Juego: ¿qué familia atiende este síntoma?" hint="Usa la pregunta para diagnosticar de cada familia."><MCQ items={D.famQuiz} mod="m4x" cols livePrefix="fam" /></Game>
        <Game title="Juego: clasifica las intervenciones" hint="Lleva cada intervención a su familia según la organización del libro de Guízar. Pista: revisen la lectura base."><SortGame id="g4" mod="m4" pts={50} bins={[['ph', 'Procesos humanos'], ['te', 'Tecnoestructurales'], ['rh', 'Administración de RR. HH.'], ['es', 'Estratégicas']]} items={[['Formación de equipos (team building)', 'ph'], ['Seguridad psicológica en equipos (Google)', 'ph'], ['Enfoques de calidad de vida en el trabajo', 'te'], ['Tribus y squads ágiles (ING)', 'te'], ['Establecimiento de objetivos y metas (goal setting)', 'rh'], ['Sistema de recompensas y desarrollo de carrera', 'rh'], ['Administración del estrés', 'rh'], ['Check-in de desempeño (Adobe)', 'rh'], ['Administración del cambio estratégico', 'es'], ['Cambio estratégico con Satya Nadella (Microsoft)', 'es']]} /></Game>
        <Recap items={['Procesos humanos cambia cómo interactúan las personas.', 'Tecnoestructurales cambia cómo está organizado el trabajo.', 'Administración de RR. HH. cambia los sistemas de metas, recompensas, carrera y bienestar.', 'Estratégicas cambia el rumbo de toda la organización frente a su entorno.', 'Primero identifica dónde está el problema; luego eliges la familia.']} />
      </Module>

      <Module id="m5" n={5} title="Indagación apreciativa" book="Complemento actual, fuera del libro base" tone="pinkBand">
        <p className="lead" style={{ color: 'inherit' }}>Enfoque dialógico de David Cooperrider. Parte de las fortalezas, no de los problemas: la forma de preguntar ya cambia la conversación. Sus cuatro fases forman el ciclo 4-D.</p>
        <div className="dGrid block">{D.dd.map((d, i) => <motion.div key={i} className="card bgw dCard" whileHover={{ y: -6, rotate: i % 2 ? 1 : -1 }} transition={spring}><span className="dNum">{d[0][0]}</span><span className="tag">Fase {i + 1}</span><h3 className="h26">{d[0]}</h3><p className="mt" style={{ fontWeight: 600 }}>«{d[1]}»</p><p className="small mt">{d[2]}</p></motion.div>)}</div>
        <p className="small mt" style={{ color: 'inherit' }}>Veo: la literatura de Cooperrider y Whitney documenta su uso en empresas como Hunter Douglas y Roadway Express.</p>
        <div style={{ color: 'var(--ink)' }}><Game title="Juego: reformula en clave apreciativa" hint="Elige la mejor versión apreciativa de cada pregunta."><MCQ items={D.appr} mod="m5" /></Game></div>
        <Recap items={['La indagación apreciativa parte de lo que funciona.', 'Sus fases son Descubrir, Soñar, Diseñar y Destino.', 'Cambiar la pregunta cambia la conversación.']} />
      </Module>

      <Module id="m6" n={6} title="Herramientas actuales e IA" book="Relacionado con Guízar · cap. 16 (tendencias del DO)">
        <p className="lead">Ninguna herramienta es una intervención por sí misma: lo es cuando responde a un diagnóstico y tiene un objetivo claro. Toca cada tarjeta.</p>
        <div className="flips wide block">{D.tools.map(t => <Flip key={t[0]} front={t[0]} back={t[1]} h={200} />)}</div>
        <div className="grid2 block">
          <div className="card"><p className="kicker">Oportunidades de la IA en DO</p><ul className="clean"><li>Analizar en minutos los comentarios abiertos de una encuesta global.</li><li>Pasar de diagnósticos anuales a pulsos frecuentes.</li><li>Rutas de aprendizaje personalizadas.</li><li>Practicar conversaciones difíciles con simulaciones.</li></ul></div>
          <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Cuidados indispensables</p><ul className="clean"><li>Privacidad y consentimiento: en Costa Rica rige la Ley N.° 8968 de protección de datos personales, además de las normas de cada país donde opera la empresa.</li><li>Sesgos en los datos y algoritmos.</li><li>Transparencia sobre qué se mide y para qué.</li><li>La decisión final sobre las personas es humana.</li></ul></div>
        </div>
        <Game title="Juego: ¿uso ético o riesgoso de la IA?" hint="Clasifica cada práctica."><SortGame id="g6" mod="m6" pts={30} bins={[['ok', 'Uso ético'], ['risk', 'Uso riesgoso']]} items={[['Analizar comentarios anónimos de una encuesta con consentimiento', 'ok'], ['Usar IA para preparar la agenda de un taller', 'ok'], ['Informar a las personas qué datos se usan y para qué', 'ok'], ['Monitorear chats privados para medir el compromiso', 'risk'], ['Despedir según la predicción de un algoritmo sin revisión humana', 'risk'], ['Usar datos históricos sesgados sin revisarlos', 'risk']]} /></Game>
        <Recap items={['Una herramienta solo es intervención si responde a un diagnóstico y a un objetivo.', 'La IA acelera el diagnóstico, pero exige privacidad, consentimiento, transparencia y decisión humana.']} />
      </Module>

      <Module id="m7" n={7} title="Caso real y práctica" book="Integra Guízar · cap. 15 (administración del cambio estratégico)" tone="tint">
        <Game title="Juego: ¿qué intervención elegir?" hint="Regla práctica: intervén en el nivel donde se origina el problema. Escenarios de ejemplo en transnacionales."><MCQ items={D.scen} mod="m7" cols livePrefix="scen" /></Game>
        <Caso /><Intel /><Lienzo /><Rubrica />
        <Recap items={['Se interviene en el nivel donde se origina el problema.', 'Microsoft combinó intervenciones de recursos humanos y estratégicas.', 'Toda intervención necesita indicadores antes, durante y después.']} />
      </Module>

      <Module id="m8" n={8} title="Reto relámpago final" book="Repaso de toda la clase">
        <p className="lead">Diez preguntas con 20 segundos cada una. Usa «¿Quién responde?» para escoger a alguien del grupo al azar.</p>
        <Quiz />
        <div className="grid2 block">
          <div><h3 className="h28">Ideas para llevarse</h3><ul className="clean big">{['Intervenir es un proceso, no un evento aislado.', 'Guízar ordena las intervenciones en cuatro familias: procesos humanos, tecnoestructurales, de recursos humanos y estratégicas.', 'El enfoque diagnóstico y el dialógico se complementan.', 'Las personas apoyan lo que ayudan a crear.'].map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          <Exit />
        </div>
      </Module>
    </main>
    <Evaluacion />
    <Fuentes />
    <AnimatePresence>{card && <AnswerCard onClose={() => setCard(false)} />}</AnimatePresence>
    <FullHint show={fsFail} onClose={() => setFsFail(false)} />
    <footer className="band"><div className="wrap small">Clase de Desarrollo Organizacional · ULICORI · Lectura base: Guízar Montúfar, <i>Desarrollo organizacional: principios y aplicaciones</i>, 4.ª ed. Los casos de empresas se resumen de información pública con fines educativos. Los puntos se reinician al recargar la página.</div></footer>
  </Ctx.Provider></MotionConfig>;
}

export default App;
