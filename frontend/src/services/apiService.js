const BACKEND_URL = 'http://127.0.0.1:8080'
const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').trim()

const NATURALEZA_CODES = {
    ['P\u00fablica']: 'PUBLICA',
    Privada: 'PRIVADA',
    Mixta: 'MIXTA',
    PUBLICA: 'PUBLICA',
    PRIVADA: 'PRIVADA',
    MIXTA: 'MIXTA'
}

const NATURALEZA_LABELS = {
    PUBLICA: 'Publica',
    PRIVADA: 'Privada',
    MIXTA: 'Mixta'
}

const hoy = () => new Date().toISOString().slice(0, 10)

const normalizarRol = (rol = 'usuario') => {
    const rolNormalizado = String(rol || '').trim().toUpperCase()

    if (rolNormalizado === 'USUARIO') {
        return 'USER'
    }

    return rolNormalizado || 'USER'
}

const request = async (endpoint, options = {}) => {
    const headers = {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers,
        ...options
    })

    const contentType = response.headers.get('content-type') || ''
    const payload = contentType.includes('application/json')
        ? await response.json().catch(() => null)
        : await response.text().catch(() => null)

    if (!response.ok) {
        const mensaje = typeof payload === 'string'
            ? payload
            : payload?.mensaje || payload?.message || `Error HTTP ${response.status}`
        throw new Error(mensaje)
    }

    return payload
}

const requestOpcional = async (endpoint, fallback) => {
    try {
        return await request(endpoint)
    } catch (_error) {
        return fallback
    }
}

const normalizarInstitucion = (institucion = {}) => {
    const idInstitucion = institucion.idInstitucion ?? institucion.idinstitucion
    const naturalezaCodigo = NATURALEZA_CODES[institucion.naturaleza] || institucion.naturaleza

    return {
        ...institucion,
        idInstitucion,
        nombreOficial: institucion.nombreOficial ?? institucion.nombreoficial ?? '',
        naturaleza: NATURALEZA_LABELS[naturalezaCodigo] || institucion.naturaleza,
        naturalezaCodigo,
        sitioWeb: institucion.sitioWeb ?? institucion.sitioweb ?? '',
        fechaRegistro: institucion.fechaRegistro ?? institucion.fecharegistro ?? hoy()
    }
}

const normalizarSede = (sede = {}) => {
    const institucion = sede.instituciones || sede.institucion || {}

    return {
        ...sede,
        idSede: sede.idSede ?? sede.idsede,
        idInstitucion: sede.idInstitucion ?? sede.idinstitucion ?? institucion.idInstitucion ?? institucion.idinstitucion,
        nombreSede: sede.nombreSede ?? sede.nombresede ?? '',
        ciudad: sede.ciudad ?? '',
        direccionFisica: sede.direccionFisica ?? sede.direccionfisica ?? '',
        esSedePrincipal: sede.esSedePrincipal ?? sede.essedeprincipal ?? false
    }
}

const normalizarPrograma = (programa = {}) => {
    const institucion = programa.instituciones || programa.institucion || {}

    return {
        ...programa,
        idPrograma: programa.idPrograma ?? programa.idprograma,
        idInstitucion: programa.idInstitucion ?? programa.idinstitucion ?? institucion.idInstitucion ?? institucion.idinstitucion,
        codigoSnies: programa.codigoSnies ?? programa.codigosnies ?? '',
        nombrePrograma: programa.nombrePrograma ?? programa.nombreprograma ?? '',
        nivelFormacion: programa.nivelFormacion ?? programa.nivelformacion ?? 'PREGRADO',
        totalSemestres: programa.totalSemestres ?? programa.totalsemestres ?? 1,
        estaActivo: programa.estaActivo ?? programa.estaactivo ?? true
    }
}

const normalizarDetalleOperacion = (detalle = {}) => {
    const programa = detalle.programasacademicos || detalle.programa || {}

    return {
        ...detalle,
        idDetalle: detalle.idDetalle ?? detalle.iddetalle,
        idPrograma: detalle.idPrograma ?? detalle.idprograma ?? programa.idPrograma ?? programa.idprograma,
        costoSemestre: detalle.costoSemestre ?? detalle.costosemestre ?? 0,
        modalidad: detalle.modalidad ?? 'PRESENCIAL',
        jornada: detalle.jornada ?? 'DIURNA',
        estudiantesActivos: detalle.estudiantesActivos ?? detalle.estudiantesactivos ?? 0,
        fechaActualizacion: detalle.fechaActualizacion ?? detalle.fechaactualizacion
    }
}

const normalizarCalidadBeneficio = (calidad = {}) => {
    const programa = calidad.programasacademicos || calidad.programa || {}

    return {
        ...calidad,
        idBeneficio: calidad.idBeneficio ?? calidad.idbeneficio,
        idPrograma: calidad.idPrograma ?? calidad.idprograma ?? programa.idPrograma ?? programa.idprograma,
        acreditacionAltaCalidad: calidad.acreditacionAltaCalidad ?? calidad.acreditacionaltacalidad ?? false,
        ofreceBecas: calidad.ofreceBecas ?? calidad.ofrecebecas ?? false,
        dobleTitulacion: calidad.dobleTitulacion ?? calidad.dobletitulacion ?? false,
        requiereSegundoIdioma: calidad.requiereSegundoIdioma ?? calidad.requieresegundoidioma ?? false
    }
}

const normalizarUsuario = (usuario = {}) => ({
    ...usuario,
    idUsuario: usuario.idUsuario ?? usuario.idusuario,
    nombreCompleto: usuario.nombreCompleto ?? usuario.nombrecompleto ?? '',
    correoElectronico: usuario.correoElectronico ?? usuario.correoelectronico ?? '',
    hashContrasena: usuario.hashContrasena ?? usuario.hashcontrasena ?? '',
    ocupacion: usuario.ocupacion ?? 'OTRO',
    rol: normalizarRol(usuario.rol),
    estaActivo: usuario.estaActivo ?? usuario.estaactivo ?? true,
    fechaCreacion: usuario.fechaCreacion ?? usuario.fechacreacion ?? hoy(),
    fechaModificacion: usuario.fechaModificacion ?? usuario.fechamodificacion ?? hoy()
})

const prepararInstitucion = (datos = {}) => ({
    nombreoficial: String(datos.nombreOficial ?? datos.nombreoficial ?? '').trim(),
    naturaleza: NATURALEZA_CODES[datos.naturaleza] || datos.naturaleza || 'PUBLICA',
    sitioweb: String(datos.sitioWeb ?? datos.sitioweb ?? '').trim(),
    fecharegistro: datos.fechaRegistro ?? datos.fecharegistro ?? hoy()
})

const prepararSede = (datos = {}) => {
    const idInstitucion = datos.idInstitucion ?? datos.idinstitucion

    return {
        nombresede: String(datos.nombreSede ?? datos.nombresede ?? '').trim(),
        ciudad: String(datos.ciudad ?? '').trim(),
        direccionfisica: String(datos.direccionFisica ?? datos.direccionfisica ?? '').trim(),
        essedeprincipal: Boolean(datos.esSedePrincipal ?? datos.essedeprincipal),
        ...(idInstitucion ? { instituciones: { idinstitucion: Number(idInstitucion) } } : {})
    }
}

const prepararPrograma = (datos = {}) => {
    const idInstitucion = datos.idInstitucion ?? datos.idinstitucion

    return {
        codigosnies: String(datos.codigoSnies ?? datos.codigosnies ?? '').trim(),
        nombreprograma: String(datos.nombrePrograma ?? datos.nombreprograma ?? '').trim(),
        nivelformacion: datos.nivelFormacion ?? datos.nivelformacion ?? 'PREGRADO',
        totalsemestres: Number(datos.totalSemestres ?? datos.totalsemestres ?? 1),
        estaactivo: datos.estaActivo ?? datos.estaactivo ?? true,
        ...(idInstitucion ? { instituciones: { idinstitucion: Number(idInstitucion) } } : {})
    }
}

const prepararDetalleOperacion = (datos = {}, idPrograma) => ({
    costosemestre: Number(datos.costoSemestre ?? datos.costosemestre ?? 0),
    modalidad: datos.modalidad ?? 'PRESENCIAL',
    jornada: datos.jornada ?? 'DIURNA',
    estudiantesactivos: Number(datos.estudiantesActivos ?? datos.estudiantesactivos ?? 0),
    fechaactualizacion: datos.fechaActualizacion ?? datos.fechaactualizacion ?? hoy(),
    programasacademicos: { idprograma: Number(idPrograma) }
})

const prepararCalidadBeneficio = (datos = {}, idPrograma) => ({
    acreditacionaltacalidad: Boolean(datos.acreditacionAltaCalidad ?? datos.acreditacionaltacalidad),
    ofrecebecas: Boolean(datos.ofreceBecas ?? datos.ofrecebecas),
    dobletitulacion: Boolean(datos.dobleTitulacion ?? datos.dobletitulacion),
    requieresegundoidioma: Boolean(datos.requiereSegundoIdioma ?? datos.requieresegundoidioma),
    programasacademicos: { idprograma: Number(idPrograma) }
})

const prepararUsuario = (datos = {}, usuarioActual = {}) => {
    const fechaActual = hoy()

    return {
        nombrecompleto: String(datos.nombreCompleto ?? datos.nombrecompleto ?? '').trim(),
        correoelectronico: String(datos.correoElectronico ?? datos.correoelectronico ?? '').trim().toLowerCase(),
        hashcontrasena: datos.hashContrasena ?? datos.hashcontrasena ?? usuarioActual.hashContrasena ?? '123456',
        ocupacion: datos.ocupacion ?? usuarioActual.ocupacion ?? 'OTRO',
        rol: normalizarRol(datos.rol ?? usuarioActual.rol),
        estaactivo: datos.estaActivo ?? datos.estaactivo ?? usuarioActual.estaActivo ?? true,
        fechacreacion: datos.fechaCreacion ?? usuarioActual.fechaCreacion ?? fechaActual,
        fechamodificacion: fechaActual
    }
}

const listarInstituciones = async () => {
    const instituciones = await request('/instituciones')
    return Array.isArray(instituciones) ? instituciones.map(normalizarInstitucion) : []
}

const buscarInstitucionPorId = async (id) => {
    const institucion = await request(`/instituciones/${id}`)
    return institucion ? normalizarInstitucion(institucion) : null
}

const listarSedes = async () => {
    const sedes = await requestOpcional('/sedes', [])
    return Array.isArray(sedes) ? sedes.map(normalizarSede) : []
}

const listarProgramas = async () => {
    const programas = await request('/programas')
    return Array.isArray(programas) ? programas.map(normalizarPrograma) : []
}

const listarUsuarios = async () => {
    const usuarios = await request('/usuarios')
    return Array.isArray(usuarios) ? usuarios.map(normalizarUsuario) : []
}

const listarDetallesOperacion = async () => {
    const detalles = await request('/detalles')
    return Array.isArray(detalles) ? detalles.map(normalizarDetalleOperacion) : []
}

const listarCalidadBeneficios = async () => {
    const calidad = await request('/calidad')
    return Array.isArray(calidad) ? calidad.map(normalizarCalidadBeneficio) : []
}

const guardarDetalleOperacion = async (datos, idPrograma) => {
    const detalleExistente = (await listarDetallesOperacion())
        .find((detalle) => Number(detalle.idPrograma) === Number(idPrograma))
    const endpoint = detalleExistente?.idDetalle ? `/detalles/${detalleExistente.idDetalle}` : '/detalles'
    const method = detalleExistente?.idDetalle ? 'PUT' : 'POST'

    return normalizarDetalleOperacion(await request(endpoint, {
        method,
        body: JSON.stringify(prepararDetalleOperacion(datos, idPrograma))
    }))
}

const guardarCalidadBeneficio = async (datos, idPrograma) => {
    const calidadExistente = (await listarCalidadBeneficios())
        .find((calidad) => Number(calidad.idPrograma) === Number(idPrograma))
    const endpoint = calidadExistente?.idBeneficio ? `/calidad/${calidadExistente.idBeneficio}` : '/calidad'
    const method = calidadExistente?.idBeneficio ? 'PUT' : 'POST'

    return normalizarCalidadBeneficio(await request(endpoint, {
        method,
        body: JSON.stringify(prepararCalidadBeneficio(datos, idPrograma))
    }))
}

const deduplicarPorId = (items = [], campoId = '') => {
    const vistos = new Set()

    return items.filter((item) => {
        const id = item?.[campoId]
        if (id === undefined || id === null) {
            return true
        }
        if (vistos.has(id)) {
            return false
        }
        vistos.add(id)
        return true
    })
}

const normalizarTextoBusqueda = (valor = '') => String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const buscarInstituciones = async (termino = '') => {
    const consulta = String(termino || '').trim()

    if (!consulta) {
        return listarInstituciones()
    }

    const instituciones = await requestOpcional(`/instituciones/buscar?nombreoficial=${encodeURIComponent(consulta)}`, [])
    const institucionesNormalizadas = Array.isArray(instituciones) ? instituciones.map(normalizarInstitucion) : []

    if (institucionesNormalizadas.length > 0) {
        return institucionesNormalizadas
    }

    const consultaNormalizada = normalizarTextoBusqueda(consulta)
    const todas = await listarInstituciones()
    return todas.filter((institucion) =>
        normalizarTextoBusqueda(institucion.nombreOficial).includes(consultaNormalizada)
    )
}

const buscarSedes = async (termino = '') => {
    const consulta = String(termino || '').trim()

    if (!consulta) {
        return listarSedes()
    }

    const [porNombre, porCiudad] = await Promise.all([
        requestOpcional(`/sedes/nombre?nombre=${encodeURIComponent(consulta)}`, []),
        requestOpcional(`/sedes/ciudad?ciudad=${encodeURIComponent(consulta)}`, [])
    ])

    const sedes = [...(Array.isArray(porNombre) ? porNombre : []), ...(Array.isArray(porCiudad) ? porCiudad : [])]
        .map(normalizarSede)

    const sedesDedupe = deduplicarPorId(sedes, 'idSede')

    if (sedesDedupe.length > 0) {
        return sedesDedupe
    }

    const consultaNormalizada = normalizarTextoBusqueda(consulta)
    const todas = await listarSedes()
    return todas.filter((sede) => [sede.nombreSede, sede.ciudad, sede.direccionFisica]
        .map(normalizarTextoBusqueda)
        .some((valor) => valor.includes(consultaNormalizada))
    )
}

const buscarProgramas = async (termino = '') => {
    const consulta = String(termino || '').trim()

    if (!consulta) {
        return listarProgramas()
    }

    const programas = await requestOpcional(`/programas/nombre?nombre=${encodeURIComponent(consulta)}`, [])
    const programasNormalizados = Array.isArray(programas) ? programas.map(normalizarPrograma) : []

    if (programasNormalizados.length > 0) {
        return programasNormalizados
    }

    const consultaNormalizada = normalizarTextoBusqueda(consulta)
    const todos = await listarProgramas()
    return todos.filter((programa) =>
        normalizarTextoBusqueda(programa.nombrePrograma).includes(consultaNormalizada)
    )
}

const buscarUsuarioNormalizado = async (id) => {
    const usuario = await request(`/usuarios/${id}`)
    return normalizarUsuario(usuario)
}

export const apiService = {
    // Mantiene la interfaz del front, pero consulta endpoints reales de Spring Boot.
    sincronizar: async () => {
        const [
            instituciones,
            sedesInstitucion,
            programasAcademicos,
            detallesOperacion,
            calidadBeneficios,
            usuarios
        ] = await Promise.all([
            listarInstituciones(),
            listarSedes(),
            listarProgramas(),
            listarDetallesOperacion(),
            listarCalidadBeneficios(),
            listarUsuarios()
        ])

        return {
            instituciones,
            sedesInstitucion,
            programasAcademicos,
            detallesOperacion,
            calidadBeneficios,
            usuarios
        }
    },

    healthCheck: async () => {
        await request('/instituciones')
        return true
    },

    buscarInstitucionPorId,

    buscarRecursos: async ({ tipo = 'todas', termino = '' } = {}) => {
        const [base, instituciones, sedesInstitucion, programasAcademicos] = await Promise.all([
            apiService.sincronizar(),
            tipo === 'instituciones' || tipo === 'todas' ? buscarInstituciones(termino) : Promise.resolve([]),
            tipo === 'sedes' || tipo === 'todas' ? buscarSedes(termino) : Promise.resolve([]),
            tipo === 'programas' || tipo === 'todas' ? buscarProgramas(termino) : Promise.resolve([])
        ])

        return {
            ...base,
            instituciones: tipo === 'instituciones' || tipo === 'todas' ? instituciones : (base.instituciones || []),
            sedesInstitucion: tipo === 'sedes' || tipo === 'todas' ? sedesInstitucion : (base.sedesInstitucion || []),
            programasAcademicos: tipo === 'programas' || tipo === 'todas' ? programasAcademicos : (base.programasAcademicos || [])
        }
    },

    crearInstitucion: async (datos) => normalizarInstitucion(await request('/instituciones', {
        method: 'POST',
        body: JSON.stringify(prepararInstitucion(datos))
    })),

    actualizarInstitucion: async (id, datos) => normalizarInstitucion(await request(`/instituciones/${id}`, {
        method: 'PUT',
        body: JSON.stringify(prepararInstitucion(datos))
    })),

    eliminarInstitucion: (id) => request(`/instituciones/${id}`, {
        method: 'DELETE'
    }),

    crearSede: async (datos) => normalizarSede(await request('/sedes', {
        method: 'POST',
        body: JSON.stringify(prepararSede(datos))
    })),

    actualizarSede: async (id, datos) => normalizarSede(await request(`/sedes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(prepararSede(datos))
    })),

    eliminarSede: (id) => request(`/sedes/${id}`, {
        method: 'DELETE'
    }),

    registrarUsuario: async (datos) => normalizarUsuario(await request('/usuarios', {
        method: 'POST',
        body: JSON.stringify(prepararUsuario(datos))
    })),

    crearUsuario: async (datos) => normalizarUsuario(await request('/usuarios', {
        method: 'POST',
        body: JSON.stringify(prepararUsuario(datos))
    })),

    actualizarUsuario: async (id, datos) => {
        const usuarioActual = await buscarUsuarioNormalizado(id)
        return normalizarUsuario(await request(`/usuarios/${id}`, {
            method: 'PUT',
            body: JSON.stringify(prepararUsuario(datos, usuarioActual))
        }))
    },

    eliminarUsuario: (id) => request(`/usuarios/${id}`, {
        method: 'DELETE'
    }),

    crearPrograma: async (datos) => {
        const programa = normalizarPrograma(await request('/programas', {
            method: 'POST',
            body: JSON.stringify(prepararPrograma(datos))
        }))

        await Promise.all([
            guardarDetalleOperacion(datos, programa.idPrograma),
            guardarCalidadBeneficio(datos, programa.idPrograma)
        ])

        return programa
    },

    actualizarPrograma: async (id, datos) => {
        const programa = normalizarPrograma(await request(`/programas/${id}`, {
            method: 'PUT',
            body: JSON.stringify(prepararPrograma(datos))
        }))

        await Promise.all([
            guardarDetalleOperacion(datos, id),
            guardarCalidadBeneficio(datos, id)
        ])

        return programa
    },

    eliminarPrograma: (id) => request(`/programas/${id}`, {
        method: 'DELETE'
    })
}

export default apiService
