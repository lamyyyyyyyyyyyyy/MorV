package com.hotel.hotel.repository;

import com.hotel.hotel.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByHotelId(Long hotelId);
}
