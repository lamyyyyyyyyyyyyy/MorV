package com.transport.transport.controller;

import com.transport.transport.model.TransportRating;
import com.transport.transport.repository.TransportRatingRepository;
import com.transport.transport.repository.TransportRepository;
import com.transport.transport.model.Transport;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transport-ratings") // Also fixed a typo: `trasport` -> `transport`
@CrossOrigin(origins = "*") // ✅ Fixed typo here
public class TransportRatingController {

    @Autowired
    private TransportRatingRepository ratingRepo;

    @Autowired
    private TransportRepository transportRepo;

    @PostMapping
    public ResponseEntity<TransportRating> submitRating(@RequestBody TransportRating rating) {
        TransportRating saved = ratingRepo.save(rating);
        updateAverageRating(rating.getTransportId());
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/transport/{transportId}")
    public List<TransportRating> getRatingsByTransport(@PathVariable Long transportId) {
        return ratingRepo.findByTransportId(transportId);
    }

    private void updateAverageRating(Long transportId) {
        List<TransportRating> ratings = ratingRepo.findByTransportId(transportId);
        double avg = ratings.stream().mapToInt(TransportRating::getNote).average().orElse(0.0);

        transportRepo.findById(transportId).ifPresent(transport -> {
            transport.setAverageNote(avg); // ✅ fixed typo: AverageNote not AverageNode
            transportRepo.save(transport);
        });
    }
}
