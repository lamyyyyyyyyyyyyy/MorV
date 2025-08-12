package com.transport.transport.repository;

import com.transport.transport.model.TransportRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository // ✅ Optional but recommended
public interface TransportRatingRepository extends JpaRepository<TransportRating, Long> {
    List<TransportRating> findByTransportId(Long transportId);
}
