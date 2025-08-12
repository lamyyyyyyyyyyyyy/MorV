package com.example.restau.controller;

import com.example.restau.model.Restaurant;
import com.example.restau.model.RestaurantTable;
import com.example.restau.repository.RestaurantRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*; // Missing in your paste


import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;


@RestController
@RequestMapping("/api/restaurants")
@CrossOrigin("*")
public class RestaurantController {
    
    private final RestaurantRepository restaurantRepo;

    public RestaurantController(RestaurantRepository restaurantRepo){
        this.restaurantRepo = restaurantRepo;
    }


    @GetMapping
    public List<Restaurant> getAllRestaurants() {
        return restaurantRepo.findAll();
    }

    @GetMapping("/user/{userId}")
    public List<Restaurant> getRestaurantsByUserId(@PathVariable("userId") String userId){
        return restaurantRepo.findByUserId(userId);
    }

    @GetMapping("/top")
    public List<Restaurant> getTopRestaurants(){
        return restaurantRepo.findByAverageNoteGreaterThanEqual(4.0);
    }


    @PostMapping
    public Restaurant addRestaurant(@RequestBody Restaurant restaurant){
        if (restaurant.getTables() != null){
           for (RestaurantTable table : restaurant.getTables()){
                table.setRestaurant(restaurant);
            }
        }
        return restaurantRepo.save(restaurant);
    }


    @GetMapping("/{id}")
    public Restaurant getRestaurant(@PathVariable Long id){
        return restaurantRepo.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Restaurant updateRestaurant(@PathVariable Long id, @RequestBody Restaurant restaurant){
        restaurant.setId(id);
        if(restaurant.getTables() != null){
            for (RestaurantTable table : restaurant.getTables()){
                table.setRestaurant(restaurant);
            }
        }
        return restaurantRepo.save(restaurant);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRestaurant(@PathVariable Long id){
        restaurantRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }


    @PostMapping("/upload-image")
    public ResponseEntity<String> uploadImage(@RequestParam("file") MultipartFile file){
        try {
            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path uploadDir = Paths.get("uploads");
            Files.createDirectories(uploadDir);
            Path filePath = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            return ResponseEntity.ok("/upload/" + fileName);
        } catch (IOException e){
            return ResponseEntity.status(500).body("image upload faild" + e.getMessage());
        }
    }
    
    @PutMapping("/{id}/tables")
    public Restaurant updateTables(@PathVariable Long id, @RequestBody List<RestaurantTable> updatedTables){
        Restaurant restaurant = restaurantRepo.findById(id).orElseThrow();
        for (RestaurantTable table :updatedTables){
            table.setRestaurant(restaurant);
        }
        restaurant.setTables(updatedTables);
        return restaurantRepo.save(restaurant);
    }

}
