package com.home.places.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "lieux")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Lieu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

   @Lob
    private String description;

    private String imageUrl;

    @ManyToOne
    @JoinColumn(name = "city_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private City city;
}
