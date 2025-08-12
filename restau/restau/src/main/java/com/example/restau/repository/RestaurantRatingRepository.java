package com.example.restau.repository;

import com.example.restau.model.RestaurantRating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RestaurantRatingRepository  extends JpaRepository<RestaurantRating, Long>{
    List<RestaurantRating> findByRestaurantId(Long restaurantId);

}
