// «El Reto del Millón» · TEC-RH-06. Preguntas basadas en el contenido de las 8 unidades del curso.
// Cada nivel tiene dos variantes; c = índice de la respuesta correcta.
export const LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
export const SAFE = [4, 9]; // índices de las zonas seguras (nivel 5 y nivel 10)

export const LEVELS = [
  [ // 1
    { q: '¿Qué busca principalmente el Desarrollo Organizacional (DO)?', o: ['Reducir personal sin consultar', 'Mejorar la organización de forma planificada y participativa', 'Aumentar los salarios de la gerencia', 'Cambiar el logotipo de la empresa'], c: 1, h: 'Piensa en «ordenado» y «con las personas».', w: 'El DO es la forma ordenada y participativa de ayudar a una organización a cambiar y mejorar.' },
    { q: '¿Cuál de estos NO es un objetivo del DO?', o: ['Mejora continua', 'Participación', 'Adaptación al cambio', 'Imponer recortes sin consultar'], c: 3, h: 'Una de las opciones va contra la participación.', w: 'El DO busca mejorar con participación, no imponer decisiones.' }
  ],
  [ // 2
    { q: '«El personal percibe que este trimestre hay mucha tensión». Eso describe:', o: ['La cultura', 'El clima', 'El organigrama', 'La misión'], c: 1, h: 'Es una percepción que cambia con el tiempo.', w: 'El clima es la percepción compartida y cambiante del ambiente de trabajo.' },
    { q: '¿Qué técnica de diagnóstico llega a muchas personas y da números comparables?', o: ['La entrevista', 'La observación', 'La encuesta', 'El rumor de pasillo'], c: 2, h: 'Preguntas cerradas, escala de 1 a 5.', w: 'La encuesta llega a mucha gente y permite comparar resultados en el tiempo.' }
  ],
  [ // 3
    { q: 'Kurt Lewin propuso que el cambio pasa por tres etapas:', o: ['Planear, hacer y verificar', 'Descongelar, cambiar y recongelar', 'Atraer, retener y desarrollar', 'Diagnosticar, despedir y contratar'], c: 1, h: 'Piensa en el hielo.', w: 'Es el modelo de cambio de Lewin: descongelar, cambiar y recongelar.' },
    { q: 'En el iceberg de la cultura, ¿qué está en la parte visible?', o: ['Los supuestos básicos', 'Los artefactos: uniformes, logotipo y oficinas', 'Las creencias inconscientes', 'Los miedos del personal'], c: 1, h: 'Lo que se ve al entrar a la empresa.', w: 'Los artefactos y símbolos son lo visible de la cultura.' }
  ],
  [ // 4
    { q: '¿Qué técnica muestra lo que la gente HACE, y no solo lo que dice?', o: ['La encuesta', 'La observación', 'El organigrama', 'La entrevista telefónica'], c: 1, h: 'Se registra lo que ocurre en reuniones y espacios.', w: 'La observación registra conductas reales, no solo opiniones.' },
    { q: 'En el modelo GROW de coaching, la «R» significa:', o: ['Resultado', 'Realidad', 'Recompensa', 'Reglamento'], c: 1, h: '¿Qué está pasando ahora?', w: 'GROW: Meta, Realidad, Opciones y Voluntad.' }
  ],
  [ // 5
    { q: 'En un objetivo SMART, la «M» significa:', o: ['Motivador', 'Medible', 'Mensual', 'Mínimo'], c: 1, h: 'Debe tener un número o criterio.', w: 'Medible: tiene un número o criterio para saber si se logró.' },
    { q: 'Dos compañeras no se hablan desde una discusión. ¿Qué tipo de conflicto es?', o: ['Estructural', 'Interdepartamental', 'Interpersonal', 'Tecnológico'], c: 2, h: 'Es entre personas, no entre áreas.', w: 'El conflicto interpersonal ocurre entre dos o más personas.' }
  ],
  [ // 6
    { q: 'Según Schein, ¿cuál es el nivel de la cultura más profundo y difícil de cambiar?', o: ['Los artefactos', 'Los valores declarados', 'Los supuestos básicos', 'El código de vestimenta'], c: 2, h: 'Son creencias que se dan por sentadas.', w: 'Los supuestos básicos guían la conducta sin que la gente lo piense.' },
    { q: 'Un coaching, un taller de comunicación o la retroalimentación son intervenciones de tipo:', o: ['Estructural', 'Tecnológica', 'Humana', 'De procesos'], c: 2, h: 'Trabajan directamente con las personas.', w: 'Las intervenciones humanas trabajan actitudes, habilidades y relaciones.' }
  ],
  [ // 7
    { q: 'En el modelo SBI de retroalimentación, ¿qué describe la «C»?', o: ['La opinión del jefe sobre la persona', 'El comportamiento observable', 'El castigo que se aplicará', 'La calificación anual'], c: 1, h: 'Algo que se puede ver, no un juicio.', w: 'SBI: Situación, Comportamiento observable e Impacto.' },
    { q: 'Ventas promete fechas que Producción no puede cumplir. ¿Qué tipo de conflicto es?', o: ['Interpersonal', 'Interdepartamental', 'Personal', 'Familiar'], c: 1, h: 'Chocan las metas de dos áreas.', w: 'El conflicto interdepartamental ocurre entre áreas, por metas o recursos.' }
  ],
  [ // 8
    { q: 'En la mediación, ¿quién decide el acuerdo final?', o: ['El mediador', 'La gerencia general', 'Las propias partes', 'Un juez'], c: 2, h: 'El tercero solo facilita.', w: 'En la mediación, el tercero neutral facilita y las partes deciden.' },
    { q: 'Implementar un sistema de tickets o digitalizar la encuesta de clima es una intervención:', o: ['Humana', 'Tecnológica', 'Estructural', 'Cultural'], c: 1, h: 'Cambia herramientas y sistemas.', w: 'Las intervenciones tecnológicas cambian las herramientas con que se trabaja.' }
  ],
  [ // 9
    { q: '¿Qué elemento NO es un paso de la Comunicación No Violenta?', o: ['Observación', 'Sentimiento', 'Amenaza', 'Petición'], c: 2, h: 'Los pasos son observación, sentimiento, necesidad y petición.', w: 'La CNV: observación, sentimiento, necesidad y petición.' },
    { q: 'Según el estudio Project Aristotle de Google, ¿qué dinámica es la más importante en los equipos efectivos?', o: ['El salario alto', 'La seguridad psicológica', 'La cantidad de reuniones', 'Tener un jefe estricto'], c: 1, h: 'Poder arriesgarse frente al equipo sin vergüenza.', w: 'La seguridad psicológica fue el factor más importante de los equipos efectivos.' }
  ],
  [ // 10
    { q: 'En la escalera de participación, ¿cuál es el nivel MÁS alto?', o: ['Informar', 'Consultar', 'Involucrar', 'Co-crear'], c: 3, h: 'El equipo diseña e implementa la mejora junto con la jefatura.', w: 'Co-crear: el equipo diseña e implementa la mejora con la jefatura.' },
    { q: '¿Cuál es una DESVENTAJA de la encuesta como técnica de diagnóstico?', o: ['Llega a muy pocas personas', 'No explica el porqué de los resultados', 'No se puede repetir', 'Es imposible hacerla anónima'], c: 1, h: 'Da números, pero ¿da razones?', w: 'La encuesta da números comparables, pero no explica las causas.' }
  ],
  [ // 11
    { q: 'En el modelo de Kirkpatrick, «¿lo aplican en el trabajo?» corresponde al nivel de:', o: ['Reacción', 'Aprendizaje', 'Comportamiento', 'Resultados'], c: 2, h: 'Se mide un mes después, observando o consultando a la jefatura.', w: 'Nivel 3, Comportamiento: verificar si se aplica lo aprendido en el puesto.' },
    { q: 'Una persona recibe órdenes distintas de dos jefaturas. Ese conflicto es:', o: ['Interpersonal', 'Estructural', 'Interdepartamental', 'Emocional'], c: 1, h: 'Nace del diseño de la organización.', w: 'Es estructural: roles poco claros o doble jefatura.' }
  ],
  [ // 12
    { q: '¿Quién publicó en 1969 una de las definiciones más citadas del DO?', o: ['Kurt Lewin', 'Richard Beckhard', 'Edgar Schein', 'Rensis Likert'], c: 1, h: '«Esfuerzo planificado, que abarca toda la organización…».', w: 'Richard Beckhard definió el DO en 1969.' },
    { q: 'Fisher y Ury recomiendan, al negociar, centrarse en:', o: ['Las posiciones de cada parte', 'Los intereses, no en las posiciones', 'Ganar a toda costa', 'Ceder siempre'], c: 1, h: 'Separar a las personas del problema…', w: 'Negociación basada en principios: intereses, no posiciones.' }
  ],
  [ // 13
    { q: '«Proponer un plan de mejora a partir del diagnóstico» es una función del técnico de RR. HH. de tipo:', o: ['Operativa', 'Estratégica', 'Disciplinaria', 'Contable'], c: 1, h: 'Conecta los resultados con decisiones de mejora.', w: 'Es estratégica: va más allá de tabular o registrar datos.' },
    { q: 'Las encuestas con retroalimentación nacieron con el equipo de:', o: ['Kurt Lewin en Bethel', 'Rensis Likert en la Universidad de Míchigan', 'El Instituto Tavistock en Londres', 'Richard Beckhard en 1969'], c: 1, h: 'A finales de los años 40, en una universidad de EE. UU.', w: 'El equipo de Rensis Likert devolvía los resultados a los equipos para que actuaran.' }
  ],
  [ // 14
    { q: 'En la Comunicación No Violenta, ¿cuál es una OBSERVACIÓN correcta?', o: ['«Siempre llegas tarde»', '«Eres irresponsable»', '«Llegaste 20 minutos tarde a la reunión del lunes»', '«Nunca te importa el equipo»'], c: 2, h: 'Un hecho concreto, sin juicios ni generalizaciones.', w: 'La observación describe hechos sin «siempre», «nunca» ni etiquetas.' },
    { q: 'El enfoque sociotécnico del Instituto Tavistock demostró que:', o: ['La tecnología es más importante que las personas', 'La tecnología y las relaciones humanas deben diseñarse juntas', 'Las minas no necesitan supervisión', 'Basta con subir los salarios'], c: 1, h: 'Estudiaron minas de carbón en 1951.', w: 'La tecnología y las relaciones humanas deben diseñarse en conjunto.' }
  ],
  [ // 15
    { q: 'El gerente pide los nombres de quienes criticaron al supervisor en un grupo focal. Como técnico de RR. HH., lo correcto es:', o: ['Darle los nombres porque es el gerente', 'Dar pistas del turno y el puesto', 'Negarse con respeto y entregar resultados agregados y anónimos', 'Borrar el grupo focal'], c: 2, h: 'Sin confidencialidad, nadie volverá a hablar con sinceridad.', w: 'La confidencialidad es la base de un diagnóstico confiable y de la ética del técnico de RR. HH.' },
    { q: 'Un objetivo dice: «Mejorar el clima laboral». ¿Qué le falta para ser SMART?', o: ['Nada, ya es SMART', 'Ser más corto', 'Una meta medible y una fecha límite', 'Un logotipo'], c: 2, h: 'Revisa la M y la T.', w: 'Le falta un número (por ejemplo, 75 % favorable) y un plazo (por ejemplo, en 6 meses).' }
  ]
];

// Nota de 0 a 100, proporcional a las respuestas correctas de 15.
export const nota = n => Math.round((n / 15) * 100);

// Reto relámpago: 12 preguntas.
export const notaReto = n => Math.round((n / 12) * 100);
// Notas de actividades finales a partir del progreso guardado.
export const notasFinales = p => {
  p = p || {}; const d = p.done || {}, pt = p.pts || {};
  const reto1 = 'reto1' in d ? d.reto1 : null, retoq = pt.retoq ?? null;
  const mill1 = 'mill1' in d ? d.mill1 : null, mill = pt.mill ?? null;
  const r = { reto: { hecho: !!d.reto, primero: reto1, mejor: retoq, nota1: reto1 == null ? null : notaReto(reto1), notaMejor: retoq == null ? null : notaReto(retoq) },
    vac: { primero: mill1, mejor: mill, nota1: mill1 == null ? null : nota(mill1), notaMejor: mill == null ? null : nota(mill) } };
  const ns = [r.reto.nota1, r.vac.nota1].filter(v => v != null);
  r.promedio = ns.length ? Math.round(ns.reduce((a, b) => a + b, 0) / ns.length) : null; r.cuantas = ns.length;
  return r;
};
