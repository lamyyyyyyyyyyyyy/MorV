package com.auth.auth.controller;

import com.auth.auth.model.User;
import com.auth.auth.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*") // Adjust this for production
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");

        try {
           Map<String, Object> response = authService.login(email, password);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

   @PostMapping("/register")
public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
    try {
        Map<String, Object> response = authService.register(
                request.get("firstName"),
                request.get("lastName"),
                request.get("email"),
                request.get("phone"),
                request.get("password"),
                request.get("country"),
                request.get("language"),
                request.get("role") // optional
        );
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
    }
}

@GetMapping("/users")
public List<User> getAllUsers() {
    return authService.getAllUsers();
}

@GetMapping("/users/{id}")
public User getUser(@PathVariable Long id) {
    return authService.getUserById(id);
}

@PostMapping("/users")
public User createUser(@RequestBody User user) {
    return authService.createUser(user);
}

@PutMapping("/users/{id}")
public User updateUser(@PathVariable Long id, @RequestBody User user) {
    return authService.updateUser(id, user);
}

@DeleteMapping("/users/{id}")
public ResponseEntity<?> deleteUser(@PathVariable Long id) {
    authService.deleteUser(id);
    return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
}
}
