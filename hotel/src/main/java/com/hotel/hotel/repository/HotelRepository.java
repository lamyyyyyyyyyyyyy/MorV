package com.hotel.hotel.repository;

import com.hotel.hotel.model.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Long> {
    List<Hotel> findByAverageNoteGreaterThanEqual(double note);

    List<Hotel> findByUserId(String userId);
}

