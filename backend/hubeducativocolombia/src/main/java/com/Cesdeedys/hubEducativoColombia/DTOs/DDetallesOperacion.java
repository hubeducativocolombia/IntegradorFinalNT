package com.Cesdeedys.hubEducativoColombia.DTOs;

import com.Cesdeedys.hubEducativoColombia.Modelo.MDetallesOperacion;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DDetallesOperacion {

    private Integer idDetalle;
    private Integer idPrograma;
    private BigDecimal costoSemestre;
    private String modalidad;
    private String jornada;
    private Integer estudiantesActivos;
    private LocalDate fechaActualizacion;

    public DDetallesOperacion(MDetallesOperacion detalle) {
        this.idDetalle = detalle.getIddetalle();
        this.idPrograma = detalle.getProgramasacademicos() != null
                ? detalle.getProgramasacademicos().getIdprograma()
                : null;
        this.costoSemestre = detalle.getCostosemestre();
        this.modalidad = detalle.getModalidad();
        this.jornada = detalle.getJornada();
        this.estudiantesActivos = detalle.getEstudiantesactivos();
        this.fechaActualizacion = detalle.getFechaactualizacion();
    }

    public Integer getIdDetalle() {
        return idDetalle;
    }

    public Integer getIdPrograma() {
        return idPrograma;
    }

    public BigDecimal getCostoSemestre() {
        return costoSemestre;
    }

    public String getModalidad() {
        return modalidad;
    }

    public String getJornada() {
        return jornada;
    }

    public Integer getEstudiantesActivos() {
        return estudiantesActivos;
    }

    public LocalDate getFechaActualizacion() {
        return fechaActualizacion;
    }
}
