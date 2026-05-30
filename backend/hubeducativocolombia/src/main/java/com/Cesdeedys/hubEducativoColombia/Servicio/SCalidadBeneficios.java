package com.Cesdeedys.hubEducativoColombia.Servicio;

import com.Cesdeedys.hubEducativoColombia.DTOs.DCalidadBeneficios;
import com.Cesdeedys.hubEducativoColombia.Modelo.MCalidadBeneficios;
import com.Cesdeedys.hubEducativoColombia.Repositorio.ICalidadBeneficios;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SCalidadBeneficios {

    @Autowired
    ICalidadBeneficios iCalidadBeneficios;

    public SCalidadBeneficios(ICalidadBeneficios iCalidadBeneficios) {
        this.iCalidadBeneficios = iCalidadBeneficios;
    }


    // Consulta general
    public List<MCalidadBeneficios> consultaGeneral() throws Exception {
        try {
            return iCalidadBeneficios.findAll();
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    public List<DCalidadBeneficios> consultaGeneralDTO() throws Exception {
        try {
            return iCalidadBeneficios.findAll()
                    .stream()
                    .map(DCalidadBeneficios::new)
                    .collect(Collectors.toList());
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // Consulta por ID
    public MCalidadBeneficios consultaporid(Integer idbeneficio) throws Exception {
        try {
            Optional<MCalidadBeneficios> registro = iCalidadBeneficios.findById(idbeneficio);
            if (registro.isPresent())
                return registro.get();
            else
                throw new Exception("beneficio no encontrado");
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // Consultar por programa
    public MCalidadBeneficios consultarporprograma(Integer idprograma) throws Exception {
        try {
            Optional<MCalidadBeneficios> registro = iCalidadBeneficios.findByProgramasacademicos_Idprograma(idprograma);
            if (registro.isPresent())
                return registro.get();
            else
                throw new Exception("Información de calidad no encontrada");
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // Programas con becas
    public List<MCalidadBeneficios> buscarconbecas() throws Exception {
        try {
            return iCalidadBeneficios.findByofrecebecas(true); //Pregunta porque creo que también está malo, por qué no sería la variable "ofrece becas"??
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }

    // Programas acreditados
    public List<MCalidadBeneficios> buscaracreditados() throws Exception {
        try {
            return iCalidadBeneficios.findByacreditacionaltacalidad(true);
        } catch (Exception error) {
            throw new Exception(error.getMessage());
        }
    }


    // ADICIONAR
    public MCalidadBeneficios adicionarcalidadbeneficios(MCalidadBeneficios mCalidadBeneficios) throws Exception {
        try {
            return iCalidadBeneficios.save(mCalidadBeneficios);
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    // ACTUALIZAR
    public MCalidadBeneficios actualizarcalidadbeneficios(Integer idbeneficio, MCalidadBeneficios mCalidadBeneficios) throws Exception {
        try {
            Optional<MCalidadBeneficios> registroEncontrado = iCalidadBeneficios.findById(idbeneficio);
            if (registroEncontrado.isPresent()) {
                MCalidadBeneficios reg = registroEncontrado.get();
                reg.setAcreditacionaltacalidad(mCalidadBeneficios.getAcreditacionaltacalidad());
                reg.setOfrecebecas(mCalidadBeneficios.getOfrecebecas());
                reg.setDobletitulacion(mCalidadBeneficios.getDobletitulacion());
                reg.setRequieresegundoidioma(mCalidadBeneficios.getRequieresegundoidioma());
                return iCalidadBeneficios.save(reg);
            } else {
                throw new Exception("Registro no encontrado");
            }
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }

    // ELIMINAR
    public boolean eliminarcalidadbeneficios(Integer idbeneficio) throws Exception {
        try {
            Optional<MCalidadBeneficios> registroEncontrado = iCalidadBeneficios.findById(idbeneficio);
            if (registroEncontrado.isPresent()) {
                iCalidadBeneficios.deleteById(idbeneficio);
                return true;
            } else {
                throw new Exception("Registro calidad beneficio no encontrado");
            }
        } catch (Exception e) {
            throw new Exception(e.getMessage());
        }
    }
}
