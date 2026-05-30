import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import apiService from '../services/apiService'
import './InstitucionDetalle.css'

export default function InstitucionDetalle() {
    const { id } = useParams()
    const [institucion, setInstitucion] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const cargarInstitucion = async () => {
            try {
                setCargando(true)
                setError('')
                const datos = await apiService.buscarInstitucionPorId(id)
                setInstitucion(datos)
            } catch (err) {
                setError(err.message || 'No fue posible cargar la institución')
            } finally {
                setCargando(false)
            }
        }

        cargarInstitucion()
    }, [id])

    if (cargando) {
        return (
            <div className="institucionDetalleEstado">
                <p>Cargando institución...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="institucionDetalleEstado">
                <p className="institucionDetalleError">{error}</p>
                <Link to="/buscar?tipo=instituciones" className="institucionDetalleVolver">
                    Volver a la búsqueda
                </Link>
            </div>
        )
    }

    if (!institucion) {
        return (
            <div className="institucionDetalleEstado">
                <p>No se encontró la institución solicitada.</p>
                <Link to="/buscar?tipo=instituciones" className="institucionDetalleVolver">
                    Volver a la búsqueda
                </Link>
            </div>
        )
    }

    const sedes = (institucion.sedes || []).map((sede) => ({
        ...sede,
        idSede: sede.idSede ?? sede.idsede
    }))
    const programas = (institucion.programas || []).map((programa) => ({
        ...programa,
        idPrograma: programa.idPrograma ?? programa.idprograma
    }))

    return (
        <div className="institucionDetalle">
            <div className="institucionDetalleCabecera">
                <p className="institucionDetalleEtiqueta">Institución</p>
                <h1>{institucion.nombreOficial}</h1>
                <p className="institucionDetalleMeta">
                    {institucion.naturaleza}
                    {institucion.fechaRegistro ? ` · Registrada el ${new Date(institucion.fechaRegistro).toLocaleDateString()}` : ''}
                </p>
                <div className="institucionDetalleAcciones">
                    <Link to="/buscar?tipo=instituciones" className="institucionDetalleBoton secundario">
                        Volver a la búsqueda
                    </Link>
                    {institucion.sitioWeb && (
                        <a
                            href={institucion.sitioWeb}
                            className="institucionDetalleBoton"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Sitio oficial
                        </a>
                    )}
                    <Link to="/instituciones" className="institucionDetalleBoton">
                        Ir a la sección privada
                    </Link>
                </div>
            </div>

            <div className="institucionDetalleTarjeta">
                <p>
                    <strong>ID:</strong> {institucion.idInstitucion}
                </p>
            </div>

            <div className="institucionDetalleGrid">
                <section className="institucionDetalleBloque">
                    <h2>Sedes ({sedes.length})</h2>
                    {sedes.length === 0 ? (
                        <p className="institucionDetalleVacio">No hay sedes registradas.</p>
                    ) : (
                        <ul>
                            {sedes.map((sede) => (
                                <li key={sede.idSede}>
                                    <strong>{sede.nombreSede}</strong> · {sede.ciudad}
                                    {sede.direccionFisica ? ` · ${sede.direccionFisica}` : ''}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="institucionDetalleBloque">
                    <h2>Programas ({programas.length})</h2>
                    {programas.length === 0 ? (
                        <p className="institucionDetalleVacio">No hay programas registrados.</p>
                    ) : (
                        <ul>
                            {programas.map((programa) => (
                                <li key={programa.idPrograma}>
                                    <strong>{programa.nombrePrograma}</strong> · {programa.nivelFormacion}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    )
}