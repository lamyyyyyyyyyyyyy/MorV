package com.home.places.controller;

import com.home.places.model.City;
import com.home.places.model.Lieu;
import com.home.places.repository.CityRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/cities")
@CrossOrigin("*")
public class CityController {

    private final CityRepository cityRepo;

    public CityController(CityRepository cityRepo) {
        this.cityRepo = cityRepo;
    }

    // Get all cities
    @GetMapping
    public List<City> getAllCities() {
        return cityRepo.findAll();
    }

    // Add a new city
    @PostMapping
    public City addCity(@RequestBody City city) {
        if (city.getLieux() != null) {
            for (Lieu lieu : city.getLieux()) {
                lieu.setCity(city); // Set back-reference
            }
        }
        return cityRepo.save(city);
    }

    // Get city by ID
    @GetMapping("/{id}")
    public City getCity(@PathVariable Long id) {
        return cityRepo.findById(id).orElse(null);
    }

    // Update city
    @PutMapping("/{id}")
    public City updateCity(@PathVariable Long id, @RequestBody City city) {
        city.setId(id);
        if (city.getLieux() != null) {
            for (Lieu lieu : city.getLieux()) {
                lieu.setCity(city);
            }
        }
        return cityRepo.save(city);
    }

    // Delete city
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCity(@PathVariable Long id) {
        cityRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // Upload image for a lieu (stored locally)
    @PostMapping("/upload-image")
    public ResponseEntity<String> uploadImage(@RequestParam("file") MultipartFile file) {
        try {
            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path uploadDir = Paths.get("uploads");
            Files.createDirectories(uploadDir); // create if not exists
            Path filePath = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            return ResponseEntity.ok("/uploads/" + fileName);
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Image upload failed: " + e.getMessage());
        }
    }

    // Update all lieux of a city
    @PutMapping("/{id}/lieux")
    public City updateLieux(@PathVariable Long id, @RequestBody List<Lieu> updatedLieux) {
        City city = cityRepo.findById(id).orElseThrow();
        for (Lieu lieu : updatedLieux) {
            lieu.setCity(city);
        }
        city.setLieux(updatedLieux);
        return cityRepo.save(city);
    }
}
