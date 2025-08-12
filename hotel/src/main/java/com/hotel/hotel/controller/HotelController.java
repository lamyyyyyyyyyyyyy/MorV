 package com.hotel.hotel.controller;

import com.hotel.hotel.model.Hotel;
import com.hotel.hotel.model.Room;
import com.hotel.hotel.repository.HotelRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/hotels")
@CrossOrigin("*")
public class HotelController {

    private final HotelRepository hotelRepo;

    public HotelController(HotelRepository hotelRepo) {
        this.hotelRepo = hotelRepo;
    }

    @GetMapping
    public List<Hotel> getAllHotels() {
        return hotelRepo.findAll();
    }
    @GetMapping("/user/{userId}")
public List<Hotel> getHotelsByUserId(@PathVariable String userId) {
    return hotelRepo.findByUserId(userId);
}
    @GetMapping("/top")
    public List<Hotel> getTopHotels() {
        return hotelRepo.findByAverageNoteGreaterThanEqual(4.0);
    }

   @PostMapping
public Hotel addHotel(@RequestBody Hotel hotel) {
    if (hotel.getRooms() != null) {
        for (Room room : hotel.getRooms()) {
            room.setHotel(hotel); // Set the back-reference
        }
    }
    return hotelRepo.save(hotel);
}

    @GetMapping("/{id}")
    public Hotel getHotel(@PathVariable Long id) {
        return hotelRepo.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
public Hotel updateHotel(@PathVariable Long id, @RequestBody Hotel hotel) {
    hotel.setId(id);
    if (hotel.getRooms() != null) {
        for (Room room : hotel.getRooms()) {
            room.setHotel(hotel);
        }
    }
    return hotelRepo.save(hotel);
}


    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteHotel(@PathVariable Long id) {
        hotelRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/upload-image")
    public ResponseEntity<String> uploadImage(@RequestParam("file") MultipartFile file) {
        try {
            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path uploadDir = Paths.get("uploads");
            Files.createDirectories(uploadDir); // Crée le dossier s'il n'existe pas
            Path filePath = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            return ResponseEntity.ok("/uploads/" + fileName);
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Image upload failed: " + e.getMessage());
        }
    }

   @PutMapping("/{id}/rooms")
public Hotel updateRooms(@PathVariable Long id, @RequestBody List<Room> updatedRooms) {
    Hotel hotel = hotelRepo.findById(id).orElseThrow();
    for (Room room : updatedRooms) {
        room.setHotel(hotel);
    }
    hotel.setRooms(updatedRooms);
    return hotelRepo.save(hotel);
}

}

