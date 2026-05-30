package com.Cesdeedys.hubEducativoColombia.DTOs;

import com.Cesdeedys.hubEducativoColombia.Modelo.MCalidadBeneficios;

public class DCalidadBeneficios {

    private Integer idBeneficio;
    private Integer idPrograma;
    private Boolean acreditacionAltaCalidad;
    private Boolean ofreceBecas;
    private Boolean dobleTitulacion;
    private Boolean requiereSegundoIdioma;

    public DCalidadBeneficios(MCalidadBeneficios calidad) {
        this.idBeneficio = calidad.getIdbeneficio();
        this.idPrograma = calidad.getProgramasacademicos() != null
                ? calidad.getProgramasacademicos().getIdprograma()
                : null;
        this.acreditacionAltaCalidad = calidad.getAcreditacionaltacalidad();
        this.ofreceBecas = calidad.getOfrecebecas();
        this.dobleTitulacion = calidad.getDobletitulacion();
        this.requiereSegundoIdioma = calidad.getRequieresegundoidioma();
    }

    public Integer getIdBeneficio() {
        return idBeneficio;
    }

    public Integer getIdPrograma() {
        return idPrograma;
    }

    public Boolean getAcreditacionAltaCalidad() {
        return acreditacionAltaCalidad;
    }

    public Boolean getOfreceBecas() {
        return ofreceBecas;
    }

    public Boolean getDobleTitulacion() {
        return dobleTitulacion;
    }

    public Boolean getRequiereSegundoIdioma() {
        return requiereSegundoIdioma;
    }
}
