package com.example.restau.model;

import jakarta.persistence.*;
import lombok.*;

import java.lang.annotation.Inherited;
import java.util.List;

@Entity
@Table(name = "restaurants")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long id;

    private String name;
    private double latitude;
     private double longitude;
    private String address;
    private String videoUrl;
    private String userId;
    private String phoneNumber;

    @Column(length = 1000)
    private String imageUrl;
    private double averageNote;

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "restaurant_id")
    private List<RestaurantTable> tables;
}
