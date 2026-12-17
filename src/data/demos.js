/* ============================================================
   Demos — Diapo Studio (1.1.0)
   20 presentaciones demo pre-armadas que el usuario puede cargar
   desde la pantalla Home como guías de partida.
   ============================================================ */

/** Colores disponibles para slides. */
const COLORS = {
  blue:   '#7c9cff',
  pink:   '#ff7c9c',
  green:  '#3fb950',
  amber:  '#d29922',
  purple: '#a371f7',
  teal:   '#39c5cf',
  orange: '#f0883e',
  cyan:   '#58a6ff'
};

/**
 * Posiciona N slides en una disposición lineal frente a la cámara,
 * todos mirando hacia +Z (hacia donde estará la cámara).
 * @param {number} n — número de slides
 * @param {number} spacing — separación entre slides (default 4)
 * @returns {Array<{x,y,z,rotationY}>} — posiciones + rotaciones
 */
function arc(n, spacing = 4) {
  const positions = [];
  const totalWidth = (n - 1) * spacing;
  for (let i = 0; i < n; i++) {
    const x = -totalWidth / 2 + i * spacing;
    positions.push({ x: +x.toFixed(2), y: 1.5, z: 0, rotationY: 0 });
  }
  return positions;
}

/** Crea un slide JSON. */
function slide(id, template, name, content, pos, color) {
  return {
    id, type: 'slide', template, name,
    position: { x: pos.x, y: pos.y, z: pos.z },
    rotationY: pos.rotationY,
    color,
    ...content
  };
}

/** Construye un deck completo (formato JSON del proyecto). */
function buildDeck(slides) {
  return {
    version: 1,
    deck: slides,
    sequence: slides.map(s => s.id),
    presentation: {
      autoPlayInterval: 4000,
      fadeTransition: true,
      loop: false,
      autoPlayOnEnter: false
    },
    camera: { position: { x: 0, y: 5, z: 14 }, target: { x: 0, y: 1.5, z: 0 } }
  };
}

// ============================================================
// Las 20 demos
// ============================================================

export const DEMOS = [
  // 1. Pitch de startup
  {
    id: 'startup-pitch',
    name: 'Pitch de Startup',
    description: 'Elevator pitch: problema → solución → mercado → tracción → equipo → ask.',
    icon: 'rocket',
    deck: () => {
      const p = arc(7);
      return buildDeck([
        slide('s1','title+subtitle','El Problema',{title:'El Problema',subtitle:'Millones de equipos pierden horas creando presentaciones que se ven mal.'},p[0],COLORS.blue),
        slide('s2','title+subtitle','Nuestra Solución',{title:'Nuestra Solución',subtitle:'Diapo Studio: presentaciones en un espacio 3D, no en una lista plana.'},p[1],COLORS.pink),
        slide('s3','title+paragraph','Mercado',{title:'Mercado',paragraph:'El mercado de herramientas de presentación mueve $5B anuales. Nuestro nicho: equipos que quieren destacar.'},p[2],COLORS.green),
        slide('s4','title+paragraph','Tracción',{title:'Tracción',paragraph:'500 usuarios activos en beta, 40% de retención semanal, NPS de 62.'},p[3],COLORS.amber),
        slide('s5','title+list','Equipo',{title:'Equipo',item1:'CEO: 10 años en producto',item2:'CTO: ex-Google, experto en 3D',item3:'Design: premios Awwwards'},p[4],COLORS.purple),
        slide('s6','title+subtitle','El Ask',{title:'El Ask',subtitle:'Buscamos $500K pre-seed para llegar a 5K usuarios en 12 meses.'},p[5],COLORS.teal),
        slide('s7','title','Gracias',{title:'Gracias'},p[6],COLORS.cyan)
      ]);
    }
  },

  // 2. Clase magistral
  {
    id: 'masterclass-intro',
    name: 'Clase Magistral: Introducción',
    description: 'Apertura de una clase universitaria con objetivos y agenda.',
    icon: 'grid',
    deck: () => {
      const p = arc(5);
      return buildDeck([
        slide('s1','title+subtitle','Bienvenidos',{title:'Diseño de Presentaciones Efectivas',subtitle:'Curso 2026 · Sesión 1 de 12'},p[0],COLORS.blue),
        slide('s2','title+list','Objetivos de hoy',{title:'Objetivos de hoy',item1:'Entender por qué las presentaciones tradicionales fallan',item2:'Conocer el paradigma espacial 3D',item3:'Crear tu primera presentación'},p[1],COLORS.green),
        slide('s3','title+paragraph','La tesis',{title:'La tesis',paragraph:'Las presentaciones no son documentos lineales. Son recorridos por un espacio de ideas. La cámara es el hilo narrativo, no las diapositivas en fila.'},p[2],COLORS.pink),
        slide('s4','title+list','Agenda de la sesión',{title:'Agenda',item1:'10 min: introducción y demo',item2:'20 min: ejercicio guiado',item3:'15 min: puesta en común + Q&A'},p[3],COLORS.amber),
        slide('s5','title+subtitle','Empecemos',{title:'Empecemos',subtitle:'Abre Diapo Studio y crea un proyecto nuevo.'},p[4],COLORS.purple)
      ]);
    }
  },

  // 3. Checklist
  {
    id: 'checklist',
    name: 'Lista de Comprobación',
    description: '6 puntos clave para revisar antes de cualquier presentación.',
    icon: 'grid',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title+list','Checklist pre-presentación',{title:'Checklist pre-presentación',item1:'Contraste de texto: mínimo 4.5:1',item2:'Tamaño de fuente: mínimo 24px en pantalla',item3:'Imágenes: licencia y atribución'},p[0],COLORS.blue),
        slide('s2','title+list','Contenido',{title:'Contenido',item1:'Un mensaje principal por slide',item2:'Máximo 6 bullets por lista',item3:'Datos verificables, no opiniones'},p[1],COLORS.green),
        slide('s3','title+list','Diseño',{title:'Diseño',item1:'Máximo 2 fuentes',item2:'Paleta de 3-5 colores',item3:'Espaciado consistente'},p[2],COLORS.pink),
        slide('s4','title+list','Navegación',{title:'Navegación',item1:'Practicar las transiciones',item2:'Tener un plan B si falla la tech',item3:'Cronometrar cada slide'},p[3],COLORS.amber),
        slide('s5','title+list','Auditorio',{title:'Auditorio',item1:'Llegar 15 min antes',item2:'Probar el proyector y el sonido',item3:'Saludar a la audiencia'},p[4],COLORS.purple),
        slide('s6','title','Listo',{title:'Listo para presentar'},p[5],COLORS.teal)
      ]);
    }
  },

  // 4. Roadmap trimestral
  {
    id: 'roadmap',
    name: 'Roadmap Trimestral',
    description: '4 trimestres con objetivos clave y entregables.',
    icon: 'layers',
    deck: () => {
      const p = arc(8);
      return buildDeck([
        slide('s1','title','Roadmap 2026',{title:'Roadmap 2026'},p[0],COLORS.blue),
        slide('s2','title+list','Q1: Fundaciones',{title:'Q1: Fundaciones',item1:'Lanzar beta privada',item2:'Sistema de plantillas',item3:'Documentación de usuario'},p[1],COLORS.green),
        slide('s3','title+list','Q2: Crecimiento',{title:'Q2: Crecimiento',item1:'Beta pública con 2K usuarios',item2:'Colaboración en tiempo real',item3:'Integración con Slack'},p[2],COLORS.pink),
        slide('s4','title+list','Q3: Escala',{title:'Q3: Escala',item1:'Plan de equipos ($15/usuario/mes)',item2:'API pública',item3:'Marketplace de plantillas'},p[3],COLORS.amber),
        slide('s5','title+list','Q4: Expansión',{title:'Q4: Expansión',item1:'Soporte multi-idioma',item2:'App móvil (iOS/Android)',item3:'Exportación a PPTX'},p[4],COLORS.purple),
        slide('s6','title+paragraph','Métricas clave',{title:'Métricas clave',paragraph:'Objetivo anual: 10K usuarios activos, $100K MRR, NPS > 50.'},p[5],COLORS.teal),
        slide('s7','title+paragraph','Riesgos',{title:'Riesgos',paragraph:'Competencia de Canva/Google Slides, adopción del paradigma 3D, latencia en móvil.'},p[6],COLORS.orange),
        slide('s8','title','Próximos pasos',{title:'Próximos pasos →'},p[7],COLORS.cyan)
      ]);
    }
  },

  // 5. Análisis de caso
  {
    id: 'case-study',
    name: 'Análisis de Caso',
    description: 'Contexto, hallazgos, conclusiones de un caso real.',
    icon: 'grid',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title+subtitle','Caso: Acme Corp',{title:'Caso: Acme Corp',subtitle:'Cómo pasaron de 50 a 500 presentaciones/mes con Diapo Studio.'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Contexto',{title:'Contexto',paragraph:'Acme Corp es una consultora de 200 personas. Antes: cada consultor dedicaba 4h/presentación en PowerPoint. Resultado: presentaciones inconsistentes y aburridas.'},p[1],COLORS.green),
        slide('s3','title+paragraph','El cambio',{title:'El cambio',paragraph:'Adoptaron Diapo Studio en 2025. Pasaron de plantillas lineales a un espacio 3D compartido donde cada equipo contribuía.'},p[2],COLORS.pink),
        slide('s4','title+list','Hallazgos',{title:'Hallazgos',item1:'Tiempo por presentación: 4h → 1.5h',item2:'Satisfacción del cliente: +35%',item3:'Consistencia visual: de 40% a 95%'},p[3],COLORS.amber),
        slide('s5','title+paragraph','Conclusión',{title:'Conclusión',paragraph:'El paradigma espacial no solo ahorra tiempo: produce presentaciones que los clientes recuerdan mejor.'},p[4],COLORS.purple),
        slide('s6','title','Preguntas',{title:'¿Preguntas?'},p[5],COLORS.teal)
      ]);
    }
  },

  // 6. Comparativa A vs B
  {
    id: 'comparativa',
    name: 'Comparativa A vs B',
    description: '4 dimensiones para comparar dos opciones.',
    icon: 'grid',
    deck: () => {
      const p = arc(4);
      return buildDeck([
        slide('s1','title+subtitle','Diapo Studio vs PowerPoint',{title:'Diapo Studio vs PowerPoint',subtitle:'Comparativa en 4 dimensiones clave.'},p[0],COLORS.blue),
        slide('s2','title+list','Paradigma',{title:'Paradigma',item1:'Diapo Studio: espacio 3D + recorrido',item2:'PowerPoint: lista lineal de slides',item3:'Diapo gana en narrativa no lineal'},p[1],COLORS.green),
        slide('s3','title+list','Colaboración',{title:'Colaboración',item1:'Diapo: tiempo real nativo',item2:'PowerPoint: comentarios + versiones',item3:'Diapo gana en fluidez'},p[2],COLORS.pink),
        slide('s4','title+list','Curva de aprendizaje',{title:'Curva de aprendizaje',item1:'Diapo: 30 min para dominar',item2:'PowerPoint: conocido por todos',item3:'Empate: depende del equipo'},p[3],COLORS.amber)
      ]);
    }
  },

  // 7. FAQ
  {
    id: 'faq',
    name: 'FAQ / Preguntas Frecuentes',
    description: '6 preguntas frecuentes con respuestas concisas.',
    icon: 'grid',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title+paragraph','¿Necesito instalar algo?',{title:'¿Necesito instalar algo?',paragraph:'No. Diapo Studio funciona en el navegador. Solo necesitas una conexión a internet y un navegador moderno.'},p[0],COLORS.blue),
        slide('s2','title+paragraph','¿Puedo exportar a PowerPoint?',{title:'¿Puedo exportar a PowerPoint?',paragraph:'El release 1.0.0 exporta a JSON. La exportación a PPTX está planificada para Q4 2026.'},p[1],COLORS.green),
        slide('s3','title+paragraph','¿Es gratis?',{title:'¿Es gratis?',paragraph:'El plan básico es gratis hasta 5 proyectos. El plan de equipos ($15/usuario/mes) incluye colaboración en tiempo real.'},p[2],COLORS.pink),
        slide('s4','title+paragraph','¿Funciona en móvil?',{title:'¿Funciona en móvil?',paragraph:'El editor está optimizado para escritorio. La app móvil (modo presentación + edición básica) llega en Q4.'},p[3],COLORS.amber),
        slide('s5','title+paragraph','¿Mis datos están seguros?',{title:'¿Mis datos están seguros?',paragraph:'Todo se guarda en tu navegador (localStorage). No subimos nada a servidores en el plan gratuito.'},p[4],COLORS.purple),
        slide('s6','title','Más dudas',{title:'Más dudas → soporte@diapo.studio'},p[5],COLORS.teal)
      ]);
    }
  },

  // 8. Onboarding de producto
  {
    id: 'onboarding',
    name: 'Onboarding de Producto',
    description: '7 pasos para empezar a usar Diapo Studio.',
    icon: 'play',
    deck: () => {
      const p = arc(7);
      return buildDeck([
        slide('s1','title+subtitle','Bienvenido a Diapo Studio',{title:'Bienvenido a Diapo Studio',subtitle:'En 7 pasos estarás creando presentaciones espaciales.'},p[0],COLORS.blue),
        slide('s2','title+list','Paso 1: Crea un proyecto',{title:'Paso 1: Crea un proyecto',item1:'Pulsa "+ Nuevo proyecto" en la Home',item2:'Dale un nombre',item3:'Se abre el editor vacío'},p[1],COLORS.green),
        slide('s3','title+list','Paso 2: Añade slides',{title:'Paso 2: Añade slides',item1:'Pulsa "Secuencia" en el topbar',item2:'Pulsa "+ Añadir diapositiva"',item3:'Los slides aparecen en el espacio 3D'},p[2],COLORS.pink),
        slide('s4','title+list','Paso 3: Elige plantilla',{title:'Paso 3: Elige plantilla',item1:'Clic en un slide para seleccionarlo',item2:'En el panel derecho, cambia "Plantilla"',item3:'4 plantillas: título, subtítulo, párrafo, lista'},p[3],COLORS.amber),
        slide('s5','title+list','Paso 4: Edita el contenido',{title:'Paso 4: Edita el contenido',item1:'Clic en un slide → edita en el panel derecho',item2:'O doble clic → edición inline en la escena',item3:'Escape para salir de la edición'},p[4],COLORS.purple),
        slide('s6','title+list','Paso 5: Reordena la secuencia',{title:'Paso 5: Reordena',item1:'Panel "Secuencia" → arrastra los items',item2:'El orden define el recorrido de la cámara',item3:'Recorrido ≠ posición física'},p[5],COLORS.teal),
        slide('s7','title','Paso 7: Presenta',{title:'Paso 7: Pulsa "Presentar"'},p[6],COLORS.cyan)
      ]);
    }
  },

  // 9. Reporte financiero
  {
    id: 'reporte-financiero',
    name: 'Reporte Financiero',
    description: 'Resumen, ingresos, gastos, proyección y conclusiones.',
    icon: 'layers',
    deck: () => {
      const p = arc(5);
      return buildDeck([
        slide('s1','title+subtitle','Reporte Q3 2026',{title:'Reporte Q3 2026',subtitle:'Ingresos, gastos y proyección a fin de año.'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Ingresos',{title:'Ingresos',paragraph:'$45K en Q3 (+28% vs Q2). Desglose: $30K plan equipos, $15K plan pro. Tasa de churn: 3.2%.'},p[1],COLORS.green),
        slide('s3','title+paragraph','Gastos',{title:'Gastos',paragraph:'$38K en Q3. Servidores $12K, equipo $20K, marketing $6K. Burn rate: $7K/mes con runway de 14 meses.'},p[2],COLORS.pink),
        slide('s4','title+paragraph','Proyección Q4',{title:'Proyección Q4',paragraph:'Esperamos $65K en Q4 con el lanzamiento del plan Enterprise. Objetivo: break-even en Q1 2027.'},p[3],COLORS.amber),
        slide('s5','title','Conclusión',{title:'Conclusión → crecimiento sostenible'},p[4],COLORS.purple)
      ]);
    }
  },

  // 10. Storytelling del héroe
  {
    id: 'storytelling',
    name: 'Storytelling: Viaje del Héroe',
    description: 'Estructura del héroe en 6 actos.',
    icon: 'play',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title','El Mundo Ordinario',{title:'El Mundo Ordinario'},p[0],COLORS.blue),
        slide('s2','title+paragraph','La Llamada',{title:'La Llamada a la Aventura',paragraph:'Nuestro héroe recibe un mensaje que lo saca de su rutina. Algo debe cambiar.'},p[1],COLORS.green),
        slide('s3','title+paragraph','El Umbral',{title:'El Umbral',paragraph:'Cruza el punto sin retorno. No hay vuelta atrás. El viaje comienza de verdad.'},p[2],COLORS.pink),
        slide('s4','title+paragraph','La Prueba',{title:'La Prueba Suprema',paragraph:'Enfrenta su mayor miedo. Todo lo que ha aprendido se pone a prueba.'},p[3],COLORS.amber),
        slide('s5','title+paragraph','El Regreso',{title:'El Regreso Transformado',paragraph:'Vuelve a casa, pero ya no es la misma persona. El mundo se ve diferente.'},p[4],COLORS.purple),
        slide('s6','title','Fin',{title:'Fin'},p[5],COLORS.teal)
      ]);
    }
  },

  // 11. Curso de 5 minutos
  {
    id: 'curso-5min',
    name: 'Curso de 5 Minutos',
    description: 'Tutorial corto: cómo crear una presentación en 5 minutos.',
    icon: 'play',
    deck: () => {
      const p = arc(5);
      return buildDeck([
        slide('s1','title+subtitle','Curso express: 5 minutos',{title:'Curso express: 5 minutos',subtitle:'De cero a tu primera presentación espacial.'},p[0],COLORS.blue),
        slide('s2','title+list','Minuto 1: Crear',{title:'Minuto 1: Crear',item1:'Home → "+ Nuevo proyecto"',item2:'Nombre: "Mi primera presentación"',item3:'Enter'},p[1],COLORS.green),
        slide('s3','title+list','Minuto 2-3: Añadir slides',{title:'Minuto 2-3: Añadir slides',item1:'"Secuencia" → "+ Añadir diapositiva"',item2:'Repetir 3-4 veces',item3:'Verás los slides en el espacio 3D'},p[2],COLORS.pink),
        slide('s4','title+list','Minuto 4: Editar',{title:'Minuto 4: Editar',item1:'Clic en un slide → panel derecho',item2:'Cambiar plantilla + escribir título',item3:'O doble clic → editar inline'},p[3],COLORS.amber),
        slide('s5','title','Minuto 5: Presentar',{title:'Minuto 5: Pulsa "Presentar"'},p[4],COLORS.purple)
      ]);
    }
  },

  // 12. Manifiesto de equipo
  {
    id: 'manifiesto',
    name: 'Manifiesto de Equipo',
    description: 'Valores, misión, principios y compromiso.',
    icon: 'grid',
    deck: () => {
      const p = arc(4);
      return buildDeck([
        slide('s1','title','Nuestro Manifiesto',{title:'Nuestro Manifiesto'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Misión',{title:'Nuestra misión',paragraph:'Hacer que cada persona pueda contar su historia de forma memorable, sin que la herramienta la frene.'},p[1],COLORS.green),
        slide('s3','title+list','Principios',{title:'Nuestros principios',item1:'La simplicidad vence a la complejidad',item2:'El usuario siempre tiene razón, pero no siempre sabe lo que quiere',item3:'Lo que no se mide, no se mejora'},p[2],COLORS.pink),
        slide('s4','title+paragraph','Compromiso',{title:'Nuestro compromiso',paragraph:'Construiremos una herramienta que nos gustaría usar nosotros. Si no nos gusta, no la publicamos.'},p[3],COLORS.amber)
      ]);
    }
  },

  // 13. Estado del proyecto
  {
    id: 'estado-proyecto',
    name: 'Estado del Proyecto',
    description: 'Hecho, en curso, bloqueos y próximos pasos.',
    icon: 'grid',
    deck: () => {
      const p = arc(5);
      return buildDeck([
        slide('s1','title+subtitle','Estado: Semana 6',{title:'Estado: Semana 6 de 12',subtitle:'Release 1.0.0 — 50% completado.'},p[0],COLORS.blue),
        slide('s2','title+list','Hecho',{title:'Hecho',item1:'Editor 3D + selección de nodos',item2:'Slides HTML + edición inline',item3:'Modo presentación con troika'},p[1],COLORS.green),
        slide('s3','title+list','En curso',{title:'En curso',item1:'Persistencia + multi-proyecto',item2:'Panel de ajustes de presentación',item3:'Verificación visual con VLM'},p[2],COLORS.amber),
        slide('s4','title+list','Bloqueos',{title:'Bloqueos',item1:'CSS3DRenderer se ve borroso en HiDPI',item2:'Drag&drop no funciona en headless',item3:'Falta tour de onboarding'},p[3],COLORS.pink),
        slide('s5','title','Próximos pasos',{title:'Próximos pasos → 1.1.0 nitidez'},p[4],COLORS.purple)
      ]);
    }
  },

  // 14. Pitch personal
  {
    id: 'pitch-personal',
    name: 'Pitch Personal',
    description: 'Quién soy, qué hago, en qué destaco, qué busco.',
    icon: 'play',
    deck: () => {
      const p = arc(5);
      return buildDeck([
        slide('s1','title+subtitle','Hola, soy Ana',{title:'Hola, soy Ana',subtitle:'Diseñadora de producto · 7 años de experiencia'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Qué hago',{title:'Qué hago',paragraph:'Diseño experiencias digitales que la gente recuerda. He trabajado en 3 startups y 1 consultora, siempre en la frontera entre diseño y tecnología.'},p[1],COLORS.green),
        slide('s2b','title+list','En qué destaco',{title:'En qué destaco',item1:'Design systems: de 0 a 50 componentes',item2:'Prototipado 3D e interactivo',item3:'Investigación con usuarios'},p[2],COLORS.pink),
        slide('s3','title+paragraph','Qué busco',{title:'Qué busco',paragraph:'Un equipo donde el diseño sea estrategia, no decoración. Donde pueda construir producto end-to-end con ingenieros que respeten el detalle.'},p[3],COLORS.amber),
        slide('s4','title','Hablemos',{title:'Hablemos → ana@ejemplo.com'},p[4],COLORS.purple)
      ]);
    }
  },

  // 15. Resumen ejecutivo
  {
    id: 'resumen-ejecutivo',
    name: 'Resumen Ejecutivo',
    description: 'Para enviar por email en 4 slides.',
    icon: 'layers',
    deck: () => {
      const p = arc(4);
      return buildDeck([
        slide('s1','title+paragraph','Situación actual',{title:'Situación actual',paragraph:'Diapo Studio tiene 500 usuarios beta. El feedback es positivo (NPS 62), pero la retención del día 7 es solo 40%.'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Problema',{title:'Problema',paragraph:'Los usuarios abandonan porque el texto se ve borroso y la cámara es difícil de controlar. La fricción de onboarding es alta.'},p[1],COLORS.pink),
        slide('s3','title+paragraph','Propuesta',{title:'Propuesta',paragraph:'Lanzar la versión 1.1.0 con: slides en CanvasTexture (nitidez), control de cámara con teclado, y 20 demos para reducir el tiempo de onboarding.'},p[2],COLORS.green),
        slide('s4','title+paragraph','Decisión',{title:'Decisión solicitada',paragraph:'Aprobar 4 semanas de desarrollo para 1.1.0. ROI estimado: retención +20%, tiempo de onboarding -60%.'},p[3],COLORS.amber)
      ]);
    }
  },

  // 16. Demo de producto
  {
    id: 'demo-producto',
    name: 'Demo de Producto',
    description: 'Funcionalidades clave paso a paso.',
    icon: 'play',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title+subtitle','Diapo Studio: Demo',{title:'Diapo Studio: Demo',subtitle:'6 funcionalidades clave en 6 slides.'},p[0],COLORS.blue),
        slide('s2','title+paragraph','1. Espacio 3D',{title:'1. Espacio 3D',paragraph:'Tus slides viven en un espacio tridimensional. Navega con el ratón como en un videojuego. La cámara es el hilo narrativo.'},p[1],COLORS.green),
        slide('s3','title+paragraph','2. Edición inline',{title:'2. Edición inline',paragraph:'Doble clic en cualquier slide para editar su contenido directamente en la escena. Sin paneles intermedios.'},p[2],COLORS.pink),
        slide('s4','title+paragraph','3. Plantillas',{title:'3. Plantillas',paragraph:'4 plantillas listas: título, título+subtítulo, título+párrafo, título+lista. Cambia con un clic.'},p[3],COLORS.amber),
        slide('s5','title+paragraph','4. Presentación',{title:'4. Presentación',paragraph:'Pulsa "Presentar" y la cámara vuela entre slides con animación suave. Auto-play opcional con barra de progreso.'},p[4],COLORS.purple),
        slide('s6','title','5. Persistencia',{title:'5. Todo se guarda solo'},p[5],COLORS.teal)
      ]);
    }
  },

  // 17. Lecciones aprendidas
  {
    id: 'lecciones',
    name: 'Lecciones Aprendidas',
    description: '6 lecciones de un proyecto real.',
    icon: 'grid',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title+list','Lecciones del proyecto',{title:'Lecciones del proyecto',item1:'La verificación visual con VLM detectó 5 bugs que los tests E2E no veían',item2:'El drag&drop HTML5 es difícil de testear en headless',item3:'CSS3DRenderer tiene limitaciones de nitidez'},p[0],COLORS.blue),
        slide('s2','title+list','Sobre la arquitectura',{title:'Sobre la arquitectura',item1:'Atomic Design escaló bien a 17 componentes',item2:'Separar motor (Three.js) de interfaz (DOM) fue clave',item3:'El eventBus evitó acoplamiento entre paneles'},p[1],COLORS.green),
        slide('s3','title+list','Sobre el usuario',{title:'Sobre el usuario',item1:'El modo edición inline es el feature más amado',item2:'El modo presentación es el que más impresiona',item3:'La cámara es lo más difícil de dominar'},p[2],COLORS.pink),
        slide('s4','title+list','Sobre la ejecución',{title:'Sobre la ejecución',item1:'12 semanas fue realista para un MVP',item2:'Cada semana con DoD + verificación VLM elevó la calidad',item3:'El plan original aguantó 12 semanas sin cambios'},p[3],COLORS.amber),
        slide('s5','title+list','Lo que haría diferente',{title:'Lo que haría diferente',item1:'Habría empezado con CanvasTexture, no CSS3D',item2:'Habría añadido demos desde la semana 3',item3:'Habría invertido más en la cámara desde el inicio'},p[4],COLORS.purple),
        slide('s6','title','Conclusión',{title:'Conclusión → 1.0.0 listo, 1.1.0 pendiente'},p[5],COLORS.teal)
      ]);
    }
  },

  // 18. Plan de marketing
  {
    id: 'plan-marketing',
    name: 'Plan de Marketing',
    description: 'Audiencia, mensaje, canales y métricas.',
    icon: 'layers',
    deck: () => {
      const p = arc(7);
      return buildDeck([
        slide('s1','title+subtitle','Plan de Marketing 2026',{title:'Plan de Marketing 2026',subtitle:'De 500 a 10K usuarios.'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Audiencia',{title:'Audiencia',paragraph:'Equipos de producto (5-20 personas) en startups B2B. Diseñadores, PMs y consultores que presentan a clientes.'},p[1],COLORS.green),
        slide('s3','title+paragraph','Mensaje',{title:'Mensaje',paragraph:'"Tus presentaciones no son una lista. Son un recorrido. Diapo Studio te da el espacio; tú das la historia."'},p[2],COLORS.pink),
        slide('s4','title+list','Canales',{title:'Canales',item1:'Product Hunt (lanzamiento 1.1.0)',item2:'YouTube: tutoriales de 5 min',item3:'LinkedIn: casos de éxito'},p[3],COLORS.amber),
        slide('s5','title+paragraph','Contenido',{title:'Contenido',paragraph:'20 demos pre-armadas que sirven como guía. Cada demo ensestra un caso de uso específico.'},p[4],COLORS.purple),
        slide('s6','title+list','Métricas',{title:'Métricas',item1:'Registros: 500 → 10K',item2:'Retención D7: 40% → 60%',item3:'NPS: 62 → 70'},p[5],COLORS.teal),
        slide('s7','title','Presupuesto: $20K',{title:'Presupuesto: $20K en 6 meses'},p[6],COLORS.cyan)
      ]);
    }
  },

  // 19. Retrospectiva anual
  {
    id: 'retrospectiva',
    name: 'Retrospectiva Anual',
    description: 'Lo que funcionó, lo que no, próximos pasos.',
    icon: 'grid',
    deck: () => {
      const p = arc(6);
      return buildDeck([
        slide('s1','title','Retrospectiva 2026',{title:'Retrospectiva 2026'},p[0],COLORS.blue),
        slide('s2','title+paragraph','Lo que funcionó',{title:'Lo que funcionó',paragraph:'Lanzamos 1.0.0 en 12 semanas. 500 usuarios beta. NPS 62. El paradigma espacial impresiona a los usuarios.'},p[1],COLORS.green),
        slide('s3','title+paragraph','Lo que no funcionó',{title:'Lo que no funcionó',paragraph:'CSS3DRenderer se ve borroso en HiDPI. La cámara es difícil de controlar. El onboarding tarda 10+ minutos sin demos.'},p[2],COLORS.pink),
        slide('s4','title+list','Aprendizajes',{title:'Aprendizajes',item1:'La verificación visual con VLM es oro',item2:'Los usuarios necesitan ejemplos, no documentación',item3:'La nitidez no es opcional'},p[3],COLORS.amber),
        slide('s5','title+list','Próximos pasos',{title:'Próximos pasos',item1:'1.1.0: nitidez + demos (4 semanas)',item2:'1.2.0: cámara con teclado (1 semana)',item3:'1.4.0: fricción cero (2 semanas)'},p[4],COLORS.purple),
        slide('s6','title','2027 → escala',{title:'2027 → escala'},p[5],COLORS.teal)
      ]);
    }
  },

  // 20. Presentación creativa
  {
    id: 'creativa',
    name: 'Presentación Creativa',
    description: 'Plantilla libre para usar diseño libre yexperimentación.',
    icon: 'grid',
    deck: () => {
      const p = arc(4);
      return buildDeck([
        slide('s1','title','Una idea',{title:'Una idea'},p[0],COLORS.purple),
        slide('s2','title+subtitle','Que crece',{title:'Que crece',subtitle:'Cuando la compartes con otros.'},p[1],COLORS.pink),
        slide('s3','title+paragraph','Y se transforma',{title:'Y se transforma',paragraph:'En algo que ninguno imaginaba solo. Ese es el poder de las presentaciones que no son lineales.'},p[2],COLORS.teal),
        slide('s4','title','Tu turno',{title:'Tu turno →'},p[3],COLORS.amber)
      ]);
    }
  }
];

/** Devuelve la lista de demos (sin el deck, solo metadatos). */
export function listDemos() {
  return DEMOS.map(d => ({ id: d.id, name: d.name, description: d.description, icon: d.icon }));
}

/** Devuelve el deck JSON de una demo por id. */
export function getDemoDeck(id) {
  const demo = DEMOS.find(d => d.id === id);
  return demo ? demo.deck() : null;
}

/** Número de slides de una demo (sin construir el deck completo). */
export function getDemoSlideCount(id) {
  const deck = getDemoDeck(id);
  return deck ? deck.deck.filter(s => s.type === 'slide').length : 0;
}
