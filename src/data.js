export const people = [['Evelyng Aguirre','Evelyng Aurora Aguirre Hernandez'],['Daniel Astua','Daniel Astua Aguero'],['Franciny Beckford','Franciny Naomi Beckford Morales'],['Diana Carballo','Diana Fiorella Carballo Obando'],['Rosaicela Cardenas','Rosaicela Cardenas Valle'],['María Conde','María Elissa Conde Martínez'],['Maria Delgado','Maria Ximena Delgado Montero'],['Alejandra Espinoza','Alejandra Esperanza Espinoza Calderon'],['Juliana Espinoza','Juliana Maria Espinoza Chavarria'],['Nohelia Fallas','Nohelia de los Angeles Fallas Fallas'],['Wendy Fallas','Wendy Dayana Fallas Fuentes'],['Rebeca Flores','Rebeca Raquel Flores Talavera'],['Susan Gonzalez','Susan de los Angeles Gonzalez Masis'],['Elidez Gutierrez','Elidez Iveth Gutierrez Herrera'],['Emily Hernandez','Emily Nazareth Hernandez Fallas'],['Emily Herrera','Emily Alexia Herrera Cerdas'],['German Lopez','German Alonso Lopez Lopez'],['Ana Mora','Ana Yansy Mora Torres'],['Ana Ortega','Ana Maria Ortega Gutierrez'],['Alejandra Perez','Alejandra Johanna Perez Gonzalez'],['Meisel Quesada','Meisel Anel Quesada Calderon'],['Carlos Quesada','Carlos Roberto Quesada Granados'],['Maria Rodriguez','Maria Jose Rodriguez Barrantes'],['Kaylen Romero','Kaylen Indiana Romero Araya'],['Estefany Solano','Estefany Solano Vargas'],['Patricia Vallejos','Patricia Maria Vallejos Bravo'],['Mary Vargas','Mary Fabiola Vargas Chacon'],['Evelin Yañiuk','Evelin Anahí Yañiuk'],['Adriana Zamora','Adriana Maria Zamora Orozco']];

export const ice = ['¿Cuál es tu comida típica costarricense favorita?','¿Qué canción te levanta el ánimo cuando la escuchas?','Si mañana pudieras viajar a cualquier país, ¿a dónde irías?','¿Cuál es un talento oculto que poca gente conoce de ti?','¿Qué serie o película recomendarías este mes?','¿Playa o montaña? ¿Por qué?','¿Cuál es el mejor consejo que te han dado?','¿Qué harías con un día libre extra esta semana?','¿Café o té? ¿Cómo lo preparas?','Si tuvieras un superpoder para tu trabajo, ¿cuál sería?','¿Cuál es tu lugar favorito de Costa Rica?','¿Qué aprendiste este año fuera de la universidad?','Si tu vida fuera una película, ¿qué título tendría?','¿Qué emoji te describe hoy?','¿Cuál sería tu mascota soñada?','¿Qué es lo que siempre te hace reír?','¿Qué meta personal tienes para 2027?','¿Cómo es tu plan ideal de fin de semana?','¿Qué comida nunca volverías a probar?','¿A qué persona admiras y por qué?'];

export const mods = [['m1','Concepto'],['m2','Ciclo'],['m3','Enfoques'],['m4','Familias'],['m5','Indagación'],['m6','Herramientas e IA'],['m7','Caso y práctica'],['m8','Reto final']];

export const book = [
  ['I. Fundamentos del DO','1. Introducción general al DO · 2. Historia del DO en México y Latinoamérica · 3. La naturaleza del cambio planeado','1 · Concepto y 2 · Ciclo'],
  ['II. Procesos del DO','4. El DO desde el enfoque sistémico · 5. Instrumentos para recopilar información · 6. La profesión de la consultoría en DO','2 · Ciclo'],
  ['III. Intervenciones en procesos humanos','7 y 8. Intervenciones en procesos humanos (primera y segunda parte)','4 · Familias'],
  ['IV. Intervenciones tecnoestructurales','9. Intervenciones tecnoestructurales · 10. Enfoques de calidad de vida en el trabajo','4 · Familias'],
  ['V. Intervenciones de administración de recursos humanos','11. Objetivos y metas (goal setting) · 12. Recompensas y desarrollo de carrera · 13. Administración del estrés · 14. Sistemas abiertos y cultura corporativa','4 · Familias'],
  ['VI. Intervenciones estratégicas','15. Administración del cambio estratégico','4 · Familias y 7 · Caso'],
  ['VII. Evaluación, práctica y tendencias','16. Tendencias del DO, preguntas adicionales y 40 dinámicas de apoyo para el consultor','6 · Herramientas e IA y 8 · Reto'],
  ['Complemento actual','DO diagnóstico y dialógico · indagación apreciativa · prácticas ágiles','3 · Enfoques y 5 · Indagación']
];

export const terms = [['Desarrollo Organizacional','Disciplina que aplica las ciencias del comportamiento para mejorar la efectividad de una organización.'],['Intervención','Acciones planificadas y secuenciadas para mejorar la efectividad.'],['Investigación-acción','Ciclo de Lewin: diagnosticar, actuar, evaluar y aprender de nuevo.'],['Seguridad psicológica','Poder opinar o equivocarse en un equipo sin temor a ser castigado.'],['Consultoría de procesos','Ayudar a un grupo a ver y mejorar cómo se comunica y decide.'],['Mentalidad de crecimiento','Creer que las capacidades se desarrollan con esfuerzo y aprendizaje (Carol Dweck).']];

export const yn = [
  ['Un taller motivacional de una tarde, sin diagnóstico ni seguimiento.',1,'Es un evento aislado: no hay información válida ni seguimiento.'],
  ['Encuesta de clima, devolución de resultados al equipo y plan de acción acordado.',0,'Recorre el ciclo: datos, retroalimentación y plan compartido.'],
  ['La gerencia impone un nuevo organigrama sin explicar ni consultar.',1,'Hay cambio, pero no cumple la elección libre e informada ni busca compromiso interno.'],
  ['Coaching a una líder durante tres meses con objetivos acordados y medibles.',0,'Intervención de procesos humanos a nivel individual, con objetivos y seguimiento.'],
  ['Retrospectivas quincenales donde el equipo ajusta su forma de trabajar.',0,'Ciclo continuo de aprendizaje del equipo.'],
  ['Enviar un correo con frases inspiradoras cada lunes.',1,'No responde a un diagnóstico ni tiene objetivos.']
].map(([q,c,f]) => ({ q, o: ['Sí, es intervención', 'No lo es'], c, f }));

export const ciclo = [
  ['Entrada y contrato','Se acuerdan expectativas, alcance, roles y confidencialidad.','¿Quién es el cliente real? ¿Cómo se verá el éxito?','Reunión de contrato, mapa de actores'],
  ['Diagnóstico','Se recolectan datos del sistema para entender qué ocurre y por qué.','¿Qué síntomas vemos? ¿En qué nivel se originan?','Entrevistas, encuestas de clima, observación, people analytics'],
  ['Retroalimentación','Los datos se devuelven a las personas y se analizan juntos.','¿Reconocen la realidad que muestran los datos?','Sesiones de devolución, visualización de resultados'],
  ['Planificación','Se elige la intervención y se diseña el plan con quienes vivirán el cambio.','¿Atendemos a la persona, al equipo, a las áreas o a toda la organización?','Matriz de selección, OKR, hoja de ruta'],
  ['Intervención','Se implementan las acciones, se acompaña y se ajusta sobre la marcha.','¿Qué estamos aprendiendo? ¿Qué ajustamos?','Talleres, coaching, prototipos, ciclos ágiles'],
  ['Evaluación','Se mide el impacto y se institucionaliza lo que funcionó; el ciclo vuelve a empezar.','¿Cambiaron los comportamientos y los indicadores?','Línea base frente a resultados, pulsos, retrospectivas']
];

export const enfoques = {
  diag: ['La organización es un sistema que se analiza con objetividad.','Parte de un problema por resolver.','Quien facilita actúa como experto que diagnostica y recomienda.','Cambio planificado, por etapas.','Ej.: encuestas de clima, análisis de brechas.'],
  dial: ['La organización es una red de conversaciones y significados.','Parte de una pregunta o aspiración que moviliza.','Quien facilita es anfitrión de conversaciones.','Cambio emergente, a partir de nuevas narrativas.','Ej.: indagación apreciativa, Open Space, World Café.']
};

export const fam = [
  {n:'Procesos humanos',short:'Personas y equipos',col:'#7C3AED',ink:'#ffffff',b:'Sección III · caps. 7 y 8',
   q:'Cómo se comunican, se relacionan, colaboran y toman decisiones las personas y los equipos.',
   s:['Conflictos que se repiten','Poca confianza','Mala comunicación entre compañeros','Reuniones donde nadie opina'],
   g:'¿El problema está en cómo nos tratamos y trabajamos juntos?',
   ex:'Formación de equipos (team building), consultoría de procesos, coaching, manejo de conflictos.',exL:'Ejemplos típicos',
   an:'Que los jugadores se hablen en la cancha, confíen entre sí y resuelvan sus roces.',
   c:'Team building presencial y puntual',a:'Retrospectivas periódicas y acuerdos de trabajo híbrido',e:'Google · Project Aristotle',x:'Google estudió 180 de sus equipos para entender qué los hacía efectivos. La seguridad psicológica, sentirse seguro de tomar riesgos frente al equipo, resultó el factor más importante.',src:'aristotle'},
  {n:'Tecnoestructurales',short:'Estructura y forma de trabajar',col:'#C4F82A',ink:'#111827',b:'Sección IV · cap. 9 y cap. 10',
   q:'La estructura, los puestos, los procesos y la tecnología con que se organiza y se hace el trabajo.',
   s:['Cuellos de botella y trámites duplicados','Áreas que no se coordinan por cómo están organizadas','Puestos mal diseñados o trabajo monótono','Tecnología que no encaja con el proceso'],
   g:'¿El problema está en cómo está organizado el trabajo?',
   ex:'Intervenciones tecnoestructurales (cap. 9) y enfoques de calidad de vida en el trabajo (cap. 10).',exL:'En Guízar',
   an:'La formación táctica: cuántos defensas, quién juega en qué posición y cómo se mueve el balón.',
   c:'Jerarquías rígidas y manuales de puestos',a:'Equipos multifuncionales por producto o servicio',e:'ING · transformación ágil',x:'En junio de 2015, ING Países Bajos llevó la forma ágil de trabajo a su sede: unos 350 «squads» de nueve personas agrupados en 13 «tribus», inspirados en empresas digitales como Spotify.',src:'ing'},
  {n:'Administración de recursos humanos',short:'Sistemas para gestionar a las personas',col:'#a78bfa',ink:'#111827',b:'Sección V · caps. 11 a 14',
   q:'Las prácticas para fijar metas, evaluar, recompensar, desarrollar y cuidar a las personas.',
   s:['Metas confusas o que nadie conoce','Recompensas percibidas como injustas','Personas sin plan de crecimiento','Estrés y desgaste'],
   g:'¿El problema está en cómo fijamos metas, premiamos, desarrollamos o cuidamos a la gente?',
   ex:'Objetivos y metas (cap. 11), recompensas y desarrollo de carrera (cap. 12), administración del estrés (cap. 13), sistemas abiertos y cultura corporativa (cap. 14).',exL:'En Guízar',
   an:'Las metas de la temporada, los premios, los entrenamientos y el descanso de cada jugador.',
   c:'Evaluación anual del desempeño',a:'Conversaciones continuas y retroalimentación frecuente',e:'Adobe · Check-in',x:'En 2012 Adobe eliminó la evaluación anual con calificaciones y la reemplazó por «Check-in», conversaciones frecuentes sobre expectativas, retroalimentación y desarrollo.',src:'adobe'},
  {n:'Estratégicas',short:'Toda la organización y su entorno',col:'#111827',ink:'#ffffff',b:'Sección VI · cap. 15',
   q:'El rumbo de toda la organización: su estrategia, su cultura y su relación con el mercado y el entorno.',
   s:['El mercado cambió y la empresa no','La estrategia no se refleja en el día a día','Fusiones, crisis o cambios de giro','Una cultura que frena el futuro'],
   g:'¿El problema es el rumbo de toda la organización frente a su entorno?',
   ex:'Administración del cambio estratégico (cap. 15).',exL:'En Guízar',
   an:'El proyecto del club: a qué torneo apunta, qué estilo de juego quiere y cómo compite con los demás clubes.',
   c:'Plan estratégico rígido a largo plazo',a:'Estrategia adaptativa con ciclos cortos de revisión',e:'Microsoft · mentalidad de crecimiento',x:'Satya Nadella asumió como CEO en 2014; en julio de 2015 presentó una nueva misión e impulsó una cultura de mentalidad de crecimiento. Lo analizarán en el caso del módulo 7.',src:'msMind'}
];

export const famQuiz = [
  {q:'Síntoma: dos compañeros de un mismo equipo no se hablan y eso afecta el trabajo.',o:['Procesos humanos','Tecnoestructurales','Administración de recursos humanos','Estratégicas'],c:0,f:'Es un problema de relación entre personas: procesos humanos.'},
  {q:'Síntoma: un trámite pasa por cinco departamentos y cada uno repite la misma revisión.',o:['Procesos humanos','Tecnoestructurales','Administración de recursos humanos','Estratégicas'],c:1,f:'El problema está en cómo está organizado el trabajo: tecnoestructural.'},
  {q:'Síntoma: el personal no sabe qué se espera de él y siente que los bonos se reparten sin criterio.',o:['Procesos humanos','Tecnoestructurales','Administración de recursos humanos','Estratégicas'],c:2,f:'Metas y recompensas son prácticas de gestión de personas: administración de RR. HH.'},
  {q:'Síntoma: los clientes migran a lo digital y la empresa sigue con el mismo modelo de negocio de hace diez años.',o:['Procesos humanos','Tecnoestructurales','Administración de recursos humanos','Estratégicas'],c:3,f:'Es el rumbo de toda la organización frente al entorno: estratégica.'}
];

export const dd = [['Descubrir','¿Qué funciona mejor aquí cuando estamos en nuestro mejor momento?','Entrevistas apreciativas en parejas para recoger historias de éxito.'],['Soñar','¿Qué podríamos llegar a ser si aprovechamos esas fortalezas?','Se construye una visión compartida del futuro deseado.'],['Diseñar','¿Cómo debería organizarse el trabajo para lograrlo?','Se redactan propuestas concretas sobre estructuras y prácticas.'],['Destino','¿Cómo lo hacemos realidad y lo sostenemos?','Equipos voluntarios implementan y aprenden en el camino.']];

export const appr = [
  {q:'Pregunta original: ¿Por qué el equipo no cumple los plazos?',o:['¿Quién es responsable de los atrasos?','¿Cuándo cumplimos un plazo difícil y qué lo hizo posible?','¿Cuántos plazos incumplimos este año?'],c:1,f:'La pregunta apreciativa busca el momento de éxito y sus condiciones.'},
  {q:'Pregunta original: ¿Por qué los clientes se quejan tanto?',o:['¿Qué hacemos cuando un cliente se va encantado?','¿Qué área genera más quejas?','¿Cómo reducimos las quejas a cero?'],c:0,f:'Parte de lo que ya funciona para replicarlo.'},
  {q:'Pregunta original: ¿Qué está fallando en la comunicación?',o:['¿Quién no lee los correos?','¿Por qué hay tantos malentendidos?','Cuéntame un momento en que la comunicación del equipo fluyó muy bien.'],c:2,f:'Una historia concreta de éxito abre la conversación.'}
];

export const tools = [['Design thinking','Empatizar con colaboradores y prototipar soluciones antes de escalarlas. Ej.: IBM lo adoptó a gran escala con Enterprise Design Thinking.'],['OKR','Objetivos y resultados clave revisados en ciclos cortos. Ej.: Google los usa desde sus primeros años, introducidos por John Doerr.'],['Squads y tribus','Equipos pequeños, multifuncionales y con autonomía. Ej.: Spotify popularizó el modelo; ING lo adaptó a la banca.'],['Open Space','Los participantes construyen la agenda alrededor de una pregunta. Creado por Harrison Owen.'],['Liberating Structures','Microdinámicas para que todas las voces participen, como 1-2-4-Todos. De Lipmanowicz y McCandless.'],['People analytics','Datos de personas para decidir con evidencia. Ej.: Google, con Project Oxygen, identificó ocho comportamientos de sus mejores gerentes (luego diez).'],['IA generativa','Apoyo para sintetizar encuestas, preparar sesiones y simular escenarios. Ej.: desde 2016, Unilever usa juegos en línea y entrevistas en video analizadas con IA en las primeras etapas de su reclutamiento de graduados.']];

export const scen = [
  {q:'Una gerente regional de una transnacional de consumo masivo no logra dar retroalimentación difícil a su equipo.',o:['Reestructurar toda el área','Coaching ejecutivo con práctica simulada','Lanzar una encuesta global de clima'],c:1,f:'Nivel individual: el problema está en una competencia de la líder.'},
  {q:'En un centro de servicios compartidos en Costa Rica, dos equipos del mismo proceso se culpan por los atrasos.',o:['Capacitación individual en herramientas','Cambiar la misión corporativa','Mapeo conjunto del proceso y acuerdos entre equipos'],c:2,f:'Nivel intergrupal: el problema está en la interfaz entre equipos.'},
  {q:'En un equipo de software nadie admite errores en las reuniones y los problemas se descubren tarde.',o:['Trabajar la seguridad psicológica con retrospectivas','Bonos por desempeño individual','Un nuevo organigrama'],c:0,f:'Nivel de equipo: es el hallazgo central de Project Aristotle.'},
  {q:'La casa matriz definió una estrategia digital, pero las filiales siguen operando igual.',o:['Un taller de team building','OKR alineados entre matriz y filiales con revisiones trimestrales','Coaching a un gerente de filial'],c:1,f:'Nivel organizacional: la estrategia necesita objetivos y ritmos de revisión.'}
];

export const phases = [['Solo',60,'Reflexión individual y en silencio.'],['En parejas',120,'Compartir y construir sobre las ideas del otro.'],['En cuartetos',240,'Notar coincidencias y elegir la mejor idea.'],['Todos',300,'Cada cuarteto comparte su idea más potente.']];

export const quiz = [
  ['Kurt Lewin propuso que el cambio pasa por tres etapas:', ['Planear, hacer y verificar', 'Descongelar, cambiar y recongelar', 'Atraer, retener y desarrollar'], 1],
  ['¿Cuál es un objetivo principal del DO?', ['Reducir personal sin consultar', 'La participación de las personas', 'Eliminar las encuestas'], 1],
  ['«Este mes el personal se siente tenso por la carga de trabajo» describe:', ['La cultura', 'El clima', 'La estructura'], 1],
  ['El nivel más profundo de la cultura según Schein es:', ['Artefactos y símbolos', 'Valores declarados', 'Supuestos básicos'], 2],
  ['Si 20 % respondió 4 y 15 % respondió 5, el % favorable es:', ['20 %', '35 %', '15 %'], 1],
  ['En un FODA de RR. HH., «personal comprometido» es:', ['Fortaleza', 'Oportunidad', 'Amenaza'], 0],
  ['Implementar un sistema de tickets es una intervención:', ['Humana', 'Estructural', 'Tecnológica'], 2],
  ['En GROW, «¿Qué está pasando hoy?» corresponde a:', ['Meta', 'Realidad', 'Voluntad'], 1],
  ['Parafrasear lo que dijo la otra persona es parte de:', ['La escucha activa', 'El arbitraje', 'La observación'], 0],
  ['En la mediación:', ['Un tercero decide', 'Un tercero facilita y las partes deciden', 'Nadie conversa'], 1],
  ['«Mejorar el clima» no es SMART porque:', ['No es medible ni tiene fecha', 'Es demasiado específico', 'No es relevante'], 0],
  ['Una jefatura pide los nombres de quienes respondieron mal la encuesta anónima. El técnico:', ['Los entrega', 'Mantiene la confidencialidad y explica por qué', 'Entrega algunos'], 1]
];

export const src = {
  aristotle: ['Google re:Work · Understand team effectiveness', 'https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness'],
  oxygen: ['Google re:Work · The research behind great managers', 'https://rework.withgoogle.com/intl/en/guides/following-the-data-the-research-behind-great-managers'],
  ing: ['McKinsey Quarterly · ING’s agile transformation', 'https://www.mckinsey.com/capabilities/people-and-organizational-performance/our-insights/ings-agile-transformation'],
  ing2: ['McKinsey · ING Netherlands, inicio en junio de 2015', 'https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/bringing-agile-to-it-infrastructure-ing-netherlands-agile-transformation'],
  adobe: ['Adobe · How Check-in started at Adobe', 'https://www.adobe.com/check-in.html'],
  msRank: ['CNN Money · Microsoft kills employee-ranking system (13 nov. 2013)', 'https://money.cnn.com/2013/11/13/technology/enterprise/microsoft-stack-ranking/index.html'],
  msMind: ['Herminia Ibarra · Microsoft: instilling a growth mindset', 'https://herminiaibarra.com/?p=905'],
  ibm: ['IBM · Enterprise Design Thinking', 'https://www.ibm.com/design/thinking/'],
  unilever: ['Business Insider · Unilever y la IA en reclutamiento', 'https://www.businessinsider.in/consumer-goods-giant-unilever-has-been-hiring-employees-using-brain-games-and-artificial-intelligence-and-its-a-huge-success/articleshow/59356757.cms'],
  intel14: ['El Financiero · Intel anuncia cierre de su planta de manufactura (abr. 2014)', 'https://www.elfinancierocr.com/negocios/intel-anuncia-oficialmente-cierre-de-su-planta-de-manufactura-en-costa-rica/CUZUQ2AWHNA7JBVINLHR7H7HAA/story/'],
  intelHist: ['El Financiero · Historia de Intel en Costa Rica', 'https://www.elfinancierocr.com/negocios/intel-confirma-despedidos-en-costa-rica-lea-aqui/ICCAGKMF35F3RFIP2ORYOSOU7E/story/'],
  intel25: ['La Nación · Intel anuncia traslado de Ensamble y Prueba a Vietnam y Malasia', 'https://www.nacion.com/economia/intel-anuncia-intencion-de-trasladar-operacion-de/CSYTYOG7UNG77JDTBBMLRYC6AY/story/'],
  guizar: ['Índice de Guízar Montúfar, 4.ª ed. (ficha bibliográfica)', 'https://sidalc.net/search/Record/KOHA-OAI-BVE:33137']
};

export const intel = [
  ['1998', 'Intel inicia operaciones en La Ribera de Belén, Heredia, con una planta de ensamble y prueba de procesadores.', 'intelHist'],
  ['2014', 'Anuncia el cierre de la manufactura de ensamble y prueba y su traslado a Asia: alrededor de 1.500 empleos perdidos. Mantiene en el país áreas de finanzas, tecnología, ingeniería e investigación.', 'intel14'],
  ['2022', 'La planta de Belén es reinaugurada.', 'intelHist'],
  ['2025', 'Anuncia de nuevo el cierre de Ensamble y Prueba para trasladarlo a Vietnam y Malasia. Mantiene más de 2.000 empleados en ingeniería y servicios globales.', 'intel25']
];

export const guides = {
  ruleta: { t: 10, obj: 'Crear confianza y un clima seguro antes de entrar en la materia.', how: ['Gira la ruleta 4 o 5 veces; deja que cada persona responda en 30 segundos.', 'Responde tú la primera pregunta para modelar apertura.', 'Conecta al final: «Esto que hicimos es seguridad psicológica, un tema de la clase».'], disc: [], ans: [] },
  m1: { t: 15, obj: 'Distinguir una intervención (proceso planificado) de un evento suelto.', how: ['Pide un ejemplo de «cambio» que hayan vivido en su trabajo y analízalo con los criterios de Argyris.', 'Usen las tarjetas del glosario en parejas: uno lee el término, el otro lo explica.', 'Juego en equipos: cada equipo levanta la tarjeta Sí/No antes de que toques la respuesta.'], disc: ['¿Un taller de motivación puede ser parte de una intervención? ¿Qué le faltaría?'], ans: ['Sí, si forma parte de un proceso con diagnóstico, objetivos y seguimiento; por sí solo es un evento.'] },
  m2: { t: 20, obj: 'Recorrer las seis etapas del ciclo y entender por qué se repite.', how: ['Recorre el anillo con «Recorrer el ciclo» y detente en Retroalimentación.', 'Pide que cada equipo ordene el ciclo sin mirar; el más rápido gana puntos.'], disc: ['¿Qué etapa se salta con más frecuencia en las empresas y qué consecuencias trae?'], ans: ['Suele saltarse la retroalimentación o la evaluación: sin ellas no hay compromiso ni aprendizaje.'] },
  m3: { t: 15, obj: 'Comparar el enfoque diagnóstico con el dialógico.', how: ['Alterna las pestañas y pide un ejemplo de cada enfoque en su trabajo.', 'El juego de clasificar se puede hacer en voz alta: el grupo decide dónde va cada ficha.'], disc: ['¿Cuándo conviene empezar con datos y cuándo con conversaciones?'], ans: ['Datos cuando hay un problema concreto que medir; conversaciones cuando se busca visión compartida o compromiso.'] },
  m4: { t: 30, obj: 'Reconocer cada familia por lo que cambia y por sus síntomas, según Guízar.', how: ['Explica la idea clave con la analogía del fútbol antes del diagrama.', 'Recorre los anillos del centro hacia afuera.', 'Haz el ejemplo resuelto en voz alta, paso a paso.', 'Diagnóstico de síntomas con tarjetas A/B/C/D; luego el juego de clasificar por equipos.'], disc: ['¿Por qué Guízar ubica cultura corporativa en recursos humanos y otros autores en estratégicas?'], ans: ['Es una decisión de organización del libro; lo importante es justificar por qué una intervención de cultura toca sistemas de personas o el rumbo de toda la organización.'] },
  m5: { t: 15, obj: 'Formular preguntas apreciativas.', how: ['Pide que cada pareja convierta una queja real de su trabajo en una pregunta apreciativa.', 'Comparte dos o tres en voz alta.'], disc: ['¿Qué cambia en un equipo cuando se pregunta por lo que funciona?'], ans: ['Aumenta la energía y la participación; se identifican condiciones de éxito que se pueden replicar.'] },
  m6: { t: 15, obj: 'Relacionar herramientas actuales con un diagnóstico y analizar el uso ético de la IA.', how: ['Cada equipo voltea dos tarjetas de herramientas y explica cuándo usarlas.', 'Debate breve: ¿qué datos de colaboradores sería aceptable analizar?'], disc: ['¿Qué riesgos tiene usar IA para decidir sobre personas?'], ans: ['Sesgos, falta de transparencia, invasión de la privacidad y decisiones sin revisión humana; en Costa Rica aplica la Ley 8968.'] },
  m7: { t: 35, obj: 'Aplicar todo en casos reales: elegir, diseñar y medir una intervención.', how: ['Escenarios con tarjetas A/B/C (5 min).', 'Caso Microsoft con la dinámica 1-2-4-Todos (11 min) y revela al final.', 'Caso Intel Costa Rica: discusión guiada (8 min).', 'Lienzo en equipos y evaluación con la rúbrica (10 min).'], disc: ['En el caso Intel, ¿qué necesitan quienes se quedan y quienes se van?'], ans: ['Quienes se quedan: comunicación clara, sentido del cambio y nuevas metas (procesos humanos y RR. HH.). Quienes se van: trato digno, información y apoyo en la transición.'] },
  m8: { t: 15, obj: 'Repasar y comprobar lo aprendido.', how: ['Usa «¿Quién responde?» o el turno por equipos.', 'Con el conteo del aula, registra cuántos levantaron cada letra antes de revelar.'], disc: [], ans: [] },
  eval: { t: 20, obj: 'Evaluar el lienzo de cada equipo y aplicar la prueba corta.', how: ['Puntúa cada lienzo tocando el nivel de cada criterio; la nota se calcula sola.', 'La prueba corta se puede copiar para imprimir; el solucionario solo aparece en modo docente.'], disc: [], ans: [] }
};

export const rubric = [
  ['Diagnóstico del síntoma', ['Describe el problema con evidencia concreta y sin culpar a personas.', 'Describe el problema con alguna evidencia.', 'Describe el problema de forma general.', 'No describe un problema claro.']],
  ['Nivel y familia (Guízar)', ['Elige nivel y familia coherentes y justifica con la pregunta para diagnosticar.', 'Elige nivel y familia coherentes sin justificar.', 'El nivel o la familia no corresponden del todo.', 'Nivel y familia incorrectos o ausentes.']],
  ['Intervención propuesta', ['Concreta, factible y con participación de las personas afectadas.', 'Concreta y factible.', 'Vaga o poco factible.', 'No hay intervención definida.']],
  ['Indicadores', ['Indicadores medibles antes, durante y después.', 'Indicadores medibles en dos momentos.', 'Indicadores poco medibles.', 'Sin indicadores.']],
  ['Ética y participación', ['Considera los criterios de Argyris y el cuidado de datos personales.', 'Considera la participación de las personas.', 'Menciona la ética de forma superficial.', 'No considera la ética ni la participación.']]
];
export const levels = [['Excelente', 4], ['Bueno', 3], ['En desarrollo', 2], ['Inicial', 1]];

export const test = [
  { t: 'mc', q: 'En una transnacional de consumo masivo, los bonos se reparten sin criterios claros y nadie conoce sus metas. ¿Qué familia de intervención corresponde?', o: ['Procesos humanos', 'Tecnoestructurales', 'Administración de recursos humanos', 'Estratégicas'], c: 2, why: 'Metas y recompensas son sistemas de gestión de personas (Guízar, caps. 11 y 12).' },
  { t: 'mc', q: '¿Qué etapa del ciclo de investigación-acción sigue al diagnóstico?', o: ['Evaluación', 'Retroalimentación', 'Entrada y contrato', 'Planificación'], c: 1, why: 'Después de recolectar datos, se devuelven al sistema para analizarlos juntos.' },
  { t: 'mc', q: 'La gerencia impone un nuevo organigrama sin explicarlo. ¿Qué criterio de Argyris se incumple más claramente?', o: ['Información válida', 'Elección libre e informada', 'Ninguno'], c: 1, why: 'Las personas no entienden el cambio ni deciden cómo participar.' },
  { t: 'mc', q: 'Según el índice de Guízar, los enfoques de calidad de vida en el trabajo (cap. 10) pertenecen a las intervenciones:', o: ['Tecnoestructurales', 'Estratégicas', 'De procesos humanos'], c: 0, why: 'El capítulo 10 está en la Sección IV, intervenciones tecnoestructurales.' },
  { t: 'mc', q: 'Adobe reemplazó en 2012 la evaluación anual con calificaciones por conversaciones frecuentes llamadas Check-in. ¿Qué familia es?', o: ['Estratégica', 'Administración de recursos humanos', 'Tecnoestructural'], c: 1, why: 'Cambia el sistema de evaluación y retroalimentación del desempeño.' },
  { t: 'mc', q: 'En el DO dialógico, el punto de partida suele ser:', o: ['Un informe de auditoría', 'Una pregunta o aspiración que moviliza', 'Un ranking de desempeño'], c: 1, why: 'El enfoque dialógico parte de conversaciones y preguntas generativas.' },
  { t: 'open', q: 'Caso Intel Costa Rica: en 2014 y en 2025 la empresa anunció el cierre de su operación de ensamble y prueba en el país y mantuvo áreas de ingeniería y servicios. a) ¿A qué familia corresponde esa decisión? b) Proponga una intervención de procesos humanos para acompañar a quienes se quedan.', why: 'a) Estratégica: es un cambio en el rumbo de la operación frente a su entorno (Guízar, cap. 15). b) Respuesta abierta. Ejemplo aceptable: sesiones de comunicación y escucha con los equipos que continúan, con retroalimentación de sus preocupaciones y acuerdos de trabajo; se valora que sea participativa y tenga seguimiento.' },
  { t: 'open', q: 'Un equipo aplicará retrospectivas para fortalecer la seguridad psicológica. Proponga un indicador para antes y uno para después.', why: 'Respuesta abierta. Ejemplo aceptable: antes, una encuesta breve de seguridad psicológica del equipo; después, la misma encuesta y el número de errores reportados a tiempo. Se valora que sean medibles y comparables.' }
];
