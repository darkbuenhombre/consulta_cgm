const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.HOME + "/.claude/skills/synced/daf889bf-ead6-40ec-a1b6-1f68e709c5b1_1a6186e9-fc89-4ceb-bac5-c2b861b3acfe/pptx/scripts/apply_theme.js");

const THEME = { name: "Consulta", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: "1B2B34", lt1: "FFFFFF", dk2: "0B3C49", lt2: "EAF5F3", accent1: "0E8C86", accent2: "12B5A5",
    accent3: "F2A541", accent4: "5B7C8D", accent5: "C8553D", accent6: "8FBFB8", hlink: "0E8C86", folHlink: "5B7C8D" } };

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Sistema de reservas e inventario - Consulta Cleomenes";
pres.author = "Ignacio García Covarrubias";
const C = pres.SchemeColor;

pres.defineSlideMaster({ title: "OSCURA", background: { color: C.text2 },
  objects: [{ placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.3, w: 8.8, h: 1.9, fontSize: 36, align: "left", bold: true, color: C.background1, fontFace: "Cambria", valign: "bottom", margin: 0 }, text: "" } }] });
pres.defineSlideMaster({ title: "CLARA", background: { color: C.background1 },
  objects: [{ placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9, h: 0.75, fontSize: 28, align: "left", bold: true, color: C.text2, fontFace: "Cambria", valign: "middle", margin: 0 }, text: "" } }],
  slideNumber: { x: 9.2, y: 5.25, w: 0.5, h: 0.3, fontSize: 10, color: C.accent4 } });

const FONT = "Calibri";
function nuevaClara(titulo, seccion, notas) {
  const s = pres.addSlide({ masterName: "CLARA", sectionTitle: seccion });
  s.addText(titulo, { placeholder: "title" });
  if (notas) s.addNotes(notas);
  return s;
}
function img(s, ruta, x, y, mw, mh, name) {
  const dim = require("child_process").execSync(`file "${ruta}"`).toString().match(/(\d+) x (\d+)/);
  const r = dim[1] / dim[2];
  let w = mw, h = mw / r; if (h > mh) { h = mh; w = mh * r; }
  s.addImage({ path: ruta, x: x + (mw - w) / 2, y: y + (mh - h) / 2, w, h, objectName: name, altText: name,
    shadow: { type: "outer", color: "000000", opacity: 0.2, blur: 6, offset: 2, angle: 90 } });
}
const caja = (s, x, y, w, h, fill, name) => s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: name });
const txt = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, fontFace: FONT, margin: 0, valign: "top", color: C.text1 }, o));

// 1 Portada
pres.addSection({ title: "Apertura" });
let s = pres.addSlide({ masterName: "OSCURA", sectionTitle: "Apertura" });
s.addText("Sistema web de reservas e inventario para la consulta odontológica", { placeholder: "title" });
txt(s, "Proyecto Consulta Cleomenes", { x: 0.6, y: 0.7, w: 8.8, h: 0.4, fontSize: 18, color: C.accent6, bold: true });
txt(s, "Ignacio García Covarrubias  ·  Profesora Inesmar Briceño Rivero  ·  Santiago, Chile, 2026", { x: 0.6, y: 3.7, w: 8.8, h: 0.4, fontSize: 14, color: C.background2 });
s.addNotes("Presentación del proyecto: un sistema web para que los pacientes reserven en línea y el odontólogo gestione agenda e inventario.");

// 2 Problema
pres.addSection({ title: "Problema" });
s = nuevaClara("26 años de consulta, sin presencia digital", "Problema", "Datos de la entrevista estructurada con el Dr. García.");
const stats = [["84", "pacientes al mes, 40 de ellos nuevos"], ["80%", "de las citas se coordina por llamada o WhatsApp"], ["5", "errores de agendamiento en un trimestre"], ["2 h", "semanales en tareas administrativas"]];
stats.forEach((d, i) => {
  const x = 0.5 + i * 2.3;
  caja(s, x, 1.4, 2.1, 2.1, C.background2, "Tarjeta " + d[0]);
  txt(s, d[0], { x: x + 0.15, y: 1.55, w: 1.8, h: 0.9, fontSize: 48, bold: true, color: C.accent1, fontFace: "Cambria" });
  txt(s, d[1], { x: x + 0.15, y: 2.5, w: 1.8, h: 0.9, fontSize: 14 });
});
txt(s, [
  { text: "Único canal de difusión: el boca a boca.", options: { bullet: true, breakLine: true } },
  { text: "Agenda e inventario en cuadernos físicos: duplicidad de horas y compras de insumos en exceso.", options: { bullet: true } }],
  { x: 0.5, y: 3.8, w: 9, h: 1.2, fontSize: 16, paraSpaceAfter: 6 });

// 3 Causas
s = nuevaClara("Causas del problema", "Problema", "Diagrama de Ishikawa construido tras la entrevista y el focus group.");
img(s, "ishikawa.png", 0.5, 1.2, 9, 3.9, "Diagrama de Ishikawa");

// 4 Solución
pres.addSection({ title: "Solución" });
s = nuevaClara("Cuatro componentes sobre una base de datos", "Solución", "Objetivo: aumentar la captación de pacientes y reducir errores y tiempo de gestión manual.");
const comp = [["Sitio público y reservas", "El paciente elige servicio y horario, las 24 horas, sin doble reserva."], ["Panel de administración", "Reservas, servicios, horario semanal y bloqueo de días."], ["Inventario", "Entradas y salidas con historial; alertas de stock mínimo y vencimiento."], ["Notificaciones por correo", "Confirmación y cancelación; enlace personal para cancelar."]];
comp.forEach((c, i) => {
  const x = 0.5 + (i % 2) * 4.6, y = 1.3 + Math.floor(i / 2) * 1.9;
  caja(s, x, y, 4.4, 1.7, C.background2, "Componente " + (i + 1));
  s.addShape(pres.ShapeType.ellipse, { x: x + 0.2, y: y + 0.2, w: 0.5, h: 0.5, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "Número " + (i + 1) });
  txt(s, String(i + 1), { x: x + 0.2, y: y + 0.2, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle" });
  txt(s, c[0], { x: x + 0.9, y: y + 0.2, w: 3.3, h: 0.5, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
  txt(s, c[1], { x: x + 0.2, y: y + 0.85, w: 4.0, h: 0.75, fontSize: 14 });
});

// 5 Metodología
s = nuevaClara("Desarrollo incremental en cuatro entregas", "Solución", "Modelo incremental; cada incremento se probó antes de pasar al siguiente.");
const inc = [["1", "Sitio público y reservas"], ["2", "Panel de administración"], ["3", "Inventario"], ["4", "Notificaciones por correo"]];
inc.forEach((c, i) => {
  const x = 0.5 + i * 2.3;
  caja(s, x, 1.6, 2.0, 1.6, i % 2 ? C.accent4 : C.accent1, "Incremento " + c[0]);
  txt(s, "Incremento " + c[0], { x: x + 0.15, y: 1.75, w: 1.7, h: 0.4, fontSize: 14, color: C.background1 });
  txt(s, c[1], { x: x + 0.1, y: 2.2, w: 1.8, h: 0.9, fontSize: 15, bold: true, color: C.background1 });
  if (i < 3) s.addText("›", { isTextBox: true, x: x + 2.0, y: 2.1, w: 0.3, h: 0.5, fontSize: 28, bold: true, color: C.accent4, align: "center", margin: 0, fontFace: FONT });
});
txt(s, [
  { text: "17 historias de usuario comprometidas, todas implementadas.", options: { bullet: true, breakLine: true } },
  { text: "5 cambios gestionados: base de datos, alcance, dos ajustes de casos de uso y mejora de diseño.", options: { bullet: true } }],
  { x: 0.5, y: 3.7, w: 9, h: 1.2, fontSize: 16, paraSpaceAfter: 6 });


// 5b Roadmap y cronograma
s = nuevaClara("Hoja de ruta del producto", "Solución", "Roadmap: versión entregada y versiones futuras.");
img(s, "roadmap.png", 0.5, 1.2, 9, 3.9, "Roadmap del producto");
s = nuevaClara("Cronograma del proyecto", "Solución", "Cronograma por incrementos.");
img(s, "cronograma.png", 0.5, 1.2, 9, 3.9, "Cronograma del proyecto");

// 6 Arquitectura
pres.addSection({ title: "Sistema" });
s = nuevaClara("Arquitectura cliente-servidor en capas", "Sistema", "React en el cliente, Express como API, PostgreSQL para los datos.");
img(s, "arquitectura.png", 0.5, 1.2, 5.6, 3.9, "Diagrama de arquitectura");
[["Presentación", "React 19"], ["Lógica de negocio", "Node.js y Express 5"], ["Datos", "PostgreSQL"]].forEach((c, i) => {
  const y = 1.4 + i * 1.2;
  caja(s, 6.4, y, 3.1, 1.0, C.background2, "Capa " + c[0]);
  txt(s, c[0], { x: 6.6, y: y + 0.12, w: 2.8, h: 0.35, fontSize: 14, color: C.accent4 });
  txt(s, c[1], { x: 6.6, y: y + 0.45, w: 2.8, h: 0.4, fontSize: 18, bold: true, color: C.text2 });
});

// 7 Modelo de datos
s = nuevaClara("Modelo de datos relacional", "Sistema", "La base de datos garantiza integridad: una hora no puede reservarse dos veces.");
img(s, "modelo_datos.png", 0.5, 1.2, 9, 3.9, "Modelo de datos");


// 7b Casos de uso y secuencias
s = nuevaClara("Casos de uso", "Sistema", "Dos actores: el paciente y el odontólogo.");
img(s, "casos_de_uso.png", 0.5, 1.2, 9, 3.9, "Diagrama de casos de uso");
const SEC = [
  ["secuencia_cu02.png", "CU02 – Reservar hora", "El flujo central: la API calcula los horarios libres y, al confirmar, vuelve a verificar el bloque dentro de una transacción. Así dos pacientes no pueden tomar la misma hora."],
  ["secuencia_cu03.png", "CU03 – Cancelar reserva", "El paciente cancela con el enlace personal del correo. Solo se puede si la reserva está pendiente o confirmada y la hora no ha pasado; el horario queda libre."],
  ["secuencia_cu04.png", "CU04 – Iniciar sesión", "La API limita los intentos por IP y compara la contraseña cifrada. Si es correcta, entrega un token válido por 8 horas."],
  ["secuencia_cu07.png", "CU07 – Bloquear un día sin atención", "Si el día tiene reservas pendientes o confirmadas, la API rechaza el bloqueo, para que ningún paciente llegue a una consulta cerrada."],
  ["secuencia_cu08.png", "CU08 – Ajustar stock", "El nuevo stock y su movimiento en el historial se guardan en una sola transacción. El stock nunca queda negativo."]
];
SEC.forEach(c => {
  s = nuevaClara(c[1], "Sistema", c[2]);
  img(s, c[0], 0.5, 1.15, 5.6, 4.1, "Diagrama de secuencia " + c[1]);
  caja(s, 6.4, 1.4, 3.1, 3.4, C.background2, "Resumen " + c[1]);
  txt(s, c[2], { x: 6.6, y: 1.6, w: 2.7, h: 3.0, fontSize: 14 });
});

// 8 Demostración (capturas de la interfaz actual)
pres.addSection({ title: "Demostración" });
const par = (titulo, notas, izq, der) => {
  const sl = nuevaClara(titulo, "Demostración", notas);
  [izq, der].forEach((c, k) => {
    const x = 0.5 + k * 4.6;
    img(sl, "capturas_nuevas/" + c[0], x, 1.25, 4.4, 3.3, "Captura: " + c[1]);
    txt(sl, c[1], { x, y: 4.7, w: 4.4, h: 0.4, fontSize: 14, bold: true, color: C.text2, align: "center" });
  });
};
s = nuevaClara("Reserva en línea en tres pasos", "Demostración", "Inicio, formulario completo y confirmación con correo.");
[["01_reserva_inicio.png", "1. Abrir el sitio"], ["02_reserva_formulario.png", "2. Completar y elegir hora"], ["03_reserva_confirmada.png", "3. Confirmación"]].forEach((c, i) => {
  const x = 0.5 + i * 3.05;
  img(s, "capturas_nuevas/" + c[0], x, 1.25, 2.85, 3.4, "Captura: " + c[1]);
  txt(s, c[1], { x, y: 4.8, w: 2.85, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: "center" });
});
s = nuevaClara("Cancelación por enlace y uso en celular", "Demostración", "El enlace personal del correo permite cancelar sin llamar.");
img(s, "capturas_nuevas/04_cancelar_reserva.png", 0.5, 1.25, 5.2, 3.5, "Captura: cancelar reserva");
txt(s, "Cancelar con el enlace del correo", { x: 0.5, y: 4.8, w: 5.2, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: "center" });
img(s, "capturas_nuevas/05_reserva_movil.png", 6.3, 1.25, 3.2, 3.5, "Captura: reserva en celular");
txt(s, "Reserva desde el celular", { x: 6.3, y: 4.8, w: 3.2, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: "center" });
par("Acceso y gestión de reservas", "Login del odontólogo y lista de reservas con filtros.", ["06_admin_login.png", "Inicio de sesión"], ["07_admin_reservas.png", "Reservas y estados"]);
par("Servicios y horario de atención", "Servicios y horario semanal configurables.", ["08_admin_servicios.png", "Servicios"], ["09_admin_horario.png", "Horario semanal"]);
par("Inventario de materiales", "Alertas de stock bajo y vencimiento; alta de materiales.", ["10_admin_inventario.png", "Inventario con alertas"], ["11_admin_nuevo_material.png", "Nuevo material"]);

// 10 Resultados
pres.addSection({ title: "Resultados" });
s = nuevaClara("Resultados de la construcción y las pruebas", "Resultados", "El odontólogo aceptó el sistema con observaciones sobre el diseño visual.");
[["17", "historias de usuario implementadas"], ["31", "pruebas automáticas aprobadas"], ["9", "casos de prueba manuales aprobados"]].forEach((d, i) => {
  const x = 0.5 + i * 3.05;
  caja(s, x, 1.4, 2.85, 2.2, C.accent1, "Resultado " + d[0]);
  txt(s, d[0], { x: x + 0.2, y: 1.55, w: 2.45, h: 1.0, fontSize: 60, bold: true, color: C.background1, fontFace: "Cambria" });
  txt(s, d[1], { x: x + 0.2, y: 2.6, w: 2.45, h: 0.7, fontSize: 16, color: C.background1 });
});
txt(s, "Aceptación del cliente: el Dr. García aceptó el sistema, consideró el diseño muy simple y dijo que intentará dejar el cuaderno.", { x: 0.5, y: 3.9, w: 9, h: 1.0, fontSize: 16 });

// 11 Conclusiones
s = nuevaClara("Conclusiones: construido, aún sin medir", "Resultados", "Las métricas dependen del primer mes de uso real; el sistema aún no se publica.");
const tabla = [["Objetivo", "Desarrollo", "Métrica pendiente"], ["Presencia digital", "Implementado", "8 pacientes nuevos al mes por la web"], ["Reservas autónomas", "Implementado", "80% de las reservas"], ["Inventario", "Implementado", "100% de movimientos digitales"], ["Notificaciones", "Implementado", "100% de reservas con correo"], ["Panel de administración", "Implementado", "De 2 h a 1 h semanal"]];
s.addTable(tabla.map((f, i) => f.map((c, j) => ({ text: c, options: { bold: i === 0, color: i === 0 ? C.background1 : (j === 1 ? C.accent1 : C.text1), fill: { color: i === 0 ? C.text2 : (i % 2 ? C.background1 : C.background2) }, fontFace: FONT, fontSize: 14 } }))),
  { x: 0.5, y: 1.3, w: 9, colW: [2.9, 1.9, 4.2], rowH: 0.5, border: { type: "solid", pt: 0.5, color: C.accent6 }, margin: [0, 0.1, 0, 0.1], valign: "middle", objectName: "Tabla de objetivos" });

// 12 Próximos pasos
pres.addSection({ title: "Cierre" });
s = nuevaClara("Próximos pasos", "Cierre", "El aviso de privacidad es requisito legal antes de recibir datos reales.");
caja(s, 0.5, 1.3, 4.4, 3.6, C.background2, "Puesta en marcha");
txt(s, "Puesta en marcha", { x: 0.7, y: 1.45, w: 4.0, h: 0.4, fontSize: 20, bold: true, color: C.text2 });
txt(s, ["Aviso de privacidad antes del 1 de diciembre de 2026 (Ley 21.719)", "Publicar con HTTPS", "Respaldo semanal de la base de datos", "Actualizar Node.js", "Cargar horario y precios; capacitar al personal"].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })),
  { x: 0.7, y: 2.0, w: 4.0, h: 2.8, fontSize: 14, paraSpaceAfter: 6 });
caja(s, 5.1, 1.3, 4.4, 3.6, C.background2, "Versiones futuras");
txt(s, "Versiones futuras", { x: 5.3, y: 1.45, w: 4.0, h: 0.4, fontSize: 20, bold: true, color: C.text2 });
txt(s, [{ text: "v1.1: ", options: { bold: true } }, { text: "mejor diseño, página del doctor, precios en la reserva, aviso al odontólogo", options: { breakLine: true } },
  { text: "v2.0: ", options: { bold: true } }, { text: "uso en celular, recordatorios, cuentas con permisos, varios odontólogos, descuento automático de stock" }].map(r => r),
  { x: 5.3, y: 2.0, w: 4.0, h: 2.8, fontSize: 14, paraSpaceAfter: 6 });

// 13 Cierre
s = pres.addSlide({ masterName: "OSCURA", sectionTitle: "Cierre" });
s.addText("Gracias. ¿Preguntas?", { placeholder: "title" });
txt(s, "Ignacio García Covarrubias", { x: 0.6, y: 3.3, w: 8.8, h: 0.4, fontSize: 16, color: C.background2 });

(async () => { await pres.writeFile({ fileName: "presentacion.pptx" }); await applyTheme("presentacion.pptx", THEME); console.log("ok"); })();
