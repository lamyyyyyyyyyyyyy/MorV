package com.hotel.hotel.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "hotels")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Hotel {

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
    private String stripeAccountId;

    @Column(length = 1000)
    private String imageUrl;
    private double averageNote;

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "hotel_id")
    private List<Room> rooms;
}
