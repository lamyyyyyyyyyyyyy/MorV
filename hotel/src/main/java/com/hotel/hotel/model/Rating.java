package com.hotel.hotel.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ratings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long hotelId;  // Optional: use @ManyToOne to map to Hotel directly
    private Long userId;   // Optional: use @ManyToOne to map to User if needed
    private int note;
}
