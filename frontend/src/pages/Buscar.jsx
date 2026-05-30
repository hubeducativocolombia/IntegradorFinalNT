import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import apiService from '../services/apiService'
import './Buscar.css'

export default function Buscar() {
    const [searchParams] = useSearchParams()
    const [termino, setTermino] = useState('')
    const [tipo, setTipo] = useState('todas')
    const [resultados, setResultados] = useState([])
    const [cargando, setCargando] = useState(false)
    const [intentoBuscar, setIntentoBuscar] = useState(false)
    const [mensajeValidacion, setMensajeValidacion] = useState('')

    const debeElegirCategoria = tipo === 'todas'

    const normalizarTextoBusqueda = (valor = '') => String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

    const inferirCategoriaPorTermino = (valor = '') => {
        const terminoNormalizado = normalizarTextoBusqueda(valor)

        if (!terminoNormalizado) {
            return ''
        }

        if (/(universidad|institucion|instituto|escuela|academia|corporacion|fundacion|politecnico)/.test(terminoNormalizado)) {
            return 'instituciones'
        }

        if (/(sede|campus|regional|seccional)/.test(terminoNormalizado)) {
            return 'sedes'
        }

        if (/(programa|ingenieria|psicologia|derecho|medicina|administracion|tecnico|tecnologia|licenciatura)/.test(terminoNormalizado)) {
            return 'programas'
        }

        return ''
    }

    const categoriaSugerida = inferirCategoriaPorTermino(termino)
    const mensajeCategoria = categoriaSugerida === 'instituciones'
        ? 'Debes seleccionar la categoría Instituciones para buscar una institución.'
        : categoriaSugerida === 'sedes'
            ? 'Debes seleccionar la categoría Sedes para buscar una sede.'
            : categoriaSugerida === 'programas'
                ? 'Debes seleccionar la categoría Programas para buscar un programa.'
                : 'Debes seleccionar la categoría específica de lo que estás buscando.'

    const categoriaSeleccionadaIncompatible = categoriaSugerida && !debeElegirCategoria && tipo !== categoriaSugerida

    const agruparProgramasPorInstitucion = (programas, instituciones, sedes) => {
        const grupos = new Map()

        programas.forEach((programa) => {
            const institucion = instituciones.find((item) => item.idInstitucion === programa.idInstitucion) || null
            const idInstitucion = institucion?.idInstitucion ?? programa.idInstitucion

            if (!grupos.has(idInstitucion)) {
                grupos.set(idInstitucion, {
                    tipo: 'programa',
                    institucionRelacionada: institucion,
                    programasRelacionados: [],
                    sedesRelacionadas: sedes.filter((sede) => sede.idInstitucion === idInstitucion)
                })
            }

            grupos.get(idInstitucion).programasRelacionados.push(programa)
        })

        return Array.from(grupos.values())
    }

    useEffect(() => {
        const tipoUrl = searchParams.get('tipo')
        const categoriasValidas = ['todas', 'instituciones', 'sedes', 'programas']
        if (tipoUrl && categoriasValidas.includes(tipoUrl)) {
            setTipo(tipoUrl)
        }
    }, [searchParams])

    const buscar = async () => {
        if (debeElegirCategoria) {
            setResultados([])
            return
        }

        let datos = null
        try {
            datos = await apiService.buscarRecursos({ tipo, termino })
        } catch (err) {
            console.error('Error:', err)
            setResultados([])
            return
        }

        const terminoNormalizado = normalizarTextoBusqueda(termino)
        const instituciones = datos.instituciones || []
        const sedes = datos.sedesInstitucion || []
        const detallesPorPrograma = new Map(
            (datos.detallesOperacion || []).map((detalle) => [detalle.idPrograma, detalle])
        )
        const programas = (datos.programasAcademicos || []).map((programa) => {
            const detalle = detallesPorPrograma.get(programa.idPrograma) || {}
            return {
                ...programa,
                costoSemestre: detalle.costoSemestre ?? null
            }
        })
        let nuevosResultados = []

        if (tipo === 'instituciones') {
            const coincidentes = instituciones.filter(i =>
                !terminoNormalizado || normalizarTextoBusqueda(i.nombreOficial).includes(terminoNormalizado)
            )
            nuevosResultados = coincidentes.map(i => ({
                tipo: 'institución',
                datos: i,
                sedesRelacionadas: sedes.filter(s => s.idInstitucion === i.idInstitucion),
                programasRelacionados: programas.filter(p => p.idInstitucion === i.idInstitucion)
            }))
        } else if (tipo === 'sedes') {
            const coincidentes = sedes.filter(s =>
                !terminoNormalizado ||
                normalizarTextoBusqueda(s.nombreSede).includes(terminoNormalizado) ||
                normalizarTextoBusqueda(s.ciudad).includes(terminoNormalizado) ||
                normalizarTextoBusqueda(s.direccionFisica).includes(terminoNormalizado)
            )
            nuevosResultados = coincidentes.map(s => ({
                tipo: 'sede',
                datos: s,
                institucionRelacionada: instituciones.find(i => i.idInstitucion === s.idInstitucion) || null,
                programasRelacionados: programas.filter(p => p.idInstitucion === s.idInstitucion)
            }))
        } else if (tipo === 'programas') {
            const coincidentes = programas.filter(p =>
                !terminoNormalizado || normalizarTextoBusqueda(p.nombrePrograma).includes(terminoNormalizado)
            )
            nuevosResultados = agruparProgramasPorInstitucion(coincidentes, instituciones, sedes)
        } else {
            // todas
            nuevosResultados = [
                ...instituciones
                    .filter(i => !terminoNormalizado || normalizarTextoBusqueda(i.nombreOficial).includes(terminoNormalizado))
                    .map(i => ({
                        tipo: 'institución', datos: i,
                        sedesRelacionadas: sedes.filter(s => s.idInstitucion === i.idInstitucion),
                        programasRelacionados: programas.filter(p => p.idInstitucion === i.idInstitucion)
                    })),
                ...sedes
                    .filter(s => !terminoNormalizado ||
                        normalizarTextoBusqueda(s.nombreSede).includes(terminoNormalizado) ||
                        normalizarTextoBusqueda(s.ciudad).includes(terminoNormalizado))
                    .map(s => ({
                        tipo: 'sede', datos: s,
                        institucionRelacionada: instituciones.find(i => i.idInstitucion === s.idInstitucion) || null,
                        programasRelacionados: programas.filter(p => p.idInstitucion === s.idInstitucion)
                    })),
                ...programas
                    .filter(p => !terminoNormalizado || normalizarTextoBusqueda(p.nombrePrograma).includes(terminoNormalizado))
                    .reduce((acumulado, programa) => {
                        const grupo = acumulado.find((item) => item?.institucionRelacionada?.idInstitucion === programa.idInstitucion)
                        const institucion = instituciones.find((item) => item.idInstitucion === programa.idInstitucion) || null

                        if (grupo) {
                            grupo.programasRelacionados.push(programa)
                            return acumulado
                        }

                        acumulado.push({
                            tipo: 'programa',
                            institucionRelacionada: institucion,
                            programasRelacionados: [programa],
                            sedesRelacionadas: sedes.filter((sede) => sede.idInstitucion === programa.idInstitucion)
                        })

                        return acumulado
                    }, [])
            ]
        }

        setResultados(nuevosResultados)
    }

    const manejarBuscar = async (e) => {
        e.preventDefault()

        if (debeElegirCategoria) {
            setIntentoBuscar(true)
            setMensajeValidacion(mensajeCategoria)
            setResultados([])
            return
        }

        if (categoriaSeleccionadaIncompatible) {
            setIntentoBuscar(true)
            setMensajeValidacion(mensajeCategoria)
            setResultados([])
            return
        }

        setIntentoBuscar(false)
        setMensajeValidacion('')
        setCargando(true)
        await buscar()
        setCargando(false)
    }

    return (
        <div className="seccionBusqueda">
            <h1 className="tituloSeccion">Búsqueda Avanzada</h1>

            <div className="contenedorBusqueda">
                <form onSubmit={manejarBuscar} className="formularioBusqueda">
                    <div className="campoBusqueda">
                        <input
                            type="text"
                            placeholder="Buscar universidades, sedes o programas..."
                            value={termino}
                            onChange={(e) => {
                                setTermino(e.target.value)
                                setMensajeValidacion('')
                            }}
                        />
                        <select value={tipo} onChange={(e) => { setTipo(e.target.value); setIntentoBuscar(false); setMensajeValidacion('') }}>
                            <option value="todas">Todas las categorías</option>
                            <option value="instituciones">Instituciones</option>
                            <option value="sedes">Sedes</option>
                            <option value="programas">Programas</option>
                        </select>
                        <button type="submit" className="boton botonPrimario">
                            🔍 Buscar
                        </button>
                    </div>
                </form>
                {intentoBuscar && (debeElegirCategoria || categoriaSeleccionadaIncompatible || mensajeValidacion) && (
                    <p className="avisoCategoria">{mensajeValidacion || mensajeCategoria}</p>
                )}
            </div>

            {cargando && (
                <div className="mensajeVacio">
                    <div className="iconoVacio"></div>
                    <p>Buscando...</p>
                </div>
            )}

            {!cargando && resultados.length === 0 && termino && !(intentoBuscar && debeElegirCategoria) && (
                <div className="mensajeVacio">
                    <div className="iconoVacio">🔍</div>
                    <p>No se encontraron resultados para "{termino}"</p>
                </div>
            )}

            {!cargando && resultados.length > 0 && (
                <div className="seccionResultados">
                    <h2>Resultados ({resultados.length})</h2>
                    <div className="contenedorResultados">
                        {resultados.map((result, idx) => (
                            <div key={idx} className={`resultadoBusqueda resultado${result.tipo.charAt(0).toUpperCase() + result.tipo.slice(1)}`}>
                                {result.tipo === 'institución' && (
                                    <>
                                        <h3> {result.datos.nombreOficial}</h3>
                                        <p><strong>Naturaleza:</strong> {result.datos.naturaleza}</p>
                                        {result.datos.sitioWeb && (
                                            <p>
                                                <strong>Sitio:</strong>{' '}
                                                <a
                                                    href={result.datos.sitioWeb}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    title="Abrir sitio oficial"
                                                >
                                                    {result.datos.sitioWeb}
                                                </a>
                                            </p>
                                        )}

                                        {result.sedesRelacionadas && result.sedesRelacionadas.length > 0 && (
                                            <div className="relacionados">
                                                <p><strong> Sedes ({result.sedesRelacionadas.length}):</strong></p>
                                                <ul>
                                                    {result.sedesRelacionadas.map(s => (
                                                        <li key={s.idSede}>{s.nombreSede} — {s.ciudad}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {result.programasRelacionados && result.programasRelacionados.length > 0 && (
                                            <div className="relacionados">
                                                <p><strong> Programas ({result.programasRelacionados.length}):</strong></p>
                                                <ul>
                                                    {result.programasRelacionados.map(p => (
                                                        <li key={p.idPrograma}>{p.nombrePrograma} — {p.nivelFormacion}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}
                                {result.tipo === 'sede' && (
                                    <>
                                        <h3> {result.datos.nombreSede}</h3>
                                        <p><strong>Ciudad:</strong> {result.datos.ciudad}</p>
                                        <p><strong>Dirección:</strong> {result.datos.direccionFisica}</p>
                                        {result.datos.esSedePrincipal && <p><strong>Sede principal</strong></p>}

                                        {result.institucionRelacionada && (
                                            <div className="relacionados">
                                                <p><strong> Universidad:</strong> {result.institucionRelacionada.nombreOficial}</p>
                                                {result.institucionRelacionada.sitioWeb && (
                                                    <p>
                                                        <strong>Sitio:</strong>{' '}
                                                        <a
                                                            href={result.institucionRelacionada.sitioWeb}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            title="Abrir sitio oficial"
                                                        >
                                                            {result.institucionRelacionada.sitioWeb}
                                                        </a>
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                        {result.programasRelacionados && result.programasRelacionados.length > 0 && (
                                            <div className="relacionados">
                                                <p><strong> Programas ({result.programasRelacionados.length}):</strong></p>
                                                <ul>
                                                    {result.programasRelacionados.map(p => (
                                                        <li key={p.idPrograma}>{p.nombrePrograma} — {p.nivelFormacion}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}
                                {result.tipo === 'programa' && (
                                    <>
                                        {result.institucionRelacionada && (
                                            <div className="relacionados">
                                                <h3>{result.institucionRelacionada.nombreOficial}</h3>
                                                <p><strong>Tipo de institución:</strong> {result.institucionRelacionada.naturaleza}</p>
                                                {result.institucionRelacionada.sitioWeb && (
                                                    <p>
                                                        <strong>URL:</strong>{' '}
                                                        <a
                                                            href={result.institucionRelacionada.sitioWeb}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            title="Abrir sitio oficial"
                                                        >
                                                            {result.institucionRelacionada.sitioWeb}
                                                        </a>
                                                    </p>
                                                )}
                                                {result.institucionRelacionada.fechaRegistro && (
                                                    <p><strong>Fecha de registro:</strong> {new Date(result.institucionRelacionada.fechaRegistro).toLocaleDateString()}</p>
                                                )}
                                            </div>
                                        )}
                                        {result.programasRelacionados && result.programasRelacionados.length > 0 && (
                                            <div className="relacionados">
                                                <p><strong>Programas coincidentes ({result.programasRelacionados.length}):</strong></p>
                                                <ul>
                                                    {result.programasRelacionados.map((programa) => (
                                                        <li key={programa.idPrograma}>
                                                            {programa.nombrePrograma} — {programa.nivelFormacion} — {programa.totalSemestres} semestres
                                                            {programa.costoSemestre !== null && programa.costoSemestre !== undefined && (
                                                                <> — ${Number(programa.costoSemestre).toLocaleString()}</>
                                                            )}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {result.sedesRelacionadas && result.sedesRelacionadas.length > 0 && (
                                            <div className="relacionados">
                                                <p><strong> Sedes ({result.sedesRelacionadas.length}):</strong></p>
                                                <ul>
                                                    {result.sedesRelacionadas.map(s => (
                                                        <li key={s.idSede}>{s.nombreSede} — {s.ciudad}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
