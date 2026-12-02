import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import * as D from './data.js';
import * as C from './course.js';
import { live, store } from './live.js';

const LET = ['A', 'B', 'C', 'D'];
const COLS = [['#7C3AED', '#fff'], ['#C4F82A', '#111827'], ['#111827', '#fff'], ['#f472b6', '#111827']];

const toQ = arr => arr.map(x => Array.isArray(x) ? { q: x[0], o: x[1], c: x[2] } : x);
const sets = {
  quiz: ['Reto final', toQ(D.quiz)], scen: ['Unidad 4 · ¿Qué intervención elegir?', D.scen], fam: ['Familias', D.famQuiz],
  u1: ['Unidad 1 · ¿Es DO?', C.u1yn], u2: ['Unidad 2 · Encuesta de clima', C.surveyQ], u3: ['Unidad 3 · Diagnóstico', C.goodQ], u4: ['Unidad 4 · Coaching GROW', C.growQ],
  u5: ['Unidad 5 · Escucha activa', C.listenQ], u6: ['Unidad 6 · Técnicas de resolución', C.techQ], u6c: ['Unidad 6 · Comunicación no violenta', C.cnvQ],
  u7: ['Unidad 7 · Objetivos SMART', C.smartQ], u8: ['Unidad 8 · Dilemas éticos', C.ethicsQ]
};
export function getQ(key) {
  if (!key) return null;
  const k = key.lastIndexOf('-'); const kind = key.slice(0, k), i = +key.slice(k + 1);
  const s = sets[kind]; if (!s || !s[1][i]) return null;
  const x = s[1][i]; return { text: x.q, o: x.o, c: x.c, label: `${s[0]} · pregunta ${i + 1}` };
}

export default function Student({ code: code0 }) {
  const [code, setCode] = useState((code0 || '').toUpperCase());
  const [team, setTeam] = useState(() => store.get('do-team', ''));
  const [joined, setJoined] = useState(false);
  const [st, setSt] = useState(null);
  const [err, setErr] = useState('');
  const [mine, setMine] = useState({});
  const [tab, setTab] = useState('q');
  const [exit, setExit] = useState('');
  const [exitMsg, setExitMsg] = useState('');
  const fails = useRef(0);

  useEffect(() => {
    if (!joined) return;
    let alive = true;
    const tick = async () => {
      try { const s = await live.state(code); if (!alive) return; if (!s) { setErr('No existe una sala con ese código.'); setJoined(false); return; } setSt(s); setErr(''); fails.current = 0; }
      catch (e) { fails.current++; if (fails.current > 2) setErr('Sin conexión. Reintentando…'); }
    };
    tick(); const t = setInterval(tick, 2000);
    return () => { alive = false; clearInterval(t); };
  }, [joined, code]);

  const join = e => { e.preventDefault(); if (!/^[A-Z0-9]{5}$/.test(code)) { setErr('El código tiene 5 letras o números.'); return; } store.set('do-team', team); setJoined(true); };
  const q = st && st.is_open ? getQ(st.current_q) : null;
  const send = async j => {
    setMine(m => ({ ...m, [st.current_q]: j }));
    try { const ok = await live.answer(code, st.current_q, j, team); if (!ok) setErr('La pregunta ya se cerró.'); } catch (e) { setErr('No se pudo enviar. Intenta de nuevo.'); }
  };
  const sendExit = async () => {
    if (!exit.trim()) { setExitMsg('Escribe tu respuesta primero.'); return; }
    try { const ok = await live.exit(code, team, exit.trim()); setExitMsg(ok ? '¡Enviada! Puedes corregirla y volver a enviarla.' : 'No se encontró la sala.'); } catch (e) { setExitMsg('No se pudo enviar. Intenta de nuevo.'); }
  };

  return <MotionConfig reducedMotion="user"><div className="stu">
    <header className="stuTop"><b>Intervenciones en DO</b>{joined && <span>Sala {code}{team ? ' · ' + team : ''}</span>}</header>
    {!joined ? <motion.form className="stuJoin" onSubmit={join} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <h1>Entra a la clase</h1>
      <p>Escribe el código que aparece en la pantalla del profesor.</p>
      <label>Código de la sala<input id="code" value={code} onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))} inputMode="text" autoCapitalize="characters" placeholder="ABCDE" /></label>
      <label>Tu equipo<select id="team" value={team} onChange={e => setTeam(e.target.value)}><option value="">Sin equipo</option>{[1, 2, 3, 4, 5, 6].map(n => <option key={n}>Equipo {n}</option>)}</select></label>
      <button className="stuBtn">Entrar</button>
      {err && <p className="stuErr" role="alert">{err}</p>}
      <p className="stuNote">No necesitas crear cuenta. Tus respuestas son anónimas: el profesor solo ve los totales y tu equipo.</p>
    </motion.form> : <>
      <div className="stuTabs"><button className={tab === 'q' ? 'on' : ''} onClick={() => setTab('q')}>Preguntas</button><button className={tab === 'x' ? 'on' : ''} onClick={() => setTab('x')}>Pregunta de salida</button></div>
      {err && <p className="stuErr" role="alert">{err}</p>}
      {tab === 'q' ? <AnimatePresence mode="wait">{q ? <motion.div key={st.current_q} className="stuQ" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
        <p className="stuLabel">{q.label}</p>
        <h2>{q.text}</h2>
        <div className="stuOpts">{q.o.map((o, j) => { const sel = mine[st.current_q] === j; return <motion.button key={j} className={sel ? 'sel' : ''} style={sel ? { background: COLS[j][0], color: COLS[j][1], borderColor: COLS[j][0] } : {}} onClick={() => send(j)} whileTap={{ scale: .96 }}>
          <span className="stuL" style={{ background: COLS[j][0], color: COLS[j][1] }}>{LET[j]}</span><span>{o}</span></motion.button>; })}</div>
        <p className="stuHint">{mine[st.current_q] !== undefined ? `Enviaste la ${LET[mine[st.current_q]]}. Puedes cambiarla mientras la pregunta esté abierta.` : 'Toca tu respuesta.'}</p>
      </motion.div> : <motion.div key="wait" className="stuWait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.span className="pulse" animate={{ scale: [1, 1.25, 1], opacity: [.6, 1, .6] }} transition={{ repeat: Infinity, duration: 1.6 }} />
        <h2>Esperando la siguiente pregunta</h2><p>Mira la pantalla del profesor. La pregunta aparecerá aquí sola.</p>
      </motion.div>}</AnimatePresence>
        : <div className="stuQ"><h2>¿Qué intervención aplicarías mañana en tu lugar de trabajo?</h2>
          <textarea id="exitS" value={exit} maxLength={500} onChange={e => setExit(e.target.value)} placeholder="Escribe una o dos frases" />
          <button className="stuBtn" onClick={sendExit}>Enviar</button><p className="stuHint" aria-live="polite">{exitMsg}</p></div>}
    </>}
  </div></MotionConfig>;
}
