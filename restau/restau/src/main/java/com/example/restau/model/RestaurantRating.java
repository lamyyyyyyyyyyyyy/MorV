package com.example.restau.model;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "restaurant_ratings")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class RestaurantRating {
    @Id
     @GeneratedValue(strategy = GenerationType.IDENTITY)
    

    private Long Id;
    private Long restaurantId;
    private Long userId;
    private int note;
}
