/**
 * DATOS DE DEMOSTRACIÓN (SEED / MOCK DATA)
 * ------------------------------------------------------------------
 * Todo lo contenido en este archivo es información FICTICIA generada
 * únicamente para poblar la interfaz durante el desarrollo. Los
 * nombres de personas, cifras y citas NO corresponden a personas o
 * hechos reales — cualquier coincidencia es casual. En producción,
 * estos registros deben ser reemplazados por datos verificados
 * ingeridos por el `services/scraper` y almacenados en Supabase,
 * cada uno con su fuente (`source_url`) y timestamp verificable.
 * ------------------------------------------------------------------
 */

import type {
  AlignmentType,
  BillStatus,
  ChamberType,
  ControlEntityType,
  RelevanceType,
  SentimentType,
  TerritorialOfficeType,
} from "@/lib/supabase/types";

export interface MockParliamentarian {
  id: string;
  full_name: string;
  chamber: ChamberType;
  department: string;
  commission: string;
  is_dnl_leadership: boolean;
  photo_initials: string;
  bio: string;
  email: string;
  x_handle: string;
  instagram_handle: string;
  dnl_alignment_index: number; // 0-100
}

export interface MockBill {
  id: string;
  bill_number: string;
  title: string;
  ai_summary: string;
  status: BillStatus;
  chamber: ChamberType;
  author_id: string;
  dnl_position: AlignmentType;
  topic_tags: string[];
  filed_at: string;
  source_url: string;
}

export interface MockVote {
  id: string;
  bill_id: string;
  parliamentarian_id: string;
  vote: "a_favor" | "en_contra" | "abstencion" | "ausente";
  aligned_with_dnl: boolean;
  session_date: string;
}

export interface MockStatement {
  id: string;
  parliamentarian_id: string;
  platform: "x" | "instagram" | "boletin" | "prensa";
  content: string;
  sentiment: SentimentType;
  is_critical_alert: boolean;
  source_url: string;
  published_at: string;
}

export interface MockNews {
  id: string;
  title: string;
  ai_summary: string;
  category: "reformas" | "economia" | "orden_publico" | "elecciones" | "congreso" | "internacional";
  sentiment: SentimentType;
  relevance: RelevanceType;
  entities: string[];
  source_name: string;
  source_url: string;
  published_at: string;
}

export interface MockTweet {
  id: string;
  author_handle: string;
  author_name: string;
  author_category: "presidencia" | "gobierno" | "oposicion" | "aliados" | "dnl";
  content: string;
  sentiment: SentimentType;
  is_dnl_relevant: boolean;
  likes_count: number;
  reposts_count: number;
  tweet_url: string;
  published_at: string;
}

export interface MockControlAlert {
  id: string;
  entity: ControlEntityType;
  alert_type: "investigacion" | "fallo" | "contratacion" | "informe";
  title: string;
  ai_summary: string;
  political_impact: RelevanceType;
  source_name: string;
  source_url: string;
  published_at: string;
}

export interface MockTerritorialPower {
  id: string;
  office_type: TerritorialOfficeType;
  department: string;
  municipality: string | null;
  holder_name: string;
  is_coalition: boolean;
  management_score: number;
}

// ---------------------------------------------------------------------
// Congreso — Bancada Liberal 2026-2030 (13 Senadores + muestra de Cámara)
// ---------------------------------------------------------------------
const COMMISSIONS = [
  "Comisión Primera",
  "Comisión Segunda",
  "Comisión Tercera",
  "Comisión Cuarta",
  "Comisión Quinta",
  "Comisión Sexta",
  "Comisión Séptima",
  "Comisión Legal",
];

const SENATOR_NAMES = [
  "María Fernanda Restrepo Uribe",
  "Carlos Alberto Mendoza Villegas",
  "Luisa Fernanda Cárdenas Ortiz",
  "Jorge Eliécer Pardo Salcedo",
  "Ana Milena Torres Guzmán",
  "Rodrigo Alfonso Bermúdez Nieto",
  "Claudia Patricia Sánchez Rey",
  "Fernando Enrique Duarte Molina",
  "Diana Carolina Vélez Castaño",
  "Álvaro José Ricaurte Peña",
  "Beatriz Elena Gómez Trujillo",
  "Édgar Mauricio Lozano Herrera",
  "Patricia Isabel Navarro Cuéllar",
];

const SENATOR_DEPARTMENTS = [
  "Circunscripción Nacional", "Circunscripción Nacional", "Circunscripción Nacional",
  "Antioquia", "Valle del Cauca", "Atlántico", "Santander", "Cundinamarca",
  "Bolívar", "Nariño", "Córdoba", "Tolima", "Boyacá",
];

const REPRESENTATIVE_NAMES = [
  { name: "Camilo Andrés Restrepo Salas", dept: "Antioquia" },
  { name: "Sandra Milena Cifuentes Rojas", dept: "Valle del Cauca" },
  { name: "Julián Esteban Cortés Amaya", dept: "Bogotá D.C." },
  { name: "Yolanda Marcela Puentes Díaz", dept: "Atlántico" },
  { name: "Hernán Darío Vásquez Correa", dept: "Santander" },
  { name: "Lina Marcela Espitia Rincón", dept: "Cundinamarca" },
  { name: "Óscar Iván Beltrán Cadena", dept: "Córdoba" },
  { name: "Adriana Lucía Franco Zapata", dept: "Nariño" },
  { name: "Wilson Alexander Puerta León", dept: "Bolívar" },
  { name: "Marisol Andrade Portilla", dept: "Tolima" },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter((w) => w[0] === w[0].toUpperCase())
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export const mockParliamentarians: MockParliamentarian[] = [
  ...SENATOR_NAMES.map((name, i) => ({
    id: `sen-${i + 1}`,
    full_name: name,
    chamber: "senado" as ChamberType,
    department: SENATOR_DEPARTMENTS[i],
    commission: COMMISSIONS[i % COMMISSIONS.length],
    is_dnl_leadership: i < 3,
    photo_initials: initials(name),
    bio: `${name.split(" ")[0]} lidera la agenda legislativa liberal en ${COMMISSIONS[i % COMMISSIONS.length]}, con énfasis en desarrollo económico regional y control político.`,
    email: `${name.split(" ")[0].toLowerCase()}.${name.split(" ")[2]?.toLowerCase() ?? "senado"}@senado.gov.co`,
    x_handle: `@${name.split(" ")[0]}${name.split(" ")[2] ?? ""}`.replace(/\s/g, ""),
    instagram_handle: `@${name.split(" ")[0].toLowerCase()}oficial`,
    dnl_alignment_index: 72 + ((i * 7) % 26),
  })),
  ...REPRESENTATIVE_NAMES.map((r, i) => ({
    id: `rep-${i + 1}`,
    full_name: r.name,
    chamber: "camara" as ChamberType,
    department: r.dept,
    commission: COMMISSIONS[(i + 2) % COMMISSIONS.length],
    is_dnl_leadership: false,
    photo_initials: initials(r.name),
    bio: `Representante por ${r.dept}, enfocado en agenda social y veeduría territorial para la bancada liberal.`,
    email: `${r.name.split(" ")[0].toLowerCase()}@camara.gov.co`,
    x_handle: `@${r.name.split(" ")[0]}${r.name.split(" ")[2] ?? ""}`.replace(/\s/g, ""),
    instagram_handle: `@${r.name.split(" ")[0].toLowerCase()}oficial`,
    dnl_alignment_index: 60 + ((i * 11) % 35),
  })),
];

// ---------------------------------------------------------------------
// Proyectos de ley
// ---------------------------------------------------------------------
const BILL_STATUSES: BillStatus[] = [
  "radicado", "primer_debate", "segundo_debate", "tercer_debate",
  "cuarto_debate", "conciliacion", "sancionado", "archivado",
];

const BILL_TOPICS = [
  { title: "Por medio de la cual se fortalece la generación de empleo formal juvenil", tags: ["empleo", "juventud", "economia"] },
  { title: "Por la cual se establecen incentivos tributarios para la reindustrialización regional", tags: ["reforma_tributaria", "industria"] },
  { title: "Por medio de la cual se moderniza el régimen de regalías para infraestructura vial terciaria", tags: ["regalias", "infraestructura"] },
  { title: "Por la cual se crea el programa nacional de seguridad alimentaria rural", tags: ["agro", "seguridad_alimentaria"] },
  { title: "Por medio de la cual se fortalece la autonomía fiscal de los municipios de sexta categoría", tags: ["descentralizacion", "fiscal"] },
  { title: "Por la cual se adoptan medidas de choque contra la inseguridad urbana", tags: ["orden_publico", "seguridad"] },
  { title: "Por medio de la cual se regula el uso de inteligencia artificial en la administración pública", tags: ["tecnologia", "estado"] },
  { title: "Por la cual se garantiza la financiación sostenible del sistema de salud", tags: ["salud", "reforma_salud"] },
  { title: "Por medio de la cual se crean estímulos para la formalización empresarial MiPyme", tags: ["mipyme", "formalizacion"] },
  { title: "Por la cual se fortalece la protección de líderes sociales y defensores de DD.HH.", tags: ["derechos_humanos", "seguridad"] },
];

export const mockBills: MockBill[] = BILL_TOPICS.map((b, i) => {
  const author = mockParliamentarians[i % mockParliamentarians.length];
  return {
    id: `bill-${i + 1}`,
    bill_number: `PL ${String(30 + i).padStart(3, "0")}/2026 ${author.chamber === "senado" ? "Senado" : "Cámara"}`,
    title: b.title,
    ai_summary: `Resumen ejecutivo (IA): iniciativa que busca ${b.title.toLowerCase().replace("por medio de la cual se ", "").replace("por la cual se ", "")}, con impacto directo en la agenda territorial liberal.`,
    status: BILL_STATUSES[i % BILL_STATUSES.length],
    chamber: author.chamber,
    author_id: author.id,
    dnl_position: (["alineado", "alineado", "parcial", "sin_posicion"] as AlignmentType[])[i % 4],
    topic_tags: b.tags,
    filed_at: `2026-0${(i % 6) + 1}-${String(10 + i).padStart(2, "0")}`,
    source_url: "https://www.congreso.gov.co/",
  };
});

// ---------------------------------------------------------------------
// Declaraciones / redes de congresistas
// ---------------------------------------------------------------------
export const mockStatements: MockStatement[] = mockParliamentarians.slice(0, 8).map((p, i) => ({
  id: `stmt-${i + 1}`,
  parliamentarian_id: p.id,
  platform: (["x", "instagram", "boletin", "prensa"] as const)[i % 4],
  content: `Reiteramos nuestro compromiso con una agenda legislativa responsable para ${p.department}, priorizando empleo, seguridad y desarrollo regional.`,
  sentiment: (["positivo", "neutro", "negativo"] as SentimentType[])[i % 3],
  is_critical_alert: i % 5 === 0,
  source_url: "https://x.com/",
  published_at: new Date(Date.now() - i * 3600_000).toISOString(),
}));

// ---------------------------------------------------------------------
// Coyuntura nacional
// ---------------------------------------------------------------------
const NEWS_ITEMS: Array<Omit<MockNews, "id" | "published_at">> = [
  {
    title: "Gobierno nacional radica ajuste a la reforma tributaria de cara al presupuesto 2027",
    ai_summary: "El Ministerio de Hacienda presentó ante el Congreso un proyecto de ajuste fiscal orientado a cerrar el déficit, con impacto directo en el debate de las bancadas de coalición.",
    category: "economia",
    sentiment: "neutro",
    relevance: "alta",
    entities: ["Ministerio de Hacienda", "Congreso de la República"],
    source_name: "El Tiempo",
    source_url: "https://www.eltiempo.com/",
  },
  {
    title: "Banco de la República mantiene tasa de intervención en su reunión de julio",
    ai_summary: "La Junta Directiva decidió mantener la tasa ante señales mixtas de inflación, generando reacciones divididas entre gremios económicos.",
    category: "economia",
    sentiment: "neutro",
    relevance: "media",
    entities: ["Banco de la República"],
    source_name: "Banco de la República",
    source_url: "https://www.banrep.gov.co/",
  },
  {
    title: "Comisión Primera del Senado inicia debate sobre reforma al régimen de regalías",
    ai_summary: "Congresistas de distintas bancadas, incluida la liberal, presentaron ponencias alternativas sobre la distribución territorial de regalías.",
    category: "congreso",
    sentiment: "neutro",
    relevance: "alta",
    entities: ["Comisión Primera", "Senado de la República"],
    source_name: "Congreso Visible",
    source_url: "https://congresovisible.uniandes.edu.co/",
  },
  {
    title: "Fedesarrollo proyecta crecimiento moderado del PIB para el segundo semestre",
    ai_summary: "El centro de pensamiento económico ajustó sus proyecciones de crecimiento citando la incertidumbre en la ejecución del gasto público.",
    category: "economia",
    sentiment: "neutro",
    relevance: "media",
    entities: ["Fedesarrollo"],
    source_name: "Fedesarrollo",
    source_url: "https://www.fedesarrollo.org.co/",
  },
  {
    title: "Aumentan operativos de seguridad en corredores viales tras alertas de orden público",
    ai_summary: "El Ministerio de Defensa reportó el despliegue de unidades adicionales en zonas rurales tras incidentes recientes.",
    category: "orden_publico",
    sentiment: "negativo",
    relevance: "alta",
    entities: ["Ministerio de Defensa"],
    source_name: "Blu Radio",
    source_url: "https://www.bluradio.com/",
  },
  {
    title: "Registraduría confirma cronograma electoral para comicios regionales 2027",
    ai_summary: "Se definieron las fechas clave del calendario electoral, relevantes para la estrategia territorial de los partidos.",
    category: "elecciones",
    sentiment: "neutro",
    relevance: "media",
    entities: ["Registraduría Nacional"],
    source_name: "Registraduría Nacional",
    source_url: "https://www.registraduria.gov.co/",
  },
  {
    title: "Instituto de Pensamiento Liberal presenta informe sobre descentralización fiscal",
    ai_summary: "El IPL propone un modelo de mayor autonomía fiscal para municipios de categorías 4 a 6, insumo clave para la agenda de la bancada.",
    category: "reformas",
    sentiment: "positivo",
    relevance: "alta",
    entities: ["Instituto de Pensamiento Liberal"],
    source_name: "IPL",
    source_url: "https://www.pensamientoliberal.org/",
  },
  {
    title: "Dejusticia alerta sobre rezago en la implementación de justicia territorial",
    ai_summary: "El informe documenta cuellos de botella en el acceso a la justicia en zonas rurales dispersas.",
    category: "reformas",
    sentiment: "negativo",
    relevance: "media",
    entities: ["Dejusticia"],
    source_name: "Dejusticia",
    source_url: "https://www.dejusticia.org/",
  },
  {
    title: "ANIF revisa al alza expectativa de inflación para el cierre de año",
    ai_summary: "El gremio financiero ajustó su previsión citando presiones en alimentos y energía.",
    category: "economia",
    sentiment: "negativo",
    relevance: "media",
    entities: ["ANIF"],
    source_name: "ANIF",
    source_url: "https://www.anif.com.co/",
  },
  {
    title: "Cámara de Representantes aprueba en primer debate proyecto de formalización MiPyme",
    ai_summary: "La iniciativa, con coautoría liberal, avanzó con amplio respaldo en la Comisión Tercera.",
    category: "congreso",
    sentiment: "positivo",
    relevance: "alta",
    entities: ["Cámara de Representantes", "Comisión Tercera"],
    source_name: "Congreso Visible",
    source_url: "https://congresovisible.uniandes.edu.co/",
  },
  {
    title: "Gobierno anuncia mesa técnica sobre precios de energía en zonas no interconectadas",
    ai_summary: "El Ministerio de Minas convocó a gobernadores y gremios para revisar tarifas en regiones apartadas.",
    category: "economia",
    sentiment: "neutro",
    relevance: "media",
    entities: ["Ministerio de Minas y Energía"],
    source_name: "La República",
    source_url: "https://www.larepublica.co/",
  },
  {
    title: "Encuesta de opinión ubica la gestión legislativa como uno de los temas de mayor debate público",
    ai_summary: "El sondeo, realizado por firma independiente, muestra alta polarización sobre el ritmo de las reformas sociales.",
    category: "elecciones",
    sentiment: "neutro",
    relevance: "media",
    entities: ["Firma encuestadora"],
    source_name: "Semana",
    source_url: "https://www.semana.com/",
  },
];

export const mockNews: MockNews[] = NEWS_ITEMS.map((n, i) => ({
  ...n,
  id: `news-${i + 1}`,
  published_at: new Date(Date.now() - i * 45 * 60_000).toISOString(),
}));

// ---------------------------------------------------------------------
// Radar de X (Twitter)
// ---------------------------------------------------------------------
const TWEET_SEEDS: Array<Omit<MockTweet, "id" | "published_at">> = [
  {
    author_handle: "@PresidenciaCol",
    author_name: "Presidencia de la República",
    author_category: "presidencia",
    content: "Hoy firmamos el decreto que amplía la cobertura del programa de vivienda rural en cinco departamentos.",
    sentiment: "positivo",
    is_dnl_relevant: true,
    likes_count: 4210,
    reposts_count: 980,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@MinHacienda",
    author_name: "Ministerio de Hacienda",
    author_category: "gobierno",
    content: "El recaudo del segundo trimestre superó las proyecciones oficiales en 3.2%.",
    sentiment: "positivo",
    is_dnl_relevant: false,
    likes_count: 1520,
    reposts_count: 340,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@DNLColombia",
    author_name: "Dirección Nacional Liberal",
    author_category: "dnl",
    content: "La bancada liberal radicó hoy tres proposiciones para fortalecer la inversión social en los territorios más afectados por la pobreza multidimensional.",
    sentiment: "positivo",
    is_dnl_relevant: true,
    likes_count: 890,
    reposts_count: 210,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@OposicionVocera",
    author_name: "Vocera de oposición",
    author_category: "oposicion",
    content: "El gobierno insiste en reformas que no resuelven el problema estructural del desempleo juvenil.",
    sentiment: "negativo",
    is_dnl_relevant: false,
    likes_count: 3100,
    reposts_count: 760,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@SenadoraRestrepo",
    author_name: "María Fernanda Restrepo Uribe",
    author_category: "dnl",
    content: "En Comisión Primera defendimos la necesidad de blindar los recursos de regalías para vías terciarias.",
    sentiment: "neutro",
    is_dnl_relevant: true,
    likes_count: 540,
    reposts_count: 88,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@MinDefensa",
    author_name: "Ministerio de Defensa",
    author_category: "gobierno",
    content: "Se refuerza el pie de fuerza en tres subregiones tras el consejo de seguridad de esta semana.",
    sentiment: "neutro",
    is_dnl_relevant: false,
    likes_count: 2200,
    reposts_count: 510,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@PartidoAliadoCol",
    author_name: "Partido aliado de coalición",
    author_category: "aliados",
    content: "Ratificamos el respaldo de nuestra bancada a la agenda de reindustrialización regional.",
    sentiment: "positivo",
    is_dnl_relevant: true,
    likes_count: 670,
    reposts_count: 120,
    tweet_url: "https://x.com/",
  },
  {
    author_handle: "@ViceministraTIC",
    author_name: "Viceministra TIC",
    author_category: "gobierno",
    content: "Avanza el plan de conectividad rural con cobertura adicional para 120 municipios.",
    sentiment: "positivo",
    is_dnl_relevant: false,
    likes_count: 980,
    reposts_count: 190,
    tweet_url: "https://x.com/",
  },
];

export const mockTweets: MockTweet[] = TWEET_SEEDS.map((t, i) => ({
  ...t,
  id: `tweet-${i + 1}`,
  published_at: new Date(Date.now() - i * 25 * 60_000).toISOString(),
}));

// ---------------------------------------------------------------------
// Entes de control y centros de pensamiento
// ---------------------------------------------------------------------
const CONTROL_SEEDS: Array<Omit<MockControlAlert, "id" | "published_at">> = [
  {
    entity: "procuraduria",
    alert_type: "investigacion",
    title: "Procuraduría abre indagación preliminar por presunta irregularidad en contrato departamental",
    ai_summary: "El ente de control anunció la apertura de una indagación preliminar sobre un contrato de infraestructura vial en un departamento de la región Caribe.",
    political_impact: "alta",
    source_name: "Procuraduría General de la Nación",
    source_url: "https://www.procuraduria.gov.co/",
  },
  {
    entity: "contraloria",
    alert_type: "informe",
    title: "Contraloría publica informe de auditoría sobre ejecución de regalías 2025",
    ai_summary: "El informe identifica hallazgos administrativos en ocho entidades territoriales relacionados con la ejecución de proyectos financiados con regalías.",
    political_impact: "media",
    source_name: "Contraloría General de la República",
    source_url: "https://www.contraloria.gov.co/",
  },
  {
    entity: "fiscalia",
    alert_type: "investigacion",
    title: "Fiscalía anuncia avances en investigación sobre contratación en salud territorial",
    ai_summary: "La entidad reportó la vinculación de varios funcionarios locales a un proceso relacionado con contratos del régimen subsidiado.",
    political_impact: "alta",
    source_name: "Fiscalía General de la Nación",
    source_url: "https://www.fiscalia.gov.co/",
  },
  {
    entity: "defensoria",
    alert_type: "informe",
    title: "Defensoría del Pueblo emite alerta temprana por riesgo social en zona rural dispersa",
    ai_summary: "El sistema de alertas tempranas identifica riesgo de vulneración de derechos en comunidades de difícil acceso.",
    political_impact: "media",
    source_name: "Defensoría del Pueblo",
    source_url: "https://www.defensoria.gov.co/",
  },
  {
    entity: "ipl",
    alert_type: "informe",
    title: "IPL publica documento técnico sobre agenda liberal de reindustrialización",
    ai_summary: "El Instituto de Pensamiento Liberal plantea lineamientos de política pública para la reactivación del sector manufacturero.",
    political_impact: "alta",
    source_name: "Instituto de Pensamiento Liberal",
    source_url: "https://www.pensamientoliberal.org/",
  },
  {
    entity: "fedesarrollo",
    alert_type: "informe",
    title: "Fedesarrollo actualiza su encuesta de opinión empresarial",
    ai_summary: "El reporte trimestral muestra una leve mejora en la confianza del sector industrial.",
    political_impact: "media",
    source_name: "Fedesarrollo",
    source_url: "https://www.fedesarrollo.org.co/",
  },
  {
    entity: "dejusticia",
    alert_type: "informe",
    title: "Dejusticia presenta balance sobre acceso a la justicia rural",
    ai_summary: "El centro de estudios documenta brechas persistentes en la cobertura de despachos judiciales rurales.",
    political_impact: "baja",
    source_name: "Dejusticia",
    source_url: "https://www.dejusticia.org/",
  },
  {
    entity: "anif",
    alert_type: "informe",
    title: "ANIF proyecta comportamiento del crédito de consumo para el segundo semestre",
    ai_summary: "El gremio anticipa una recuperación moderada del crédito ante la estabilización de tasas.",
    political_impact: "baja",
    source_name: "ANIF",
    source_url: "https://www.anif.com.co/",
  },
  {
    entity: "banrep",
    alert_type: "informe",
    title: "Banco de la República publica informe de política monetaria",
    ai_summary: "El informe trimestral detalla la evolución de la inflación básica y sus componentes.",
    political_impact: "media",
    source_name: "Banco de la República",
    source_url: "https://www.banrep.gov.co/",
  },
  {
    entity: "contraloria",
    alert_type: "contratacion",
    title: "Contraloría activa control preventivo sobre contratación de vigencia 2026",
    ai_summary: "Se activa función de vigilancia preventiva sobre procesos contractuales de alta cuantía en curso.",
    political_impact: "alta",
    source_name: "Contraloría General de la República",
    source_url: "https://www.contraloria.gov.co/",
  },
];

export const mockControlAlerts: MockControlAlert[] = CONTROL_SEEDS.map((c, i) => ({
  ...c,
  id: `alert-${i + 1}`,
  published_at: new Date(Date.now() - i * 90 * 60_000).toISOString(),
}));

// ---------------------------------------------------------------------
// Mapa del poder territorial (muestra representativa de departamentos)
// ---------------------------------------------------------------------
export const mockTerritorialPower: MockTerritorialPower[] = [
  { id: "gob-1", office_type: "gobernacion", department: "Atlántico", municipality: null, holder_name: "Gobernador(a) liberal — Atlántico", is_coalition: false, management_score: 7.4 },
  { id: "gob-2", office_type: "gobernacion", department: "Huila", municipality: null, holder_name: "Gobernador(a) en coalición — Huila", is_coalition: true, management_score: 6.8 },
  { id: "gob-3", office_type: "gobernacion", department: "Magdalena", municipality: null, holder_name: "Gobernador(a) liberal — Magdalena", is_coalition: false, management_score: 6.5 },
  { id: "gob-4", office_type: "gobernacion", department: "Casanare", municipality: null, holder_name: "Gobernador(a) en coalición — Casanare", is_coalition: true, management_score: 7.0 },
  { id: "alc-1", office_type: "alcaldia", department: "Atlántico", municipality: "Soledad", holder_name: "Alcalde(sa) liberal — Soledad", is_coalition: false, management_score: 7.1 },
  { id: "alc-2", office_type: "alcaldia", department: "Valle del Cauca", municipality: "Palmira", holder_name: "Alcalde(sa) liberal — Palmira", is_coalition: false, management_score: 6.9 },
  { id: "alc-3", office_type: "alcaldia", department: "Santander", municipality: "Barrancabermeja", holder_name: "Alcalde(sa) en coalición — Barrancabermeja", is_coalition: true, management_score: 6.2 },
  { id: "alc-4", office_type: "alcaldia", department: "Córdoba", municipality: "Montería", holder_name: "Alcalde(sa) liberal — Montería", is_coalition: false, management_score: 7.6 },
  { id: "alc-5", office_type: "alcaldia", department: "Nariño", municipality: "Ipiales", holder_name: "Alcalde(sa) liberal — Ipiales", is_coalition: false, management_score: 6.4 },
  { id: "con-1", office_type: "concejal", department: "Antioquia", municipality: "Medellín", holder_name: "3 concejales liberales — Medellín", is_coalition: false, management_score: 6.7 },
  { id: "con-2", office_type: "concejal", department: "Bolívar", municipality: "Cartagena", holder_name: "2 concejales liberales — Cartagena", is_coalition: false, management_score: 6.3 },
  { id: "dip-1", office_type: "diputado", department: "Tolima", municipality: null, holder_name: "2 diputados liberales — Asamblea del Tolima", is_coalition: false, management_score: 6.6 },
  { id: "dip-2", office_type: "diputado", department: "Boyacá", municipality: null, holder_name: "1 diputado liberal — Asamblea de Boyacá", is_coalition: false, management_score: 6.1 },
];

export const DEPARTMENTS_SUMMARY = [
  { department: "Atlántico", governorships: 1, mayorships: 6, councilors: 18, deputies: 3 },
  { department: "Antioquia", governorships: 0, mayorships: 9, councilors: 24, deputies: 2 },
  { department: "Valle del Cauca", governorships: 0, mayorships: 7, councilors: 15, deputies: 2 },
  { department: "Santander", governorships: 0, mayorships: 5, councilors: 12, deputies: 1 },
  { department: "Córdoba", governorships: 0, mayorships: 8, councilors: 16, deputies: 3 },
  { department: "Magdalena", governorships: 1, mayorships: 6, councilors: 14, deputies: 2 },
  { department: "Huila", governorships: 1, mayorships: 4, councilors: 10, deputies: 1 },
  { department: "Casanare", governorships: 1, mayorships: 3, councilors: 8, deputies: 1 },
  { department: "Nariño", governorships: 0, mayorships: 5, councilors: 11, deputies: 1 },
  { department: "Bolívar", governorships: 0, mayorships: 6, councilors: 13, deputies: 2 },
  { department: "Tolima", governorships: 0, mayorships: 4, councilors: 9, deputies: 2 },
  { department: "Boyacá", governorships: 0, mayorships: 3, councilors: 7, deputies: 1 },
];

export const TOTALS = {
  senators: SENATOR_NAMES.length,
  representatives_sample: REPRESENTATIVE_NAMES.length,
  representatives_total_estimate: 26, // Cámara Partido Liberal (referencia agregada, no listado completo)
  governorships: DEPARTMENTS_SUMMARY.reduce((s, d) => s + d.governorships, 0),
  mayorships: DEPARTMENTS_SUMMARY.reduce((s, d) => s + d.mayorships, 0),
  councilors: DEPARTMENTS_SUMMARY.reduce((s, d) => s + d.councilors, 0),
  deputies: DEPARTMENTS_SUMMARY.reduce((s, d) => s + d.deputies, 0),
};
