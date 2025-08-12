package com.hotel.hotel.controller;

import com.hotel.hotel.model.Hotel;
import com.hotel.hotel.model.Rating;
import com.hotel.hotel.repository.HotelRepository;
import com.hotel.hotel.repository.RatingRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ratings")
@CrossOrigin("*")
public class RatingController {

    private final RatingRepository ratingRepo;
    private final HotelRepository hotelRepo;

    public RatingController(RatingRepository ratingRepo, HotelRepository hotelRepo) {
        this.ratingRepo = ratingRepo;
        this.hotelRepo = hotelRepo;
    }

    @PostMapping
    public Rating addRating(@RequestBody Rating rating) {
        // Save the new rating first
        Rating savedRating = ratingRepo.save(rating);

        // Get all ratings for the hotel
        List<Rating> ratings = ratingRepo.findByHotelId(savedRating.getHotelId());

        // Calculate the average note
        double avg = ratings.stream()
                            .mapToInt(Rating::getNote)
                            .average()
                            .orElse(0.0);

        // Find the hotel and update averageNote
        hotelRepo.findById(savedRating.getHotelId()).ifPresent(hotel -> {
            hotel.setAverageNote(avg);
            hotelRepo.save(hotel);
        });

        return savedRating;
    }
}
