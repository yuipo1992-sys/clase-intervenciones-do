// Contenido del curso TEC-RH-06 · Intervenciones en Desarrollo Organizacional (ULICORI)
// Organizado según el programa oficial: 8 unidades en 4 semanas.

export const weeks = [
  { w: 1, t: 'Fundamentos, cultura y clima', units: ['u1', 'u2'], how: 'Exposición dialogada con ejemplos reales · actividad de mapeo cultural · análisis de encuestas de clima' },
  { w: 2, t: 'Diagnóstico e intervenciones', units: ['u3', 'u4'], how: 'Simulación de entrevista organizacional · diseño de una propuesta grupal de intervención' },
  { w: 3, t: 'Comunicación, equipos y conflictos', units: ['u5', 'u6'], how: 'Dinámicas de integración y trabajo colaborativo · role-play de situaciones de conflicto' },
  { w: 4, t: 'Planes de mejora y rol del técnico', units: ['u7', 'u8'], how: 'Presentación de proyectos de mejora · reflexión guiada sobre el papel del técnico en el bienestar laboral' }
];

export const units = [
  ['u1', '¿Qué es el desarrollo organizacional?'],
  ['u2', 'Cultura organizacional y clima laboral'],
  ['u3', 'Técnicas básicas de diagnóstico'],
  ['u4', 'Intervenciones individuales y grupales'],
  ['u5', 'Comunicación y trabajo en equipo'],
  ['u6', 'Conflictos y retroalimentación'],
  ['u7', 'Planes de mejora y seguimiento'],
  ['u8', 'Rol del técnico de RR. HH. en DO']
];

/* ---------- Unidad 1 ---------- */
export const u1defs = [
  ['Richard Beckhard (1969)', 'Un esfuerzo planificado, que abarca toda la organización y es impulsado desde la dirección, para aumentar la efectividad y la salud de la organización mediante intervenciones en sus procesos, usando conocimientos de las ciencias del comportamiento.'],
  ['Cummings y Worley', 'La aplicación de las ciencias del comportamiento, en todo el sistema, al desarrollo planificado de estrategias, estructuras y procesos que hacen más efectiva a una organización.'],
  ['En palabras sencillas', 'El DO es la forma ordenada y participativa de ayudar a una organización a cambiar y mejorar, cuidando a la vez los resultados y a las personas.']
];
export const history = [
  ['Años 40', 'Kurt Lewin y la investigación-acción', 'Investigar, actuar y volver a investigar con las personas involucradas. Lewin propone además el cambio en tres etapas: descongelar, cambiar y recongelar.'],
  ['1947', 'Grupos de entrenamiento (T-groups)', 'En Bethel, Maine (EE. UU.), se crean laboratorios para que las personas aprendan sobre su propio comportamiento en grupo.'],
  ['Finales de los 40', 'Encuestas con retroalimentación', 'En la Universidad de Míchigan, el equipo de Rensis Likert aplica encuestas y devuelve los resultados a los equipos para que actúen sobre ellos.'],
  ['1951', 'Enfoque sociotécnico', 'El Instituto Tavistock (Londres) estudia minas de carbón y muestra que tecnología y relaciones humanas deben diseñarse juntas.'],
  ['1969', 'El DO se define como disciplina', 'Richard Beckhard publica una de las definiciones más citadas del DO.'],
  ['Años 70 y 80', 'Calidad de vida en el trabajo y cultura', 'Se rediseñan puestos y se estudia la cultura; Edgar Schein publica en 1985 su modelo de tres niveles de cultura.'],
  ['1987 · 1990', 'Indagación apreciativa y aprendizaje organizacional', 'David Cooperrider propone partir de las fortalezas; Peter Senge populariza la organización que aprende.'],
  ['2009', 'DO dialógico', 'Gervase Bushe y Robert Marshak distinguen el DO basado en diagnóstico del basado en conversaciones.'],
  ['Hoy', 'Agilidad, datos y bienestar', 'Ciclos cortos de mejora, análisis de datos de personas, trabajo híbrido e inteligencia artificial, con más atención a la ética y al bienestar.']
];
export const u1obj = [
  ['Mejora continua', 'Revisar y mejorar de forma permanente, en ciclos: diagnosticar, actuar, evaluar y volver a empezar.', 'Ejemplo: un equipo revisa cada mes qué funcionó y qué ajustar.'],
  ['Participación', 'Involucrar a las personas en el diagnóstico y en las soluciones, porque apoyan lo que ayudan a crear.', 'Ejemplo: el personal propone las acciones del plan de clima.'],
  ['Adaptación al cambio', 'Preparar a la organización y a su gente para responder a cambios del entorno: tecnología, mercado, leyes.', 'Ejemplo: acompañar a un área que pasa a trabajar en modalidad híbrida.']
];
export const ulrich = [
  ['Socio estratégico', 'Alinea las prácticas de personas con la estrategia del negocio.'],
  ['Agente de cambio', 'Diagnostica, propone y acompaña los procesos de cambio.'],
  ['Defensor de las personas', 'Escucha, representa y cuida el bienestar y el compromiso del personal.'],
  ['Experto administrativo', 'Hace que los procesos de RR. HH. funcionen bien y con datos confiables.']
];
export const u1yn = [
  ['Un taller motivacional de una tarde, sin diagnóstico ni seguimiento.', 1, 'Es un evento aislado: no hay diagnóstico, objetivos ni seguimiento.'],
  ['Encuesta de clima, devolución de resultados al equipo y plan de acción acordado.', 0, 'Recorre el ciclo: datos, retroalimentación y plan compartido.'],
  ['La gerencia impone un nuevo organigrama sin explicar ni consultar.', 1, 'Hay cambio, pero sin participación ni información: no cumple los principios del DO.'],
  ['Revisiones mensuales en las que el equipo mide y ajusta su forma de trabajar.', 0, 'Es mejora continua con participación.']
].map(([q, c, f]) => ({ q, o: ['Sí, es DO', 'No lo es'], c, f }));
export const u1roles = [['Acompañar a un líder en el cambio de su equipo hacia el trabajo híbrido', 'ch'], ['Conectar el plan de capacitación con las metas del año', 'se'], ['Recoger y transmitir las preocupaciones del personal', 'de'], ['Mantener al día y sin errores los registros de asistencia a talleres', 'ea'], ['Proponer una intervención tras un diagnóstico de clima', 'ch'], ['Revisar que las políticas de personas apoyen la estrategia de servicio', 'se']];

/* ---------- Unidad 2 ---------- */
export const iceberg = [
  ['Artefactos y símbolos', 'Lo visible: logotipo, uniformes, oficinas, rituales, forma de vestir, lenguaje, celebraciones.', 'Se ve, pero cuesta interpretarlo.'],
  ['Valores y normas declarados', 'Lo que la organización dice que es importante y las reglas de conducta esperadas: misión, valores, códigos, políticas.', 'Se dice y se escribe.'],
  ['Supuestos básicos', 'Creencias profundas que se dan por sentadas y guían la conducta sin pensarlo: «aquí no se cuestiona al jefe».', 'No se ve; es lo más difícil de cambiar.']
];
export const cultClima = [
  ['¿Qué es?', 'El conjunto de valores, normas, creencias y símbolos compartidos: «quiénes somos».', 'La percepción compartida de cómo se siente trabajar aquí: «cómo nos sentimos».'],
  ['Profundidad', 'Profunda; incluye supuestos que no se ven.', 'Más superficial; se expresa en percepciones y emociones.'],
  ['Estabilidad', 'Muy estable; cambia en años.', 'Cambia más rápido; puede variar en meses.'],
  ['Cómo se estudia', 'Observación, análisis de símbolos, entrevistas a fondo.', 'Encuestas de clima, entrevistas, grupos focales, observación.'],
  ['Relación', 'La cultura influye en el clima.', 'El clima es una señal visible de la cultura y de la gestión.']
];
export const techniques = [
  ['Encuesta', 'Cuestionario con preguntas cerradas (escala de 1 a 5) aplicado a todo el personal, idealmente anónimo.', 'Llega a muchas personas, da números comparables en el tiempo.', 'No explica el porqué; depende de la confianza para responder con sinceridad.'],
  ['Entrevista', 'Conversación guiada, individual o en grupo focal, con preguntas abiertas.', 'Explora causas y ejemplos concretos.', 'Toma más tiempo; la persona puede no sentirse libre si no hay confianza.'],
  ['Observación', 'Registrar de forma sistemática lo que ocurre: reuniones, trato, espacios, flujo de trabajo.', 'Muestra lo que la gente hace, no solo lo que dice.', 'Puede cambiar la conducta de los observados; requiere criterio para no juzgar.']
];
export const factors = [
  ['Liderazgo', 'Estilo de la jefatura, apoyo, reconocimiento, trato justo.'],
  ['Comunicación', 'Claridad de la información, canales, escucha, retroalimentación.'],
  ['Estructura', 'Roles claros, carga de trabajo, procesos, toma de decisiones.'],
  ['Otros factores', 'Reconocimiento, condiciones físicas, oportunidades de crecimiento, relaciones entre compañeros, equilibrio vida-trabajo.']
];
export const ccSort = [['Los valores escritos en la misión de la empresa', 'cu'], ['El personal siente que este mes hay mucha tensión por la carga de trabajo', 'cl'], ['Celebrar cada año el aniversario con toda la familia', 'cu'], ['Un 60 % opina que su jefatura escucha sus ideas', 'cl'], ['La creencia de que «aquí el cliente siempre va primero»', 'cu'], ['Después del cambio de horario la gente se siente más tranquila', 'cl']];

/* ---------- Unidad 3 ---------- */
export const dims = ['Liderazgo', 'Comunicación', 'Trabajo en equipo', 'Reconocimiento', 'Condiciones de trabajo'];
export const surveyItems = [
  ['Liderazgo', 'Mi jefatura me trata con respeto.'],
  ['Liderazgo', 'Mi jefatura me apoya cuando tengo dificultades.'],
  ['Comunicación', 'Recibo a tiempo la información que necesito para mi trabajo.'],
  ['Comunicación', 'Puedo expresar mis ideas sin temor.'],
  ['Trabajo en equipo', 'En mi equipo nos ayudamos para cumplir las metas.'],
  ['Reconocimiento', 'Cuando hago un buen trabajo, se reconoce.'],
  ['Condiciones de trabajo', 'Cuento con las herramientas necesarias para hacer mi trabajo.'],
  ['Condiciones de trabajo', 'Mi carga de trabajo es razonable.']
];
// Resultados de ejemplo (ficticios) de una encuesta: % de respuestas por valor 1..5 en cada dimensión
export const sampleResults = {
  'Liderazgo': [5, 10, 20, 40, 25],
  'Comunicación': [15, 25, 25, 25, 10],
  'Trabajo en equipo': [3, 7, 15, 45, 30],
  'Reconocimiento': [20, 30, 25, 18, 7],
  'Condiciones de trabajo': [8, 12, 30, 35, 15]
};
export const interviewGuide = [
  ['Apertura', ['Presentarse y explicar el propósito de la entrevista.', 'Garantizar confidencialidad: lo dicho no se atribuirá a nadie.', 'Pedir permiso para tomar notas.']],
  ['Preguntas generales', ['¿Cómo describiría el ambiente de trabajo en su área?', '¿Qué es lo que más valora de trabajar aquí?']],
  ['Preguntas por factor', ['Liderazgo: ¿cómo es la relación con su jefatura? Deme un ejemplo reciente.', 'Comunicación: ¿cómo se entera de los cambios que le afectan?', 'Estructura: ¿tiene claro qué se espera de usted?']],
  ['Preguntas de mejora', ['Si pudiera cambiar una sola cosa, ¿cuál sería?', '¿Qué está dispuesto a aportar para mejorar?']],
  ['Cierre', ['¿Hay algo más que quiera agregar?', 'Agradecer y explicar cuándo y cómo se devolverán los resultados.']]
];
export const goodQ = [
  { q: '¿Cuál es la mejor pregunta para una guía de entrevista de clima?', o: ['¿Verdad que su jefe es injusto?', '¿Cómo describiría la relación con su jefatura? Deme un ejemplo.', '¿Está satisfecho? Sí o no.'], c: 1, f: 'Es abierta, neutral y pide un ejemplo concreto.' },
  { q: 'Al iniciar una entrevista de diagnóstico, lo primero es:', o: ['Preguntar por los conflictos del área', 'Explicar el propósito y garantizar confidencialidad', 'Pedir el nombre de quienes causan problemas'], c: 1, f: 'Sin confianza no hay información válida.' },
  { q: 'Para interpretar la encuesta, el «% favorable» es:', o: ['El promedio de todas las respuestas', 'El porcentaje de respuestas 4 y 5', 'El número de personas que respondió'], c: 1, f: 'Se suman las respuestas «de acuerdo» (4) y «totalmente de acuerdo» (5).' }
];
export const foda0 = {
  F: ['Personal comprometido con el servicio', 'Buen trabajo en equipo según la encuesta'],
  D: ['Poco reconocimiento al buen desempeño', 'Información que llega tarde a las áreas'],
  O: ['Plataforma de capacitación virtual disponible', 'Interés de la gerencia en el bienestar'],
  A: ['Alta demanda de este perfil en otras empresas', 'Cambios tecnológicos rápidos en el sector']
};
export const recos = [
  ['Reconocimiento con 25 % favorable', 'Programa simple de reconocimiento mensual por equipo, con criterios claros y participación del personal en su diseño.'],
  ['Comunicación con 35 % favorable', 'Reunión breve semanal de cada jefatura con su equipo y un boletín con los cambios que afectan al personal.'],
  ['Trabajo en equipo con 75 % favorable', 'Fortaleza: documentar qué hacen bien los equipos y usarlo como ejemplo en otras áreas.']
];

/* ---------- Unidad 4 ---------- */
export const types = [
  { k: 'es', n: 'Estructural', what: 'Cambia la forma en que la organización está diseñada: organigrama, puestos, niveles, funciones.', ex: 'Rediseñar puestos, unir dos áreas, crear un equipo multifuncional.', col: '#7C3AED', ink: '#fff' },
  { k: 'pr', n: 'De procesos', what: 'Cambia cómo fluye el trabajo y cómo se toman las decisiones: procedimientos, flujos, reuniones.', ex: 'Simplificar un trámite, definir un procedimiento de atención, mejorar las reuniones.', col: '#C4F82A', ink: '#111827' },
  { k: 'te', n: 'Tecnológica', what: 'Cambia las herramientas, sistemas y equipos con que se trabaja.', ex: 'Implementar un sistema de tickets, digitalizar la encuesta de clima.', col: '#a78bfa', ink: '#111827' },
  { k: 'hu', n: 'Humana', what: 'Trabaja con las personas: actitudes, habilidades, relaciones, motivación y bienestar.', ex: 'Coaching, retroalimentación, talleres de comunicación, manejo de conflictos.', col: '#111827', ink: '#fff' }
];
export const typeSort = [['Crear un nuevo puesto de coordinación de servicio', 'es'], ['Unir los departamentos de Compras y Bodega', 'es'], ['Reducir de cinco a dos las firmas para aprobar un permiso', 'pr'], ['Definir un procedimiento para atender quejas', 'pr'], ['Implementar una plataforma de tickets para soporte interno', 'te'], ['Usar una aplicación para la encuesta de clima', 'te'], ['Coaching a una supervisora nueva', 'hu'], ['Taller de escucha activa para el equipo', 'hu']];
export const grow = [
  ['G', 'Meta (Goal)', '¿Qué quieres lograr?', 'Definir con claridad el objetivo de la conversación o del proceso.'],
  ['R', 'Realidad', '¿Qué está pasando ahora?', 'Explorar la situación actual con hechos, sin juzgar.'],
  ['O', 'Opciones', '¿Qué podrías hacer?', 'Generar alternativas; la persona propone, el coach pregunta.'],
  ['W', 'Voluntad (Will)', '¿Qué harás y cuándo?', 'Acordar acciones concretas, fechas y compromiso.']
];
export const growQ = [
  { q: 'En el modelo GROW, la pregunta «¿Qué está pasando hoy con tu equipo?» corresponde a:', o: ['Meta', 'Realidad', 'Opciones', 'Voluntad'], c: 1, f: 'Explora la situación actual.' },
  { q: '«¿Qué harás el lunes y cómo sabrás que funcionó?» corresponde a:', o: ['Meta', 'Realidad', 'Opciones', 'Voluntad'], c: 3, f: 'Concreta el compromiso y la acción.' },
  { q: 'Un buen coach, sobre todo:', o: ['Da la solución correcta', 'Hace preguntas que ayudan a la persona a encontrar su solución', 'Evalúa el desempeño para sancionar'], c: 1, f: 'El coaching desarrolla la capacidad de la persona; no le resuelve el problema.' }
];
export const groupInt = [
  ['Talleres', 'Sesiones prácticas para desarrollar una habilidad del equipo: comunicación, servicio, manejo del estrés.'],
  ['Dinámicas de equipo', 'Actividades breves para integrar, generar confianza y practicar la colaboración.'],
  ['Resolución de conflictos', 'Espacios facilitados para que dos personas o áreas aclaren diferencias y lleguen a acuerdos.'],
  ['Retroalimentación con encuesta', 'Devolver al equipo los resultados de su diagnóstico y construir juntos el plan de mejora.']
];
export const ladder = [
  ['Informar', 'Se comunica la decisión ya tomada.', 1],
  ['Consultar', 'Se pide opinión antes de decidir.', 2],
  ['Involucrar', 'Las personas participan en el diagnóstico y las propuestas.', 3],
  ['Co-crear', 'El equipo diseña e implementa la mejora junto con la jefatura.', 4]
];

/* ---------- Unidad 5 ---------- */
export const commPrinciples = [
  ['Claridad', 'Mensajes simples, concretos y sin ambigüedad.'],
  ['Doble vía', 'Comunicar también es escuchar: hay espacios para preguntar y opinar.'],
  ['Oportunidad', 'La información llega a tiempo, antes de que circulen rumores.'],
  ['Coherencia', 'Lo que se dice coincide con lo que se hace.'],
  ['Canal adecuado', 'Elegir el medio según el mensaje: lo delicado, en persona; lo informativo, por escrito.'],
  ['Respeto', 'Se cuida el tono y se valora a la otra persona.']
];
export const listening = [
  ['Atención plena', 'Dejar el celular, mirar a la persona, no interrumpir.'],
  ['Parafrasear', '«Si entendí bien, lo que te preocupa es…».'],
  ['Preguntas abiertas', '«¿Cómo te afectó?», «¿Qué necesitarías?».'],
  ['Validar emociones', '«Entiendo que eso te haya molestado».'],
  ['Resumir y acordar', 'Cerrar con lo conversado y el siguiente paso.']
];
export const listenQ = [
  { q: 'Un compañero dice: «Estoy cansado, me asignaron otro proyecto sin preguntarme». ¿Qué respuesta muestra escucha activa?', o: ['«A todos nos pasa, no te quejes».', '«Te escucho: te asignaron más trabajo sin consultarte y estás agotado. ¿Qué te ayudaría ahora?»', '«Deberías hablar con recursos humanos».'], c: 1, f: 'Parafrasea, valida la emoción y abre una pregunta.' },
  { q: '¿Qué es la empatía en el trabajo?', o: ['Estar de acuerdo con todo lo que dice el otro', 'Comprender lo que el otro piensa y siente, aunque no se comparta', 'Evitar los temas difíciles'], c: 1, f: 'Empatizar no es aprobar; es comprender.' },
  { q: 'Para comunicar un cambio delicado de horario al equipo, el mejor canal es:', o: ['Un correo masivo un viernes en la noche', 'Una reunión en persona o en video, con espacio para preguntas, y luego el detalle por escrito', 'Un mensaje en el chat general'], c: 1, f: 'Lo delicado se comunica en doble vía y luego se confirma por escrito.' }
];
export const collabTools = [
  ['Acuerdos de equipo', 'Reglas que el equipo define junto: cómo nos comunicamos, horarios de respuesta, cómo tomamos decisiones.'],
  ['Matriz RACI', 'Aclara para cada tarea quién la Realiza, quién Aprueba, a quién se Consulta y a quién se Informa.'],
  ['Tablero de tareas', 'Columnas «Por hacer, En proceso, Hecho» para ver el avance de todos (físico o digital).'],
  ['Reuniones efectivas', 'Objetivo claro, agenda, tiempo definido, responsables y acuerdos por escrito.'],
  ['Retrospectivas', 'Cada cierto tiempo: ¿qué funcionó?, ¿qué mejorar?, ¿qué probaremos?']
];
export const aristotle5 = [
  ['Seguridad psicológica', 'Puedo arriesgarme frente al equipo sin sentirme inseguro ni avergonzado.'],
  ['Confiabilidad', 'Podemos contar con que los demás harán su trabajo a tiempo y con calidad.'],
  ['Estructura y claridad', 'Los roles, planes y metas son claros.'],
  ['Significado', 'El trabajo es importante para cada uno.'],
  ['Impacto', 'Creemos que nuestro trabajo importa y genera cambios.']
];
export const dynamics = [
  ['Dos verdades y una mentira', 'Integración', '10 min', 'Cada persona dice tres datos de sí misma; el grupo adivina cuál es falso.'],
  ['1-2-4-Todos', 'Participación de todas las voces', '12 min', 'Reflexión individual, en parejas, en cuartetos y en plenaria.'],
  ['Líder rotativo', 'Liderazgo compartido', 'Durante el proyecto', 'Cada reunión la conduce una persona distinta del equipo.'],
  ['Construcción a ciegas', 'Comunicación y confianza', '15 min', 'Una persona con los ojos vendados arma una figura guiada solo por la voz de su equipo.'],
  ['Mapa de fortalezas', 'Conocerse y valorarse', '15 min', 'Cada quien anota una fortaleza de cada compañero en una nota y se la entrega.']
];

/* ---------- Unidad 6 ---------- */
export const conflictTypes = [
  ['Interpersonal', 'Entre dos o más personas, por diferencias de opinión, valores, estilos o malentendidos.', 'Dos compañeras no se hablan desde una discusión en una reunión.'],
  ['Interdepartamental', 'Entre áreas o equipos, por metas que chocan, recursos compartidos o falta de coordinación.', 'Ventas promete fechas que Producción no puede cumplir.'],
  ['Estructural', 'Nace del diseño de la organización: roles poco claros, doble jefatura, procesos o incentivos mal planteados.', 'Dos jefaturas dan órdenes distintas a la misma persona.']
];
export const conflictSort = [['Un colaborador siente que su compañero se burla de él en las reuniones', 'in'], ['Finanzas y Logística discuten cada mes por el presupuesto de transporte', 'id'], ['El bono de un área depende de reducir costos y el de otra de aumentar el servicio', 'es'], ['Dos personas tienen funciones repetidas porque el puesto no está bien definido', 'es'], ['Atención al Cliente culpa a Tecnología por los fallos del sistema', 'id'], ['Dos compañeros discuten por quién usa la sala de reuniones', 'in']];
export const techRes = [
  ['Negociación', 'Las partes', 'Las propias partes conversan directamente para llegar a un acuerdo.', 'Separar a las personas del problema, centrarse en intereses y no en posiciones, buscar opciones de beneficio mutuo y usar criterios objetivos (Fisher y Ury).'],
  ['Mediación', 'Las partes, con ayuda', 'Una tercera persona neutral facilita la conversación; las partes deciden el acuerdo.', 'El técnico de RR. HH. puede mediar si es imparcial y está capacitado.'],
  ['Arbitraje', 'Un tercero', 'Una tercera persona con autoridad escucha a las partes y toma la decisión.', 'Se usa cuando no hay acuerdo y hace falta una decisión; por ejemplo, una jefatura superior o un comité.']
];
export const techQ = [
  { q: 'Dos compañeros quieren resolver solos una diferencia sobre la distribución de tareas. Corresponde:', o: ['Negociación', 'Mediación', 'Arbitraje'], c: 0, f: 'Las partes conversan directamente.' },
  { q: 'Dos jefaturas no logran ponerse de acuerdo y piden a RR. HH. que facilite una reunión neutral para que ellas lleguen a un acuerdo. Corresponde:', o: ['Negociación', 'Mediación', 'Arbitraje'], c: 1, f: 'Un tercero facilita; las partes deciden.' },
  { q: 'Tras varios intentos sin acuerdo, la gerencia escucha a ambas áreas y decide cómo se repartirá el presupuesto. Corresponde:', o: ['Negociación', 'Mediación', 'Arbitraje'], c: 2, f: 'Un tercero con autoridad decide.' }
];
export const sbi = [['Situación', '¿Cuándo y dónde ocurrió?', 'En la reunión de ayer con el cliente'], ['Comportamiento', '¿Qué hizo, de forma observable?', 'interrumpiste dos veces al cliente mientras explicaba su queja'], ['Impacto', '¿Qué efecto tuvo?', 'y él se molestó y pidió hablar con otra persona']];
export const cnv = [['Observación', 'Describo hechos sin juzgar.', 'Cuando llegas 20 minutos tarde a la reunión de equipo'], ['Sentimiento', 'Expreso cómo me siento.', 'me siento preocupada'], ['Necesidad', 'Digo qué necesito o valoro.', 'porque necesito que empecemos a tiempo para terminar el informe'], ['Petición', 'Pido algo concreto y realizable.', '¿Podrías avisarme si vas a llegar tarde?']];
export const cnvQ = [
  { q: '¿Cuál frase está en comunicación no violenta?', o: ['«Siempre llegas tarde, eres irresponsable».', '«Cuando el informe llega después del plazo, me preocupo porque necesito revisarlo con tiempo. ¿Podemos acordar enviarlo el jueves?»', '«Si vuelve a pasar, voy a hablar con la jefatura».'], c: 1, f: 'Incluye observación, sentimiento, necesidad y petición.' },
  { q: '«Eres muy desordenado» es:', o: ['Una observación', 'Un juicio', 'Una petición'], c: 1, f: 'Una observación sería: «Hay tres expedientes sin archivar en tu escritorio».' }
];
export const emotion = [['Pausar', 'Respirar profundo antes de responder; si hace falta, pedir un tiempo.'], ['Nombrar', 'Identificar la emoción: «estoy frustrado».'], ['Comprender', 'Preguntarse qué necesidad está detrás de esa emoción.'], ['Elegir', 'Decidir cómo responder de forma respetuosa y útil.']];
export const roleplays = [
  ['La reunión interrumpida', 'Una analista siente que su jefe de proyecto la interrumpe y no toma en cuenta sus ideas. Hoy volvió a pasar frente al equipo.', ['Analista: quiere ser escuchada sin generar un conflicto mayor.', 'Jefe de proyecto: está presionado por los plazos y no se ha dado cuenta.']],
  ['Ventas contra Operaciones', 'Ventas prometió a un cliente importante una entrega en tres días; Operaciones dice que necesita siete.', ['Coordinadora de Ventas: teme perder al cliente.', 'Coordinador de Operaciones: no quiere comprometer la calidad.']],
  ['La doble jefatura', 'Un técnico recibe instrucciones contradictorias de dos jefaturas y lo regañan por no cumplir ambas.', ['Técnico: se siente atrapado y desmotivado.', 'Jefatura A y Jefatura B: cada una cree que su tarea es la prioridad.']],
  ['El turno del fin de semana', 'Dos compañeros discuten porque uno siempre cambia sus turnos de fin de semana a último momento.', ['Compañera: tiene compromisos familiares y se siente usada.', 'Compañero: estudia y a veces le cambian los exámenes.']]
];

/* ---------- Unidad 7 ---------- */
export const proposal = [['Diagnóstico', 'Qué se encontró, con datos.'], ['Objetivo SMART', 'Qué se quiere lograr y para cuándo.'], ['Acciones', 'Qué se hará, quién y cuándo.'], ['Recursos', 'Personas, tiempo, presupuesto, herramientas.'], ['Indicadores', 'Cómo se medirá el avance y el resultado.'], ['Seguimiento', 'Cuándo se revisa y cómo se ajusta.']];
export const smart = [['S', 'Específico', 'Dice con claridad qué se quiere lograr.'], ['M', 'Medible', 'Tiene un número o criterio para saber si se logró.'], ['A', 'Alcanzable', 'Es realista con los recursos disponibles.'], ['R', 'Relevante', 'Contribuye a un problema u objetivo importante.'], ['T', 'Con tiempo', 'Tiene una fecha límite.']];
export const smartQ = [
  { q: '¿Cuál objetivo es SMART?', o: ['Mejorar el clima laboral.', 'Aumentar del 25 % al 45 % las respuestas favorables en «Reconocimiento» de la encuesta de clima, antes del 30 de junio.', 'Que la gente esté más feliz pronto.'], c: 1, f: 'Es específico, medible, tiene fecha y es relevante.' },
  { q: '«Capacitar a todo el personal» le falta sobre todo:', o: ['Ser medible y tener fecha', 'Ser relevante', 'Nada, ya es SMART'], c: 0, f: 'No dice cuántas horas, en qué tema ni para cuándo.' },
  { q: '«Reducir la rotación a 0 % en un mes» falla en:', o: ['Específico', 'Alcanzable', 'Relevante'], c: 1, f: 'No es realista: alguna rotación siempre existe.' }
];
export const indicators = [
  ['Índice de clima', 'Clima', 'Promedio o % favorable de la encuesta de clima.', '% favorable = respuestas 4 y 5 ÷ total de respuestas × 100'],
  ['Rotación de personal', 'Clima', 'Qué proporción del personal sale en un periodo.', 'Salidas del periodo ÷ promedio de colaboradores × 100'],
  ['Ausentismo', 'Clima', 'Tiempo de trabajo perdido por ausencias.', 'Días de ausencia ÷ días programados × 100'],
  ['Participación en encuesta', 'Clima', 'Cuántas personas respondieron.', 'Respuestas ÷ personal invitado × 100'],
  ['Cumplimiento de metas', 'Desempeño', 'Qué tanto se logran las metas del área.', 'Metas cumplidas ÷ metas programadas × 100'],
  ['Tiempo de respuesta', 'Desempeño', 'Rapidez para atender solicitudes o casos.', 'Promedio de horas o días por caso']
];
export const kirk = [['1. Reacción', '¿Les gustó y les pareció útil?', 'Encuesta al final del taller'], ['2. Aprendizaje', '¿Qué aprendieron?', 'Prueba antes y después'], ['3. Comportamiento', '¿Lo aplican en el trabajo?', 'Observación o consulta a la jefatura después de un mes'], ['4. Resultados', '¿Mejoró el indicador?', 'Comparar el indicador antes y después']];

/* ---------- Unidad 8 ---------- */
export const funcs = [['Aplicar y tabular la encuesta de clima', 'op'], ['Organizar la logística de un taller', 'op'], ['Registrar los indicadores de rotación y ausentismo', 'op'], ['Proponer un plan de mejora a partir del diagnóstico', 'es'], ['Asesorar a una jefatura sobre cómo comunicar un cambio', 'es'], ['Relacionar los resultados de clima con las metas de la organización', 'es'], ['Dar seguimiento al cumplimiento de los compromisos', 'op'], ['Facilitar una sesión de devolución de resultados', 'es']];
export const competencies = [['Comunicación y escucha', 'Explicar con claridad y escuchar sin juzgar.'], ['Análisis de datos', 'Tabular, interpretar y presentar resultados con números confiables.'], ['Facilitación', 'Conducir talleres, reuniones y dinámicas de forma participativa.'], ['Empatía y manejo emocional', 'Acompañar a personas en momentos de cambio o tensión.'], ['Ética y discreción', 'Manejar información confidencial con responsabilidad.'], ['Adaptabilidad y aprendizaje', 'Ajustarse a los cambios y seguir aprendiendo herramientas nuevas.']];
export const wellbeing = [['Detecta a tiempo', 'Las encuestas y conversaciones permiten ver problemas antes de que crezcan.'], ['Da voz al personal', 'Lleva las preocupaciones de las personas a quien decide.'], ['Acompaña el cambio', 'Reduce la incertidumbre con información y apoyo.'], ['Mide y mejora', 'Con indicadores, muestra si las acciones funcionan.']];
export const ethicsQ = [
  { q: 'Una jefatura pide al técnico la lista de quién respondió negativamente en la encuesta anónima. El técnico debe:', o: ['Entregarla, porque es una orden', 'Negarse con respeto y explicar que la encuesta es anónima y confidencial', 'Entregar solo los nombres de su área'], c: 1, f: 'Romper el anonimato destruye la confianza y la validez del diagnóstico.' },
  { q: 'Un área tiene solo 3 personas. Al presentar resultados, lo correcto es:', o: ['Mostrar los resultados de esa área por separado', 'Agruparla con otra área para que nadie pueda ser identificado', 'Publicar los comentarios textuales con el puesto de cada uno'], c: 1, f: 'Con grupos muy pequeños se puede identificar a las personas.' },
  { q: 'Durante una mediación, un colaborador cuenta un problema de salud personal. El técnico:', o: ['Lo comenta con el equipo para que lo comprendan', 'Lo guarda en reserva y solo lo comparte con su consentimiento y si es necesario', 'Lo anota en el expediente público'], c: 1, f: 'Los datos sensibles se protegen; en Costa Rica aplica la Ley N.° 8968.' }
];

/* ---------- Evaluación oficial ---------- */
export const grading = [['Proyecto grupal de intervención (propuesta)', 35], ['Simulación de diagnóstico organizacional', 25], ['Participación en clase y dinámicas', 20], ['Evaluación final', 20]];
export const rubricProject = [
  ['Diagnóstico', ['Usa datos de un diagnóstico (encuesta, entrevista u observación) y los interpreta bien.', 'Usa datos con interpretación parcial.', 'Describe el problema sin datos.', 'No hay diagnóstico.']],
  ['Tipo de intervención', ['Elige el tipo correcto (estructural, de procesos, tecnológica o humana) y lo justifica.', 'Elige el tipo correcto sin justificar.', 'El tipo no corresponde del todo.', 'No identifica el tipo.']],
  ['Objetivo SMART y acciones', ['Objetivo SMART completo y acciones con responsables y fechas.', 'Objetivo casi SMART y acciones claras.', 'Objetivo general y acciones vagas.', 'Sin objetivo ni acciones.']],
  ['Indicadores y seguimiento', ['Indicadores con fórmula, antes y después, y plan de seguimiento.', 'Indicadores claros sin plan de seguimiento.', 'Indicadores poco medibles.', 'Sin indicadores.']],
  ['Participación y ética', ['Involucra a las personas y cuida la confidencialidad.', 'Considera la participación.', 'Menciona la ética de forma superficial.', 'No la considera.']],
  ['Presentación', ['Clara, ordenada, en el tiempo y con buena respuesta a preguntas.', 'Clara con detalles por mejorar.', 'Desordenada o fuera de tiempo.', 'No presenta.']]
];
export const rubricDiag = [
  ['Instrumento', ['Encuesta o guía con preguntas claras, neutrales y por factor.', 'Preguntas claras con algunas sugerentes.', 'Preguntas confusas o incompletas.', 'Sin instrumento.']],
  ['Aplicación', ['Aplica con confidencialidad, buena apertura y cierre.', 'Aplica bien con detalles por mejorar.', 'Aplicación desordenada.', 'No aplica.']],
  ['Interpretación', ['Calcula % favorable y distingue fortalezas y áreas de mejora.', 'Interpreta con algún error.', 'Interpretación superficial.', 'No interpreta.']],
  ['FODA y recomendaciones', ['FODA coherente y recomendaciones ligadas a cada hallazgo.', 'FODA completo y recomendaciones generales.', 'FODA incompleto.', 'Sin FODA ni recomendaciones.']]
];
export const finalTest = [
  { t: 'mc', u: 1, q: '¿Cuál de estos NO es un objetivo principal del DO?', o: ['Mejora continua', 'Participación', 'Adaptación al cambio', 'Reducir personal sin consultar'], c: 3, why: 'El DO busca mejorar con participación, no imponer recortes.' },
  { t: 'mc', u: 1, q: 'Kurt Lewin propuso que el cambio pasa por tres etapas:', o: ['Planear, hacer, verificar', 'Descongelar, cambiar y recongelar', 'Atraer, retener, desarrollar'], c: 1, why: 'Es el modelo de cambio de Lewin.' },
  { t: 'mc', u: 2, q: '«El personal percibe que este trimestre hay mucha tensión» describe:', o: ['La cultura', 'El clima', 'La estructura'], c: 1, why: 'Es una percepción compartida y cambiante: clima.' },
  { t: 'mc', u: 2, q: 'Según Schein, el nivel más profundo y difícil de cambiar de la cultura es:', o: ['Artefactos', 'Valores declarados', 'Supuestos básicos'], c: 2, why: 'Son creencias que se dan por sentadas.' },
  { t: 'mc', u: 3, q: 'En una encuesta, 10 % respondió 4 y 15 % respondió 5. El % favorable es:', o: ['10 %', '15 %', '25 %'], c: 2, why: '% favorable = respuestas 4 y 5 = 10 % + 15 %.' },
  { t: 'mc', u: 3, q: 'En un FODA interno de RR. HH., «alta demanda de este perfil en otras empresas» es:', o: ['Fortaleza', 'Debilidad', 'Amenaza'], c: 2, why: 'Es externa y puede afectar negativamente (rotación).' },
  { t: 'mc', u: 4, q: 'Implementar un sistema de tickets para soporte interno es una intervención:', o: ['Estructural', 'Tecnológica', 'Humana'], c: 1, why: 'Cambia las herramientas con que se trabaja.' },
  { t: 'mc', u: 5, q: 'Parafrasear lo que dijo la otra persona es una técnica de:', o: ['Escucha activa', 'Arbitraje', 'Observación'], c: 0, why: 'Confirma que se entendió el mensaje.' },
  { t: 'mc', u: 6, q: 'En la mediación:', o: ['Un tercero decide', 'Un tercero facilita y las partes deciden', 'Las partes no conversan'], c: 1, why: 'El mediador facilita; las partes deciden.' },
  { t: 'mc', u: 7, q: '«Aumentar del 25 % al 45 % las respuestas favorables en Reconocimiento antes del 30 de junio» es un objetivo:', o: ['SMART', 'Vago', 'Imposible'], c: 0, why: 'Es específico, medible, alcanzable, relevante y con fecha.' },
  { t: 'mc', u: 8, q: 'Una jefatura pide saber quién respondió mal en la encuesta anónima. El técnico debe:', o: ['Entregar los nombres', 'Mantener la confidencialidad y explicar por qué', 'Entregar solo algunos nombres'], c: 1, why: 'La confidencialidad protege la confianza y la validez del diagnóstico.' },
  { t: 'open', u: 6, q: 'Reescriba en comunicación no violenta la frase: «Nunca contestas los correos, eres un desastre».', why: 'Respuesta abierta. Ejemplo: «Cuando no recibo respuesta a los correos del proyecto en dos días, me preocupo porque necesito avanzar con el cliente. ¿Podrías responderme en un máximo de un día, aunque sea para decir que lo estás viendo?» Se valoran los cuatro componentes: observación, sentimiento, necesidad y petición.' },
  { t: 'open', u: 7, q: 'Una encuesta muestra 30 % favorable en Comunicación. Proponga una intervención, su tipo, un objetivo SMART y un indicador.', why: 'Respuesta abierta. Ejemplo: reunión semanal de 15 minutos de cada jefatura con su equipo (intervención de procesos y humana); objetivo: subir Comunicación de 30 % a 50 % favorable en la próxima encuesta, en seis meses; indicador: % favorable de Comunicación.' }
];

/* ---------- Bibliografía ---------- */
export const biblio = {
  programa: ['Méndez, A. (2021). Desarrollo organizacional: fundamentos y prácticas. Editorial UOC.', 'Pérez, C. (2020). Cultura y clima organizacional en acción. Editorial ESIC.', 'Salas, L. (2023). Manual de intervenciones organizacionales efectivas. Editorial Alfaomega.'],
  complementaria: ['Guízar Montúfar, R. Desarrollo organizacional: principios y aplicaciones (4.ª ed.). McGraw-Hill.', 'Beckhard, R. (1969). Organization Development: Strategies and Models. Addison-Wesley.', 'Schein, E. (1985). Organizational Culture and Leadership. Jossey-Bass.', 'Ulrich, D. (1997). Human Resource Champions. Harvard Business School Press.', 'Whitmore, J. (1992). Coaching for Performance. Nicholas Brealey.', 'Fisher, R. y Ury, W. (1981). Getting to Yes (Obtenga el sí). Houghton Mifflin.', 'Rosenberg, M. Comunicación no violenta. PuddleDancer Press.', 'Kirkpatrick, D. Evaluación de acciones formativas: los cuatro niveles.', 'Doran, G. T. (1981). There’s a S.M.A.R.T. way to write management’s goals and objectives. Management Review.']
};

export const surveyQ = [
  { q: 'Según la encuesta de ejemplo, ¿cuál es el área de mejora prioritaria?', o: ['Trabajo en equipo', 'Reconocimiento', 'Liderazgo'], c: 1, f: 'Reconocimiento tiene el % favorable más bajo (25 %).' },
  { q: '¿Qué técnica usarías para entender POR QUÉ el reconocimiento salió bajo?', o: ['Repetir la misma encuesta', 'Entrevistas o grupos focales', 'Ninguna, el número basta'], c: 1, f: 'Las entrevistas exploran las causas.' }
];
