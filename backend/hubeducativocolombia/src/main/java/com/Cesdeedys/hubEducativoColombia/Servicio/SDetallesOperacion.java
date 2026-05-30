package com.Cesdeedys.hubEducativoColombia.Servicio;

import com.Cesdeedys.hubEducativoColombia.DTOs.DDetallesOperacion;
import com.Cesdeedys.hubEducativoColombia.Modelo.MDetallesOperacion;
import com.Cesdeedys.hubEducativoColombia.Repositorio.IDetallesOperacion;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SDetallesOperacion {

    private static final Logger log = LoggerFactory.getLogger(SDetallesOperacion.class);
    @Autowired
    IDetallesOperacion iDetallesOperacion;

    public SDetallesOperacion(IDetallesOperacion iDetallesOperacion) {
        this.iDetallesOperacion = iDetallesOperacion;
    }




    // Consulta general
    public List<MDetallesOperacion> consultaGeneral() throws Exception {
        try {
            return iDetallesOperacion.findAll();
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    public List<DDetallesOperacion> consultaGeneralDTO() throws Exception {
        try {
            return iDetallesOperacion.findAll()
                    .stream()
                    .map(DDetallesOperacion::new)
                    .collect(Collectors.toList());
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // Consulta por ID
    public MDetallesOperacion consultaporid(Integer iddetalle) throws Exception {
        try {
            Optional<MDetallesOperacion> registro = iDetallesOperacion.findById(iddetalle);
            if (registro.isPresent())
                return registro.get();
            else
                throw new Exception("detalle no encontrado");
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }


    // Consultar por programa
    public MDetallesOperacion consultarporprograma(Integer idprograma) throws Exception {
        try {
            Optional<MDetallesOperacion> registro = iDetallesOperacion.findByProgramasacademicos_Idprograma(idprograma);
            if (registro.isPresent())
                return registro.get();
            else
                throw new Exception("Detalle no encontrado");
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // Consultar por programa
    public MDetallesOperacion consultapordetalle(Integer iddetalle) throws Exception {
        try {
            Optional<MDetallesOperacion> registro = iDetallesOperacion.findByiddetalle(iddetalle);
            if (registro.isPresent())
                return registro.get();
            else
                throw new Exception("Detalle no encontrado");
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // ADICIONAR
    public MDetallesOperacion adicionardetallesoperacion(MDetallesOperacion mDetallesOperacion) throws Exception {
        try {
            return iDetallesOperacion.save(mDetallesOperacion);
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    // ACTUALIZAR
    public MDetallesOperacion actualizardetallesoperacion(Integer iddetalle, MDetallesOperacion mDetallesOperacion) throws Exception {
        try {
            Optional<MDetallesOperacion> registroEncontrado = iDetallesOperacion.findById(iddetalle);
            if (registroEncontrado.isPresent()) {
                MDetallesOperacion reg = registroEncontrado.get();
                reg.setCostosemestre(mDetallesOperacion.getCostosemestre());
                reg.setModalidad(mDetallesOperacion.getModalidad());
                reg.setJornada(mDetallesOperacion.getJornada());
                reg.setEstudiantesactivos(mDetallesOperacion.getEstudiantesactivos());
                reg.setFechaactualizacion(mDetallesOperacion.getFechaactualizacion());
                return iDetallesOperacion.save(reg);
            } else {
                throw new Exception("Detalle no encontrado");
            }
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    // ELIMINAR
    public boolean eliminardetalleoperacion(Integer iddetalle) throws Exception {
        try {
            Optional<MDetallesOperacion> registroEncontrado = iDetallesOperacion.findById(iddetalle);
            if (registroEncontrado.isPresent()) {
                iDetallesOperacion.deleteById(iddetalle);
                return true;
            } else {
                throw new Exception("Detalle no encontrado");
            }
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }
}
