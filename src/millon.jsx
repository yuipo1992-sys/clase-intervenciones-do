import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LADDER, SAFE, LEVELS, nota } from './millon.js';
import { useGame, party } from './App.jsx';
import { game } from './api.js';

const L = ['A', 'B', 'C', 'D'];
const SECS = 60;
const fmt = n => n.toLocaleString('es-CR');
const rnd = n => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } };

// Mezcla las opciones conservando cuál es la correcta.
const prep = q => { const idx = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = rnd(i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return { ...q, o: idx.map(i => q.o[i]), c: idx.indexOf(q.c) }; };
const safeWon = lvl => { let v = 0; SAFE.forEach(s => { if (lvl > s) v = LADDER[s]; }); return v; };

// Estado abierto/cerrado compartido, consultado al servidor cada pocos segundos.
function useGameOpen() {
  const [open, setOpen] = useState(null); // null = verificando
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true;
    const check = () => game.status().then(v => { if (alive) { setOpen(v); setErr(false); } }).catch(() => { if (alive) setErr(true); });
    check(); const t = setInterval(check, 6000);
    const vis = () => { if (!document.hidden) check(); };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; clearInterval(t); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return [open, setOpen, err];
}

export function GameSwitch({ open, setOpen, compact }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const flip = async () => {
    setBusy(true); setMsg('');
    try { setOpen(await game.set(!open)); } catch (e) { setMsg('No se pudo cambiar. Revisa la conexión e intenta de nuevo.'); }
    setBusy(false);
  };
  return <div className={'mlSwitch' + (open ? ' on' : '') + (compact ? ' compact' : '')}>
    <span className="mlDot" />
    <div className="mlSwTxt"><b>🏖️ El juego del examen: {open == null ? 'verificando…' : open ? 'ABIERTO' : 'CERRADO'}</b>
      <small>{open ? 'Los estudiantes pueden jugar ahora.' : 'Los estudiantes ven una pantalla de espera.'}</small></div>
    <button disabled={busy || open == null} onClick={flip}>{busy ? 'Guardando…' : open ? '🔒 Cerrar el juego' : '🔓 Abrir el juego'}</button>
    {msg && <p className="small mlSwErr">{msg}</p>}
  </div>;
}

export function GameSwitchLive() { const [open, setOpen] = useGameOpen(); return <GameSwitch open={open} setOpen={setOpen} compact />; }

export function Millon() {
  const { teacher } = useGame();
  const [open, setOpen, err] = useGameOpen();
  if (teacher) return <div className="mlTeach"><GameSwitch open={open} setOpen={setOpen} /><p className="small mlPrev">Vista del profesor: puedes probar el juego aunque esté cerrado. Tus partidas no se guardan como estudiante.</p><MillonGame /></div>;
  if (open) return <MillonGame />;
  return <div className="mlWrap"><div className="mlWait">
    <motion.span className="mlLock" animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2 }}>🔒</motion.span>
    <h3>El juego todavía está cerrado</h3>
    <p>El profesor lo abrirá cuando empiece el examen. <b>No recargues la página:</b> se abrirá aquí automáticamente.</p>
    <p className="small mlNote">{err ? 'Sin conexión por ahora; seguimos intentando…' : open == null ? 'Verificando…' : 'Esperando al profesor…'}</p>
  </div></div>;
}

function MillonGame() {
  const { saveMill, teacher } = useGame();
  const [phase, setPhase] = useState('intro'); // intro | play | end
  const [lvl, setLvl] = useState(0);
  const [qs, setQs] = useState([]);       // variante elegida por nivel
  const [q, setQ] = useState(null);
  const [sel, setSel] = useState(null);
  const [stage, setStage] = useState('ask'); // ask | confirm | reveal | right | wrong
  const [hidden, setHidden] = useState([]);
  const [hint, setHint] = useState(false);
  const [life, setLife] = useState({ fifty: true, hint: true, swap: true });
  const [left, setLeft] = useState(SECS);
  const [result, setResult] = useState(null);
  const box = useRef(null);

  const start = () => {
    const pick = LEVELS.map(v => rnd(v.length));
    setQs(pick); setLvl(0); setQ(prep(LEVELS[0][pick[0]])); setLife({ fifty: true, hint: true, swap: true });
    reset(); setResult(null); setPhase('play'); top();
  };
  const top = () => setTimeout(() => { const el = box.current; if (!el) return; const y = el.getBoundingClientRect().top + window.scrollY - 70; window.scrollTo({ top: y, behavior: 'smooth' }); }, 60);
  useEffect(() => { if (phase === 'end') top(); }, [phase]);
  const lad = useRef(null);
  useEffect(() => { const l = lad.current; const c = l && l.querySelector('.cur'); if (l && c && l.scrollWidth > l.clientWidth) l.scrollLeft = c.offsetLeft - l.clientWidth / 2 + c.offsetWidth / 2; }, [lvl, phase]);
  const reset = () => { setSel(null); setStage('ask'); setHidden([]); setHint(false); setLeft(SECS); };

  useEffect(() => {
    if (phase !== 'play' || stage !== 'ask' && stage !== 'confirm') return;
    if (left <= 0) { finish('time'); return; }
    const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t);
  }, [phase, stage, left]);

  const finish = why => {
    const correct = why === 'win' ? 15 : lvl;
    const prize = why === 'win' ? LADDER[14] : why === 'walk' ? (lvl ? LADDER[lvl - 1] : 0) : safeWon(lvl);
    setResult({ why, correct, prize }); setPhase('end'); if (!teacher) saveMill(correct);
    if (correct >= 10) party(220);
  };
  const confirm = () => {
    setStage('reveal');
    setTimeout(() => {
      if (sel === q.c) {
        setStage('right'); if (SAFE.includes(lvl)) party(140);
        if (lvl === 14) setTimeout(() => finish('win'), 1400);
      } else { setStage('wrong'); }
    }, 1600);
  };
  const next = () => { const n = lvl + 1; setLvl(n); setQ(prep(LEVELS[n][qs[n]])); reset(); top(); };
  const fifty = () => { const wrong = [0, 1, 2, 3].filter(i => i !== q.c); const keep = wrong[rnd(3)]; setHidden(wrong.filter(i => i !== keep)); setLife(l => ({ ...l, fifty: false })); };
  const swap = () => { const other = (qs[lvl] + 1) % LEVELS[lvl].length; const nq = [...qs]; nq[lvl] = other; setQs(nq); setQ(prep(LEVELS[lvl][other])); setSel(null); setStage('ask'); setHidden([]); setHint(false); setLeft(SECS); setLife(l => ({ ...l, swap: false })); };
  const locked = stage !== 'ask' && stage !== 'confirm';
  const pctT = left / SECS;

  if (phase === 'intro') return <div className="mlWrap" ref={box}>
    <div className="mlIntro">
      <motion.div className="mlLogo" initial={{ scale: .6, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 12 }}>
        <span>🏖️</span><b>¿Quién quiere irse de vacaciones tranquilo?</b><small>TEC-RH-06 · Desarrollo Organizacional</small>
      </motion.div>
      <ul className="mlRules">
        <li><b>15 preguntas</b> de las 8 unidades, de fáciles a difíciles.</li>
        <li><b>60 segundos</b> por pregunta. Si se acaba el tiempo, pierdes.</li>
        <li><b>Zonas seguras</b> en la pregunta 5 ({fmt(LADDER[4])} pts) y en la 10 ({fmt(LADDER[9])} pts).</li>
        <li><b>3 comodines</b>, uno de cada uno: 50:50, Pista y Cambiar pregunta.</li>
        <li>Puedes <b>retirarte</b> en cualquier momento con lo que llevas.</li>
      </ul>
      <p className="small mlNote">Tu resultado queda registrado para el profesor: el mejor nivel alcanzado y tu primer intento.</p>
      <motion.button className="mlGo" onClick={start} whileHover={{ scale: 1.04 }} whileTap={{ scale: .96 }}>Empezar el reto</motion.button>
    </div>
  </div>;

  if (phase === 'end') return <div className="mlWrap" ref={box}>
    <motion.div className="mlEnd" initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }}>
      <span className="mlBig">{result.why === 'win' ? '🏖️' : result.correct >= 10 ? '🎉' : result.correct >= 5 ? '👏' : '💪'}</span>
      <h3>{result.why === 'win' ? '¡Te vas de vacaciones tranquilo!' : result.why === 'walk' ? 'Te retiraste a tiempo' : result.why === 'time' ? 'Se acabó el tiempo' : 'Respuesta incorrecta'}</h3>
      <div className="mlNota ok"><small>Tu nota</small><b>{nota(result.correct)}</b><span>de 100</span></div>
      <p>Respondiste bien <b>{result.correct} de 15</b> preguntas · {fmt(result.prize)} puntos en el juego.</p>
      {result.why !== 'win' && result.why !== 'walk' && q && <div className="mlWhy"><p className="small">La respuesta correcta era <b>{L[q.c]}: {q.o[q.c]}</b>.</p><p className="small">{q.w}</p></div>}
      <motion.button className="mlGo" onClick={start} whileTap={{ scale: .96 }}>Jugar de nuevo</motion.button>
    </motion.div>
  </div>;

  return <div className="mlWrap" ref={box}>
    <div className="mlGame">
      <div className="mlMain">
        <div className="mlTop">
          <div className="mlLevel"><small>Pregunta</small><b>{lvl + 1}<span>/15</span></b></div>
          <div className="mlFor"><small>Por</small><b>{fmt(LADDER[lvl])} pts</b></div>
          <div className={'mlTime' + (left <= 10 ? ' hot' : '')} aria-label={`Quedan ${left} segundos`}>
            <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" className="bg" /><circle cx="22" cy="22" r="19" className="fg" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - pctT * 100} /></svg><b>{left}</b>
          </div>
        </div>
        <div className="mlLives">
          <button disabled={!life.fifty || locked} onClick={fifty} title="Quita dos respuestas incorrectas">50:50</button>
          <button disabled={!life.hint || locked} onClick={() => { setHint(true); setLife(l => ({ ...l, hint: false })); }} title="Muestra una pista">💡 Pista</button>
          <button disabled={!life.swap || locked} onClick={swap} title="Cambia por otra pregunta del mismo nivel">🔄 Cambiar</button>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={lvl + q.q} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .3 }}>
            <div className="mlQ">{q.q}</div>
            {hint && <motion.p className="mlHint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>💡 {q.h}</motion.p>}
            <div className="mlOpts">{q.o.map((o, i) => {
              const gone = hidden.includes(i);
              const cls = stage === 'reveal' && i === sel ? 'wait' : (stage === 'right' || stage === 'wrong') && i === q.c ? 'ok' : stage === 'wrong' && i === sel ? 'no' : i === sel ? 'sel' : '';
              return <motion.button key={i} className={'mlO ' + cls} disabled={gone || locked} onClick={() => { setSel(i); setStage('confirm'); }} style={{ visibility: gone ? 'hidden' : 'visible' }} whileTap={{ scale: .98 }}>
                <span className="mlL">{L[i]}</span><span>{o}</span></motion.button>;
            })}</div>
          </motion.div>
        </AnimatePresence>
        <div className="mlAct">
          {stage === 'ask' && <button className="mlWalk" onClick={() => finish('walk')} disabled={lvl === 0}>Retirarme con {fmt(lvl ? LADDER[lvl - 1] : 0)} pts</button>}
          {stage === 'confirm' && <><b className="mlAsk">¿Es tu respuesta final?</b><button className="mlGo sm" onClick={confirm}>Sí, respuesta final</button><button onClick={() => { setSel(null); setStage('ask'); }}>Cambiar</button></>}
          {stage === 'reveal' && <b className="mlAsk pulse">Veamos…</b>}
          {stage === 'right' && lvl < 14 && <><b className="mlAsk okc">¡Correcto! {SAFE.includes(lvl) ? '🔒 Zona segura alcanzada.' : ''}</b><button className="mlGo sm" onClick={next}>Siguiente pregunta →</button></>}
          {stage === 'wrong' && <><b className="mlAsk noc">Incorrecto.</b><button className="mlGo sm" onClick={() => finish('wrong')}>Ver resultado</button></>}
        </div>
        {(stage === 'right' || stage === 'wrong') && <p className="mlExp">{q.w}</p>}
      </div>
      <ol ref={lad} className="mlLadder" aria-label="Escalera de puntos">{LADDER.map((v, i) => i).reverse().map(i => <li key={i} style={{ '--o': i }} className={(i === lvl ? 'cur ' : '') + (i < lvl ? 'done ' : '') + (SAFE.includes(i) ? 'safe' : '')}><span>{i + 1}</span><b>{fmt(LADDER[i])}</b></li>)}</ol>
    </div>
  </div>;
}
