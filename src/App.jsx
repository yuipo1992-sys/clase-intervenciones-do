import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { live, joinUrl } from './live.js';
import { motion, AnimatePresence, LayoutGroup, Reorder, MotionConfig, animate, useMotionValue, useSpring, useTransform, useReducedMotion, useMotionTemplate } from 'framer-motion';
import confetti from 'canvas-confetti';
import * as D from './data.js';
import * as C from './course.js';
import portada from './portada.jpg';
import { Ingreso, AdminLogin, AdminPanel } from './access.jsx';
import { FinalWorks } from './works.jsx';
import { Millon } from './millon.jsx';
import { slug, mergeActs } from './acts.js';
import { student, admin, emptyProgress } from './api.js';
import { Unit1, Unit2, Unit3, Unit4, Unit5, Unit6, Unit7, Unit8, WeekMap, Grading, DiagRubric, Biblio } from './units.jsx';

const mergeP = (a, b) => { a = a || {}; b = b || {}; const pts = { ...(a.pts || {}) }; Object.entries(b.pts || {}).forEach(([k, v]) => { pts[k] = Math.max(pts[k] || 0, +v || 0); }); return { visited: { ...(b.visited || {}), ...(a.visited || {}) }, done: { ...(b.done || {}), ...(a.done || {}) }, pts, acts: mergeActs(a.acts, b.acts) }; };
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* respaldo */ }
  try {
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
  } catch (e) { return false; }
}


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
const GameTitle = createContext('');
const useActRecord = () => { const title = useContext(GameTitle); const { recordAct } = useGame(); return (ok, total) => title && recordAct && recordAct(slug(title), ok, total); };
function Game({ title, hint, children }) {
  return <GameTitle.Provider value={title}><motion.div className="game block" whileHover={{ y: -2 }} transition={spring}>
    <h3><span className="gIcon" aria-hidden="true" />{title}</h3>{hint && <p className="small mt">{hint}</p>}{children}
  </motion.div></GameTitle.Provider>;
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
  const { addXp, finish } = useGame(); const rec = useActRecord();
  const [ans, setAns] = useState({});
  const pick = (i, j) => {
    if (i in ans) return;
    const nx = { ...ans, [i]: j }; setAns(nx);
    if (j === items[i].c) addXp(pts);
    if (Object.keys(nx).length === items.length) { rec(items.filter((it, k) => nx[k] === it.c).length, items.length); finish(mod); if (items.every((it, k) => nx[k] === it.c)) party(); }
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
  const { addXp, finish } = useGame(); const rec = useActRecord();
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
    if (!left) rec(ok, items.length);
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
  const { teams, active, toggleTeacher, teacher, openCard, user, logout, openPanel, openWorks } = useGame();
  const t = teams[active] || { name: '', pts: 0 };
  const { askFull } = useGame(); const isFull = useFull();
  return <div className="top"><div className="in">
    <div className="tools">

      <button className="tb" onClick={openCard}>Tarjeta</button>
      <button className={'tb' + (teacher ? ' on' : '')} onClick={toggleTeacher} aria-pressed={teacher}>{teacher ? 'Docente ✓' : 'Docente'}</button>
      {teacher && <button className="tb dark" onClick={openPanel}>Panel</button>}
      {teacher && <button className="tb dark" onClick={openWorks}>Trabajos finales</button>}
      {user && <span className="who" title={user.name}>{user.offline ? 'Sin registro' : 'Hola, ' + user.name.split(' ')[0]}</span>}
      {user && <button className="tb" onClick={logout}>Salir</button>}
      <button className={'tb fsBtn' + (isFull ? ' on' : '')} onClick={askFull} aria-pressed={isFull} title="Pantalla completa (tecla F)"><span className="fsIco" aria-hidden="true" /><span className="fsTxt">{isFull ? 'Salir' : 'Pantalla completa'}</span></button>
    </div>
    <nav className="scroll" aria-label="Módulos"><a href="#ruta">Ruta</a>{C.units.map((m, i) => <a key={m[0]} href={'#' + m[0]}>{i + 1}. {m[1].replace('¿Qué es el desarrollo organizacional?', 'Fundamentos del DO')}</a>)}<a href="#millon">🏖️ Vacaciones tranquilo</a><a href="#reto">Reto final</a><a href="#eval">Evaluación</a><a href="#fuentes">Fuentes</a></nav>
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
    <div className="block"><StepH n={5}>Practica</StepH><p className="small">Primero diagnostica síntomas; después clasifica intervenciones.</p></div>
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
function Caso({ noTimer }) {
  const [rv, setRv] = useState(false);
  const items = [['Administración de recursos humanos:', ' en noviembre de 2013, aún antes de Nadella, eliminó el stack ranking: «no más curva» y más énfasis en el trabajo en equipo.'], ['Estratégica y cultural:', ' desde 2014, con Satya Nadella como CEO, impulsó la «mentalidad de crecimiento» (Carol Dweck): pasar de «saberlo todo» a «aprenderlo todo».'], ['Propósito:', ' en julio de 2015 presentó una nueva misión: empoderar a cada persona y organización del planeta para lograr más.'], ['Estrategia:', ' preparó a la empresa para un mundo de móvil y nube, con nuevas alianzas.']];
  return <div className="block">
    <h3 className="h28">Caso: Microsoft antes de 2014</h3>
    <p className="small mt">Caso real, resumido de información pública. Analícenlo en equipos con la dinámica 1-2-4-Todos antes de revelar qué hizo la empresa.</p>
    <div className="grid2 mt">
      <div className="card bgw"><p className="kicker">La situación</p><ul className="clean"><li>Un sistema de evaluación con curva forzada (<i>stack ranking</i>) obligaba a clasificar a una parte del equipo como bajo desempeño.</li><li>Competencia interna fuerte y divisiones en silos.</li><li>La empresa llegó tarde a la ola de los teléfonos inteligentes.</li></ul></div>
      <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Reto en equipos</p><ol className="clean"><li>Formulen dos hipótesis de diagnóstico.</li><li>Elijan una intervención de procesos humanos (Guízar, caps. 7-8) y una de recursos humanos o estratégica (caps. 11-15).</li><li>Definan dos indicadores para medir el impacto.</li></ol></div>
    </div>
    {!noTimer && <Timer />}
    <div className="row mt2"><motion.button className="dark" onClick={() => { setRv(!rv); if (!rv) party(60); }} whileTap={{ scale: .95 }}>{rv ? 'Ocultar lo que hizo Microsoft' : 'Revelar qué hizo Microsoft'}</motion.button></div>
    <AnimatePresence>{rv && <motion.div className="card bgw mt" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
      <p className="kicker">Lo que hizo la empresa</p>
      <ul className="clean">{items.map((it, i) => <motion.li key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .15 + i * .12 }}><b>{it[0]}</b>{it[1]}</motion.li>)}</ul>
      <p className="small mt">Para discutir: ¿qué coincidió con su análisis? ¿Qué faltó?</p><div className="srcs"><Src k="msRank" /><Src k="msMind" /></div>
    </motion.div>}</AnimatePresence>
  </div>;
}

/* ---------- lienzo práctico ---------- */
const canvasFields = [['org', 'Organización', 'Centro de servicios de una transnacional en Heredia'], ['sin', 'Síntoma observado', 'Dos equipos del mismo proceso se culpan por los atrasos en la atención al cliente.'], ['niv', 'Nivel', 'Intergrupal', ['Individuo', 'Equipo', 'Intergrupal', 'Organización']], ['fam', 'Tipo de intervención', 'De procesos', ['Estructural', 'De procesos', 'Tecnológica', 'Humana']], ['obj', 'Objetivo SMART', 'Reducir de 5 a 2 días el tiempo promedio de resolución entre ambos equipos, antes del 30 de junio'], ['int', 'Intervención propuesta', 'Taller de mapeo conjunto del proceso y acuerdos de trabajo entre equipos'], ['a', 'Indicador antes (línea base)', 'Tiempo promedio de resolución y encuesta de colaboración'], ['d', 'Indicador durante', 'Asistencia a sesiones y avance de acuerdos'], ['p', 'Indicador después', 'Variación del tiempo de resolución y de la encuesta']];
function Lienzo() {
  const [v, setV] = useState(() => Object.fromEntries(canvasFields.map(f => [f[0], f[2]])));
  const [msg, setMsg] = useState('');
  const copy = async () => { setMsg(await copyText(canvasFields.map(f => `${f[1]}: ${v[f[0]]}`).join('\n')) ? 'Ficha copiada.' : 'No se pudo copiar; selecciónala manualmente.'); };
  return <div className="block">
    <h3 className="h28">Práctica: diseña tu intervención</h3>
    <p className="small mt">Completa el lienzo con una organización real o imaginaria. La ficha se arma sola. Viene llena con un ejemplo para que veas cómo se usa.</p>
    <div className="grid2 mt">
      <form className="form" onSubmit={e => e.preventDefault()}>{canvasFields.map(f => <label key={f[0]}>{f[1]}
        {f[3] ? <select id={'c-' + f[0]} value={v[f[0]]} onChange={e => setV({ ...v, [f[0]]: e.target.value })}>{f[3].map(o => <option key={o}>{o}</option>)}</select>
          : <input id={'c-' + f[0]} value={v[f[0]]} onChange={e => setV({ ...v, [f[0]]: e.target.value })} />}</label>)}</form>
      <div className="planCol"><motion.div className="plan" layout>
        <p className="planK">Ficha de intervención</p>
        <AnimatePresence mode="wait"><motion.h3 key={v.int} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="h24">{v.int || 'Intervención por definir'}</motion.h3></AnimatePresence>
        <dl>{canvasFields.filter(f => f[0] !== 'int').map(f => <React.Fragment key={f[0]}><dt>{f[1]}</dt><dd>{v[f[0]] || '—'}</dd></React.Fragment>)}</dl>
      </motion.div><div className="row mt"><button onClick={copy}>Copiar ficha</button><span className="small" aria-live="polite">{msg}</span></div></div>
    </div>
  </div>;
}

/* ---------- reto final ---------- */
function Quiz() {
  const { addXp, finish, teacher, session, saveReto } = useGame();
  const [qi, setQi] = useState(0), [score, setScore] = useState(0), [a, setA] = useState(null), [left, setLeft] = useState(20), [end, setEnd] = useState(false), [started, setStarted] = useState(false), [who, setWho] = useState('');
  const box = useRef(null);
  useEffect(() => { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) setStarted(true); }, { threshold: .35 }); io.observe(box.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!started || a !== null || end) return; const t = setInterval(() => setLeft(l => l - 1), 1000); return () => clearInterval(t); }, [started, a, end, qi]);
  useEffect(() => { if (left <= 0 && a === null) setA(-1); }, [left]);
  const q = D.quiz[qi];
  const answer = j => { if (a !== null) return; setA(j); if (j === q[2]) { setScore(s => s + 1); addXp(10); } };
  const next = () => { if (a === null) { setA(-1); return; } if (qi < D.quiz.length - 1) { setQi(qi + 1); setA(null); setLeft(20); setWho(''); } else { setEnd(true); finish('reto'); if (!teacher) saveReto(score); party(score >= 8 ? 250 : 110); } };
  const restart = () => { setQi(0); setScore(0); setA(null); setLeft(20); setEnd(false); setWho(''); };
  const pickWho = () => { let k = 0; const t = setInterval(() => { setWho(D.people[Math.floor(Math.random() * D.people.length)][1]); if (++k > 12) clearInterval(t); }, 70); };
  return <div className="game block" ref={box}><div className="quiz">
    <div>
      {end ? <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
        <p className="qText">Reto terminado: {score} de {D.quiz.length} aciertos.</p>
        <div className="rtNota"><small>Tu nota</small><b>{Math.round(score / D.quiz.length * 100)}</b><span>de 100</span></div>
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
  const copy = async () => { if (!t.trim()) { setM('Escribe una respuesta primero.'); return; } setM(await copyText(t) ? 'Copiada.' : 'No se pudo copiar; selecciónala manualmente.'); };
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
function Rubrica({ data = D.rubric, title = 'Rúbrica para evaluar el lienzo' }) {
  const [sc, setSc] = useState(() => Array(data.length).fill(null));
  const tot = sc.reduce((s, v) => s + (v || 0), 0), max = data.length * 4, full = sc.every(v => v !== null);
  return <div className="block">
    <h3 className="h28">{title}</h3>
    <p className="small mt">Toca el nivel que alcanzó el equipo en cada criterio. La nota se calcula sola sobre 100.</p>
    <div className="rub mt">{data.map((r, i) => <div key={i} className="rubRow">
      <p className="rubC">{r[0]}</p>
      <div className="rubLv">{D.levels.map((l, k) => <button key={k} className={'lv' + (sc[i] === l[1] ? ' on' : '')} onClick={() => setSc(sc.map((v, j) => j === i ? l[1] : v))} aria-pressed={sc[i] === l[1]}>
        <b>{l[0]} · {l[1]}</b><span>{r[1][k]}</span></button>)}</div>
    </div>)}</div>
    <div className="rubTot"><span>Puntaje: <b>{tot} / {max}</b></span><motion.span key={tot} className="nota" initial={{ scale: 1.3 }} animate={{ scale: 1 }}>Nota: {full ? Math.round(100 * tot / max) : '—'}</motion.span><button onClick={() => setSc(Array(data.length).fill(null))}>Limpiar</button></div>
  </div>;
}

/* ---------- evaluación ---------- */
function Evaluacion() {
  const { teacher } = useGame();
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');
  const text = () => 'Prueba corta · Intervenciones en Desarrollo Organizacional\nNombre: ____________________\n\n' + C.finalTest.map((t, i) => `${i + 1}. ${t.q}` + (t.t === 'mc' ? '\n' + t.o.map((o, j) => `   ${LET[j]}) ${o}`).join('\n') : '\n   ______________________________________\n   ______________________________________')).join('\n\n');
  const copy = async () => { setMsg(await copyText(text()) ? 'Prueba copiada: pégala en un documento para imprimir.' : 'No se pudo copiar.'); };
  return <section className="band mod tint" id="eval"><div className="wrap">
    <div className="modHead"><div><p className="modNum">Evaluación de los aprendizajes</p><h2>Cómo se evalúa el curso</h2></div></div>
    <p className="lead">Distribución oficial del programa TEC-RH-06.</p>
    <Grading />
    <div className="grid2 mt2"><div className="card bgw"><p className="kicker">Proyecto grupal (35 %)</p><p>Propuesta de intervención trabajada en las unidades 4 y 7. Su rúbrica está en la unidad 7.</p></div><div className="card bgw"><p className="kicker">Participación (20 %)</p><ul className="clean"><li>Asistencia y puntualidad a las sesiones virtuales.</li><li>Participación en juegos, dinámicas y role-play.</li><li>Aportes en foros y discusiones.</li><li>Respeto y escucha hacia los compañeros.</li></ul></div></div>
    <DiagRubric />
    <h3 className="h28 mt2">Evaluación final (20 %): prueba con casos</h3>
    <p className="lead">Trece preguntas de todas las unidades. El solucionario solo se muestra en modo docente.</p>
    <div className="row mt"><button onClick={copy}>Copiar la prueba para imprimir</button>{teacher && <button className="dark" onClick={() => setShow(!show)}>{show ? 'Ocultar solucionario' : 'Mostrar solucionario'}</button>}<span className="small" aria-live="polite">{msg}</span></div>
    <ol className="testL mt2">{C.finalTest.map((t, i) => <li key={i} className="card bgw">
      <p style={{ fontWeight: 600 }}>{t.q}</p>
      {t.t === 'mc' ? <ul className="tOpts">{t.o.map((o, j) => <li key={j} className={show && j === t.c ? 'ok' : ''}><span className="lt">{LET[j]}</span>{o}</li>)}</ul> : <div className="lines" aria-hidden="true" />}
      <AnimatePresence>{show && teacher && <motion.p className="sol" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><b>Solucionario:</b> {t.t === 'mc' ? `${LET[t.c]}) ${t.o[t.c]}. ` : ''}{t.why}</motion.p>}</AnimatePresence>
    </li>)}</ol>
  </div></section>;
}

function Fuentes() {
  return <section className="band" id="fuentes"><div className="wrap">
    <h2>Bibliografía y fuentes</h2>
    <div className="mt2"><Biblio /></div>
    <p className="kicker mt2">Fuentes de los casos de empresas</p>
    <ul className="srcList mt">{Object.keys(D.src).map(k => <li key={k}><a href={D.src[k][1]} target="_blank" rel="noopener noreferrer">{D.src[k][0]}</a></li>)}</ul>
  </div></section>;
}

/* ---------- portada interactiva ---------- */
const hotspots = [
  { x: 57.1, y: 49.5, u: 'u4', t: 'Intervenciones', d: 'Unidad 4' },
  { x: 61.9, y: 29.3, u: 'u2', t: 'Cultura y clima', d: 'Unidad 2' },
  { x: 73.7, y: 20.8, u: 'u7', t: 'Planes de mejora', d: 'Unidad 7' },
  { x: 86.1, y: 29.3, u: 'u5', t: 'Comunicación', d: 'Unidad 5' },
  { x: 92.7, y: 48.9, u: 'u3', t: 'Diagnóstico', d: 'Unidad 3' }
];
const sparks = Array.from({ length: 16 }, (_, i) => ({ l: (i * 37 + 11) % 100, s: 4 + (i * 7) % 7, d: (i * 0.73) % 6, dur: 7 + (i * 3) % 6, c: i % 3 === 0 ? '#7C3AED' : '#C4F82A' }));
function CoverStage() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 18 });
  const gx = useTransform(mx, [-0.5, 0.5], ['30%', '70%']), gy = useTransform(my, [-0.5, 0.5], ['30%', '70%']);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgba(196,248,42,.16), transparent 60%)`;
  const [tip, setTip] = useState(null);
  const move = e => { if (reduce) return; const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - .5); my.set((e.clientY - r.top) / r.height - .5); };
  const leave = () => { mx.set(0); my.set(0); setTip(null); };
  const { goTo } = useGame();
  const go = u => goTo(u);
  return <div className="stageWrap" onPointerMove={move} onPointerLeave={leave}>
    <motion.div className="stage" style={{ rotateX: rx, rotateY: ry }} initial={{ opacity: 0, scale: .96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .9, ease: 'easeOut' }}>
      <motion.img src={portada} className="coverPic" width="1672" height="941" draggable="false" alt="Portada del curso: Intervenciones en Desarrollo Organizacional. Clase de Desarrollo Organizacional, ULICORI. Curso TEC-RH-06, 4 semanas, 8 unidades: fundamentos, cultura y clima, diagnóstico, intervenciones, comunicación, conflictos y planes de mejora." animate={reduce ? {} : { scale: [1, 1.025, 1] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="stGlow" style={{ background: glow }} aria-hidden="true" />
      {!reduce && <motion.div className="stShine" aria-hidden="true" initial={{ x: '-120%' }} animate={{ x: '160%' }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut', delay: 1.2 }} />}
      {!reduce && <div className="sparks" aria-hidden="true">{sparks.map((s, i) => <motion.span key={i} style={{ left: s.l + '%', width: s.s, height: s.s, background: s.c }} initial={{ y: 0, opacity: 0 }} animate={{ y: [-10, -240], opacity: [0, .9, 0] }} transition={{ duration: s.dur, delay: s.d, repeat: Infinity, ease: 'easeOut' }} />)}</div>}
      {hotspots.map((h, i) => <button key={h.u} className="hot" style={{ left: h.x + '%', top: h.y + '%' }} onClick={() => go(h.u)} onPointerEnter={() => setTip(i)} onFocus={() => setTip(i)} onBlur={() => setTip(null)} aria-label={`Ir a la ${h.d}: ${h.t}`}>
        {!reduce && <motion.span className="ring" animate={{ scale: [1, 1.7], opacity: [.7, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: i * .45, ease: 'easeOut' }} />}
        <AnimatePresence>{tip === i && <motion.span className={'hotTip' + (h.y < 35 ? ' below' : '') + (h.x > 80 ? ' left' : '')} initial={{ opacity: 0, y: 6, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }}><b>{h.d}</b>{h.t} →</motion.span>}</AnimatePresence>
      </button>)}
    </motion.div>
    <p className="stHint">Toca los íconos del círculo para ir a su unidad</p>
  </div>;
}

/* ---------- trabajo final (botón de descarga en el inicio) ---------- */
const DUE = new Date('2026-12-16T23:59:59-06:00');
function FinalWork() {
  const days = Math.ceil((DUE - Date.now()) / 864e5);
  const when = days > 1 ? `Faltan ${days} días` : days === 1 ? 'Se entrega mañana' : days === 0 ? 'Se entrega hoy' : 'Plazo de entrega cerrado';
  return <section className="fwBand" aria-label="Trabajo final">
    <motion.div className="wrap fw" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4 }}>
      <div className="fwTxt">
        <p className="fwK">Trabajo final de investigación · Proyecto grupal de intervención · 35 %</p>
        <p className="fwDate">Fecha de entrega: <b>miércoles 16 de diciembre</b> <span className={'fwLeft' + (days <= 3 ? ' fwHot' : '')}>{when}</span></p>
        <p className="fwSub">Incluye tu grupo, tu tema, la estructura del documento y la rúbrica.</p>
      </div>
      <motion.a className="fwBtn" href="/Trabajo_final_TEC-RH-06.pdf" download="Trabajo_final_TEC-RH-06.pdf" whileHover={{ scale: 1.04 }} whileTap={{ scale: .96 }}>
        <span aria-hidden="true">📄</span> Descargar trabajo final <small>PDF · 4 páginas</small>
      </motion.a>
    </motion.div>
  </section>;
}

/* ---------- modo celular ---------- */
const MQ = '(max-width: 760px)';
function useMobile() {
  const [m, setM] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(MQ).matches);
  useEffect(() => { const q = matchMedia(MQ); const f = () => setM(q.matches); f(); q.addEventListener ? q.addEventListener('change', f) : q.addListener(f); return () => { q.removeEventListener ? q.removeEventListener('change', f) : q.removeListener(f); }; }, []);
  return m;
}
const navItems = [['ruta', 'Ruta del curso', '◎'], ...C.units.map((u, i) => [u[0], u[1], String(i + 1)]), ['millon', '¿Quién quiere irse de vacaciones tranquilo?', '🏖️'], ['reto', 'Reto final', '★'], ['eval', 'Evaluación', '%'], ['fuentes', 'Fuentes', '§']];
function useCurrent() {
  const [cur, setCur] = useState('inicio');
  useEffect(() => {
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      let c = 'inicio';
      for (const [id] of navItems) { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .4) c = id; }
      setCur(c);
    }); };
    f(); addEventListener('scroll', f, { passive: true }); return () => { removeEventListener('scroll', f); cancelAnimationFrame(raf); };
  }, []);
  return cur;
}
function MobileBar() {
  const { done, goTo, teacher, toggleTeacher, openCard, user, logout, openPanel, openWorks } = useGame();
  const [menu, setMenu] = useState(false);
  const cur = useCurrent();
  const item = navItems.find(n => n[0] === cur);
  const label = !item ? 'Inicio' : /^u\d/.test(cur) ? 'Unidad ' + item[2] + ' · ' + item[1] : item[1];
  const pick = id => { setMenu(false); setTimeout(() => goTo(id), 60); };
  useEffect(() => { document.body.style.overflow = menu ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [menu]);
  const nDone = C.units.filter(u => done[u[0]]).length;
  return <>
    <nav className="mBar" aria-label="Navegación del curso">
      <button className="mMenu" onClick={() => setMenu(true)} aria-expanded={menu}><span className="burger" aria-hidden="true"><i /><i /><i /></span>Unidades</button>
      <span className="mCur">{label}</span>
      <button className="mUp" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Volver arriba">↑</button>
    </nav>
    <AnimatePresence>{menu && <>
      <motion.div className="mShade" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div className="mSheet" role="dialog" aria-label="Unidades del curso" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}
        drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: .6 }} onDragEnd={(e, i) => { if (i.offset.y > 90 || i.velocity.y > 500) setMenu(false); }}>
        <span className="mGrip" aria-hidden="true" />
        {user && <div className="mUser"><span>{user.offline ? 'Sin registro: tu avance no llega al profesor' : <>Hola, <b>{user.name}</b>{user.ced && ' · ' + user.ced}</>}</span><button onClick={() => { setMenu(false); logout(); }}>Salir</button></div>}
        <div className="mHead"><b>Contenido del curso</b><span className="small">{nDone} de 8 unidades completadas</span></div>
        <div className="mProg"><i style={{ width: (nDone / 8 * 100) + '%' }} /></div>
        <ul className="mList">{navItems.map(([id, t, ic]) => <li key={id}><button className={(cur === id ? 'on ' : '') + (done[id] ? 'ok' : '')} onClick={() => pick(id)}>
          <span className="mIc">{done[id] ? '✓' : ic}</span><span>{/^u\d/.test(id) && <small>Unidad {ic}</small>}{t}</span></button></li>)}</ul>
        <div className="mTools">
          <button onClick={() => { setMenu(false); openCard(); }}>Tarjeta A/B/C/D</button>
          <button className={teacher ? 'on' : ''} onClick={() => { setMenu(false); toggleTeacher(); }} aria-pressed={teacher}>{teacher ? 'Modo docente ✓' : 'Modo docente'}</button>
          {teacher && <button className="dark span2" onClick={() => { setMenu(false); openPanel(); }}>Panel del profesor</button>}
          {teacher && <button className="dark span2" onClick={() => { setMenu(false); openWorks(); }}>Trabajos finales</button>}
        </div>
        <button className="mX" onClick={() => setMenu(false)}>Cerrar</button>
      </motion.div></>}</AnimatePresence>
  </>;
}

/* ---------- app ---------- */
const words = 'Intervenciones en Desarrollo Organizacional'.split(' ');
function App() {
  const [teams, setTeamsS] = useState(() => store.get('do-teams', [1, 2, 3, 4].map(i => ({ name: 'Equipo ' + i, pts: 0 }))));
  const [active, setActive] = useState(0);
  const [user, setUser] = useState(() => student.saved());
  const [progress, setProgress] = useState(() => student.saved() ? student.localProgress() : emptyProgress());
  const [sessPts, setSessPts] = useState({});
  const done = progress.done || {};
  const [teacher, setTeacher] = useState(() => !!admin.pin());
  const [askAdmin, setAskAdmin] = useState(false);
  const [panel, setPanel] = useState(false);
  const [worksOpen, setWorksOpen] = useState(false);
  const toggleTeacher = () => { if (teacher) setTeacher(false); else if (admin.pin()) setTeacher(true); else setAskAdmin(true); };
  const adminOk = () => { setAskAdmin(false); setTeacher(true); setPanel(true); };
  const adminLogout = () => { admin.logout(); setTeacher(false); setPanel(false); };
  const logout = () => { student.logout(); admin.logout(); location.reload(); };
  const onStudent = r => { setUser({ token: r.token, name: r.name, ced: r.ced, offline: r.offline }); if (r.progress) setProgress(p => mergeP(p, r.progress)); };
  // recuperar avance guardado en el servidor (otro dispositivo)
  useEffect(() => { if (user && user.token) student.resume(user.token).then(r => { if (!r) { student.logout(); setUser(null); return; } setProgress(p => mergeP(p, r.progress)); }).catch(() => { }); }, []);
  // guardar avance (local siempre; servidor con pausa de 1.5 s)
  const firstSave = useRef(true);
  useEffect(() => {
    if (!user) return;
    student.setLocalProgress(progress);
    if (firstSave.current) { firstSave.current = false; return; }
    if (!user.token) return;
    const t = setTimeout(() => { student.save(user.token, { visited: progress.visited, done: progress.done, pts: sessPts, acts: progress.acts || {} }).catch(() => { }); }, 1500);
    return () => clearTimeout(t);
  }, [progress, sessPts, user]);
  const [card, setCard] = useState(false);
  const [fsFail, setFsFail] = useState(false);
  const askFull = () => toggleFull(() => setFsFail(true));
  useEffect(() => { const k = e => { if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) askFull(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const [session, setSessionS] = useState(null);
  const mobile = useMobile();
  const [openU, setOpenU] = useState(null);
  const jump = (id, smooth = true) => {
    const go = beh => { const el = document.getElementById(id); if (!el) return; const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - pad, behavior: beh }); };
    requestAnimationFrame(() => requestAnimationFrame(() => { go(smooth ? 'smooth' : 'instant'); if (!smooth) { setTimeout(() => go('instant'), 250); } }));
  };
  const openUnit = id => { setOpenU(id); jump(id, false); };
  const closeUnit = (id, scroll = true) => { setOpenU(null); if (scroll) jump(id, false); };
  const goTo = id => { if (mobile && /^u\d$/.test(id)) openUnit(id); else jump(id); };
  const cur = useCurrent();
  useEffect(() => {
    if (!user || !/^(u\d|reto)$/.test(cur) || (progress.visited || {})[cur]) return;
    if (mobile && /^u\d$/.test(cur) && openU !== cur) return;
    const t = setTimeout(() => setProgress(p => ({ ...p, visited: { ...p.visited, [cur]: Date.now() } })), mobile ? 1500 : 5000);
    return () => clearTimeout(t);
  }, [cur, user, mobile, openU]);
  const lastSec = useRef('otros');
  useEffect(() => { const f = e => { const sec = e.target && e.target.closest && e.target.closest('section[id]'); lastSec.current = sec && /^(u[1-8]|reto)$/.test(sec.id) ? sec.id : 'otros'; }; document.addEventListener('pointerdown', f, true); document.addEventListener('keydown', f, true); return () => { document.removeEventListener('pointerdown', f, true); document.removeEventListener('keydown', f, true); }; }, []);
  useEffect(() => {
    if (!mobile) return;
    const h = e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (/^u\d$/.test(id)) { e.preventDefault(); openUnit(id); } };
    document.addEventListener('click', h); return () => document.removeEventListener('click', h);
  }, [mobile]);
  const setSession = s => { setSessionS(s); store.set('do-session', s); };
  const setTeams = t => { setTeamsS(t); store.set('do-teams', t); };
  const ctx = useMemo(() => ({ done, teams, setTeams, active, setActive, teacher, setTeacher, toggleTeacher, user, logout, openPanel: () => setPanel(true), openWorks: () => setWorksOpen(true), session, setSession, askFull, openCard: () => setCard(true), mobile, openU, openUnit, closeUnit, goTo,
    addXp: n => { const k = lastSec.current || 'otros'; setSessPts(p => ({ ...p, [k]: (p[k] || 0) + n })); setTeamsS(ts => { const nt = ts.map((t, k2) => k2 === active ? { ...t, pts: t.pts + n } : t); store.set('do-teams', nt); return nt; }); },
    recordAct: (id, ok, total) => { if (teacher) return; setProgress(p => { const a = p.acts || {}, c = a[id]; return { ...p, acts: { ...a, [id]: c ? { ...c, b: Math.max(c.b, ok) } : { f: ok, b: ok, t: total } } }; }); },
    saveReto: n => { setSessPts(p => ({ ...p, retoq: Math.max(p.retoq || 0, n) })); setProgress(p => (p.done && 'reto1' in p.done) ? p : { ...p, done: { ...(p.done || {}), reto1: n } }); },
    saveMill: n => { setSessPts(p => ({ ...p, mill: Math.max(p.mill || 0, n) })); setProgress(p => (p.done && 'mill1' in p.done) ? p : { ...p, done: { ...(p.done || {}), mill1: n } }); },
    finish: m => setProgress(p => (p.done || {})[m] ? p : { ...p, done: { ...p.done, [m]: Date.now() } }) }), [done, teams, active, teacher, session, mobile, openU, user, progress]);
  if (!user && !teacher) return <MotionConfig reducedMotion="user"><Ctx.Provider value={ctx}>
    <Ingreso onStudent={onStudent} onTeacher={() => setAskAdmin(true)} />
    <AnimatePresence>{askAdmin && <AdminLogin onOk={adminOk} onClose={() => setAskAdmin(false)} />}</AnimatePresence>
  </Ctx.Provider></MotionConfig>;
  return <MotionConfig reducedMotion="user"><Ctx.Provider value={ctx}>
    <header className="coverImg" id="inicio">
      <h1 className="srOnly">Intervenciones en Desarrollo Organizacional</h1>
      <CoverStage />
      <div className="wrap coverBar">
        <motion.div className="coverMeta" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 }}>
          <div><span>Profesor</span><b>Bryan Gómez Mosquera</b></div>
          <div><span>Universidad</span><b>Universidad Libre de Costa Rica</b></div>
          <div><span>Modalidad</span><b>Virtual · teórico-práctico</b></div>
        </motion.div>
        <div className="coverBtns"><motion.a href="#ruta" className="coverBtn" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .7, type: 'spring' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }}>Comenzar el curso <motion.span animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>↓</motion.span></motion.a>{!mobile && <motion.button className="coverFs" onClick={ctx.askFull} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .8, type: 'spring' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }}><span className="fsIco" aria-hidden="true" />Pantalla completa</motion.button>}</div>
      </div>
    </header>
    <FinalWork />
    {mobile ? <MobileBar /> : <TopBar />}
    <main>
      <section className="band" id="ruta"><div className="wrap">
        <h2>Ruta del curso</h2>
        <p className="lead">Cuatro semanas, dos unidades por semana. Cada unidad tiene tres momentos: <b>Aprendo</b> (la teoría), <b>Veo</b> (un ejemplo real) y <b>Practico</b> (juegos y actividades). Las unidades se marcan con ✓ al completar sus juegos.</p>
        <WeekMap />
        <div className="grid3 mt2">{['Comprender los fundamentos y objetivos del desarrollo organizacional y su aplicación práctica.', 'Identificar herramientas de diagnóstico organizacional y estrategias de intervención.', 'Diseñar propuestas simples de mejora del clima, la comunicación y el trabajo en equipo.'].map((t, i) => <div key={i} className="card"><span className="tag">Objetivo específico {i + 1}</span><p>{t}</p></div>)}</div>
        <div className="card bookCard mt2"><p className="kicker">Objetivo general del curso</p><p className="def" style={{ fontSize: 'clamp(19px,2vw,24px)' }}>Aplicar intervenciones básicas en el desarrollo organizacional para fomentar mejoras en la cultura, el clima laboral y la efectividad de los equipos dentro de las organizaciones.</p></div>
      </div></section>
      <Unit1 /><Unit2 /><Unit3 /><Unit4 /><Unit5 /><Unit6 /><Unit7 /><Unit8 />
      <section className="band mod" id="millon"><div className="wrap">
        <div className="modHead"><div><p className="modNum">Examen final · Repaso de todo el curso</p><h2>¿Quién quiere irse de vacaciones tranquilo?</h2></div></div>
        <Millon />
      </div></section>
      <section className="band mod" id="reto"><div className="wrap">
        <div className="modHead"><div><p className="modNum">Cierre del curso</p><h2>Reto relámpago final</h2></div></div>
        <p className="lead">Doce preguntas de todo el curso, con 20 segundos cada una. Usa «¿Quién responde?» para elegir a alguien del grupo.</p>
        <Quiz />
        <div className="grid2 block">
          <div><h3 className="h28">Ideas para llevarse</h3><ul className="clean big">{['El DO es un proceso planificado y participativo, no un evento aislado.', 'Primero se diagnostica el clima con datos; luego se interviene.', 'Las intervenciones pueden ser estructurales, de procesos, tecnológicas o humanas.', 'Comunicación, escucha y manejo de conflictos sostienen a los equipos.', 'Todo plan necesita objetivos SMART, indicadores y seguimiento.', 'El técnico de RR. HH. acompaña el cambio con ética y confidencialidad.'].map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          <Exit />
        </div>
      </div></section>
    </main>
    <Evaluacion />
    <Fuentes />
    <AnimatePresence>{card && <AnswerCard onClose={() => setCard(false)} />}</AnimatePresence>
    <FullHint show={fsFail} onClose={() => setFsFail(false)} />
    <AnimatePresence>{askAdmin && <AdminLogin onOk={adminOk} onClose={() => setAskAdmin(false)} />}</AnimatePresence>
    <AnimatePresence>{panel && teacher && <AdminPanel onClose={() => setPanel(false)} onLogout={adminLogout} onWorks={() => setWorksOpen(true)} />}</AnimatePresence>
    <AnimatePresence>{worksOpen && teacher && <FinalWorks onClose={() => setWorksOpen(false)} />}</AnimatePresence>
    <footer className="band"><div className="wrap small">Clase de Desarrollo Organizacional · ULICORI · Lectura base: Guízar Montúfar, <i>Desarrollo organizacional: principios y aplicaciones</i>, 4.ª ed. Los casos de empresas se resumen de información pública con fines educativos. Tu avance se guarda con tu cédula y solo el profesor puede verlo.</div></footer>
  </Ctx.Provider></MotionConfig>;
}

export default App;
export { useGame, useActRecord, Game, Flip, Tabs, MCQ, SortGame, Recap, Src, LET, spring, party, shuffle, Timer, Caso, Intel, Lienzo, Rubrica, Familias, Enfoques, Cycle };
