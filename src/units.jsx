import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import * as C from './course.js';
import * as D from './data.js';
import { GroupWheel, DiagSim } from './sim.jsx';
import { useGame, useActRecord, Game, Flip, Tabs, MCQ, SortGame, Recap, Src, LET, spring, party, shuffle, Timer, Caso, Intel, Lienzo, Rubrica, Familias, Enfoques, Cycle } from './App.jsx';

/* ---------- piezas ---------- */
export function Unit({ id, n, week, title, children, tone }) {
  const { teacher, mobile, openU, openUnit, closeUnit, done } = useGame();
  const G = guides[id];
  const [seen, setSeen] = useState(false);
  const isOpen = !mobile || openU === id;
  useEffect(() => { if (isOpen) setSeen(true); }, [isOpen]);
  const topics = React.Children.toArray(children).filter(c => c.props && c.props.title && c.props.code).map(c => [c.props.code, c.props.title]);
  const next = C.units[n];
  return <section id={id} className={'band mod unit ' + (tone || '') + (mobile && !isOpen ? ' uClosed' : '')}><div className="wrap">
    {mobile && !isOpen && <motion.button className="uCard" onClick={() => openUnit(id)} whileTap={{ scale: .98 }} aria-expanded="false">
      <span className="uTop"><span className="uNum">{done[id] ? '✓' : n}</span><span className="modNum">Semana {week} · Unidad {n}</span></span>
      <span className="uTitle">{title}</span>
      <span className="uTopics">{topics.slice(0, 4).map(t => <span key={t[0]}><b>{t[0]}</b> {t[1]}</span>)}{topics.length > 4 && <span className="small">y {topics.length - 4} tema{topics.length - 4 > 1 ? 's' : ''} más</span>}</span>
      <span className="uGo">Abrir unidad →</span>
    </motion.button>}
    {seen && <div hidden={!isOpen}>
      <div className="modHead"><div><p className="modNum">Semana {week} · Unidad {n}</p><h2>{title}</h2></div><div className="steps"><span>Aprendo</span><span>Veo</span><span>Practico</span></div></div>
      {mobile && <button className="uClose" onClick={() => closeUnit(id)}>✕ Cerrar unidad</button>}
      {teacher && G && <motion.details className="guideBox" open initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <summary><span className="gLock" aria-hidden="true">●</span> Guía docente · Unidad {n}</summary>
        <p><b>Objetivo:</b> {G.obj}</p>
        <p className="gk">Secuencia sugerida</p><ol>{G.seq.map((s, i) => <li key={i}>{s}</li>)}</ol>
        {G.q.map((q, i) => <div key={i} className="gq"><p><b>Pregunta para discusión:</b> {q[0]}</p><p><b>Respuesta esperada:</b> {q[1]}</p></div>)}
        <p className="small mt">Ajusta los tiempos a la duración real de tu sesión.</p>
      </motion.details>}
      {children}
      {mobile && <div className="uEnd">
        {next ? <button className="uNext" onClick={() => openUnit(next[0])}><span className="small">Siguiente</span><b>Unidad {n + 1}: {next[1]} →</b></button>
          : <button className="uNext" onClick={() => { closeUnit(id, false); setTimeout(() => document.getElementById('reto')?.scrollIntoView(), 30); }}><span className="small">Siguiente</span><b>Reto final del curso →</b></button>}
        <button className="uClose" onClick={() => closeUnit(id)}>Cerrar unidad</button>
      </div>}
    </div>}
  </div></section>;
}
function Sub({ code, kind, title, children }) {
  return <div className="sub block">
    <div className="subH"><span className={'kind k' + kind}>{kind}</span>{code && <span className="code">{code}</span>}<h3>{title}</h3></div>
    {children}
  </div>;
}
function Activity({ title, from, children }) {
  return <div className="act block"><p className="actK">Actividad del programa{from ? ' · ' + from : ''}</p><h3>{title}</h3>{children}</div>;
}
function Copy({ text, label = 'Copiar' }) {
  const [m, setM] = useState('');
  const go = async () => {
    const t = typeof text === 'function' ? text() : text;
    try { await navigator.clipboard.writeText(t); setM('Copiado.'); return; } catch (e) { /* respaldo abajo */ }
    try {
      const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); document.body.removeChild(ta);
      setM(ok ? 'Copiado.' : 'No se pudo copiar: mantén presionado el texto para copiarlo.');
    } catch (e) { setM('No se pudo copiar: mantén presionado el texto para copiarlo.'); }
  };
  return <span className="row"><button onClick={go}>{label}</button><span className="small" aria-live="polite">{m}</span></span>;
}
function OrderList({ id, items, mod, pts = 20, label }) {
  const { addXp, finish } = useGame(); const rec = useActRecord();
  const fresh = () => { let s; do { s = shuffle(items.map((_, i) => i)); } while (s.every((v, i) => v === i)); return s; };
  const [ord, setOrd] = useState(fresh);
  const [chk, setChk] = useState(false);
  const scored = useRef(false);
  const ok = ord.filter((v, i) => v === i).length;
  const mv = (k, d) => { const j = k + d; if (j < 0 || j >= ord.length) return; const n = ord.slice(); [n[k], n[j]] = [n[j], n[k]]; setOrd(n); setChk(false); };
  const check = () => { setChk(true); rec(ok, items.length); if (ok === items.length) { finish(mod); party(); if (!scored.current) { scored.current = true; addXp(pts); } } };
  return <>
    <Reorder.Group axis="y" values={ord} onReorder={v => { setOrd(v); setChk(false); }} className="reo">
      {ord.map((v, k) => <Reorder.Item key={v} value={v} className={'reoItem' + (chk ? (v === k ? ' good' : ' wrong') : '')} whileDrag={{ scale: 1.03 }}>
        <span className="grip" aria-hidden="true">⋮⋮</span><span style={{ flex: 1 }}>{label(items[v])}</span>
        <button className="mini" onClick={() => mv(k, -1)} aria-label="Subir">↑</button><button className="mini" onClick={() => mv(k, 1)} aria-label="Bajar">↓</button>
      </Reorder.Item>)}
    </Reorder.Group>
    <div className="row mt"><button className="dark" onClick={check}>Comprobar</button><button onClick={() => { setOrd(fresh()); setChk(false); }}>Mezclar de nuevo</button></div>
    {chk && <p className="fb">{ok === items.length ? '¡Perfecto!' : `${ok} de ${items.length} en su lugar. Ajusta las rojas.`}</p>}
  </>;
}
const toItems = arr => arr.map(x => ({ q: x.q, o: x.o, c: x.c, f: x.f }));

/* ---------- guías docentes ---------- */
const guides = {
  u1: { obj: 'Comprender qué es el DO, cómo surgió, para qué sirve y qué papel juega RR. HH.', seq: ['Exposición dialogada: compara las tres definiciones y pide subrayar palabras clave.', 'Línea de tiempo: recórrela y luego el juego de ordenar.', 'Objetivos del DO y cambio de Lewin con un ejemplo del grupo.', 'Roles de RR. HH. (Ulrich) y juego de clasificar.', 'Caso Intel Costa Rica: adaptación al cambio.', 'Juego «¿Es DO?» con la Tarjeta A/B/C/D.'], q: [['¿Por qué un taller aislado no es DO?', 'Porque no parte de un diagnóstico ni tiene objetivos, participación ni seguimiento.'], ['¿Qué rol de RR. HH. es más débil en las organizaciones que conocen?', 'Suele ser el de socio estratégico o agente de cambio: RR. HH. queda solo en lo administrativo.']] },
  u2: { obj: 'Distinguir cultura de clima, conocer técnicas para evaluar el clima y los factores que lo afectan.', seq: ['Iceberg de Schein con ejemplos de empresas conocidas.', 'Tabla cultura frente a clima y juego de clasificar.', 'Técnicas de evaluación: ventajas y límites.', 'Factores que afectan el clima.', 'Caso Microsoft como ejemplo real de cambio cultural.', 'Actividad de mapeo cultural en equipos.', 'Análisis de una encuesta de clima de ejemplo.'], q: [['Si la cultura cambia en años, ¿por qué vale la pena medir el clima cada año?', 'Porque el clima reacciona rápido a la gestión y sirve como alerta temprana.']] },
  u3: { obj: 'Elaborar instrumentos de diagnóstico, aplicarlos, interpretar resultados y formular recomendaciones.', seq: ['Construcción de la encuesta: reglas de una buena pregunta.', 'Guía de entrevista y simulación de entrevista en tríos.', 'Cálculo del % favorable con la calculadora.', 'FODA interno de RR. HH. en equipos.', 'De hallazgos a recomendaciones.'], q: [['¿Qué hacer si muy pocas personas responden la encuesta?', 'Revisar la confianza y la comunicación del propósito; interpretar con cautela y complementar con entrevistas.']] },
  u4: { obj: 'Reconocer los tipos de intervención y diseñar intervenciones individuales y grupales con enfoque participativo.', seq: ['Los cuatro tipos de intervención y juego de clasificar.', 'Coaching con el modelo GROW: práctica en parejas.', 'Retroalimentación con el modelo SBI.', 'Intervenciones grupales y escalera de participación.', 'Escenarios con la Tarjeta A/B/C/D.', 'Inicio del proyecto grupal con el lienzo.'], q: [['¿Una intervención tecnológica puede fracasar por razones humanas?', 'Sí: sin capacitación, comunicación y participación, las personas no adoptan la herramienta.']] },
  u5: { obj: 'Aplicar principios de comunicación, escucha activa y herramientas de trabajo colaborativo.', seq: ['Principios de comunicación organizacional.', 'Escucha activa: práctica en parejas con el juego.', 'Herramientas colaborativas y acuerdos de equipo.', 'Las cinco dinámicas de Google.', 'Dinámicas de integración (elige una al azar) y 1-2-4-Todos.', 'Roles rotativos para el liderazgo compartido.'], q: [['¿Qué diferencia hay entre oír y escuchar?', 'Oír es percibir sonidos; escuchar es prestar atención para comprender, incluida la emoción.']] },
  u6: { obj: 'Identificar tipos de conflicto, elegir la técnica de resolución y usar retroalimentación y comunicación no violenta.', seq: ['Tipos de conflicto y juego de clasificar.', 'Negociación, mediación y arbitraje: quién decide.', 'Retroalimentación preventiva con SBI.', 'Comunicación no violenta: construye la frase.', 'Gestión emocional: respiración guiada.', 'Role-play de situaciones de conflicto en tríos con observador.'], q: [['¿Por qué un conflicto estructural no se resuelve solo con un taller de comunicación?', 'Porque su causa está en el diseño (roles, incentivos, procesos); hay que intervenir la estructura.']] },
  u7: { obj: 'Elaborar una propuesta de intervención con objetivos SMART, indicadores y un plan de seguimiento.', seq: ['Estructura de una propuesta.', 'Objetivos SMART: juego y constructor.', 'Indicadores de clima y desempeño con la calculadora.', 'Seguimiento y evaluación de impacto (Kirkpatrick).', 'Completar el lienzo del proyecto grupal.', 'Presentación de proyectos con orden al azar y cronómetro.'], q: [['¿Por qué medir antes de intervenir?', 'Sin línea base no se puede demostrar el cambio.']] },
  u8: { obj: 'Reflexionar sobre las funciones, competencias, aportes y ética del técnico de RR. HH. en DO.', seq: ['Funciones operativas y estratégicas: juego.', 'Autoevaluación de competencias.', 'Aportes al bienestar.', 'Dilemas de ética y confidencialidad.', 'Reflexión guiada.', 'Reto final y pregunta de salida.'], q: [['¿Cómo responder a una jefatura que pide datos confidenciales?', 'Con respeto, explicando que la confidencialidad protege la confianza y el diagnóstico; ofrecer resultados agregados.']] }
};

/* ---------- Unidad 1 ---------- */
function Definitions() {
  const [i, setI] = useState(0);
  const keys = ['planificado', 'toda la organización', 'ciencias del comportamiento', 'efectividad', 'personas', 'participación'];
  return <>
    <Tabs id="defs" items={C.u1defs.map(d => d[0])} value={i} onChange={setI} />
    <AnimatePresence mode="wait"><motion.blockquote key={i} className="quoteCard" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <p>{C.u1defs[i][1]}</p><cite>{i < 2 ? C.u1defs[i][0] + ' (paráfrasis)' : 'Síntesis para la clase'}</cite>
    </motion.blockquote></AnimatePresence>
    <p className="small mt">Palabras clave que aparecen en casi todas las definiciones:</p>
    <div className="chips">{keys.map((k, j) => <motion.span key={k} initial={{ opacity: 0, scale: .8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: j * .06 }}>{k}</motion.span>)}</div>
  </>;
}
function History() {
  return <div className="hScroll" role="list">{C.history.map((h, i) => <motion.div role="listitem" key={i} className="hCard" whileHover={{ y: -6 }} transition={spring}>
    <span className="hYear">{h[0]}</span><h4>{h[1]}</h4><p>{h[2]}</p></motion.div>)}</div>;
}
function Lewin() {
  const [s, setS] = useState(0);
  const st = [['Descongelar', 'Preparar el cambio: mostrar por qué es necesario y reducir resistencias.', '#a78bfa'], ['Cambiar', 'Implementar el cambio con apoyo, capacitación y participación.', '#7C3AED'], ['Recongelar', 'Consolidar: nuevas rutinas, reconocimiento y seguimiento para que el cambio dure.', '#C4F82A']];
  return <div className="lewin">
    <div className="lewinRow">{st.map((x, i) => <button key={i} className={'lw' + (s === i ? ' on' : '')} onClick={() => setS(i)} style={{ '--c': x[2] }}>
      <motion.span className="cube" animate={{ borderRadius: i === 1 ? '40%' : '12%', rotate: s === i ? (i === 1 ? 20 : 0) : 0, scale: s === i ? 1.1 : 1 }} transition={spring} /><b>{i + 1}. {x[0]}</b></button>)}</div>
    <AnimatePresence mode="wait"><motion.p key={s} className="lewinTxt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{st[s][1]}</motion.p></AnimatePresence>
  </div>;
}

export function Unit1() {
  return <Unit id="u1" n={1} week={1} title={C.units[0][1]}>
    <Sub code="1.1" kind="Aprendo" title="Definición de desarrollo organizacional"><Definitions /></Sub>
    <Sub code="1.2" kind="Aprendo" title="Historia y evolución del DO"><p className="small">Desliza para recorrer la historia.</p><History />
      <Game title="Juego: ordena la historia del DO" hint="Arrastra o usa las flechas: del más antiguo al más reciente."><OrderList id="hist" mod="u1" pts={20} items={C.history.slice(0, 6)} label={h => h[1]} /></Game>
      <details className="more mt"><summary>Para profundizar: DO diagnóstico y DO dialógico</summary><Enfoques /></details>
    </Sub>
    <Sub code="1.3" kind="Aprendo" title="Objetivos principales del DO">
      <div className="grid3">{C.u1obj.map((o, i) => <motion.div key={i} className="card objCard" whileHover={{ y: -6 }} transition={spring}><span className="objN">{i + 1}</span><h3>{o[0]}</h3><p className="mt">{o[1]}</p><p className="small mt">{o[2]}</p></motion.div>)}</div>
      <p className="kicker mt2">La adaptación al cambio según Kurt Lewin</p><Lewin />
    </Sub>
    <Sub code="1.4" kind="Aprendo" title="Rol estratégico del área de RR. HH. en el DO">
      <p>Dave Ulrich (1997) propone que RR. HH. cumple cuatro roles. En DO, los de <b>agente de cambio</b> y <b>socio estratégico</b> son centrales.</p>
      <div className="ulrich mt">{C.ulrich.map((u, i) => <motion.div key={i} className={'uq uq' + i} whileHover={{ scale: 1.03 }}><b>{u[0]}</b><span>{u[1]}</span></motion.div>)}</div>
      <Game title="Juego: ¿qué rol de RR. HH. es?" hint="Lleva cada tarea al rol que le corresponde."><SortGame id="g-u1r" mod="u1" pts={30} bins={[['se', 'Socio estratégico'], ['ch', 'Agente de cambio'], ['de', 'Defensor de las personas'], ['ea', 'Experto administrativo']]} items={C.u1roles} /></Game>
    </Sub>
    <Sub kind="Veo" title="Ejemplo real: adaptarse al cambio"><Intel /></Sub>
    <Game title="Juego: ¿es una intervención de DO?" hint="Pueden responder con la Tarjeta A/B/C/D en el celular."><MCQ items={C.u1yn} mod="u1" cols livePrefix="u1" /></Game>
    <Recap items={['El DO es un esfuerzo planificado y participativo para mejorar la efectividad y la salud de la organización.', 'Nace con Lewin y la investigación-acción en los años 40 y hoy incorpora agilidad, datos y bienestar.', 'Sus objetivos: mejora continua, participación y adaptación al cambio.', 'RR. HH. es socio estratégico y agente de cambio, no solo un área administrativa.']} />
  </Unit>;
}

/* ---------- Unidad 2 ---------- */
function Iceberg() {
  const [i, setI] = useState(0);
  return <div className="iceWrap">
    <div className="ice" role="group" aria-label="Iceberg de la cultura">
      <div className="water" aria-hidden="true" />
      {C.iceberg.map((l, k) => <motion.button key={k} className={'iceL il' + k + (i === k ? ' on' : '')} onClick={() => setI(k)} whileHover={{ scale: 1.02 }} animate={{ y: i === k ? -4 : 0 }}>{l[0]}</motion.button>)}
      <span className="wl">Línea de flotación</span>
    </div>
    <AnimatePresence mode="wait"><motion.div key={i} className="card bgw" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <p className="kicker">Nivel {i + 1} de 3</p><h3 className="h26">{C.iceberg[i][0]}</h3><p className="mt">{C.iceberg[i][1]}</p><p className="small mt"><b>{C.iceberg[i][2]}</b></p>
    </motion.div></AnimatePresence>
  </div>;
}
function CultureMap() {
  const [v, setV] = useState({ org: 'Una cadena de comida rápida', a: 'Uniformes iguales, saludo estándar, mostrador abierto a la cocina', b: 'Rapidez, limpieza, servicio amable', c: '«Un cliente que espera es un cliente perdido»' });
  const f = [['a', 'Artefactos y símbolos: ¿qué se ve?'], ['b', 'Valores y normas: ¿qué se dice que es importante?'], ['c', 'Supuestos básicos: ¿qué se cree sin decirlo?']];
  return <div className="grid2 mt">
    <form className="form" onSubmit={e => e.preventDefault()}>
      <label>Organización<input id="cm-org" value={v.org} onChange={e => setV({ ...v, org: e.target.value })} /></label>
      {f.map(x => <label key={x[0]}>{x[1]}<textarea id={'cm-' + x[0]} value={v[x[0]]} onChange={e => setV({ ...v, [x[0]]: e.target.value })} style={{ minHeight: 70, margin: 0 }} /></label>)}
    </form>
    <div><div className="miniIce"><p className="miOrg">{v.org || 'Organización'}</p><div className="mi mi0">{v.a || '—'}</div><div className="miWater">línea de flotación</div><div className="mi mi1">{v.b || '—'}</div><div className="mi mi2">{v.c || '—'}</div></div>
      <div className="row mt"><Copy text={() => `Mapa cultural: ${v.org}\nArtefactos: ${v.a}\nValores y normas: ${v.b}\nSupuestos: ${v.c}`} label="Copiar mapa" /></div>
      <p className="small mt">El ejemplo es ilustrativo. Reemplácenlo con una organización que conozcan.</p></div>
  </div>;
}
function SurveyAnalyzer() {
  const rows = C.dims.map(d => { const r = C.sampleResults[d]; const fav = r[3] + r[4], des = r[0] + r[1]; const avg = r.reduce((s, p, i) => s + p * (i + 1), 0) / 100; return { d, r, fav, des, avg }; });
  const sorted = rows.slice().sort((a, b) => a.fav - b.fav);
  const col = ['#ef4444', '#f59e0b', '#9ca3af', '#a78bfa', '#7C3AED'];
  return <>
    <p className="small">Resultados de ejemplo (ficticios) de una encuesta de clima, por dimensión. Escala: 1 = Totalmente en desacuerdo, 5 = Totalmente de acuerdo.</p>
    <div className="legend mt">{['1', '2', '3', '4', '5'].map((l, i) => <span key={l}><i style={{ background: col[i] }} />{l}</span>)}</div>
    <div className="survey mt">{rows.map((x, k) => <div key={x.d} className="sRow">
      <span className="sLab">{x.d}</span>
      <div className="sBar">{x.r.map((p, i) => <motion.i key={i} style={{ background: col[i] }} initial={{ width: 0 }} whileInView={{ width: p + '%' }} viewport={{ once: true }} transition={{ delay: k * .08 + i * .04, duration: .5 }} title={`${p} % respondió ${i + 1}`} />)}</div>
      <span className="sFav"><b>{x.fav} %</b> favorable</span>
    </div>)}</div>
    <div className="grid2 mt2">
      <div className="card bgw"><p className="kicker">Cómo se lee</p><ul className="clean"><li><b>% favorable</b> = respuestas 4 y 5.</li><li><b>% desfavorable</b> = respuestas 1 y 2.</li><li>Fortaleza más clara: <b>{sorted[sorted.length - 1].d}</b> ({sorted[sorted.length - 1].fav} % favorable).</li><li>Área de mejora prioritaria: <b>{sorted[0].d}</b> ({sorted[0].fav} % favorable y {sorted[0].des} % desfavorable).</li></ul></div>
      <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Preguntas para analizar en equipo</p><ol className="clean"><li>¿Qué dimensiones preocupan más y por qué?</li><li>¿Qué factores (liderazgo, comunicación, estructura) podrían explicarlo?</li><li>¿Qué preguntarían en una entrevista para entender mejor el resultado?</li></ol></div>
    </div>
  </>;
}

export function Unit2() {
  return <Unit id="u2" n={2} week={1} title={C.units[1][1]} tone="tint">
    <Sub code="2.1" kind="Aprendo" title="Cultura organizacional: valores, normas y símbolos">
      <p>La cultura es el conjunto de valores, normas, creencias y símbolos que comparten los miembros de una organización y que orientan su conducta. Edgar Schein (1985) la explica en tres niveles, como un iceberg. Toca cada nivel.</p>
      <Iceberg />
    </Sub>
    <Sub code="2.2" kind="Aprendo" title="Diferencia entre cultura y clima laboral">
      <div className="scroll"><table className="cmpT stack"><thead><tr><th></th><th>Cultura</th><th>Clima</th></tr></thead><tbody>{C.cultClima.map((r, i) => <tr key={i}><td data-l="">{r[0]}</td><td data-l="Cultura">{r[1]}</td><td data-l="Clima">{r[2]}</td></tr>)}</tbody></table></div>
      <Game title="Juego: ¿cultura o clima?" hint="Clasifica cada afirmación."><SortGame id="g-u2" mod="u2" pts={30} bins={[['cu', 'Cultura'], ['cl', 'Clima']]} items={C.ccSort} /></Game>
    </Sub>
    <Sub code="2.3" kind="Aprendo" title="Técnicas para evaluar el clima">
      <div className="grid3">{C.techniques.map((t, i) => <motion.div key={i} className="card bgw" whileHover={{ y: -5 }} transition={spring}><span className="tag">{t[0]}</span><p>{t[1]}</p><p className="mt"><b>Ventaja:</b> {t[2]}</p><p className="mt"><b>Límite:</b> {t[3]}</p></motion.div>)}</div>
      <p className="small mt">Lo ideal es combinarlas: la encuesta dice «qué» y «cuánto»; la entrevista y la observación dicen «por qué».</p>
    </Sub>
    <Sub code="2.4" kind="Aprendo" title="Factores que afectan el clima">
      <div className="grid2">{C.factors.map((f, i) => <div key={i} className={'card factor f' + i}><h3>{f[0]}</h3><p className="mt">{f[1]}</p></div>)}</div>
    </Sub>
    <Sub kind="Veo" title="Ejemplo real: Microsoft cambia su cultura"><Caso noTimer /></Sub>
    <Activity title="Mapeo cultural" from="Semana 1"><p>En equipos, elijan una organización que conozcan y completen su iceberg cultural.</p><CultureMap /></Activity>
    <Activity title="Análisis de una encuesta de clima" from="Semana 1"><SurveyAnalyzer /><Game title="Juego: interpreta la encuesta"><MCQ items={C.surveyQ} mod="u2" cols livePrefix="u2" /></Game></Activity>
    <Recap items={['Cultura: valores, normas, símbolos y supuestos compartidos; cambia lentamente.', 'Clima: cómo se percibe y se siente trabajar aquí; cambia más rápido.', 'El clima se evalúa con encuestas, entrevistas y observación, idealmente combinadas.', 'Liderazgo, comunicación y estructura son factores clave del clima.']} />
  </Unit>;
}

/* ---------- Unidad 3 ---------- */
function SurveyBuilder() {
  const [items, setItems] = useState(C.surveyItems);
  const [t, setT] = useState(''), [d, setD] = useState(C.dims[0]);
  const [ans, setAns] = useState({});
  const add = e => { e.preventDefault(); if (!t.trim()) return; setItems([...items, [d, t.trim()]]); setT(''); };
  const rules = ['Una sola idea por pregunta.', 'Redactada en positivo y en primera persona («Recibo…»).', 'Neutral: no sugiere la respuesta.', 'Agrupada por dimensión o factor.', 'Anónima y con propósito explicado.'];
  return <div className="grid2">
    <div>
      <p className="kicker">Reglas de una buena pregunta</p><ul className="clean">{rules.map(r => <li key={r}>{r}</li>)}</ul>
      <form className="form mt" onSubmit={add}>
        <label>Nueva afirmación<input id="sb-t" value={t} onChange={e => setT(e.target.value)} placeholder="Ej.: Las metas de mi área son claras." /></label>
        <label>Dimensión<select id="sb-d" value={d} onChange={e => setD(e.target.value)}>{C.dims.map(x => <option key={x}>{x}</option>)}</select></label>
        <div className="row"><button className="dark">Agregar a la encuesta</button><Copy text={() => 'Encuesta de clima\nEscala: 1 Totalmente en desacuerdo · 2 En desacuerdo · 3 Neutral · 4 De acuerdo · 5 Totalmente de acuerdo\n\n' + items.map((x, i) => `${i + 1}. [${x[0]}] ${x[1]}`).join('\n')} label="Copiar encuesta" /></div>
      </form>
    </div>
    <div className="surveyPrev"><p className="kicker">Vista previa (puedes responderla)</p>
      <AnimatePresence>{items.map((x, i) => <motion.div key={x[1]} className="spItem" layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        <p><span className="spDim">{x[0]}</span>{x[1]}</p>
        <div className="likert" role="radiogroup" aria-label={x[1]}>{[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={ans[i] === n} className={ans[i] === n ? 'on' : ''} onClick={() => setAns({ ...ans, [i]: n })}>{n}</button>)}
          {i >= C.surveyItems.length && <button className="del" onClick={() => setItems(items.filter((_, k) => k !== i))} aria-label="Quitar">✕</button>}</div>
      </motion.div>)}</AnimatePresence>
    </div>
  </div>;
}
function FavCalc() {
  const [c, setC] = useState([2, 4, 6, 10, 8]);
  const tot = c.reduce((s, v) => s + v, 0); const fav = tot ? Math.round(100 * (c[3] + c[4]) / tot) : 0; const des = tot ? Math.round(100 * (c[0] + c[1]) / tot) : 0; const avg = tot ? (c.reduce((s, v, i) => s + v * (i + 1), 0) / tot).toFixed(2) : '—';
  return <div className="calc">
    <div className="calcIn">{c.map((v, i) => <label key={i}>Respuestas «{i + 1}»<input type="number" min="0" inputMode="numeric" value={v} onChange={e => setC(c.map((x, k) => k === i ? Math.max(0, +e.target.value || 0) : x))} /></label>)}</div>
    <div className="calcOut"><div><span>Total</span><b>{tot}</b></div><div><span>Promedio</span><b>{avg}</b></div><div className="hi"><span>% favorable</span><motion.b key={fav} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>{fav} %</motion.b></div><div><span>% desfavorable</span><b>{des} %</b></div></div>
    <p className="small">% favorable = (respuestas 4 + respuestas 5) ÷ total × 100. Los números iniciales son de ejemplo.</p>
  </div>;
}
function InterviewSim() {
  const personas = [['Ana, cajera con 6 años en la empresa', 'Se siente poco reconocida; valora mucho a sus compañeras; se entera de los cambios por rumores.'], ['Luis, supervisor nuevo', 'Quiere mejorar, pero no recibe capacitación; siente presión por las metas.'], ['María, analista de servicio', 'Le gusta su trabajo, pero su carga aumentó; teme opinar en reuniones.'], ['Jorge, técnico de mantenimiento', 'Le faltan herramientas; tiene buena relación con su jefe, pero no con otra área.']];
  const [p, setP] = useState(0);
  const check = ['Explicó el propósito y la confidencialidad', 'Hizo preguntas abiertas', 'No sugirió respuestas', 'Pidió ejemplos concretos', 'Parafraseó para confirmar', 'Cerró explicando el seguimiento'];
  const [ck, setCk] = useState({});
  return <div className="grid2">
    <div className="card bgw"><p className="kicker">Roles en tríos</p><ul className="clean"><li><b>Entrevistador:</b> usa la guía de la izquierda.</li><li><b>Entrevistado:</b> representa el personaje (no lo lee en voz alta).</li><li><b>Observador:</b> marca la lista de cotejo.</li></ul>
      <div className="row mt"><button className="dark" onClick={() => { setP((p + 1 + Math.floor(Math.random() * (personas.length - 1))) % personas.length); setCk({}); }}>Otro personaje al azar</button></div>
      <AnimatePresence mode="wait"><motion.div key={p} className="persona mt" initial={{ rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 90, opacity: 0 }}><b>{personas[p][0]}</b><p>{personas[p][1]}</p></motion.div></AnimatePresence>
      <p className="small mt">Personajes ficticios para practicar.</p></div>
    <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Lista de cotejo del observador</p>
      {check.map((c, i) => <label key={i} className="check"><input type="checkbox" checked={!!ck[i]} onChange={e => setCk({ ...ck, [i]: e.target.checked })} />{c}</label>)}
      <p className="mt"><b>{Object.values(ck).filter(Boolean).length} de {check.length}</b> conductas observadas</p></div>
  </div>;
}
function Foda() {
  const [f, setF] = useState(C.foda0);
  const [nx, setNx] = useState({ F: '', D: '', O: '', A: '' });
  const q = [['F', 'Fortalezas', 'Internas · positivas'], ['D', 'Debilidades', 'Internas · negativas'], ['O', 'Oportunidades', 'Externas · positivas'], ['A', 'Amenazas', 'Externas · negativas']];
  return <><div className="foda">{q.map(([k, n, s]) => <div key={k} className={'fq fq' + k}>
    <h4>{n}<span>{s}</span></h4>
    <ul>{f[k].map((x, i) => <motion.li key={x} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>{x}<button className="del" onClick={() => setF({ ...f, [k]: f[k].filter((_, j) => j !== i) })} aria-label={'Quitar ' + x}>✕</button></motion.li>)}</ul>
    <form className="fAdd" onSubmit={e => { e.preventDefault(); if (!nx[k].trim()) return; setF({ ...f, [k]: [...f[k], nx[k].trim()] }); setNx({ ...nx, [k]: '' }); }}><input aria-label={'Agregar a ' + n} value={nx[k]} onChange={e => setNx({ ...nx, [k]: e.target.value })} placeholder="Agregar…" /><button aria-label="Agregar">+</button></form>
  </div>)}</div>
    <div className="row mt"><Copy text={() => q.map(([k, n]) => n + ':\n' + f[k].map(x => '- ' + x).join('\n')).join('\n\n')} label="Copiar FODA" /><span className="small">Los elementos iniciales son de ejemplo.</span></div></>;
}
function TeamsBox() {
  const { teacher } = useGame();
  return <div className="teamsBox">
    <p className="kicker">Formación de equipos (grupos de 3) · Propuesta de intervención</p>
    {teacher ? <GroupWheel /> : <p>El profesor asignará los equipos en clase con la ruleta. Cada equipo de 3 elabora una propuesta de intervención para una organización.</p>}
  </div>;
}
export function Unit3() {
  return <Unit id="u3" n={3} week={2} title={C.units[2][1]}>
    <Sub code="3.1" kind="Aprendo" title="Elaboración de instrumentos: encuesta de clima"><SurveyBuilder /></Sub>
    <Sub code="3.1" kind="Aprendo" title="Elaboración de instrumentos: guía de entrevista">
      <div className="guideSteps">{C.interviewGuide.map((g, i) => <details key={i} className="gs" open={i === 0}><summary><span className="gsN">{i + 1}</span>{g[0]}</summary><ul className="clean">{g[1].map(x => <li key={x}>{x}</li>)}</ul></details>)}</div>
      <Activity title="Simulación de entrevista organizacional" from="Semana 2"><InterviewSim /></Activity>
    </Sub>
    <Sub code="3.2" kind="Aprendo" title="Aplicación e interpretación de resultados">
      <ul className="clean"><li><b>Aplicar:</b> explicar el propósito, garantizar el anonimato, dar tiempo suficiente y buscar alta participación.</li><li><b>Tabular:</b> contar respuestas por pregunta y por dimensión.</li><li><b>Interpretar:</b> calcular % favorable, comparar dimensiones y áreas, y buscar las causas con entrevistas.</li><li><b>Devolver:</b> presentar los resultados al personal y construir el plan juntos.</li></ul>
      <p className="kicker mt2">Calculadora de % favorable</p><FavCalc />
    </Sub>
    <Sub code="3.3" kind="Aprendo" title="Análisis FODA interno a nivel de RR. HH.">
      <p>El FODA ordena lo que se encontró: lo interno del área de personas (fortalezas y debilidades) y lo externo (oportunidades y amenazas). Edítalo con tu equipo.</p><Foda />
    </Sub>
    <Sub code="3.4" kind="Aprendo" title="Recomendaciones a partir de los hallazgos">
      <p>Cada recomendación debe responder a un hallazgo concreto, ser realista y poder medirse.</p>
      <div className="recos mt">{C.recos.map((r, i) => <motion.div key={i} className="reco" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}><span className="rH">Hallazgo: {r[0]}</span><span className="rA" aria-hidden="true">→</span><span className="rR">{r[1]}</span></motion.div>)}</div>
      <Game title="Juego: diagnóstico bien hecho"><MCQ items={toItems(C.goodQ)} mod="u3" cols livePrefix="u3" /></Game>
      <Game title="Simulación: diagnóstico organizacional completo" hint="Aplica todo lo de la unidad en un caso: reúne evidencia con horas limitadas, resuelve un dilema ético, encuentra las causas raíz y recomienda una intervención medible. Empresa y datos ficticios."><DiagSim /></Game>
    </Sub>
    <Recap items={['Una buena encuesta tiene preguntas claras, neutrales, por dimensión y anónimas.', 'La entrevista necesita apertura, confidencialidad, preguntas abiertas y cierre con seguimiento.', '% favorable = respuestas 4 y 5 sobre el total.', 'FODA: lo interno (F, D) y lo externo (O, A). Cada recomendación responde a un hallazgo.']} />
  </Unit>;
}

/* ---------- Unidad 4 ---------- */
function Types() {
  const [i, setI] = useState(3); const t = C.types[i];
  return <div className="typesWrap">
    <div className="diamond" role="group" aria-label="Tipos de intervención">{C.types.map((x, k) => <motion.button key={x.k} className={'dn dn' + k + (i === k ? ' on' : '')} style={{ background: x.col, color: x.ink }} onClick={() => setI(k)} whileHover={{ scale: 1.08 }} animate={{ scale: i === k ? 1.1 : 1 }}>{x.n}</motion.button>)}<span className="dCenter">Organización</span></div>
    <AnimatePresence mode="wait"><motion.div key={i} className="card bgw" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <span className="tag" style={{ background: t.col, color: t.ink }}>Tipo {i + 1} de 4</span><h3 className="h26">Intervención {t.n.toLowerCase()}</h3><p className="mt">{t.what}</p><p className="mt"><b>Ejemplos:</b> {t.ex}</p>
    </motion.div></AnimatePresence>
  </div>;
}
function GrowStepper() {
  const [k, setK] = useState(0);
  return <div className="grow">
    <div className="growRow">{C.grow.map((g, i) => <button key={g[0]} className={'gw' + (k === i ? ' on' : '')} onClick={() => setK(i)}><span>{g[0]}</span>{g[1]}</button>)}</div>
    <AnimatePresence mode="wait"><motion.div key={k} className="card bgw mt" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <p className="guide">«{C.grow[k][2]}»</p><p className="mt">{C.grow[k][3]}</p></motion.div></AnimatePresence>
  </div>;
}
function SBIBuilder() {
  const [v, setV] = useState(C.sbi.map(s => s[2]));
  const txt = `${v[0]}, ${v[1]}, ${v[2]}. ¿Cómo lo ves tú? ¿Qué podríamos hacer distinto la próxima vez?`;
  return <div className="grid2">
    <form className="form" onSubmit={e => e.preventDefault()}>{C.sbi.map((s, i) => <label key={i}>{s[0]}: <span className="small">{s[1]}</span><input id={'sbi' + i} value={v[i]} onChange={e => setV(v.map((x, k) => k === i ? e.target.value : x))} /></label>)}</form>
    <div className="speech"><p className="kicker">Tu retroalimentación</p><motion.p key={txt} initial={{ opacity: .4 }} animate={{ opacity: 1 }}>«{txt}»</motion.p><div className="row mt"><Copy text={txt} /></div><p className="small mt">Modelo SBI (Situación, Comportamiento, Impacto), del Center for Creative Leadership. Describe conductas, no juzga a la persona.</p></div>
  </div>;
}
export function Unit4() {
  return <Unit id="u4" n={4} week={2} title={C.units[3][1]} tone="tint">
    <Sub code="4.1" kind="Aprendo" title="Tipos de intervención: estructural, de procesos, tecnológica y humana">
      <p>Las cuatro se relacionan: un cambio en una afecta a las demás. Toca cada tipo.</p><Types />
      <Game title="Juego: ¿qué tipo de intervención es?" hint="Arrastra o toca cada ficha y luego el recuadro."><SortGame id="g-u4" mod="u4" pts={40} bins={C.types.map(t => [t.k, t.n])} items={C.typeSort} /></Game>
      <details className="more mt"><summary>Para profundizar: las cuatro familias de intervención según Guízar</summary><p className="small mt">El libro de Guízar agrupa las intervenciones en procesos humanos, tecnoestructurales, de administración de recursos humanos y estratégicas. Las estructurales, de procesos y tecnológicas del programa se acercan a las tecnoestructurales; las humanas, a las de procesos humanos y de recursos humanos.</p><Familias /></details>
    </Sub>
    <Sub code="4.2" kind="Aprendo" title="Intervenciones individuales: coaching y retroalimentación">
      <p><b>Coaching:</b> proceso en el que se acompaña a una persona, con preguntas, para que encuentre sus propias soluciones y desarrolle su potencial. Un modelo muy usado es GROW, de John Whitmore.</p><GrowStepper />
      <Game title="Juego: practica GROW"><MCQ items={toItems(C.growQ)} mod="u4" cols livePrefix="u4" /></Game>
      <p className="mt2"><b>Retroalimentación:</b> información sobre el desempeño que ayuda a mantener lo que funciona y corregir lo que no. Construye una con el modelo SBI:</p><SBIBuilder />
    </Sub>
    <Sub code="4.3" kind="Aprendo" title="Intervenciones grupales">
      <div className="grid2">{C.groupInt.map((g, i) => <motion.div key={i} className="card bgw" whileHover={{ y: -5 }} transition={spring}><h3>{g[0]}</h3><p className="mt">{g[1]}</p></motion.div>)}</div>
    </Sub>
    <Sub code="4.4" kind="Aprendo" title="Enfoque participativo en la implementación">
      <p>Las personas apoyan lo que ayudan a crear. Cuanto más alto en la escalera, más compromiso:</p>
      <div className="ladder">{C.ladder.map((l, i) => <motion.div key={i} className="step" style={{ '--h': (40 + i * 30) + 'px' }} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .12 }}><b>{l[0]}</b><span>{l[1]}</span></motion.div>)}</div>
    </Sub>
    <Sub kind="Veo" title="Ejemplos reales de intervenciones">
      <div className="grid3">{D.fam.slice(0, 3).map((f, i) => <div key={i} className="card pink"><span className="tag">{['Humana', 'Estructural', 'Humana y de procesos'][i]}</span><h3>{f.e}</h3><p className="mt">{f.x}</p><Src k={f.src} /></div>)}</div>
      <details className="more mt"><summary>Para profundizar: el ciclo de una intervención (investigación-acción)</summary><Cycle /></details>
    </Sub>
    <Game title="Juego: ¿qué intervención elegir?" hint="Interviene en el nivel donde se origina el problema."><MCQ items={D.scen} mod="u4" cols livePrefix="scen" /></Game>
    <Activity title="Diseño de una propuesta grupal de intervención" from="Semana 2"><p>En equipos, empiecen su proyecto con el lienzo. Lo completarán en la unidad 7.</p><Lienzo /></Activity>
    <Recap items={['Tipos: estructural (diseño), de procesos (flujo de trabajo), tecnológica (herramientas) y humana (personas).', 'Individuales: coaching (GROW) y retroalimentación (SBI).', 'Grupales: talleres, dinámicas, resolución de conflictos y devolución de diagnósticos.', 'La participación genera compromiso con el cambio.']} />
  </Unit>;
}

/* ---------- Unidad 5 ---------- */
function Agreements() {
  const base = ['Respondemos los mensajes de trabajo en un máximo de 24 horas.', 'Las reuniones empiezan y terminan a tiempo.', 'Decimos «no sé» o «me equivoqué» sin miedo.', 'Celebramos los logros del equipo.', 'Damos retroalimentación en privado y con respeto.', 'Avisamos con anticipación si no llegaremos a un plazo.'];
  const [sel, setSel] = useState({ 0: true, 2: true }); const [own, setOwn] = useState(''); const [extra, setExtra] = useState([]);
  const list = [...base.filter((_, i) => sel[i]), ...extra];
  return <div className="grid2">
    <div>{base.map((b, i) => <label key={i} className="check"><input type="checkbox" checked={!!sel[i]} onChange={e => setSel({ ...sel, [i]: e.target.checked })} />{b}</label>)}
      <form className="fAdd mt" onSubmit={e => { e.preventDefault(); if (own.trim()) { setExtra([...extra, own.trim()]); setOwn(''); } }}><input aria-label="Acuerdo propio" value={own} onChange={e => setOwn(e.target.value)} placeholder="Escribe un acuerdo propio…" /><button aria-label="Agregar">+</button></form></div>
    <div className="poster"><p className="kicker" style={{ color: '#C4F82A' }}>Nuestros acuerdos de equipo</p><ol>{list.map(x => <motion.li key={x} layout initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>{x}</motion.li>)}</ol><Copy text={() => 'Acuerdos de equipo\n' + list.map((x, i) => `${i + 1}. ${x}`).join('\n')} /></div>
  </div>;
}
function RandomDynamic() {
  const [i, setI] = useState(0); const [spin, setSpin] = useState(false);
  const go = () => { if (spin) return; setSpin(true); let k = 0; const t = setInterval(() => { setI(Math.floor(Math.random() * C.dynamics.length)); if (++k > 12) { clearInterval(t); setSpin(false); } }, 80); };
  const d = C.dynamics[i];
  return <div className="grid2">
    <div className="dynList">{C.dynamics.map((x, k) => <button key={k} className={'dyn' + (k === i ? ' on' : '')} onClick={() => setI(k)}><b>{x[0]}</b><span>{x[1]} · {x[2]}</span></button>)}</div>
    <div><motion.div key={i} className="card pink" initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><span className="tag">{d[1]}</span><h3 className="h26">{d[0]}</h3><p className="mt">{d[3]}</p><p className="small mt">Duración: {d[2]}</p></motion.div>
      <button className="dark big2 mt" onClick={go}>{spin ? 'Eligiendo…' : 'Elegir una dinámica al azar'}</button></div>
  </div>;
}
function Rotation() {
  const roles = ['Facilita la reunión', 'Controla el tiempo', 'Toma las notas y acuerdos', 'Voz del cliente', 'Cuida la participación de todos'];
  const [names, setNames] = useState('Ana, Luis, María, Jorge, Sofía');
  const [r, setR] = useState(0);
  const ns = names.split(',').map(s => s.trim()).filter(Boolean);
  return <div><label className="form"><span style={{ fontWeight: 600 }}>Integrantes del equipo (separados por comas)</span><input id="rot-n" value={names} onChange={e => setNames(e.target.value)} /></label>
    <div className="rot mt">{ns.map((n, i) => <motion.div key={n + r} className="rotC" initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ delay: i * .07 }}><b>{n}</b><span>{roles[(i + r) % roles.length]}</span></motion.div>)}</div>
    <button className="dark mt" onClick={() => setR(r + 1)}>Siguiente reunión: rotar roles</button></div>;
}
export function Unit5() {
  return <Unit id="u5" n={5} week={3} title={C.units[4][1]}>
    <Sub code="5.1" kind="Aprendo" title="Principios de la comunicación organizacional efectiva">
      <div className="flips">{C.commPrinciples.map(p => <Flip key={p[0]} front={p[0]} back={p[1]} h={150} />)}</div>
    </Sub>
    <Sub code="5.2" kind="Aprendo" title="Escucha activa y empatía">
      <div className="listen">{C.listening.map((l, i) => <motion.div key={i} className="lStep" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }}><span>{i + 1}</span><div><b>{l[0]}</b><p>{l[1]}</p></div></motion.div>)}</div>
      <Game title="Juego: ¿quién escucha de verdad?"><MCQ items={toItems(C.listenQ)} mod="u5" cols livePrefix="u5" /></Game>
    </Sub>
    <Sub code="5.3" kind="Aprendo" title="Herramientas para el trabajo colaborativo">
      <div className="flips">{C.collabTools.map(p => <Flip key={p[0]} front={p[0]} back={p[1]} h={170} />)}</div>
      <p className="kicker mt2">Construyan sus acuerdos de equipo</p><Agreements />
    </Sub>
    <Sub kind="Veo" title="Ejemplo real: qué hace efectivo a un equipo en Google">
      <p>El estudio Project Aristotle de Google identificó cinco dinámicas de los equipos efectivos; la más importante fue la seguridad psicológica.</p>
      <div className="ari mt">{C.aristotle5.map((a, i) => <motion.div key={i} className="ariC" style={{ '--w': (100 - i * 12) + '%' }} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}><b>{a[0]}</b><span>{a[1]}</span></motion.div>)}</div>
      <Src k="aristotle" />
    </Sub>
    <Sub code="5.4" kind="Practico" title="Dinámicas de integración y liderazgo compartido">
      <Activity title="Dinámicas de integración y trabajo colaborativo" from="Semana 3"><RandomDynamic /><p className="kicker mt2">Cronómetro para la dinámica 1-2-4-Todos</p><Timer /></Activity>
      <p className="kicker mt2">Liderazgo compartido: roles rotativos</p><Rotation />
    </Sub>
    <Recap items={['Comunicación efectiva: clara, en doble vía, oportuna, coherente, por el canal adecuado y respetuosa.', 'Escucha activa: atención, parafraseo, preguntas abiertas, validar emociones y resumir.', 'Acuerdos de equipo, RACI, tableros y retrospectivas facilitan la colaboración.', 'El liderazgo compartido rota responsabilidades y aumenta el compromiso.']} />
  </Unit>;
}

/* ---------- Unidad 6 ---------- */
function CNVBuilder() {
  const [v, setV] = useState(C.cnv.map(s => s[2]));
  const txt = `${v[0]}, ${v[1]} ${v[2]}. ${v[3]}`;
  return <div className="grid2">
    <form className="form" onSubmit={e => e.preventDefault()}>{C.cnv.map((s, i) => <label key={i}><span><b>{i + 1}. {s[0]}</b> · <span className="small">{s[1]}</span></span><input id={'cnv' + i} value={v[i]} onChange={e => setV(v.map((x, k) => k === i ? e.target.value : x))} /></label>)}</form>
    <div className="speech"><p className="kicker">Tu mensaje</p><motion.p key={txt} initial={{ opacity: .4 }} animate={{ opacity: 1 }}>«{txt}»</motion.p><div className="row mt"><Copy text={txt} /></div><p className="small mt">Comunicación no violenta, de Marshall Rosenberg.</p></div>
  </div>;
}
function Breathe() {
  const [on, setOn] = useState(false); const [ph, setPh] = useState('Inhala');
  useEffect(() => { if (!on) return; let k = 0; setPh('Inhala'); const t = setInterval(() => { k++; setPh(k % 2 ? 'Exhala' : 'Inhala'); }, 4000); const s = setTimeout(() => setOn(false), 48000); return () => { clearInterval(t); clearTimeout(s); }; }, [on]);
  return <div className="breathe">
    <motion.div className="bCircle" animate={on ? { scale: [1, 1.6, 1] } : { scale: 1 }} transition={on ? { duration: 8, repeat: Infinity, ease: 'easeInOut' } : {}}><span>{on ? ph : 'Listo'}</span></motion.div>
    <div><p>Antes de una conversación difícil: respira 4 segundos al entrar el aire y 4 al salir, seis veces.</p><button className="dark mt" onClick={() => setOn(!on)}>{on ? 'Detener' : 'Respirar 48 segundos'}</button></div>
  </div>;
}
function RolePlay() {
  const [i, setI] = useState(0); const [t, setT] = useState(360); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const x = setInterval(() => setT(v => { if (v <= 1) { setRun(false); return 0; } return v - 1; }), 1000); return () => clearInterval(x); }, [run]);
  const r = C.roleplays[i];
  const obs = ['¿Describieron hechos o juzgaron?', '¿Escucharon y parafrasearon?', '¿Expresaron sentimientos y necesidades?', '¿Llegaron a una petición o acuerdo concreto?', '¿Qué técnica usaron: negociación o mediación?'];
  return <div className="grid2">
    <div><div className="row"><button className="dark" onClick={() => { setI((i + 1) % C.roleplays.length); setT(360); setRun(false); }}>Siguiente caso</button><button onClick={() => setI(Math.floor(Math.random() * C.roleplays.length))}>Caso al azar</button></div>
      <AnimatePresence mode="wait"><motion.div key={i} className="card bgw mt" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        <span className="tag">Caso {i + 1} de {C.roleplays.length}</span><h3 className="h26">{r[0]}</h3><p className="mt">{r[1]}</p>
        <p className="kicker mt">Roles</p><ul className="clean">{r[2].map(x => <li key={x}>{x}</li>)}<li>Mediador o mediadora (opcional): facilita sin decidir.</li></ul>
      </motion.div></AnimatePresence><p className="small mt">Situaciones ficticias para practicar.</p></div>
    <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Tiempo del role-play</p><p className="clock" style={{ fontSize: 56 }}>{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</p>
      <div className="row"><button onClick={() => setRun(!run)}>{run ? 'Pausar' : 'Iniciar'}</button><button onClick={() => { setRun(false); setT(360); }}>Reiniciar</button></div>
      <p className="kicker mt2" style={{ color: 'inherit' }}>Preguntas para el observador</p><ul className="clean">{obs.map(o => <li key={o}>{o}</li>)}</ul></div>
  </div>;
}
export function Unit6() {
  return <Unit id="u6" n={6} week={3} title={C.units[5][1]} tone="tint">
    <Sub code="6.1" kind="Aprendo" title="Tipos de conflicto">
      <div className="grid3">{C.conflictTypes.map((c, i) => <motion.div key={i} className={'card bgw ct ct' + i} whileHover={{ y: -5 }}><h3>{c[0]}</h3><p className="mt">{c[1]}</p><p className="small mt"><b>Ejemplo:</b> {c[2]}</p></motion.div>)}</div>
      <Game title="Juego: ¿qué tipo de conflicto es?"><SortGame id="g-u6" mod="u6" pts={30} bins={[['in', 'Interpersonal'], ['id', 'Interdepartamental'], ['es', 'Estructural']]} items={C.conflictSort} /></Game>
    </Sub>
    <Sub code="6.2" kind="Aprendo" title="Técnicas de resolución: ¿quién decide?">
      <div className="spectrum"><span>Las partes deciden</span><i /><span>Un tercero decide</span></div>
      <div className="grid3 mt">{C.techRes.map((t, i) => <motion.div key={i} className="card bgw" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}><span className="tag">Decide: {t[1]}</span><h3 className="h26">{t[0]}</h3><p className="mt">{t[2]}</p><p className="small mt">{t[3]}</p></motion.div>)}</div>
      <Game title="Juego: elige la técnica"><MCQ items={toItems(C.techQ)} mod="u6" cols livePrefix="u6" /></Game>
    </Sub>
    <Sub code="6.3" kind="Aprendo" title="La retroalimentación como prevención">
      <p>Dar retroalimentación frecuente, específica y a tiempo evita que los pequeños roces crezcan. Usa el modelo SBI de la unidad 4: situación, comportamiento e impacto, y luego una pregunta para escuchar.</p>
      <div className="grid2 mt"><div className="card bgw"><b>Retroalimentación que previene</b><ul className="clean"><li>Es oportuna, no meses después.</li><li>Describe conductas, no personalidades.</li><li>Es privada si es correctiva.</li><li>Incluye lo positivo, no solo lo que falla.</li></ul></div><div className="card pink"><b>Lo que la convierte en conflicto</b><ul className="clean"><li>Acumular quejas y explotar.</li><li>Etiquetar: «eres irresponsable».</li><li>Corregir en público.</li><li>No escuchar la otra versión.</li></ul></div></div>
    </Sub>
    <Sub code="6.4" kind="Aprendo" title="Comunicación no violenta y gestión emocional">
      <CNVBuilder />
      <Game title="Juego: ¿es comunicación no violenta?"><MCQ items={toItems(C.cnvQ)} mod="u6" cols livePrefix="u6c" /></Game>
      <p className="kicker mt2">Gestión emocional en cuatro pasos</p>
      <div className="grid2">{C.emotion.map((e, i) => <div key={i} className="lStep"><span>{i + 1}</span><div><b>{e[0]}</b><p>{e[1]}</p></div></div>)}</div>
      <Breathe />
    </Sub>
    <Activity title="Role-play de situaciones de conflicto" from="Semana 3"><RolePlay /></Activity>
    <Recap items={['Conflictos: interpersonal, interdepartamental y estructural; cada uno pide una respuesta distinta.', 'Negociación: deciden las partes. Mediación: un tercero facilita. Arbitraje: un tercero decide.', 'La retroalimentación oportuna y respetuosa previene conflictos.', 'Comunicación no violenta: observación, sentimiento, necesidad y petición.']} />
  </Unit>;
}

/* ---------- Unidad 7 ---------- */
function SmartBuilder() {
  const [v, setV] = useState({ verbo: 'Aumentar', ind: 'el % favorable de Reconocimiento en la encuesta de clima', de: '25 %', a: '45 %', fecha: '30 de junio' });
  const txt = `${v.verbo} ${v.ind} de ${v.de} a ${v.a}, a más tardar el ${v.fecha}.`;
  const ok = [v.ind.length > 10, /\d/.test(v.de + v.a), true, v.ind.length > 10, v.fecha.trim().length > 3];
  return <div className="grid2">
    <form className="form" onSubmit={e => e.preventDefault()}>
      <label>Verbo<select id="sm-v" value={v.verbo} onChange={e => setV({ ...v, verbo: e.target.value })}>{['Aumentar', 'Reducir', 'Mantener', 'Lograr'].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>¿Qué indicador?<input id="sm-i" value={v.ind} onChange={e => setV({ ...v, ind: e.target.value })} /></label>
      <div className="grid2" style={{ gap: 10 }}><label>Desde<input id="sm-d" value={v.de} onChange={e => setV({ ...v, de: e.target.value })} /></label><label>Hasta<input id="sm-a" value={v.a} onChange={e => setV({ ...v, a: e.target.value })} /></label></div>
      <label>Fecha límite<input id="sm-f" value={v.fecha} onChange={e => setV({ ...v, fecha: e.target.value })} /></label>
    </form>
    <div className="speech"><p className="kicker">Tu objetivo</p><motion.p key={txt} initial={{ opacity: .4 }} animate={{ opacity: 1 }}>{txt}</motion.p>
      <div className="smartChk mt">{C.smart.map((s, i) => <span key={s[0]} className={ok[i] ? 'on' : ''} title={s[2]}>{s[0]}</span>)}</div>
      <p className="small mt">Revisa tú mismo la A (alcanzable) y la R (relevante): la página no puede juzgarlas.</p><div className="row mt"><Copy text={txt} /></div></div>
  </div>;
}
function IndCalc() {
  const [k, setK] = useState(0);
  const [a, setA] = useState({ s: 6, p: 80, d: 45, dp: 1600, m: 18, mp: 20 });
  const calcs = [['Rotación', `${((a.s / Math.max(a.p, 1)) * 100).toFixed(1)} %`, [['s', 'Salidas del periodo'], ['p', 'Promedio de colaboradores']]], ['Ausentismo', `${((a.d / Math.max(a.dp, 1)) * 100).toFixed(1)} %`, [['d', 'Días de ausencia'], ['dp', 'Días programados']]], ['Cumplimiento de metas', `${((a.m / Math.max(a.mp, 1)) * 100).toFixed(0)} %`, [['m', 'Metas cumplidas'], ['mp', 'Metas programadas']]]];
  const c = calcs[k];
  return <div><Tabs id="ind" items={calcs.map(x => x[0])} value={k} onChange={setK} />
    <div className="calc mt"><div className="calcIn">{c[2].map(([f, l]) => <label key={f}>{l}<input type="number" min="0" inputMode="numeric" value={a[f]} onChange={e => setA({ ...a, [f]: Math.max(0, +e.target.value || 0) })} /></label>)}</div>
      <div className="calcOut"><div className="hi"><span>{c[0]}</span><motion.b key={c[1]} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>{c[1]}</motion.b></div></div>
      <p className="small">Números iniciales de ejemplo.</p></div></div>;
}
function Presentations() {
  const [names, setNames] = useState('Equipo 1, Equipo 2, Equipo 3, Equipo 4');
  const list = names.split(',').map(s => s.trim()).filter(Boolean);
  const [ord, setOrd] = useState(list); const [cur, setCur] = useState(0); const [t, setT] = useState(300); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const x = setInterval(() => setT(v => { if (v <= 1) { setRun(false); return 0; } return v - 1; }), 1000); return () => clearInterval(x); }, [run]);
  return <div className="grid2">
    <div><label className="form"><span style={{ fontWeight: 600 }}>Equipos que presentan (separados por comas)</span><input id="pres-n" value={names} onChange={e => { setNames(e.target.value); const l = e.target.value.split(',').map(s => s.trim()).filter(Boolean); setOrd(l); setCur(0); }} /></label>
      <button className="dark mt" onClick={() => { setOrd(shuffle(list)); setCur(0); setT(300); setRun(false); party(50); }}>Sortear el orden de presentación</button>
      <ol className="pres mt">{ord.map((n, i) => <motion.li key={n + i} layout className={i === cur ? 'on' : i < cur ? 'done' : ''} onClick={() => { setCur(i); setT(300); setRun(false); }}>{n}</motion.li>)}</ol></div>
    <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Presenta: {ord[cur] || '—'}</p><p className="clock" style={{ fontSize: 64 }}>{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</p>
      <div className="row"><button onClick={() => setRun(!run)}>{run ? 'Pausar' : 'Iniciar'}</button><button onClick={() => { if (cur < ord.length - 1) { setCur(cur + 1); setT(300); setRun(false); } }}>Siguiente equipo</button><button onClick={() => { setT(300); setRun(false); }}>Reiniciar</button></div>
      <p className="small mt">5 minutos por equipo.</p></div>
  </div>;
}
export function Unit7() {
  return <Unit id="u7" n={7} week={4} title={C.units[6][1]}>
    <Sub code="7.1" kind="Aprendo" title="Elaboración de propuestas de intervención">
      <div className="propSteps">{C.proposal.map((p, i) => <motion.div key={i} className="ps" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07 }}><span>{i + 1}</span><b>{p[0]}</b><p>{p[1]}</p></motion.div>)}</div>
    </Sub>
    <Sub code="7.2" kind="Aprendo" title="Objetivos y metas SMART">
      <div className="smartRow">{C.smart.map((s, i) => <Flip key={s[0]} front={s[0] + ' · ' + s[1]} back={s[2]} h={130} />)}</div>
      <p className="small mt">Criterio propuesto por George T. Doran (1981).</p>
      <Game title="Juego: ¿es SMART?"><MCQ items={toItems(C.smartQ)} mod="u7" cols livePrefix="u7" /></Game>
      <p className="kicker mt2">Constructor de objetivos SMART</p><SmartBuilder />
    </Sub>
    <Sub code="7.3" kind="Aprendo" title="Indicadores básicos de clima y desempeño">
      <div className="scroll"><table className="cmpT stack"><thead><tr><th>Indicador</th><th>Tipo</th><th>Qué mide</th><th>Cómo se calcula</th></tr></thead><tbody>{C.indicators.map((r, i) => <tr key={i}><td data-l="Indicador">{r[0]}</td><td data-l="Tipo">{r[1]}</td><td data-l="Qué mide">{r[2]}</td><td data-l="Cálculo">{r[3]}</td></tr>)}</tbody></table></div>
      <p className="kicker mt2">Calculadora de indicadores</p><IndCalc />
    </Sub>
    <Sub code="7.4" kind="Aprendo" title="Seguimiento y evaluación de impacto">
      <p>Para evaluar talleres y capacitaciones se usan los cuatro niveles de Donald Kirkpatrick:</p>
      <div className="kirk">{C.kirk.map((k, i) => <motion.div key={i} className="kl" style={{ '--i': i }} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}><b>{k[0]}</b><span>{k[1]}</span><small>{k[2]}</small></motion.div>)}</div>
      <div className="grid3 mt2">{[['Antes', 'Línea base: clima, rotación, indicadores del proceso.'], ['Durante', 'Participación, avance del plan, pulsos cortos.'], ['Después', 'Cambio en el indicador y en las conductas; qué se mantiene.']].map((x, i) => <div key={i} className="card bgw"><span className="tag">{x[0]}</span><p>{x[1]}</p></div>)}</div>
    </Sub>
    <Activity title="Proyecto grupal de intervención (35 %)" from="Semana 4"><TeamsBox /><p className="mt2">Completen el lienzo que empezaron en la unidad 4. Usen la rúbrica para revisarlo antes de presentar.</p><Lienzo /><Rubrica data={C.rubricProject} title="Rúbrica del proyecto grupal (35 %)" /></Activity>
    <Activity title="Presentación de proyectos de mejora" from="Semana 4"><Presentations /></Activity>
    <Recap items={['Una propuesta incluye diagnóstico, objetivo SMART, acciones, recursos, indicadores y seguimiento.', 'SMART: específico, medible, alcanzable, relevante y con tiempo.', 'Indicadores de clima (% favorable, rotación, ausentismo) y de desempeño (metas, tiempos).', 'Se evalúa antes, durante y después; para talleres, con los cuatro niveles de Kirkpatrick.']} />
  </Unit>;
}

/* ---------- Unidad 8 ---------- */
function SelfAssess() {
  const [v, setV] = useState(() => C.competencies.map(() => 3));
  const low = v.indexOf(Math.min(...v));
  return <div className="grid2">
    <div>{C.competencies.map((c, i) => <label key={i} className="slider"><span><b>{c[0]}</b> <span className="small">{c[1]}</span></span><input type="range" min="1" max="5" value={v[i]} onChange={e => setV(v.map((x, k) => k === i ? +e.target.value : x))} aria-label={c[0]} /><b className="sv">{v[i]}</b></label>)}</div>
    <div className="card pink"><p className="kicker" style={{ color: 'inherit' }}>Mi perfil</p>
      {C.competencies.map((c, i) => <div key={i} className="tRow" style={{ gridTemplateColumns: 'minmax(0,9em) minmax(0,1fr)' }}><span className="small" style={{ color: 'inherit' }}>{c[0]}</span><div className="tTrack"><motion.i className="ok" animate={{ width: (v[i] * 20) + '%' }} transition={spring} /></div></div>)}
      <p className="mt"><b>Para desarrollar primero:</b> {C.competencies[low][0]}.</p><p className="small mt">Autoevaluación personal: no se guarda ni se envía.</p></div>
  </div>;
}
function Reflection() {
  const qs = ['¿Qué aprendí sobre el papel del técnico de RR. HH. en el bienestar laboral?', '¿Qué competencia quiero fortalecer y cómo lo haré?', '¿Qué intervención aplicaría en mi lugar de trabajo o práctica, y por qué?'];
  const [a, setA] = useState(['', '', '']);
  return <div><div className="grid3">{qs.map((q, i) => <label key={i} className="form"><b>{q}</b><textarea id={'ref' + i} value={a[i]} onChange={e => setA(a.map((x, k) => k === i ? e.target.value : x))} style={{ minHeight: 110, margin: 0 }} /></label>)}</div>
    <div className="row mt"><Copy text={() => qs.map((q, i) => q + '\n' + (a[i] || '—')).join('\n\n')} label="Copiar mi reflexión" /></div></div>;
}
export function Unit8() {
  return <Unit id="u8" n={8} week={4} title={C.units[7][1]} tone="tint">
    <Sub code="8.1" kind="Aprendo" title="Funciones operativas y estratégicas del técnico en DO">
      <div className="grid2"><div className="card bgw"><h3>Operativas</h3><p className="mt">Ejecutan y sostienen el proceso: aplicar instrumentos, tabular, organizar talleres, registrar indicadores, dar seguimiento.</p></div><div className="card pink"><h3>Estratégicas</h3><p className="mt">Aportan a las decisiones: interpretar datos, proponer mejoras, asesorar a jefaturas, alinear con la estrategia.</p></div></div>
      <Game title="Juego: ¿operativa o estratégica?"><SortGame id="g-u8" mod="u8" pts={30} bins={[['op', 'Operativa'], ['es', 'Estratégica']]} items={C.funcs} /></Game>
    </Sub>
    <Sub code="8.2" kind="Aprendo" title="Competencias para acompañar procesos de cambio"><p>Autoevalúate de 1 a 5 en cada competencia.</p><SelfAssess /></Sub>
    <Sub code="8.3" kind="Aprendo" title="Aportes del técnico al bienestar organizacional">
      <div className="grid2">{C.wellbeing.map((w, i) => <motion.div key={i} className="card bgw" whileHover={{ y: -5 }} transition={spring}><h3>{w[0]}</h3><p className="mt">{w[1]}</p></motion.div>)}</div>
    </Sub>
    <Sub code="8.4" kind="Aprendo" title="Ética y confidencialidad en las intervenciones">
      <ul className="clean big"><li>Anonimato real en encuestas y reportes agregados.</li><li>No reportar grupos tan pequeños que permitan identificar a las personas.</li><li>Consentimiento informado y propósito claro de cada diagnóstico.</li><li>Datos personales protegidos; en Costa Rica, Ley N.° 8968.</li><li>Imparcialidad: no usar la información para sancionar a quien opinó.</li></ul>
      <Game title="Juego: dilemas éticos"><MCQ items={toItems(C.ethicsQ)} mod="u8" cols livePrefix="u8" /></Game>
    </Sub>
    <Activity title="Reflexión guiada sobre el papel del técnico en el bienestar laboral" from="Semana 4"><Reflection /></Activity>
    <Recap items={['El técnico combina funciones operativas y estratégicas.', 'Competencias clave: comunicación, análisis de datos, facilitación, empatía, ética y adaptabilidad.', 'Aporta al bienestar: detecta, da voz, acompaña y mide.', 'La confidencialidad es la base de la confianza en todo proceso de DO.']} />
  </Unit>;
}

/* ---------- semanas y evaluación oficial ---------- */
export function WeekMap() {
  const { done } = useGame();
  return <div className="weeks">{C.weeks.map(w => <motion.div key={w.w} className="wk" whileHover={{ y: -4 }} transition={spring}>
    <p className="wkN">Semana {w.w}</p><h3>{w.t}</h3>
    <div className="wkU">{w.units.map(u => { const n = +u.slice(1); return <a key={u} href={'#' + u} className={done[u] ? 'done' : ''}><span>{done[u] ? '✓' : n}</span>{C.units[n - 1][1]}</a>; })}</div>
    <p className="small mt">{w.how}</p>
  </motion.div>)}</div>;
}
export function Grading() {
  return <div className="grade">{C.grading.map((g, i) => <div key={i} className="gRow"><span>{g[0]}</span><div className="tTrack"><motion.i className="ok" initial={{ width: 0 }} whileInView={{ width: g[1] + '%' }} viewport={{ once: true }} transition={{ delay: i * .1, duration: .6 }} /></div><b>{g[1]} %</b></div>)}</div>;
}
export function DiagRubric() { return <Rubrica data={C.rubricDiag} title="Rúbrica de la simulación de diagnóstico (25 %)" />; }
export function Biblio() {
  return <div className="grid2"><div><p className="kicker">Bibliografía básica del programa</p><ul className="clean">{C.biblio.programa.map(b => <li key={b}>{b}</li>)}</ul></div><div><p className="kicker">Bibliografía complementaria y autores citados</p><ul className="clean">{C.biblio.complementaria.map(b => <li key={b}>{b}</li>)}</ul></div></div>;
}
