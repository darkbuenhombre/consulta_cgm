import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../api"
import Header from "../components/Header"
import { botonPrincipal, contenedor, tarjeta, textoSuave } from "../estilos"

// Datos de contacto de la consulta. Los que queden en null no se muestran.
const CONTACTO = {
  direccion: null,  // p. ej. "Av. Ejemplo 123, oficina 45, Santiago"
  telefono: null,   // p. ej. "+56 9 1234 5678"
  email: null,
  horario: null     // p. ej. ["Lunes a viernes: 9:00 a 18:00 hrs"]
}

const VALORES = [
  { titulo: "Todas las edades", texto: "Atendemos a niños, adultos y adultos mayores, y siempre recibimos pacientes nuevos." },
  { titulo: "Reserva en línea", texto: "Agenda tu hora cuando quieras, a cualquier hora del día, sin llamadas ni esperas." },
  { titulo: "Sin sorpresas", texto: "Te explicamos el diagnóstico, el tratamiento y su costo antes de comenzar." },
  { titulo: "Confirmación al instante", texto: "Recibes tu reserva por correo y puedes cancelarla desde el mismo enlace." }
]

// Links con aspecto de botón (el hover lo da la regla "a:hover" de index.css).
const botonReservar = { ...botonPrincipal, display: "inline-block", width: "auto", textDecoration: "none", textAlign: "center" }
const botonContorno = { ...botonReservar, backgroundColor: "var(--accion-suave)", color: "var(--accion)", borderColor: "var(--borde-control)", boxShadow: "none" }
const grilla = { display: "grid", gap: "var(--esp-4)", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", listStyle: "none", padding: 0, margin: 0 }
const enlaceNav = { color: "var(--texto)", textDecoration: "none", fontSize: "var(--texto-sm)", fontWeight: 500 }

function Inicio() {
  const [servicios, setServicios] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    api("/servicios")
      .then(setServicios)
      .catch(e => setError(e.message))
  }, [])

  const hayContacto = Object.values(CONTACTO).some(Boolean)

  return (
    <div style={{ ...contenedor, maxWidth: "960px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--esp-4)" }}>
        <Header />
        <nav aria-label="Secciones" style={{ display: "flex", flexWrap: "wrap", gap: "var(--esp-4)" }}>
          <a href="#quienes-somos" style={enlaceNav}>Quiénes somos</a>
          <a href="#servicios" style={enlaceNav}>Servicios</a>
          <a href="#equipo" style={enlaceNav}>Equipo</a>
          <a href="#contacto" style={enlaceNav}>Contacto</a>
        </nav>
      </div>

      <section style={{
        marginTop: "var(--esp-6)", padding: "var(--esp-7) var(--esp-6)", borderRadius: "var(--radio-md)",
        backgroundColor: "var(--azul-50)", border: "1px solid var(--azul-100)"
      }}>
        <h2 style={{ marginTop: 0, fontSize: "var(--texto-2xl)", maxWidth: "560px" }}>
          Cuidamos tu sonrisa con atención cercana y personalizada
        </h2>
        <p style={{ ...textoSuave, fontSize: "var(--texto-lg)", maxWidth: "560px" }}>
          Odontología general para toda la familia. Revisa nuestros servicios y reserva tu hora en línea en pocos pasos.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--esp-3)" }}>
          <Link to="/reservar" style={botonReservar}>Reservar hora</Link>
          <a href="#servicios" style={botonContorno}>Ver servicios</a>
        </div>
      </section>

      <section id="quienes-somos">
        <h2>Quiénes somos</h2>
        <p style={{ maxWidth: "720px" }}>
          La consulta del Dr. Cleomenes García ofrece atención odontológica integral en un ambiente tranquilo,
          donde cada paciente recibe el tiempo y la explicación que necesita. Nos importa tu salud bucal a largo
          plazo, no solo resolver la urgencia del momento.
        </p>
        <ul style={{ ...grilla, marginTop: "var(--esp-5)" }}>
          {VALORES.map(v => (
            <li key={v.titulo} style={{ ...tarjeta, padding: "var(--esp-4)", borderTop: "3px solid var(--azul-600)" }}>
              <h3 style={{ fontSize: "var(--texto-base)", marginBottom: "var(--esp-2)" }}>{v.titulo}</h3>
              <p style={{ ...textoSuave, margin: 0, fontSize: "var(--texto-sm)" }}>{v.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="servicios">
        <h2>Servicios</h2>
        {error && <p role="alert" style={{ color: "var(--error)" }}>{error}</p>}
        <ul style={grilla}>
          {servicios.map(s => (
            <li key={s.codigo} style={{ ...tarjeta, padding: "var(--esp-4)" }}>
              <h3 style={{ margin: 0, fontSize: "var(--texto-base)" }}>{s.nombre}</h3>
              <p style={{ ...textoSuave, margin: "var(--esp-1) 0 0", fontSize: "var(--texto-sm)" }}>
                {s.duracion_min} min
                {s.precio != null && ` · $${Number(s.precio).toLocaleString("es-CL")}`}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="equipo">
        <h2>Nuestro equipo</h2>
        <div style={{ ...tarjeta, display: "flex", alignItems: "center", gap: "var(--esp-4)", maxWidth: "460px" }}>
          <span aria-hidden="true" style={{
            width: "64px", height: "64px", borderRadius: "50%", flexShrink: 0, display: "grid", placeItems: "center",
            backgroundColor: "var(--azul-600)", color: "var(--texto-sobre-azul)", fontWeight: 700, fontSize: "var(--texto-lg)"
          }}>CG</span>
          <div>
            <h3 style={{ margin: 0 }}>Dr. Cleomenes García</h3>
            <p style={{ ...textoSuave, margin: 0, fontSize: "var(--texto-sm)" }}>Odontología General · Director de la consulta</p>
          </div>
        </div>
      </section>

      <section id="contacto">
        <h2>Contacto</h2>
        {hayContacto && (
          <dl style={{ ...grilla, marginBottom: "var(--esp-5)" }}>
            {CONTACTO.direccion && <Dato titulo="Dirección">{CONTACTO.direccion}</Dato>}
            {CONTACTO.telefono && <Dato titulo="Teléfono"><a href={`tel:${CONTACTO.telefono.replace(/\s/g, "")}`}>{CONTACTO.telefono}</a></Dato>}
            {CONTACTO.email && <Dato titulo="Correo"><a href={`mailto:${CONTACTO.email}`}>{CONTACTO.email}</a></Dato>}
            {CONTACTO.horario && <Dato titulo="Horario">{CONTACTO.horario.map(h => <div key={h}>{h}</div>)}</Dato>}
          </dl>
        )}
        <div style={{ ...tarjeta, textAlign: "center", backgroundColor: "var(--fondo-suave)" }}>
          <h3>¿Listo para tu próxima visita?</h3>
          <p style={textoSuave}>Elige el servicio, el día y la hora que más te acomoden.</p>
          <Link to="/reservar" style={{ ...botonReservar, marginTop: "var(--esp-2)" }}>Reservar hora</Link>
        </div>
      </section>

      <footer style={{ ...textoSuave, marginTop: "var(--esp-7)", paddingTop: "var(--esp-4)", borderTop: "1px solid var(--borde)", fontSize: "var(--texto-xs)" }}>
        © {new Date().getFullYear()} Consulta Dental Dr. Cleomenes García
      </footer>
    </div>
  )
}

function Dato({ titulo, children }) {
  return (
    <div>
      <dt style={{ fontWeight: 600, fontSize: "var(--texto-sm)" }}>{titulo}</dt>
      <dd style={{ ...textoSuave, margin: 0 }}>{children}</dd>
    </div>
  )
}

export default Inicio
