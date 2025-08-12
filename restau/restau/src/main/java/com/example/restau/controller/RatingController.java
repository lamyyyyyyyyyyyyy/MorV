package com.example.restau.controller;

import com.example.restau.model.RestaurantRating;
import com.example.restau.model.Restaurant;
import com.example.restau.repository.RestaurantRepository;
import com.example.restau.repository.RestaurantRatingRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/restaurant-rating")
@CrossOrigin("*")

public class RatingController {
    private final RestaurantRatingRepository ratingRepo;
    private final RestaurantRepository restaurantRepo;

    public RatingController(RestaurantRatingRepository ratingRepo, RestaurantRepository restaurantRepo){
        this.ratingRepo = ratingRepo;
        this.restaurantRepo = restaurantRepo;
    }

    @PostMapping
    public RestaurantRating addRating(@RequestBody RestaurantRating rating){
        RestaurantRating savedRating = ratingRepo.save(rating);

        List<RestaurantRating> ratings = ratingRepo.findByRestaurantId(savedRating.getRestaurantId());
        
        double avg = ratings.stream()
                             .mapToInt(RestaurantRating::getNote)
                             .average()
                             .orElse(0.0);

        
        restaurantRepo.findById(savedRating.getRestaurantId()).ifPresent(restaurant -> {
            restaurant.setAverageNote(avg);
            restaurantRepo.save(restaurant);
        });

        return savedRating;
    }

    
}
