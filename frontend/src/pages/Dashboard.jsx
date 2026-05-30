import { useState, useEffect } from 'react'
import {
    BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer
} from 'recharts'
import apiService from '../services/apiService'
import './Dashboard.css'

const COLORES = ['#003893', '#ffd700', '#1b5fcc', '#f0a500', '#4CAF50', '#E91E63', '#00BCD4']

function TooltipPersonalizado({ active, payload, label }) {
    if (!active || !payload?.length) return null
    return (
        <div className="dashTooltip">
            <p className="dashTooltipLabel">{label}</p>
            {payload.map((entry, i) => (
                <p key={i} style={{ color: entry.color }}>
                    {entry.name}: <strong>{typeof entry.value === 'number'
                        ? entry.value.toLocaleString('es-CO')
                        : entry.value}
                    </strong>
                </p>
            ))}
        </div>
    )
}

async function cargarJson(nombre) {
    try {
        const res = await fetch(`/datos/${nombre}.json`)
        if (!res.ok) return {}
        return await res.json()
    } catch (_) {
        return {}
    }
}

export default function Dashboard() {
    const [resumen, setResumen]   = useState(null)
    const [jsons, setJsons]       = useState({})
    const [cargando, setCargando] = useState(true)
    const [error, setError]       = useState(null)

    useEffect(() => { cargarTodo() }, [])

    const cargarTodo = async () => {
        try {
            setCargando(true)
            setError(null)
            const [datosApi, instituciones, programas, detalles, usuarios, sedes] =
                await Promise.allSettled([
                    apiService.sincronizar(),
                    cargarJson('instituciones'),
                    cargarJson('programas'),
                    cargarJson('detalles'),
                    cargarJson('usuarios'),
                    cargarJson('sedes'),
                ])
            if (datosApi.status === 'fulfilled') setResumen(datosApi.value)
            else setError('Backend no disponible. Mostrando datos de Python.')
            setJsons({
                instituciones: instituciones.value || {},
                programas:     programas.value     || {},
                detalles:      detalles.value      || {},
                usuarios:      usuarios.value      || {},
                sedes:         sedes.value         || {},
            })
        } catch (_) {
            setError('Error al cargar datos.')
        } finally {
            setCargando(false)
        }
    }

    const { instituciones: jInst, programas: jProg, detalles: jDet, usuarios: jUser, sedes: jSedes } = jsons

    // -------------------------------------------------------------------------
    // KPIs
    // -------------------------------------------------------------------------
    const totalInstituciones = resumen?.instituciones?.length
        ?? (jInst?.agrupacion1?.reduce((s, r) => s + (r.conteo ?? 0), 0) || 0)

    const totalProgramas = resumen?.programasAcademicos?.length
        ?? (jProg?.agrupacion1?.reduce((s, r) => s + (r.conteo ?? 0), 0) || 0)

    const totalSedes = resumen?.sedesInstitucion?.length
        ?? (jSedes?.agrupacion1?.reduce((s, r) => s + (r.conteo ?? 0), 0) || 0)

    const totalUsuarios = resumen?.usuarios?.length
        ?? (jUser?.agrupacion1?.reduce((s, r) => s + (r.conteo ?? 0), 0) || 0)

    const costoMaximo = (() => {
        if (jDet?.agrupacion2?.length) {
            return Math.max(...jDet.agrupacion2.map(r => r.costo_maximo ?? r.promedio_costo ?? 0))
        }
        return 0
    })()

    const programasActivos = jProg?.agrupacion1?.reduce((s, r) => s + (r.conteo ?? 0), 0) || 0

    // -------------------------------------------------------------------------
    // DATOS GRÁFICAS
    // -------------------------------------------------------------------------

    // Gráfica 1: Instituciones por naturaleza (torta) — agrupacion1
    const dataInstituciones = jInst?.agrupacion1?.length
        ? jInst.agrupacion1
        : resumen?.instituciones
            ? Object.entries(resumen.instituciones.reduce((acc, i) => {
                const n = i.naturaleza || 'Desconocida'
                acc[n] = (acc[n] || 0) + 1; return acc
              }, {})).map(([naturaleza, conteo]) => ({ naturaleza, conteo }))
            : []

    // Gráfica 2: Top 10 programas más ofrecidos (barras horizontales) — agrupacion3
    const dataTop10 = (() => {
        if (jProg?.agrupacion3?.length) {
            const agrupado = jProg.agrupacion3.reduce((acc, r) => {
                const nombre = r.nombreprograma
                acc[nombre] = (acc[nombre] || 0) + (r.conteo || 0)
                return acc
            }, {})
            return Object.entries(agrupado)
                .map(([nombreprograma, conteo]) => ({ nombreprograma, conteo }))
                .sort((a, b) => b.conteo - a.conteo)
                .slice(0, 10)
                .reverse()
        }
        return []
    })()

    // Gráfica 3: Sedes principales por ciudad (líneas) — agrupacion2
    const dataSedes = jSedes?.agrupacion2?.length
        ? jSedes.agrupacion2
        : resumen?.sedesInstitucion
            ? Object.entries(resumen.sedesInstitucion.filter(s => s.esSedePrincipal).reduce((acc, s) => {
                const c = s.ciudad || 'Otra'
                acc[c] = (acc[c] || 0) + 1; return acc
              }, {})).map(([ciudad, conteo]) => ({ ciudad, conteo }))
            : []

    // Gráfica 4: Detalles por modalidad (torta) — agrupacion1
    const dataModalidad = jDet?.agrupacion1?.length
        ? jDet.agrupacion1
        : resumen?.detallesOperacion
            ? Object.entries(resumen.detallesOperacion.reduce((acc, d) => {
                const m = d.modalidad || 'Otra'
                acc[m] = (acc[m] || 0) + 1; return acc
              }, {})).map(([modalidad, conteo]) => ({ modalidad, conteo }))
            : []

    // Gráfica 5: Programas por nivel de formación (torta) — agrupacion1
    const dataNiveles = jProg?.agrupacion1?.length
        ? jProg.agrupacion1
        : resumen?.programasAcademicos
            ? Object.entries(resumen.programasAcademicos.reduce((acc, p) => {
                const n = p.nivelFormacion || 'Otro'
                acc[n] = (acc[n] || 0) + 1; return acc
              }, {})).map(([nivelformacion, conteo]) => ({ nivelformacion, conteo }))
            : []

    if (cargando) return (
        <div className="dashContenedor">
            <div className="dashEncabezado">
                <p>⏳ Cargando dashboard...</p>
            </div>
        </div>
    )

    return (
        <div className="dashContenedor">
            <div className="dashEncabezado">
                <h1 className="dashTitulo">Dashboard Analítico</h1>
                <p className="dashSubtitulo">Hub Educativo Colombia — Indicadores y tendencias del sistema educativo</p>
                {error && <p className="dashAviso">{error}</p>}
            </div>

            {/* KPIs */}
            <section className="dashSeccion">
                <h2 className="dashSeccionTitulo">Indicadores Clave (KPI)</h2>
                <div className="dashKpis">
                    <div className="dashKpi dashKpiAzul">
                        <span className="dashKpiIcono">🏛️</span>
                        <div className="dashKpiValor">{totalInstituciones}</div>
                        <div className="dashKpiLabel">Instituciones</div>
                        <div className="dashKpiDesc">Registradas en el sistema</div>
                    </div>
                    <div className="dashKpi dashKpiAmarillo">
                        <span className="dashKpiIcono">📚</span>
                        <div className="dashKpiValor">{totalProgramas}</div>
                        <div className="dashKpiLabel">Programas Académicos</div>
                        <div className="dashKpiDesc">Activos e inactivos</div>
                    </div>
                    <div className="dashKpi dashKpiVerde">
                        <span className="dashKpiIcono">📍</span>
                        <div className="dashKpiValor">{totalSedes}</div>
                        <div className="dashKpiLabel">Sedes</div>
                        <div className="dashKpiDesc">En ciudades principales</div>
                    </div>
                    <div className="dashKpi dashKpiOscuro">
                        <span className="dashKpiIcono">👥</span>
                        <div className="dashKpiValor">{totalUsuarios}</div>
                        <div className="dashKpiLabel">Usuarios</div>
                        <div className="dashKpiDesc">Registrados en la plataforma</div>
                    </div>
                    <div className="dashKpi dashKpiCian">
                        <span className="dashKpiIcono">🎓</span>
                        <div className="dashKpiValor">{programasActivos}</div>
                        <div className="dashKpiLabel">Programas Activos</div>
                        <div className="dashKpiDesc">Por nivel de formación</div>
                    </div>
                </div>
            </section>

            {/* GRÁFICA 1: Instituciones por naturaleza — Torta */}
            <section className="dashSeccion">
                <div className="dashGraficaConclusion">
                    <div className="dashGraficaBloque">
                        <h2 className="dashSeccionTitulo">Instituciones por Naturaleza</h2>
                        <p className="dashPregunta">¿Cuántas instituciones son públicas, privadas o mixtas?</p>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={dataInstituciones} dataKey="conteo" nameKey="naturaleza"
                                    cx="50%" cy="50%" outerRadius={110}
                                    label={({ naturaleza, percent }) => `${naturaleza} ${(percent * 100).toFixed(1)}%`}>
                                    {dataInstituciones.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                                </Pie>
                                <Tooltip formatter={(val, name) => [val, name]} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="dashConclusion">
                        <span className="dashConclusionTag">Conclusión</span>
                        <p>La mayoría de instituciones en Colombia son privadas, seguidas de las públicas. La presencia mixta es mínima, lo que refleja la predominancia del sector privado en la oferta educativa superior del país.</p>
                    </div>
                </div>
            </section>

            {/* GRÁFICA 2: Top 10 programas más ofrecidos — Barras horizontales */}
            <section className="dashSeccion">
                <div className="dashGraficaConclusion dashGraficaConclusionInverso">
                    <div className="dashConclusion">
                        <span className="dashConclusionTag">Conclusión</span>
                        <p>Derecho, Administración de Empresas y Psicología lideran la oferta académica, reflejando la alta demanda en áreas jurídicas, administrativas y de salud mental en el mercado laboral colombiano.</p>
                    </div>
                    <div className="dashGraficaBloque">
                        <h2 className="dashSeccionTitulo">Top 10 Programas más Ofrecidos</h2>
                        <p className="dashPregunta">¿Cuáles son los programas con mayor oferta en Colombia?</p>
                        <ResponsiveContainer width="100%" height={320}>
                            <BarChart data={dataTop10} layout="vertical"
                                margin={{ top: 10, right: 30, left: 130, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e8eef7" />
                                <XAxis type="number" tick={{ fill: '#4a5e80', fontSize: 12 }} allowDecimals={false} />
                                <YAxis dataKey="nombreprograma" type="category" tick={{ fill: '#4a5e80', fontSize: 12 }} width={130} />
                                <Tooltip content={<TooltipPersonalizado />} />
                                <Bar dataKey="conteo" name="Programas" radius={[0, 6, 6, 0]}>
                                    {dataTop10.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </section>

            {/* GRÁFICA 3: Sedes principales por ciudad — Líneas */}
            <section className="dashSeccion">
                <div className="dashGraficaConclusion">
                    <div className="dashGraficaBloque">
                        <h2 className="dashSeccionTitulo">Sedes Principales por Ciudad</h2>
                        <p className="dashPregunta">¿En qué ciudades se concentran más sedes principales?</p>
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={dataSedes} margin={{ top: 10, right: 20, left: 10, bottom: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e8eef7" />
                                <XAxis dataKey="ciudad" tick={{ fill: '#4a5e80', fontSize: 13 }} angle={-20} textAnchor="end" />
                                <YAxis tick={{ fill: '#4a5e80', fontSize: 12 }} allowDecimals={false} />
                                <Tooltip content={<TooltipPersonalizado />} />
                                <Line type="monotone" dataKey="conteo" name="Sedes principales"
                                    stroke="#003893" strokeWidth={3}
                                    dot={{ r: 6, fill: '#ffd700', stroke: '#003893', strokeWidth: 2 }}
                                    activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="dashConclusion">
                        <span className="dashConclusionTag">Conclusión</span>
                        <p>Medellín concentra la mayor cantidad de sedes principales, seguida de Bucaramanga y Cali. Esto puede reflejar una mayor expansión institucional en la capital antioqueña, mientras que ciudades como Manizales y Pereira tienen menor presencia de sedes principales.</p>
                    </div>
                </div>
            </section>

            {/* GRÁFICA 4: Programas por modalidad — Torta */}
            <section className="dashSeccion">
                <div className="dashGraficaConclusion dashGraficaConclusionInverso">
                    <div className="dashConclusion">
                        <span className="dashConclusionTag">Conclusión</span>
                        <p>La modalidad presencial sigue siendo la más común, aunque la virtual y semipresencial han ganado terreno significativo, especialmente tras la transformación digital del sector educativo colombiano.</p>
                    </div>
                    <div className="dashGraficaBloque">
                        <h2 className="dashSeccionTitulo">Programas por Modalidad</h2>
                        <p className="dashPregunta">¿Qué modalidad predomina en la oferta académica?</p>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={dataModalidad} dataKey="conteo" nameKey="modalidad"
                                    cx="50%" cy="50%" outerRadius={110}
                                    label={({ modalidad, percent }) => `${modalidad} ${(percent * 100).toFixed(1)}%`}>
                                    {dataModalidad.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                                </Pie>
                                <Tooltip formatter={(val, name) => [val, name]} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </section>

            {/* GRÁFICA 5: Programas por nivel de formación — Torta */}
            <section className="dashSeccion">
                <div className="dashGraficaConclusion">
                    <div className="dashGraficaBloque">
                        <h2 className="dashSeccionTitulo">Programas por Nivel de Formación</h2>
                        <p className="dashPregunta">¿Qué niveles de formación concentran más programas?</p>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={dataNiveles} dataKey="conteo" nameKey="nivelformacion"
                                    cx="50%" cy="50%" outerRadius={110}
                                    label={({ nivelformacion, percent }) => `${nivelformacion} ${(percent * 100).toFixed(1)}%`}>
                                    {dataNiveles.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                                </Pie>
                                <Tooltip formatter={(val, name) => [val, name]} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="dashConclusion">
                        <span className="dashConclusionTag">Conclusión</span>
                        <p>El pregrado concentra la mayor oferta académica, seguido de posgrados y especializaciones. Los doctorados representan una porción menor, evidenciando oportunidades de crecimiento en formación investigativa.</p>
                    </div>
                </div>
            </section>
        </div>
    )
}
