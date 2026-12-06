// Presentación de defensa: Proyecto Consulta Cleomenes.
// Estructura basada en las presentaciones de referencia (plantilla UNAB, 4:3).
// Todo el contenido sale de la memoria de título (22-11-2026) y del código del proyecto.
// v2 (05-12-2026): agrega la página de inicio (HU20 en avance) y el conteo actual de pruebas (33).
// Uso: NODE_PATH=<carpeta con node_modules> node defensa.js   (desde informe/defensa)
const path = require("path");
const { execSync } = require("child_process");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const si = require("react-icons/si");
const fa = require("react-icons/fa");
const vsc = require("react-icons/vsc");
const { applyTheme } = require(path.join(process.env.PPTX_SKILL, "scripts/apply_theme.js"));

const INF = path.join(__dirname, "..");            // carpeta informe/
const A = f => path.join(__dirname, "assets", f);  // recursos de la plantilla
const I = f => path.join(INF, f);                  // diagramas del informe
const CAP = f => path.join(INF, "capturas_nuevas", f);
const SALIDA = path.join(__dirname, "Defensa_Consulta_Cleomenes_v2.pptx");

const THEME = {
  name: "Consulta Cleomenes UNAB", headFontFace: "Arial", bodyFontFace: "Calibri",
  colors: {
    dk1: "1F2430", lt1: "FFFFFF", dk2: "1B2333", lt2: "F3F4F6",
    accent1: "9B1C31", accent2: "1B2333", accent3: "2E7D4F", accent4: "B7700A",
    accent5: "6B7280", accent6: "F6E3E6", hlink: "9B1C31", folHlink: "6B7280"
  }
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.defineLayout({ name: "UNAB_4x3", width: 10, height: 7.5 });
pres.layout = "UNAB_4x3";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Proyecto Consulta Cleomenes - Defensa";
pres.author = "Ignacio García Covarrubias";
pres.subject = "Sistema web de reservas de horas e inventario para una consulta odontológica";
const C = pres.SchemeColor;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "CONTENIDO", background: { color: C.background1 },
  objects: [
    { image: { x: 0, y: 0, w: 10, h: 0.95, path: A("cabecera.jpg") } },
    { image: { x: 9.05, y: 0.1, w: 0.81, h: 0.75, path: A("logo_unab_blanco.png") } },
    { placeholder: { options: { name: "seccion", type: "body", x: 0.4, y: 0.1, w: 8.4, h: 0.28, fontSize: 11, color: C.accent6, fontFace: "Calibri", margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.4, y: 0.36, w: 8.5, h: 0.5, fontSize: 24, bold: true, color: C.background1, fontFace: "Arial", margin: 0, valign: "middle", align: "left" }, text: "" } },
    { text: { text: "Proyecto Consulta Cleomenes · Ignacio García Covarrubias", options: { x: 0.4, y: 7.12, w: 6, h: 0.25, fontSize: 9, color: C.accent5, fontFace: "Calibri", margin: 0 } } }
  ],
  slideNumber: { x: 9.1, y: 7.1, w: 0.5, h: 0.28, fontSize: 10, color: C.accent5, align: "right" }
});
pres.defineSlideMaster({ title: "LIBRE", background: { color: C.background1 } });

// ---------- Utilidades ----------
const FONT = "Calibri";
const tamano = f => { const m = execSync(`file "${f}"`).toString().match(/(\d+) x (\d+)/); return [+m[1], +m[2]]; };
function img(s, f, x, y, mw, mh, name, opts = {}) {
  const [W, H] = tamano(f); const r = W / H;
  let w = mw, h = mw / r; if (h > mh) { h = mh; w = mh * r; }
  const ix = opts.left ? x : x + (mw - w) / 2, iy = opts.top ? y : y + (mh - h) / 2;
  if (opts.borde) s.addShape(pres.ShapeType.rect, { x: ix - 0.03, y: iy - 0.03, w: w + 0.06, h: h + 0.06, fill: { color: C.background1 }, line: { color: C.background2, width: 1 }, objectName: "Marco " + name });
  s.addImage({ path: f, x: ix, y: iy, w, h, objectName: name, altText: name });
  return { x: ix, y: iy, w, h };
}
const txt = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, fontFace: FONT, margin: 0, valign: "top", color: C.text1, fontSize: 14 }, o));
const caja = (s, x, y, w, h, fill, name, line) => s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: line || fill, width: line ? 1 : 0 }, objectName: name });
function num(s, x, y, n, d = 0.42, fill = C.accent1) {
  s.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: "Número " + n });
  txt(s, String(n), { x, y, w: d, h: d, fontSize: d > 0.5 ? 20 : 15, bold: true, color: C.background1, align: "center", valign: "middle" });
}
const ESTADOS = { av: [C.accent3, C.background1], ok: [C.accent3, C.background1], pend: [C.accent4, C.background1], fut: [C.background2, C.accent5], rojo: [C.accent1, C.background1] };
function chip(s, t, x, y, w, k, h = 0.3) {
  const [f, c] = ESTADOS[k];
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: h / 2, fill: { color: f }, line: { color: f }, objectName: "Estado " + t });
  txt(s, t, { x, y, w, h, fontSize: 11, bold: true, color: c, align: "center", valign: "middle" });
}
const bullets = (arr, o = {}) => arr.map((t, i) => ({ text: t, options: Object.assign({ bullet: { indent: 14 }, breakLine: i < arr.length - 1 }, o) }));
function nueva(seccion, titulo, notas) {
  const s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: seccion.replace(/^\d+ /, "") });
  s.addText(seccion, { placeholder: "seccion" });
  s.addText(titulo, { placeholder: "title" });
  if (notas) s.addNotes(notas);
  return s;
}
async function icono(Comp, color, px = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: px }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  let s;
  // =====================================================================
  // 1. PORTADA
  pres.addSection({ title: "Apertura" });
  s = pres.addSlide({ masterName: "LIBRE", sectionTitle: "Apertura" });
  s.addImage({ path: A("foto_unab.jpg"), x: 0, y: 0, w: 10, h: 4.41, objectName: "Fotografía UNAB", altText: "Edificio de la Universidad Andrés Bello" });
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 10, h: 4.41, fill: { color: "000000", transparency: 45 }, line: { color: "000000", transparency: 100 }, objectName: "Velo" });
  s.addImage({ path: A("logo_unab_blanco.png"), x: 0.5, y: 0.35, w: 1.1, h: 1.02, objectName: "Logo UNAB" });
  txt(s, "PROYECTO CONSULTA CLEOMENES", { x: 0.5, y: 1.75, w: 9, h: 0.8, fontSize: 36, bold: true, color: C.background1, fontFace: "Arial" });
  txt(s, "Sistema web de reservas de horas e inventario para una consulta odontológica", { x: 0.5, y: 2.6, w: 8.6, h: 0.9, fontSize: 20, color: C.background1 });
  txt(s, [
    { text: "Alumno: ", options: { bold: true } }, { text: "Ignacio García Covarrubias", options: { breakLine: true } },
    { text: "Profesora guía: ", options: { bold: true } }, { text: "Inesmar Briceño Rivero", options: { breakLine: true } },
    { text: "Carrera: ", options: { bold: true } }, { text: "Ingeniería en Computación e Informática", options: { breakLine: true } },
    { text: "Fecha: ", options: { bold: true } }, { text: "Diciembre 2026 · Santiago, Chile" }
  ], { x: 0.5, y: 4.85, w: 6.3, h: 1.9, fontSize: 16, color: C.text2, paraSpaceAfter: 6 });
  s.addImage({ path: A("logo_unab_color.png"), x: 7.55, y: 4.85, w: 1.95, h: 1.64, objectName: "Logo UNAB color" });
  s.addImage({ path: A("franja.jpg"), x: 0, y: 7.1, w: 10, h: 0.4, sizing: { type: "cover", w: 10, h: 0.4 }, objectName: "Franja" });
  s.addNotes("Presentación del proyecto de título: un sistema web para que los pacientes de la consulta del Dr. Cleomenes García reserven horas en línea y para que el odontólogo administre su agenda y su inventario de insumos.");

  // 2. AGENDA
  s = pres.addSlide({ masterName: "LIBRE", sectionTitle: "Apertura" });
  s.addImage({ path: A("panel_rojo.jpg"), x: 0, y: 0, w: 3.4, h: 7.5, objectName: "Panel rojo" });
  s.addImage({ path: A("logo_unab_blanco.png"), x: 0.5, y: 0.5, w: 1.0, h: 0.93, objectName: "Logo UNAB" });
  txt(s, "AGENDA", { x: 0.5, y: 3.0, w: 2.6, h: 0.7, fontSize: 32, bold: true, color: C.background1, fontFace: "Arial" });
  txt(s, "Tabla de contenidos", { x: 0.5, y: 3.7, w: 2.6, h: 0.4, fontSize: 16, color: C.accent6 });
  const AGENDA = ["Fundamentación del problema", "Ishikawa", "Alcance", "Limitaciones y normativa", "Objetivos", "Gestión del proyecto", "Herramientas de desarrollo", "Ingeniería de requerimientos", "Diseño arquitectónico", "Demo del aplicativo", "Pruebas y resultados", "Conclusiones y recomendaciones"];
  AGENDA.forEach((t, i) => {
    const y = 0.55 + i * 0.53;
    txt(s, String(i + 1).padStart(2, "0"), { x: 3.9, y, w: 0.6, h: 0.4, fontSize: 18, bold: true, color: C.accent1, fontFace: "Arial", valign: "middle" });
    txt(s, t, { x: 4.55, y, w: 5.0, h: 0.4, fontSize: 17, color: C.text2, valign: "middle" });
  });
  s.addNotes("Recorrido de la presentación, en el mismo orden que la memoria: problema, alcance, objetivos, gestión, diseño, demostración, resultados y conclusiones.");

  // =====================================================================
  // 01 FUNDAMENTACIÓN
  pres.addSection({ title: "Fundamentación del problema" });
  const S1 = "01 Fundamentación del problema";
  s = nueva(S1, "Contexto", "La consulta es de mi padre. Atiende hace 26 años en Providencia y nunca ha tenido un canal digital: todo nuevo paciente llega por recomendación.");
  caja(s, 0.4, 1.25, 3.0, 2.6, C.accent1, "Tarjeta 26 años");
  txt(s, "26", { x: 0.65, y: 1.4, w: 2.5, h: 1.2, fontSize: 72, bold: true, color: C.background1, fontFace: "Arial" });
  txt(s, "años de funcionamiento de la consulta del Dr. Cleomenes García, en Providencia", { x: 0.65, y: 2.65, w: 2.55, h: 1.1, fontSize: 14, color: C.background1 });
  const ctx = [
    [fa.FaTooth, "Odontología general privada", "Limpieza, revisión, extracción, blanqueamiento, ortodoncia y urgencias; atención de 9:00 a 18:00."],
    [fa.FaChartLine, "Mercado saturado", "Compite con otras consultas privadas, con las Isapres y con el sistema público de salud."],
    [fa.FaUserMd, "Sin área administrativa", "El odontólogo coordina horas, materiales y difusión en paralelo a la atención clínica."],
    [fa.FaComments, "Un solo canal de captación", "Los pacientes nuevos llegan únicamente por el boca a boca."]
  ];
  for (let i = 0; i < ctx.length; i++) {
    const y = 1.25 + i * 1.38;
    s.addShape(pres.ShapeType.ellipse, { x: 3.75, y: y + 0.05, w: 0.62, h: 0.62, fill: { color: C.accent6 }, line: { color: C.accent6 }, objectName: "Círculo icono " + (i + 1) });
    s.addImage({ data: await icono(ctx[i][0], HEX.accent1), x: 3.89, y: y + 0.19, w: 0.34, h: 0.34, objectName: "Icono " + ctx[i][1] });
    txt(s, ctx[i][1], { x: 4.55, y, w: 5.05, h: 0.35, fontSize: 16, bold: true, color: C.text2 });
    txt(s, ctx[i][2], { x: 4.55, y: y + 0.38, w: 5.05, h: 0.8, fontSize: 14 });
  }
  caja(s, 0.4, 4.1, 3.0, 2.75, C.background2, "Motivación");
  txt(s, [{ text: "Motivación", options: { bold: true, color: C.accent1, breakLine: true } }, { text: "Como hijo del odontólogo, he visto la incertidumbre económica que genera no tener un flujo constante de pacientes." }], { x: 0.6, y: 4.3, w: 2.6, h: 2.4, fontSize: 14, paraSpaceAfter: 6 });

  s = nueva(S1, "¿Por qué es un problema?", "Tres problemas con un mismo origen: la falta de herramientas tecnológicas de apoyo a la gestión. Se retroalimentan: llegan pocos pacientes nuevos y la reserva es poco expedita para quienes sí contactan.");
  const prob = [
    ["Baja visibilidad digital", "Sin sitio web ni redes sociales: el alcance se limita a conocidos y referidos, en desventaja frente a competidores con presencia digital."],
    ["Reservas manuales", "Las horas se coordinan por llamada o WhatsApp y se anotan en un cuaderno: riesgo de duplicidad y de pérdida de información."],
    ["Inventario en cuaderno", "No se conoce el stock en tiempo real, por lo que se compran insumos en exceso para no quedarse sin ellos."]
  ];
  prob.forEach((p, i) => {
    const x = 0.4 + i * 3.1;
    caja(s, x, 1.3, 2.9, 3.9, C.background2, "Problema " + (i + 1));
    num(s, x + 0.25, 1.5, i + 1, 0.55);
    txt(s, p[0], { x: x + 0.25, y: 2.2, w: 2.45, h: 0.7, fontSize: 18, bold: true, color: C.text2 });
    txt(s, p[1], { x: x + 0.25, y: 2.95, w: 2.45, h: 2.1, fontSize: 14 });
  });
  caja(s, 0.4, 5.5, 9.2, 1.3, C.text2, "Conclusión del problema");
  txt(s, [{ text: "Se retroalimentan: ", options: { bold: true, color: C.accent6 } }, { text: "la falta de visibilidad reduce los pacientes nuevos, y la gestión manual hace poco expedita la reserva para quienes sí contactan a la consulta." }], { x: 0.65, y: 5.65, w: 8.7, h: 1.0, fontSize: 16, color: C.background1, valign: "middle" });

  s = nueva(S1, "Identificación cuantitativa", "Datos de la entrevista estructurada con el Dr. García. Solo 40 de los 84 pacientes mensuales son nuevos, y el único canal para conseguirlos es el boca a boca.");
  const stats = [["84", "pacientes al mes", "40 nuevos y 44 en seguimiento de tratamientos"], ["80 %", "de las citas", "se coordina por llamada o WhatsApp; el 20 % es presencial"], ["5", "errores de agenda", "en el último trimestre, con unos 15 minutos de gestión cada uno"], ["2 h", "semanales", "dedica el odontólogo a coordinar reservas e inventario"]];
  stats.forEach((d, i) => {
    const x = 0.4 + (i % 2) * 4.7, y = 1.3 + Math.floor(i / 2) * 2.55;
    caja(s, x, y, 4.5, 2.3, i % 3 === 0 ? C.accent1 : C.text2, "Dato " + d[0]);
    txt(s, d[0], { x: x + 0.3, y: y + 0.2, w: 2.2, h: 1.1, fontSize: 54, bold: true, color: C.background1, fontFace: "Arial" });
    txt(s, d[1], { x: x + 0.3, y: y + 1.3, w: 3.9, h: 0.35, fontSize: 16, bold: true, color: C.accent6 });
    txt(s, d[2], { x: x + 0.3, y: y + 1.65, w: 3.9, h: 0.6, fontSize: 14, color: C.background1 });
  });
  txt(s, "Inventario: no hubo faltas de material en el último mes, porque la consulta compra en exceso de forma constante.  Fuente: entrevista estructurada al Dr. Cleomenes García.", { x: 0.4, y: 6.45, w: 9.2, h: 0.55, fontSize: 11, italic: true, color: C.accent5 });

  s = nueva(S1, "Lo que dice la literatura", "Tres estudios de la discusión bibliográfica que respaldan la propuesta: el agendamiento web reduce inasistencias y carga administrativa, los pacientes buscan en internet antes de elegir, y la digitalización en salud exige capacitar y proteger datos.");
  const lit = [
    ["Zhao et al. (2017)", "Revisión de 21 sistemas web de agendamiento médico.", "La inasistencia bajó de 17–31 % con reserva telefónica a 6,9 % con reserva web."],
    ["Reyes Cordero y Álvarez Gavilanes (2025)", "Marketing digital en un hospital de Cuenca.", "Cerca del 80 % de los pacientes usa buscadores antes de elegir dónde atenderse."],
    ["Alcívar López et al. (2024)", "Transformación digital en salud en Latinoamérica.", "Mejora los procesos administrativos, con dos desafíos: capacitar al personal y proteger los datos."]
  ];
  lit.forEach((l, i) => {
    const y = 1.3 + i * 1.85;
    caja(s, 0.4, y, 9.2, 1.65, C.background2, "Estudio " + (i + 1));
    num(s, 0.65, y + 0.25, i + 1);
    txt(s, l[0], { x: 1.3, y: y + 0.2, w: 8.0, h: 0.4, fontSize: 17, bold: true, color: C.accent1 });
    txt(s, l[1], { x: 1.3, y: y + 0.62, w: 8.0, h: 0.35, fontSize: 14, italic: true, color: C.accent5 });
    txt(s, l[2], { x: 1.3, y: y + 0.98, w: 8.0, h: 0.6, fontSize: 15, color: C.text1 });
  });

  s = nueva(S1, "Levantamiento: focus group y 5 porqués", "El focus group fue con tres personas del área, incluido el dueño. Los 5 porqués llevan a la causa raíz: la difusión depende solo del boca a boca.");
  caja(s, 0.4, 1.3, 3.6, 5.5, C.background2, "Focus group");
  s.addImage({ data: await icono(fa.FaUsers, HEX.accent1), x: 0.65, y: 1.5, w: 0.5, h: 0.5, objectName: "Icono focus group" });
  txt(s, "Focus group", { x: 1.3, y: 1.55, w: 2.5, h: 0.4, fontSize: 18, bold: true, color: C.text2 });
  txt(s, bullets(["3 participantes: el dueño de la consulta y colegas odontólogos.", "Conclusión: la presencia digital se logra con redes sociales y una página web con reservas en línea.", "Disposición a aprender nuevas formas de promoción."]), { x: 0.65, y: 2.25, w: 3.15, h: 4.3, fontSize: 14, paraSpaceAfter: 8 });
  const porq = [["¿Por qué no llegan más clientes?", "Porque no me conocen."], ["¿Por qué no te conocen?", "Porque no saben dónde contactarme."], ["¿Por qué no saben dónde contactarte?", "Porque mi único medio es el boca a boca."], ["¿Por qué solo el boca a boca?", "Porque no conozco otras formas de difusión."], ["¿Por qué no buscaste alternativas?", "Porque no he tenido tiempo."]];
  porq.forEach((p, i) => {
    const y = 1.3 + i * 1.1;
    num(s, 4.3, y + 0.15, i + 1, 0.45, i === 4 ? C.accent1 : C.text2);
    txt(s, p[0], { x: 4.95, y: y + 0.02, w: 4.65, h: 0.38, fontSize: 14, bold: true, color: C.text2 });
    txt(s, p[1], { x: 4.95, y: y + 0.4, w: 4.65, h: 0.4, fontSize: 14, italic: true, color: C.accent5 });
  });

  // 02 ISHIKAWA
  pres.addSection({ title: "Ishikawa" });
  s = nueva("02 Ishikawa", "Diagrama de Ishikawa", "Causas agrupadas en seis categorías, construidas a partir de la entrevista. El efecto: baja captación de pacientes y gestión interna ineficiente.");
  img(s, I("ishikawa.png"), 0.3, 1.15, 9.4, 5.8, "Diagrama de Ishikawa");

  // =====================================================================
  // 03 ALCANCE
  pres.addSection({ title: "Alcance" });
  const S3 = "03 Alcance";
  s = nueva(S3, "La solución: ¿cómo funciona?", "Recorrido del flujo principal. Ahora el sitio parte en una página de inicio y el formulario está en /reservar. El paciente no necesita crear una cuenta. Todas las partes comparten una misma base de datos: una reserva aparece de inmediato en el panel.");
  const flujo = [["El paciente reserva", "Desde la página de inicio conoce la consulta y entra a la reserva: elige servicio, fecha y una hora libre, sin crear cuenta."], ["El sistema verifica", "Valida los datos y el RUT, y no permite que dos reservas ocupen la misma hora."], ["Llega el correo", "Confirmación automática con un enlace personal para cancelar sin llamar."], ["El odontólogo gestiona", "Revisa las reservas y administra servicios, horario e inventario desde el panel."]];
  flujo.forEach((f, i) => {
    const y = 1.3 + i * 1.4;
    num(s, 0.45, y + 0.05, i + 1, 0.5);
    if (i < 3) s.addShape(pres.ShapeType.line, { x: 0.7, y: y + 0.6, w: 0, h: 0.85, line: { color: C.accent6, width: 2 }, objectName: "Conector " + (i + 1) });
    txt(s, f[0], { x: 1.15, y: y + 0.05, w: 4.1, h: 0.38, fontSize: 17, bold: true, color: C.text2 });
    txt(s, f[1], { x: 1.15, y: y + 0.45, w: 4.1, h: 0.85, fontSize: 14 });
  });
  img(s, CAP("02_reserva_formulario.png"), 5.6, 1.25, 4.0, 5.6, "Captura del formulario de reserva", { borde: true });

  s = nueva(S3, "Alcance del proyecto", "Lo que comprende el sistema según el capítulo 2: cuatro módulos sobre una base de datos, más la capacitación del personal.");
  const mod = [
    [fa.FaGlobe, "Sitio web público y reservas", "Página de inicio con la consulta, sus servicios y el equipo. Calcula las horas libres, impide la doble reserva y permite cancelar con un enlace."],
    [fa.FaUserShield, "Panel de administración", "Acceso con usuario y contraseña. Gestiona el estado de las reservas, los servicios, el horario semanal y los días sin atención."],
    [fa.FaBoxes, "Gestión de inventario", "Registra insumos, entradas y salidas con su motivo y un historial. Alerta del stock bajo el mínimo y de los insumos por vencer."],
    [fa.FaEnvelope, "Notificaciones automáticas", "Envía un correo al paciente cuando su reserva se confirma y cuando se cancela, sin intervención manual."]
  ];
  for (let i = 0; i < mod.length; i++) {
    const x = 0.4 + (i % 2) * 4.7, y = 1.3 + Math.floor(i / 2) * 2.45;
    caja(s, x, y, 4.5, 2.25, C.background2, "Módulo " + mod[i][1]);
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.25, y: y + 0.22, w: 0.6, h: 0.6, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "Círculo " + mod[i][1] });
    s.addImage({ data: await icono(mod[i][0], "FFFFFF"), x: x + 0.39, y: y + 0.36, w: 0.32, h: 0.32, objectName: "Icono " + mod[i][1] });
    txt(s, mod[i][1], { x: x + 1.0, y: y + 0.25, w: 3.35, h: 0.55, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
    txt(s, mod[i][2], { x: x + 0.25, y: y + 0.95, w: 4.0, h: 1.25, fontSize: 13 });
  }
  caja(s, 0.4, 6.25, 9.2, 0.6, C.text2, "Capacitación");
  txt(s, "Incluye sesiones de capacitación con el personal de la consulta antes de la puesta en marcha.", { x: 0.65, y: 6.25, w: 8.8, h: 0.6, fontSize: 14, color: C.background1, valign: "middle" });

  // 04 LIMITACIONES Y NORMATIVA
  pres.addSection({ title: "Limitaciones y normativa" });
  const S4 = "04 Limitaciones y normativa";
  s = nueva(S4, "Limitaciones", "Límites declarados en el capítulo 2. Lo que queda fuera se registró en el Product Backlog para las versiones 1.1 y 2.0.");
  txt(s, "Fuera de esta versión", { x: 0.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 13, bold: true, color: C.accent5 });
  txt(s, "Cómo se aborda", { x: 4.9, y: 1.2, w: 4.7, h: 0.35, fontSize: 13, bold: true, color: C.accent5 });
  const lim = [["Pagos en línea", "El cobro sigue siendo presencial."], ["App móvil o versión para celular", "Se usa desde el navegador de un computador."], ["Fichas clínicas", "Solo se guardan datos de contacto y reservas."], ["Varios odontólogos y roles", "Una agenda y un solo perfil de administrador."], ["Reservas por teléfono", "La consulta las ingresa en el mismo formulario."], ["Descuento automático de stock", "Cada salida de insumos se registra a mano."], ["Recordatorios, WhatsApp y redes", "Solo correo de confirmación y de cancelación."]];
  lim.forEach((l, i) => {
    const y = 1.6 + i * 0.75;
    caja(s, 0.4, y, 4.2, 0.62, C.background1, "Fuera " + l[0], HEX.accent6);
    txt(s, l[0], { x: 0.6, y, w: 3.9, h: 0.62, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    txt(s, "›", { x: 4.62, y, w: 0.26, h: 0.62, fontSize: 22, bold: true, color: C.accent1, align: "center", valign: "middle" });
    caja(s, 4.9, y, 4.7, 0.62, C.background2, "Aborda " + l[0]);
    txt(s, l[1], { x: 5.1, y, w: 4.4, h: 0.62, fontSize: 14, valign: "middle" });
  });

  s = nueva(S4, "Normativa aplicable", "El sistema maneja datos personales y el tipo de servicio reservado es información relacionada con la salud. La Ley 21.719 entró en vigencia el 1 de diciembre de 2026: el aviso de privacidad (HU18) es requisito antes de recibir datos reales.");
  const ley = [["Ley 19.628 y Ley 21.719", "Protección de datos personales. La 21.719 rige desde el 1-12-2026 y trata los datos de salud como sensibles.", "Aviso de privacidad con aceptación obligatoria (HU18, pendiente) y minimización de datos."], ["Ley 20.584", "Derechos y deberes en la atención de salud.", "Las reservas solo se ven en el panel protegido."], ["Ley 21.459", "Delitos informáticos.", "Acceso al panel restringido y límite de intentos por IP."], ["Ley 17.336", "Propiedad intelectual.", "Código original; bibliotecas con licencias permisivas (MIT)."], ["ISO/IEC 27001", "Referencia de buenas prácticas de seguridad.", "bcrypt, sesión JWT de 8 horas, consultas parametrizadas y HTTPS en producción."]];
  const filas = [[{ text: "Norma", options: { bold: true, color: C.background1, fill: { color: C.text2 } } }, { text: "Qué regula", options: { bold: true, color: C.background1, fill: { color: C.text2 } } }, { text: "Cómo la considera el sistema", options: { bold: true, color: C.background1, fill: { color: C.text2 } } }]]
    .concat(ley.map((l, i) => l.map((c, j) => ({ text: c, options: { bold: j === 0, color: j === 0 ? C.accent1 : C.text1, fill: { color: i % 2 ? C.background2 : C.background1 } } }))));
  s.addTable(filas, { x: 0.4, y: 1.3, w: 9.2, colW: [2.1, 3.3, 3.8], fontFace: FONT, fontSize: 13, valign: "middle", margin: [4, 6, 4, 6], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: [0.42, 1.0, 0.75, 0.75, 0.75, 0.9], objectName: "Tabla de normativa" });

  // =====================================================================
  // 05 OBJETIVOS
  pres.addSection({ title: "Objetivos" });
  const S5 = "05 Objetivos";
  s = nueva(S5, "Objetivos", "Un objetivo general y cinco específicos, uno por componente del sistema. Cada objetivo específico tiene una métrica medible.");
  caja(s, 0.4, 1.25, 9.2, 1.75, C.text2, "Objetivo general");
  txt(s, [{ text: "Objetivo general", options: { bold: true, color: C.accent6, breakLine: true, fontSize: 14 } }, { text: "Desarrollar e implementar un sistema web que permita a los pacientes reservar horas en línea y que entregue al odontólogo una herramienta centralizada para administrar la agenda y el inventario, con el fin de aumentar la captación de nuevos pacientes y reducir los errores y el tiempo de la gestión manual." }], { x: 0.65, y: 1.38, w: 8.75, h: 1.5, fontSize: 14, color: C.background1, paraSpaceAfter: 4 });
  const oe = [["OE1", "Presencia digital", "Sitio web público con los servicios y la reserva en línea."], ["OE2", "Módulo de reservas", "Reserva autónoma con cálculo automático de la disponibilidad."], ["OE3", "Módulo de inventario", "Movimientos de insumos registrados, con alertas de stock y vencimiento."], ["OE4", "Notificaciones", "Correo de confirmación y de cancelación, con enlace para cancelar."], ["OE5", "Panel de administración", "Gestión de reservas, servicios y horario con acceso restringido."]];
  oe.forEach((o, i) => {
    const y = 3.2 + i * 0.73;
    caja(s, 0.4, y, 9.2, 0.62, C.background2, o[0]);
    chip(s, o[0], 0.55, y + 0.15, 0.7, "rojo", 0.32);
    txt(s, o[1], { x: 1.45, y, w: 2.5, h: 0.62, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    txt(s, o[2], { x: 4.0, y, w: 5.45, h: 0.62, fontSize: 13, valign: "middle" });
  });

  s = nueva(S5, "Métricas de los objetivos específicos", "Todas las métricas se miden durante el primer mes de funcionamiento, a partir de los registros que deja el propio sistema. La de OE5 requiere una planilla simple de tiempo.");
  const met = [["OE1", "Pacientes nuevos captados vía web", "0", "≥ 8 al mes desde el 2.º mes"], ["OE2", "Reservas hechas por los pacientes", "0 %", "≥ 80 % el primer mes"], ["OE3", "Movimientos de inventario digitales", "0 %", "100 % desde el primer mes"], ["OE4", "Reservas con su correo enviado", "0 %", "100 % sin intervención manual"], ["OE5", "Horas semanales administrativas", "2 h", "≤ 1 h al final del primer mes"]];
  const hdr = ["Objetivo", "Indicador", "Base", "Meta"].map(t => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } }));
  s.addTable([hdr].concat(met.map((m, i) => m.map((c, j) => ({ text: c, options: { bold: j === 0 || j === 3, color: j === 0 ? C.accent1 : (j === 3 ? C.text2 : C.text1), align: j === 2 ? "center" : "left", fill: { color: i % 2 ? C.background2 : C.background1 } } })))),
    { x: 0.4, y: 1.3, w: 9.2, colW: [1.2, 3.9, 0.9, 3.2], fontFace: FONT, fontSize: 15, valign: "middle", margin: [4, 8, 4, 8], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: [0.5, 0.8, 0.8, 0.8, 0.8, 0.8], objectName: "Tabla de métricas" });
  txt(s, "Fuentes: tabla de pacientes y de reservas, historial de movimientos de stock, bandeja de enviados de Gmail y registro de tiempo del odontólogo.", { x: 0.4, y: 6.2, w: 9.2, h: 0.6, fontSize: 12, italic: true, color: C.accent5 });

  s = nueva(S5, "Objetivos: ¿dónde estamos?", "Hay que distinguir dos niveles: construir cada componente, que depende del desarrollo, y cumplir su métrica, que depende del uso real. Los cinco componentes están construidos; ninguna métrica se ha podido medir porque el sistema aún no está publicado.");
  txt(s, "Objetivo específico", { x: 0.4, y: 1.2, w: 3.5, h: 0.3, fontSize: 12, bold: true, color: C.accent5 });
  txt(s, "Desarrollo", { x: 4.05, y: 1.2, w: 1.7, h: 0.3, fontSize: 12, bold: true, color: C.accent5, align: "center" });
  txt(s, "Métrica", { x: 5.95, y: 1.2, w: 3.6, h: 0.3, fontSize: 12, bold: true, color: C.accent5 });
  const est = [["OE1 – Presencia digital", "≥ 8 pacientes nuevos al mes"], ["OE2 – Módulo de reservas", "≥ 80 % de reservas autónomas"], ["OE3 – Módulo de inventario", "100 % de movimientos digitales"], ["OE4 – Notificaciones", "100 % de reservas con su correo"], ["OE5 – Panel de administración", "De 2 h a 1 h semanal o menos"]];
  est.forEach((e, i) => {
    const y = 1.55 + i * 0.8;
    caja(s, 0.4, y, 9.2, 0.68, i % 2 ? C.background1 : C.background2, "Estado " + e[0], i % 2 ? HEX.lt2 : undefined);
    txt(s, e[0], { x: 0.6, y, w: 3.4, h: 0.68, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    chip(s, "Implementado", 4.1, y + 0.18, 1.6, "ok", 0.33);
    chip(s, "Pendiente", 5.95, y + 0.18, 1.2, "pend", 0.33);
    txt(s, e[1], { x: 7.3, y, w: 2.25, h: 0.68, fontSize: 13, valign: "middle" });
  });
  caja(s, 0.4, 5.75, 9.2, 1.05, C.text2, "Por qué están pendientes");
  txt(s, [{ text: "¿Por qué pendientes? ", options: { bold: true, color: C.accent6 } }, { text: "Las métricas requieren un mes de uso con pacientes reales, y la publicación del sistema aún no se realiza (riesgo R5)." }], { x: 0.65, y: 5.75, w: 8.75, h: 1.05, fontSize: 15, color: C.background1, valign: "middle" });

  // =====================================================================
  // 06 GESTIÓN DEL PROYECTO
  pres.addSection({ title: "Gestión del proyecto" });
  const S6 = "06 Gestión del proyecto";
  s = nueva(S6, "Metodología: modelo incremental", "Se compararon Cascada, Modelo en V, Scrum e Incremental. Se eligió el incremental por tres razones: los módulos dependen del núcleo de reservas; los requisitos cambiaron (MongoDB a PostgreSQL); y Scrum no tiene sentido con un solo desarrollador.");
  const crit = ["Adecuación a un solo desarrollador", "Producto utilizable antes del final", "Costo de un cambio"];
  const metod = [["Cascada", "Media", "No", "Alto"], ["Modelo en V", "Media", "No", "Alto"], ["Scrum", "Baja", "Sí, por sprint", "Medio"], ["Incremental", "Alta", "Sí, desde el 1.er incremento", "Medio"]];
  const th = [{ text: "Criterio", options: { bold: true, color: C.background1, fill: { color: C.text2 } } }].concat(metod.map(m => ({ text: m[0], options: { bold: true, align: "center", color: C.background1, fill: { color: m[0] === "Incremental" ? C.accent1 : C.text2 } } })));
  const tb = crit.map((c, r) => [{ text: c, options: { bold: true, color: C.text2 } }].concat(metod.map(m => ({ text: m[r + 1], options: { align: "center", bold: m[0] === "Incremental", color: m[0] === "Incremental" ? C.accent1 : C.text1, fill: { color: m[0] === "Incremental" ? C.accent6 : C.background1 } } }))));
  s.addTable([th].concat(tb), { x: 0.4, y: 1.3, w: 9.2, colW: [2.6, 1.5, 1.5, 1.6, 2.0], fontFace: FONT, fontSize: 13, valign: "middle", margin: [4, 6, 4, 6], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: [0.45, 0.6, 0.6, 0.6], objectName: "Matriz comparativa de metodologías" });
  const raz = [["Dependencia natural", "El inventario y los correos se apoyan en la base y el backend de las reservas."], ["Requisitos que cambian", "El cambio de MongoDB a PostgreSQL solo afectó a incrementos aún no construidos."], ["Un solo desarrollador", "Scrum exigiría asumir tres roles y ceremonias pensadas para equipos."]];
  raz.forEach((r, i) => {
    const x = 0.4 + i * 3.1;
    caja(s, x, 4.0, 2.9, 2.8, C.background2, "Razón " + (i + 1));
    num(s, x + 0.2, 4.2, i + 1);
    txt(s, r[0], { x: x + 0.75, y: 4.2, w: 2.0, h: 0.6, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    txt(s, r[1], { x: x + 0.2, y: 4.95, w: 2.5, h: 1.7, fontSize: 14 });
  });

  s = nueva(S6, "Ejecución por incrementos", "Los cuatro incrementos se completaron en el orden planificado, y cada uno se mostró funcionando al Dr. García. La puesta en marcha es la etapa más atrasada: es el riesgo R5 materializado.");
  const inc = [["1", "Sitio público y reservas", "Semanas 4 a 7", "HU01–HU04"], ["2", "Panel de administración", "Semanas 7 y 8", "HU05–HU10"], ["3", "Inventario", "Semanas 8 y 9", "HU11–HU14"], ["4", "Notificaciones", "Semanas 10 y 11", "HU15–HU17"]];
  inc.forEach((c, i) => {
    const x = 0.4 + i * 2.33;
    caja(s, x, 1.3, 2.13, 2.45, i % 2 ? C.text2 : C.accent1, "Incremento " + c[0]);
    txt(s, "Incremento " + c[0], { x: x + 0.15, y: 1.42, w: 1.85, h: 0.3, fontSize: 12, color: C.accent6 });
    txt(s, c[1], { x: x + 0.15, y: 1.75, w: 1.85, h: 0.8, fontSize: 16, bold: true, color: C.background1 });
    txt(s, c[2] + "\n" + c[3], { x: x + 0.15, y: 2.6, w: 1.85, h: 0.6, fontSize: 12, color: C.background1 });
    chip(s, "Completado", x + 0.15, 3.3, 1.5, "ok", 0.3);
  });
  txt(s, "Hitos del cronograma", { x: 0.4, y: 4.0, w: 5, h: 0.35, fontSize: 16, bold: true, color: C.text2 });
  const hit = [["Reserva en línea operativa", "Semana 7", "Cumplido", "ok"], ["Sistema completo (31 pruebas aprobadas)", "Semana 11", "Cumplido", "ok"], ["Puesta en marcha: hosting, HTTPS, HU18 y HU19", "Semana 12", "Pendiente", "pend"], ["Medición de métricas", "Semana 16", "Pendiente", "pend"]];
  hit.forEach((h, i) => {
    const y = 4.45 + i * 0.6;
    caja(s, 0.4, y, 9.2, 0.52, i % 2 ? C.background1 : C.background2, "Hito " + (i + 1));
    txt(s, h[0], { x: 0.6, y, w: 5.6, h: 0.52, fontSize: 14, color: C.text2, valign: "middle" });
    txt(s, h[1], { x: 6.3, y, w: 1.4, h: 0.52, fontSize: 14, color: C.accent5, valign: "middle" });
    chip(s, h[2], 7.9, y + 0.1, 1.5, h[3], 0.32);
  });

  s = nueva(S6, "Carta Gantt", "12 semanas de desarrollo y 4 de funcionamiento para medir las métricas. El informe se elaboró en paralelo desde la semana 9.");
  img(s, I("cronograma.png"), 0.3, 1.15, 9.4, 5.8, "Carta Gantt del proyecto");

  s = nueva(S6, "Plan de riesgos", "Nueve riesgos evaluados de 1 a 3 en probabilidad e impacto. El R5, retraso en la publicación, se materializó: por eso las métricas siguen pendientes. El R2, incumplir la normativa de protección de datos, tiene el nivel más alto (9) y se relaciona con el aviso de privacidad pendiente (HU18).");
  const niv = (p, i) => p * i >= 6 ? HEX.accent1 : p * i >= 3 ? HEX.accent4 : HEX.accent3;
  const rie = { "3,3": "R2", "2,3": "R1 R3 R5", "1,3": "R4", "2,2": "R6 R7", "2,1": "R8 R9" };
  txt(s, "Probabilidad", { x: -0.25, y: 3.35, w: 1.6, h: 0.3, fontSize: 12, bold: true, color: C.accent5, rotate: 270, align: "center" });
  for (let p = 3; p >= 1; p--) for (let im = 1; im <= 3; im++) {
    const x = 1.35 + (im - 1) * 1.4, y = 1.35 + (3 - p) * 1.4;
    s.addShape(pres.ShapeType.rect, { x, y, w: 1.32, h: 1.32, fill: { color: niv(p, im), transparency: 15 }, line: { color: "FFFFFF", width: 2 }, objectName: `Celda P${p} I${im}` });
    const r = rie[p + "," + im];
    if (r) txt(s, r, { x, y, w: 1.32, h: 1.32, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
    if (im === 1) txt(s, String(p), { x: 1.0, y, w: 0.3, h: 1.32, fontSize: 13, bold: true, color: C.accent5, align: "center", valign: "middle" });
    if (p === 1) txt(s, String(im), { x, y: 5.6, w: 1.32, h: 0.3, fontSize: 13, bold: true, color: C.accent5, align: "center" });
  }
  txt(s, "Impacto", { x: 1.35, y: 5.9, w: 4.1, h: 0.3, fontSize: 12, bold: true, color: C.accent5, align: "center" });
  const rl = [["R1", "Pérdida de datos en producción"], ["R2", "Incumplir la protección de datos"], ["R3", "Pérdida del código fuente"], ["R4", "Acceso no autorizado al panel"], ["R5", "Retraso en la publicación"], ["R6", "Retrasos por carga académica"], ["R7", "Baja adopción por la consulta"], ["R8", "Falla en el envío de correos"], ["R9", "Cambios de alcance del cliente"]];
  rl.forEach((r, i) => {
    const y = 1.35 + i * 0.47;
    txt(s, r[0], { x: 5.85, y, w: 0.5, h: 0.4, fontSize: 13, bold: true, color: r[0] === "R5" ? C.accent1 : C.text2, valign: "middle" });
    txt(s, r[1] + (r[0] === "R5" ? " · ocurrió" : ""), { x: 6.35, y, w: 3.3, h: 0.4, fontSize: 13, bold: r[0] === "R5", color: r[0] === "R5" ? C.accent1 : C.text1, valign: "middle" });
  });
  txt(s, "Nivel = probabilidad × impacto: 1–2 bajo · 3–4 medio · 6–9 alto", { x: 5.85, y: 5.75, w: 3.8, h: 0.5, fontSize: 11, italic: true, color: C.accent5 });

  s = nueva(S6, "Gestión de cambios", "Cinco cambios, todos con análisis de impacto. La HU20, que el C-02 dejó para la Versión 1.1, ya tiene una primera versión: la página de inicio. Las dos correcciones se implementaron con su prueba automatizada. Ninguno detuvo el proyecto.");
  const cam = [["C-01", "Técnico", "MongoDB → PostgreSQL", "Los datos de pacientes, reservas e inventario son relacionales."], ["C-02", "Alcance", "Página del doctor y aviso al odontólogo → V1.1", "Acordado con el Dr. García; OE1 y OE4 redefinidos."], ["C-03", "Corrección", "No bloquear un día con reservas activas", "Hallado al revisar CU07; prueba PI-07."], ["C-04", "Corrección", "Eliminar un material conserva su historial", "Hallado al revisar CU08; migración y prueba PI-14."], ["C-05", "Alcance", "Mejorar el diseño visual", "Pedido en la prueba de aceptación; registrado como HU26 (V1.1)."]];
  cam.forEach((c, i) => {
    const y = 1.3 + i * 1.1;
    caja(s, 0.4, y, 9.2, 0.95, i % 2 ? C.background1 : C.background2, c[0], i % 2 ? HEX.lt2 : undefined);
    txt(s, c[0], { x: 0.6, y, w: 0.8, h: 0.95, fontSize: 16, bold: true, color: C.accent1, valign: "middle" });
    chip(s, c[1], 1.45, y + 0.32, 1.2, c[1] === "Corrección" ? "pend" : (c[1] === "Alcance" ? "rojo" : "fut"), 0.3);
    txt(s, c[2], { x: 2.85, y: y + 0.1, w: 6.6, h: 0.38, fontSize: 15, bold: true, color: C.text2 });
    txt(s, c[3], { x: 2.85, y: y + 0.5, w: 6.6, h: 0.38, fontSize: 13 });
  });

  // =====================================================================
  // 07 HERRAMIENTAS
  pres.addSection({ title: "Herramientas de desarrollo" });
  s = nueva("07 Herramientas de desarrollo", "Herramientas", "Tecnologías de código abierto y un mismo lenguaje, JavaScript, en el frontend y en el backend: simplifica el trabajo de un único desarrollador.");
  const her = [
    [si.SiReact, "React 19.3", "Interfaz"], [si.SiReactrouter, "React Router 6.30", "Navegación"], [si.SiCreatereactapp, "Create React App 5.0", "Base del frontend"], [si.SiNodedotjs, "Node.js 18.19", "Entorno de ejecución"],
    [si.SiExpress, "Express 5.3", "API REST"], [si.SiZod, "Zod 3.25", "Validación"], [si.SiJsonwebtokens, "bcrypt.js · JWT", "Seguridad del panel"], [si.SiPostgresql, "PostgreSQL 19", "Base de datos"],
    [fa.FaDatabase, "pg · pgAdmin 4", "Acceso y revisión de datos"], [si.SiGmail, "Nodemailer + Gmail", "Correos"], [si.SiJest, "Jest + Testing Library", "Pruebas del frontend"], [fa.FaVial, "node:test + Supertest", "Pruebas del backend"],
    [vsc.VscVscode, "Visual Studio Code", "Editor"], [si.SiUbuntu, "Ubuntu (Linux)", "Sistema operativo"], [si.SiNpm, "npm", "Dependencias y scripts"], [si.SiNodemon, "Nodemon", "Reinicio automático"]
  ];
  for (let i = 0; i < her.length; i++) {
    const x = 0.4 + (i % 4) * 2.33, y = 1.25 + Math.floor(i / 4) * 1.42;
    caja(s, x, y, 2.18, 1.3, C.background2, "Herramienta " + her[i][1]);
    s.addImage({ data: await icono(her[i][0], HEX.dk2), x: x + 0.15, y: y + 0.18, w: 0.45, h: 0.45, objectName: "Logo " + her[i][1] });
    txt(s, her[i][1], { x: x + 0.15, y: y + 0.68, w: 1.95, h: 0.32, fontSize: 12, bold: true, color: C.text2 });
    txt(s, her[i][2], { x: x + 0.15, y: y + 0.97, w: 1.95, h: 0.28, fontSize: 11, color: C.accent5 });
  }

  // =====================================================================
  // 08 REQUERIMIENTOS
  pres.addSection({ title: "Ingeniería de requerimientos" });
  const S8 = "08 Ingeniería de requerimientos";
  s = nueva(S8, "Historias de usuario", "26 historias en el Product Backlog: las 17 comprometidas para los incrementos están implementadas; las 2 de la puesta en marcha, pendientes; el resto, propuestas para las versiones 1.1 y 2.0. Novedad posterior a la memoria: la HU20, página con información de la consulta y del doctor, ya tiene una primera versión; faltan la dirección y el horario.");
  const hp = [["HU01", "Ver los servicios", "ok"], ["HU02", "Elegir servicio, fecha y hora", "ok"], ["HU03", "Datos con RUT validado", "ok"], ["HU04", "Ver solo horas libres", "ok"], ["HU15", "Correo de confirmación", "ok"], ["HU16", "Cancelar desde el enlace", "ok"], ["HU17", "Correo de cancelación", "ok"], ["HU18", "Aviso de privacidad", "pend"], ["HU20", "Página de inicio (en avance)", "av"]];
  const ho = [["HU05", "Iniciar sesión", "ok"], ["HU06", "Ver reservas con filtros", "ok"], ["HU07", "Cambiar estado de reserva", "ok"], ["HU08", "Administrar servicios", "ok"], ["HU09", "Horario semanal", "ok"], ["HU10", "Bloquear días", "ok"], ["HU11", "Registrar materiales", "ok"], ["HU12", "Ajustar stock con historial", "ok"], ["HU13", "Alertas de stock", "ok"], ["HU14", "Buscar y filtrar materiales", "ok"], ["HU19", "Respaldo semanal", "pend"]];
  const col = (lista, x, titulo) => {
    txt(s, titulo, { x, y: 1.2, w: 3.1, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
    lista.forEach((h, i) => {
      const y = 1.6 + i * 0.47, f = h[2] === "ok" ? C.text2 : (h[2] === "av" ? C.accent3 : C.accent4);
      caja(s, x, y, 3.1, 0.4, f, h[0]);
      txt(s, [{ text: h[0] + "  ", options: { bold: true, color: C.accent6 } }, { text: h[1] }], { x: x + 0.12, y, w: 2.9, h: 0.4, fontSize: 12, color: C.background1, valign: "middle" });
    });
  };
  col(hp, 0.4, "Paciente"); col(ho, 3.65, "Odontólogo");
  const res = [["17", "implementadas", C.text2], ["1", "en avance (HU20, V1.1)", C.accent3], ["2", "pendientes (puesta en marcha)", C.accent4], ["2", "propuestas para V1.1", C.accent5], ["4", "fuera de alcance (V2.0)", C.accent5]];
  res.forEach((r, i) => {
    const y = 1.6 + i * 1.02;
    txt(s, r[0], { x: 7.05, y, w: 1.0, h: 0.7, fontSize: 40, bold: true, color: r[2], fontFace: "Arial" });
    txt(s, r[1], { x: 7.95, y: y + 0.12, w: 1.7, h: 0.6, fontSize: 13, color: C.text1, valign: "middle" });
  });

  s = nueva(S8, "Visual Story Mapping", "Las historias ordenadas según el recorrido del usuario y agrupadas por entrega.");
  img(s, I("story_mapping.png"), 0.3, 1.15, 9.4, 5.85, "Visual Story Mapping");

  s = nueva(S8, "Product Roadmap", "La versión 1.0 es lo construido. La puesta en marcha está pendiente y las versiones 1.1 y 2.0 recogen las mejoras propuestas.");
  img(s, I("roadmap.png"), 0.3, 1.15, 9.4, 5.85, "Product Roadmap");

  // =====================================================================
  // 09 DISEÑO ARQUITECTÓNICO
  pres.addSection({ title: "Diseño arquitectónico" });
  const S9 = "09 Diseño arquitectónico";
  s = nueva(S9, "Arquitectura cliente-servidor en tres capas", "Cada capa se comunica solo con la contigua. La interfaz nunca accede a la base de datos: todo pasa por la API, que valida antes de consultar o modificar.");
  img(s, I("arquitectura.png"), 0.3, 1.15, 9.4, 4.6, "Diagrama de arquitectura");
  [["Presentación", "React: sitio público y panel"], ["Lógica de negocio", "Node.js + Express: API REST"], ["Datos", "PostgreSQL: 8 tablas"]].forEach((c, i) => {
    const x = 0.4 + i * 3.1;
    caja(s, x, 5.95, 2.9, 0.9, C.background2, "Capa " + c[0]);
    txt(s, [{ text: c[0], options: { bold: true, color: C.accent1, breakLine: true } }, { text: c[1] }], { x: x + 0.2, y: 6.0, w: 2.6, h: 0.8, fontSize: 13, valign: "middle" });
  });

  s = nueva(S9, "4+1 · Vista de escenarios: casos de uso", "Diez casos de uso y tres actores: paciente, odontólogo y servicio de correo. Es la vista que une a las otras cuatro.");
  img(s, I("casos_de_uso.png"), 0.3, 1.15, 9.4, 5.85, "Diagrama de casos de uso");

  s = nueva(S9, "4+1 · Vista lógica: modelo de datos", "Ocho tablas en tres grupos: agenda, inventario y seguridad. Las reglas del negocio también se protegen en la base, por ejemplo el índice único de fecha y hora para reservas activas.");
  img(s, I("modelo_datos.png"), 0.3, 1.15, 9.4, 5.85, "Modelo de datos");

  s = nueva(S9, "4+1 · Vista de procesos: CU02 Reservar hora", "Flujo central. La API calcula los bloques libres. Al confirmar, valida los datos y, dentro de una transacción, vuelve a verificar que el bloque siga libre. Así dos pacientes no pueden tomar la misma hora al mismo tiempo. Los otros cuatro diagramas están en el anexo.");
  img(s, I("secuencia_cu02.png"), 0.3, 1.15, 6.3, 5.85, "Diagrama de secuencia CU02", { left: true });
  caja(s, 6.85, 1.3, 2.75, 5.5, C.background2, "Resumen CU02");
  txt(s, bullets(["La API combina horario semanal, días bloqueados y reservas existentes.", "Valida los datos del paciente, incluido el RUT.", "Vuelve a verificar el bloque dentro de una transacción.", "Envía el correo de confirmación."]), { x: 7.05, y: 1.5, w: 2.4, h: 5.1, fontSize: 14, paraSpaceAfter: 10 });

  s = nueva(S9, "4+1 · Vista de desarrollo", "Dos proyectos independientes. En el backend, rutas, middleware, validación, servicios, utilidades y acceso a datos. Esta separación permitió probar las funciones puras con pruebas unitarias y las rutas con pruebas de integración.");
  img(s, I("vista_desarrollo.png"), 0.3, 1.15, 9.4, 5.85, "Vista de desarrollo");

  s = nueva(S9, "4+1 · Vista física: despliegue propuesto", "Propuesta para la puesta en marcha: servidor de aplicación con Nginx y HTTPS, y servidor de base de datos separado. Detrás de Nginx hay que activar trust proxy para que el límite por IP funcione. El hosting aún no está definido.");
  img(s, I("vista_fisica.png"), 0.3, 1.15, 9.4, 5.85, "Vista física");

  s = nueva(S9, "Decisiones de diseño", "Las decisiones que protegen los datos del sistema: la base de datos impide la doble reserva y el stock negativo aunque falle la aplicación, y un fallo de Gmail no impide reservar.");
  const dec = [["Una hora, una reserva", "Índice único de fecha y hora para reservas activas, y nueva verificación dentro de la transacción."], ["Ningún cambio de stock sin historial", "El ajuste y su movimiento se guardan juntos; el stock nunca queda negativo."], ["El correo no bloquea la reserva", "Si Gmail falla, la reserva queda registrada y el error, en el registro del servidor."], ["Panel protegido", "Contraseña con bcrypt, sesión JWT de 8 horas y límite de intentos por IP."]];
  dec.forEach((d, i) => {
    const x = 0.4 + (i % 2) * 4.7, y = 1.3 + Math.floor(i / 2) * 2.2;
    caja(s, x, y, 4.5, 2.0, C.background2, "Decisión " + (i + 1));
    num(s, x + 0.25, y + 0.25, i + 1, 0.5);
    txt(s, d[0], { x: x + 0.95, y: y + 0.25, w: 3.4, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    txt(s, d[1], { x: x + 0.25, y: y + 0.9, w: 4.0, h: 1.0, fontSize: 14 });
  });
  caja(s, 0.4, 5.75, 9.2, 1.05, C.text2, "Validación en dos niveles");
  txt(s, [{ text: "Validación en dos niveles: ", options: { bold: true, color: C.accent6 } }, { text: "el formulario impide enviar datos incompletos, y el servidor vuelve a validar todo con Zod, incluido el dígito verificador del RUT." }], { x: 0.65, y: 5.75, w: 8.75, h: 1.05, fontSize: 15, color: C.background1, valign: "middle" });

  // =====================================================================
  // 10 DEMO
  pres.addSection({ title: "Demo del aplicativo" });
  s = pres.addSlide({ masterName: "LIBRE", sectionTitle: "Demo del aplicativo" });
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 10, h: 7.5, fill: { color: HEX.dk2 }, line: { color: HEX.dk2 }, objectName: "Fondo" });
  s.addImage({ path: A("foto_unab.jpg"), x: 0, y: 1.55, w: 10, h: 4.41, transparency: 35, objectName: "Fotografía UNAB tenue" });
  s.addImage({ path: A("logo_unab_blanco.png"), x: 0.5, y: 0.35, w: 0.9, h: 0.84, objectName: "Logo UNAB" });
  txt(s, "10", { x: 0.5, y: 2.3, w: 9, h: 0.8, fontSize: 40, bold: true, color: C.accent6, fontFace: "Arial", align: "center" });
  txt(s, "DEMO DEL APLICATIVO", { x: 0.5, y: 3.1, w: 9, h: 1.0, fontSize: 40, bold: true, color: C.background1, fontFace: "Arial", align: "center" });
  txt(s, "Sitio público de reservas y panel de administración", { x: 0.5, y: 4.15, w: 9, h: 0.5, fontSize: 20, color: C.background1, align: "center" });
  s.addNotes("Demostración en vivo. Si no hay conexión, usar las capturas de las láminas siguientes. Las capturas se tomaron con datos de prueba, sin datos reales de pacientes.");

  const S10 = "10 Demo del aplicativo";
  // v2: página de inicio (posterior a la memoria; HU20 en avance)
  s = nueva(S10, "Página de inicio", "Nuevo desde la memoria: el sitio parte en una página de inicio con quiénes somos, los servicios que vienen de la base de datos, el equipo y un llamado a reservar. Corresponde a una primera versión de la HU20, que la memoria proponía para la Versión 1.1. La dirección, el teléfono y el horario aún no se cargan, por eso no aparecen.");
  {
    const rs = [["12_inicio_superior.png", "Presentación y quiénes somos"], ["13_inicio_inferior.png", "Servicios, equipo y contacto"]].map((c, k) => [c, img(s, CAP(c[0]), 0.4 + k * 4.7, 1.3, 4.5, 3.9, "Captura: " + c[1], { borde: true, top: true })]);
    const yc = Math.max(...rs.map(([, r]) => r.y + r.h)) + 0.15;
    rs.forEach(([c], k) => txt(s, c[1], { x: 0.4 + k * 4.7, y: yc, w: 4.5, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: "center" }));
    caja(s, 0.4, 5.95, 9.2, 0.9, C.background2, "Nota página de inicio");
    chip(s, "Nuevo", 0.6, 6.25, 0.9, "av", 0.3);
    txt(s, "Primera versión de la HU20 (propuesta en la memoria para la Versión 1.1). Falta cargar la dirección, el teléfono y el horario.", { x: 1.7, y: 5.95, w: 7.75, h: 0.9, fontSize: 13, valign: "middle" });
  }

  s = nueva(S10, "Reserva en línea", "El paciente completa sus datos, elige servicio, fecha y una hora libre, y recibe la confirmación con el enlace para cancelar.");
  img(s, CAP("02_reserva_formulario.png"), 0.4, 1.25, 4.4, 5.25, "Captura: formulario de reserva", { borde: true });
  img(s, CAP("03_reserva_confirmada.png"), 5.2, 1.25, 4.4, 2.9, "Captura: reserva confirmada", { borde: true });
  txt(s, "1. Datos, servicio, fecha y hora", { x: 0.4, y: 6.6, w: 4.4, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: "center" });
  txt(s, "2. Confirmación con enlace para cancelar", { x: 5.2, y: 4.3, w: 4.4, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: "center" });
  caja(s, 5.2, 4.95, 4.4, 1.55, C.background2, "Nota demo reserva");
  txt(s, "Solo se ofrecen horas libres dentro del horario configurado. Si otra persona toma la misma hora, el sistema avisa: «Ese horario ya no está disponible».", { x: 5.4, y: 5.05, w: 4.0, h: 1.35, fontSize: 13, valign: "middle" });

  const par = (titulo, notas, a, b) => {
    const sl = nueva(S10, titulo, notas);
    const rs = [a, b].map((c, k) => img(sl, CAP(c[0]), 0.4 + k * 4.7, 1.4, 4.5, 4.6, "Captura: " + c[1], { borde: true, top: true }));
    const yc = Math.max(...rs.map(r => r.y + r.h)) + 0.2;
    [a, b].forEach((c, k) => txt(sl, c[1], { x: 0.4 + k * 4.7, y: yc, w: 4.5, h: 0.4, fontSize: 14, bold: true, color: C.text2, align: "center" }));
  };
  par("Cancelación y acceso al panel", "El paciente cancela desde el enlace de su correo, sin llamar. El odontólogo entra al panel con usuario y contraseña.", ["04_cancelar_reserva.png", "Cancelar desde el enlace del correo"], ["06_admin_login.png", "Inicio de sesión del odontólogo"]);
  par("Gestión de reservas y servicios", "Las reservas se filtran por fecha y estado, y se cambia su estado. Los servicios se crean, editan y desactivan.", ["07_admin_reservas.png", "Reservas con filtros y estados"], ["08_admin_servicios.png", "Servicios de la consulta"]);
  par("Horario e inventario", "El horario semanal define las horas que ofrece el sitio. El inventario destaca en rojo el stock bajo y en amarillo lo que vence en 30 días o menos.", ["09_admin_horario.png", "Horario semanal y días sin atención"], ["10_admin_inventario.png", "Inventario con alertas"]);

  // =====================================================================
  // 11 PRUEBAS Y RESULTADOS
  pres.addSection({ title: "Pruebas y resultados" });
  const S11 = "11 Pruebas y resultados";
  s = nueva(S11, "Pruebas", "33 pruebas automatizadas en cuatro archivos, ejecutadas el 5 de diciembre de 2026 sin errores: 25 del backend y 8 del frontend. La memoria registra 31 al 22 de noviembre; después se agregaron dos pruebas de interfaz: el ajuste de stock con los botones + y − y la página de inicio. Las de integración usan una base de datos exclusiva para pruebas.");
  s.addChart(pres.ChartType.bar, [{ name: "Pruebas", labels: ["rut.test.js", "disponibilidad.test.js", "api.test.js", "App.test.js"], values: [4, 5, 16, 8] }], {
    x: 0.4, y: 1.25, w: 5.4, h: 4.6, barDir: "bar", chartColors: [HEX.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: HEX.dk1, dataLabelFontSize: 13, dataLabelFontFace: "+mn-lt",
    catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 12, catAxisLabelFontFace: "+mn-lt", valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false,
    showTitle: true, title: "Pruebas automatizadas por archivo", titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: "+mn-lt", catAxisOrientation: "maxMin", barGapWidthPct: 60, objectName: "Gráfico de pruebas por archivo"
  });
  txt(s, "Ejecución del 05-12-2026. La memoria registra 31 (22-11-2026); luego se sumaron 2 pruebas de interfaz.", { x: 0.4, y: 5.95, w: 5.4, h: 0.6, fontSize: 12, italic: true, color: C.accent5 });
  const resu = [["33 / 33", "pruebas automatizadas aprobadas", C.accent3], ["9 / 9", "casos de prueba manuales aprobados", C.accent3], ["Aceptado", "con observaciones por el Dr. García", C.accent4], ["Pendiente", "prueba de usabilidad con usuarios", C.accent5]];
  resu.forEach((r, i) => {
    const y = 1.25 + i * 1.4;
    caja(s, 6.1, y, 3.5, 1.25, r[2], "Resultado " + r[0]);
    txt(s, r[0], { x: 6.3, y: y + 0.1, w: 3.1, h: 0.6, fontSize: 26, bold: true, color: C.background1, fontFace: "Arial" });
    txt(s, r[1], { x: 6.3, y: y + 0.7, w: 3.1, h: 0.45, fontSize: 13, color: C.background1 });
  });

  s = nueva(S11, "Prueba de aceptación", "Semana del 15 de noviembre de 2026. El Dr. García hizo sus tareas habituales. Necesitó una explicación previa, lo que confirma la importancia de la capacitación. El sistema se aceptó con observaciones.");
  caja(s, 0.4, 1.3, 4.4, 5.5, C.background2, "Tareas realizadas");
  txt(s, "Tareas que realizó el odontólogo", { x: 0.65, y: 1.5, w: 4.0, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  txt(s, bullets(["Revisar las reservas y cambiar su estado.", "Modificar el horario de atención.", "Registrar el uso de insumos en el inventario."]), { x: 0.65, y: 2.05, w: 3.95, h: 2.0, fontSize: 15, paraSpaceAfter: 10 });
  txt(s, "Necesitó una explicación previa del panel: la capacitación de la puesta en marcha es necesaria.", { x: 0.65, y: 4.6, w: 3.95, h: 1.9, fontSize: 14, italic: true, color: C.accent5 });
  const obs = [["«Cómodo de usar»", "Valoración general del sistema.", C.accent3], ["«El diseño es muy simple»", "Se registró como cambio C-05 y como HU26 para la versión 1.1.", C.accent4], ["«Intentaré dejar el cuaderno»", "El abandono efectivo del cuaderno se evaluará en el primer mes, con la métrica de OE3.", C.accent1]];
  obs.forEach((o, i) => {
    const y = 1.3 + i * 1.62;
    caja(s, 5.1, y, 4.5, 1.45, C.background1, "Observación " + (i + 1), HEX.lt2);
    s.addShape(pres.ShapeType.ellipse, { x: 5.3, y: y + 0.22, w: 0.32, h: 0.32, fill: { color: o[2] }, line: { color: o[2] }, objectName: "Marca observación " + (i + 1) });
    txt(s, o[0], { x: 5.75, y: y + 0.15, w: 3.7, h: 0.45, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    txt(s, o[1], { x: 5.75, y: y + 0.62, w: 3.7, h: 0.75, fontSize: 13 });
  });

  // =====================================================================
  // 12 CONCLUSIONES
  pres.addSection({ title: "Conclusiones y recomendaciones" });
  const S12 = "12 Conclusiones y recomendaciones";
  s = nueva(S12, "Conclusiones", "Cerrar volviendo al problema: una consulta que dependía del boca a boca y de cuadernos ya tiene un sistema construido y probado. Lo que falta es publicarlo y comprobar su adopción con el uso real.");
  const con = [["Un solo desarrollador puede hacerlo", "Se construyó un sistema que reemplaza los cuadernos y da a la consulta un canal digital propio."], ["Construido y verificado", "17 historias de usuario, 33 pruebas automatizadas y 9 casos manuales aprobados."], ["Construir no basta", "La adopción depende de la capacitación y del diseño, como mostró la prueba de aceptación."], ["Los cambios se gestionaron con orden", "Cinco cambios analizados y resueltos o registrados; ninguno detuvo el proyecto."]];
  con.forEach((c, i) => {
    const y = 1.3 + i * 1.22;
    num(s, 0.45, y + 0.15, i + 1, 0.55);
    txt(s, c[0], { x: 1.2, y: y + 0.05, w: 8.4, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
    txt(s, c[1], { x: 1.2, y: y + 0.48, w: 8.4, h: 0.6, fontSize: 14 });
  });
  caja(s, 0.4, 6.15, 9.2, 0.7, C.accent1, "Pendiente principal");
  txt(s, "Pendiente: publicar el sistema y medir las métricas durante su primer mes de funcionamiento.", { x: 0.65, y: 6.15, w: 8.75, h: 0.7, fontSize: 15, bold: true, color: C.background1, valign: "middle" });

  s = nueva(S12, "Lecciones aprendidas", "Tres aprendizajes que aplicaría en un próximo proyecto.");
  const lec = [[fa.FaCalendarCheck, "Registrar el avance cada semana", "Sin fechas reales no se pudo comparar con precisión lo ejecutado con la Carta Gantt."], [fa.FaCodeBranch, "Usar control de versiones desde el inicio", "Protege el trabajo (riesgo R3) y deja un historial con fechas como evidencia del avance."], [fa.FaServer, "Definir la infraestructura temprano", "La publicación quedó para el final y hoy es la principal tarea pendiente."]];
  for (let i = 0; i < lec.length; i++) {
    const x = 0.4 + i * 3.1;
    caja(s, x, 1.3, 2.9, 5.5, C.background2, "Lección " + (i + 1));
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.95, y: 1.6, w: 1.0, h: 1.0, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "Círculo lección " + (i + 1) });
    s.addImage({ data: await icono(lec[i][0], "FFFFFF"), x: x + 1.2, y: 1.85, w: 0.5, h: 0.5, objectName: "Icono lección " + (i + 1) });
    txt(s, lec[i][1], { x: x + 0.2, y: 2.9, w: 2.5, h: 1.0, fontSize: 17, bold: true, color: C.text2, align: "center" });
    txt(s, lec[i][2], { x: x + 0.25, y: 4.0, w: 2.4, h: 2.5, fontSize: 14 });
  }

  s = nueva(S12, "Recomendaciones", "Primero la puesta en marcha, en orden de prioridad; el aviso de privacidad va primero porque la Ley 21.719 ya está vigente. Después, las mejoras de las versiones 1.1 y 2.0.");
  txt(s, "Para la puesta en marcha", { x: 0.4, y: 1.2, w: 5.2, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  const rec = ["Aviso de privacidad con aceptación obligatoria (HU18), exigido por la Ley 21.719.", "Definir el hosting y publicar con HTTPS, activando trust proxy.", "Respaldo semanal de la base de datos (HU19) y prueba de restauración.", "Actualizar Node.js a una versión con soporte vigente.", "Cargar el horario real (9:00 a 18:00) y los precios.", "Capacitar al personal y medir las métricas desde el primer día."];
  rec.forEach((r, i) => {
    const y = 1.7 + i * 0.86;
    num(s, 0.4, y + 0.08, i + 1, 0.42);
    txt(s, r, { x: 0.95, y, w: 4.65, h: 0.78, fontSize: 13, valign: "middle" });
  });
  const fut = [["Versión 1.1", "Mejor diseño visual (HU26), completar la página de inicio con dirección y horario (HU20), precios en la reserva y aviso al odontólogo (HU21)."], ["Versión 2.0", "Uso desde celulares, recordatorios (HU22), cuentas con permisos (HU23), varios odontólogos (HU24) y descuento automático de stock (HU25)."], ["Trazabilidad", "Registro de auditoría del panel y repositorio con control de versiones."]];
  fut.forEach((f, i) => {
    const y = 1.2 + i * 1.9;
    caja(s, 5.9, y, 3.7, 1.75, C.background2, f[0]);
    txt(s, f[0], { x: 6.1, y: y + 0.12, w: 3.3, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
    txt(s, f[1], { x: 6.1, y: y + 0.5, w: 3.35, h: 1.2, fontSize: 13 });
  });

  // GRACIAS
  s = pres.addSlide({ masterName: "LIBRE", sectionTitle: "Conclusiones y recomendaciones" });
  s.addImage({ path: A("franja.jpg"), x: 0, y: 0, w: 10, h: 0.9, sizing: { type: "cover", w: 10, h: 0.9 }, objectName: "Franja superior" });
  s.addImage({ path: A("franja.jpg"), x: 0, y: 6.6, w: 10, h: 0.9, sizing: { type: "cover", w: 10, h: 0.9 }, objectName: "Franja inferior" });
  s.addImage({ path: A("logo_unab_color.png"), x: 3.9, y: 1.35, w: 2.2, h: 1.85, objectName: "Logo UNAB color" });
  txt(s, "Muchas gracias por su atención", { x: 1, y: 3.55, w: 8, h: 0.9, fontSize: 36, bold: true, color: C.text2, fontFace: "Arial", align: "center" });
  txt(s, "¿Preguntas?", { x: 1, y: 4.5, w: 8, h: 0.6, fontSize: 24, color: C.accent1, align: "center" });
  txt(s, "Ignacio García Covarrubias", { x: 1, y: 5.4, w: 8, h: 0.4, fontSize: 16, color: C.accent5, align: "center" });
  s.addNotes("Cierre y espacio para preguntas. Las láminas de anexo responden las preguntas más probables: casos de prueba manuales y diagramas de secuencia.");

  // =====================================================================
  // ANEXOS
  pres.addSection({ title: "Anexo" });
  s = nueva("Anexo", "Anexo: casos de prueba manuales", "Los nueve casos manuales cubren lo que no se automatiza fácilmente, como el envío real de correos. Los nueve se aprobaron.");
  const cp = [["CP-01", "Reserva completa con correo", "La reserva aparece en el panel y llega el correo con el enlace"], ["CP-02", "Cancelación desde el correo", "Queda cancelada, la hora se libera y llega el correo"], ["CP-03", "Cancelación desde el panel", "El paciente recibe el correo de cancelación"], ["CP-04", "Reserva sin servicio de correo", "La reserva se registra y el error queda en el registro"], ["CP-05", "Gestión de servicios", "Aparece en el formulario y desaparece al desactivarlo"], ["CP-06", "Horario y días bloqueados", "Se ven los nuevos horarios y no se ofrece la fecha bloqueada"], ["CP-07", "Movimiento de stock", "Se actualiza, queda en el historial y aparece la alerta"], ["CP-08", "Stock negativo", "Se rechaza con un mensaje claro"], ["CP-09", "Sesión expirada (más de 8 h)", "El sistema pide iniciar sesión otra vez"]];
  const h2 = ["ID", "Caso", "Resultado esperado", "Estado"].map(t => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } }));
  s.addTable([h2].concat(cp.map((c, i) => [c[0], c[1], c[2], "Aprobado"].map((v, j) => ({ text: v, options: { bold: j === 0 || j === 3, color: j === 0 ? C.accent1 : (j === 3 ? C.accent3 : C.text1), fill: { color: i % 2 ? C.background2 : C.background1 } } })))),
    { x: 0.4, y: 1.25, w: 9.2, colW: [0.85, 2.75, 4.4, 1.2], fontFace: FONT, fontSize: 12, valign: "middle", margin: [3, 6, 3, 6], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: 0.56, objectName: "Tabla de casos de prueba manuales" });

  const SEC = [["secuencia_cu03.png", "CU03 Cancelar reserva", "La API identifica la reserva por su token y solo permite cancelarla si está pendiente o confirmada y su hora no ha pasado. El horario queda libre y llega el correo de cancelación."], ["secuencia_cu04.png", "CU04 Iniciar sesión", "La API limita los intentos por IP, compara la contraseña con su versión cifrada y entrega un token válido por 8 horas."], ["secuencia_cu07.png", "CU07 Bloquear un día", "Si el día tiene reservas pendientes o confirmadas, la API rechaza el bloqueo e informa cuántas son."], ["secuencia_cu08.png", "CU08 Ajustar stock", "El stock y su movimiento se guardan en una misma transacción; la condición de la actualización impide el stock negativo."]];
  SEC.forEach(c => {
    const sl = nueva("Anexo", "Anexo: secuencia " + c[1], c[2]);
    img(sl, I(c[0]), 0.3, 1.15, 9.4, 4.85, "Diagrama de secuencia " + c[1]);
    caja(sl, 0.4, 6.1, 9.2, 0.82, C.background2, "Resumen " + c[1]);
    txt(sl, c[2], { x: 0.6, y: 6.1, w: 8.8, h: 0.82, fontSize: 13, valign: "middle" });
  });

  await pres.writeFile({ fileName: SALIDA });
  await applyTheme(SALIDA, THEME);
  console.log("ok", SALIDA);
})().catch(e => { console.error(e); process.exit(1); });
