package com.Cesdeedys.hubEducativoColombia.Modelo;


import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "sedesinstituciones")
public class MSedesIntituciones {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idsede", nullable = false)
    private Integer idsede;

    @Column(name = "nombresede", length = 150, nullable = false)
    private String nombresede;

    @Column(name = "ciudad", length = 100, nullable = false)
    private String ciudad;

    @Column(name = "direccionfisica", length = 255, nullable = false)
    private String direccionfisica;

    @Column(name = "essedeprincipal", nullable = false)
    private Boolean essedeprincipal;

//    //Relaciones
//
    @ManyToOne
    @JoinColumn(name = "idinstitucion", referencedColumnName = "idinstitucion")
    @JsonBackReference
    private MInstituciones instituciones; //maybe es minsituciones pero no lo se - posible futuro error

    //Constructores

    public MSedesIntituciones(Integer idsede, String nombresede, String ciudad, String direccionfisica, Boolean essedeprincipal) {
        this.idsede = idsede;
        this.nombresede = nombresede;
        this.ciudad = ciudad;
        this.direccionfisica = direccionfisica;
        this.essedeprincipal = essedeprincipal;
    }

    public MSedesIntituciones() {
    }

    //Get and Set


    public Integer getIdsede() {
        return idsede;
    }

    public void setIdsede(Integer idsede) {
        this.idsede = idsede;
    }

    public String getNombresede() {
        return nombresede;
    }

    public void setNombresede(String nombresede) {
        this.nombresede = nombresede;
    }

    public String getCiudad() {
        return ciudad;
    }

    public void setCiudad(String ciudad) {
        this.ciudad = ciudad;
    }

    public String getDireccionfisica() {
        return direccionfisica;
    }

    public void setDireccionfisica(String direccionfisica) {
        this.direccionfisica = direccionfisica;
    }

    public Boolean getEssedeprincipal() {
        return essedeprincipal;
    }

    public void setEssedeprincipal(Boolean essedeprincipal) {
        this.essedeprincipal = essedeprincipal;
    }

    @JsonProperty("idinstitucion")
    public Integer getIdinstitucion() {
        return instituciones != null ? instituciones.getIdinstitucion() : null;
    }
}
