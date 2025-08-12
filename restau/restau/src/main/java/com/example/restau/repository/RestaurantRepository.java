package com.example.restau.repository;

import  com.example.restau.model.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    List<Restaurant> findByAverageNoteGreaterThanEqual(double note);

    List<Restaurant> findByUserId(String userId);
    
}
