package com.transport.transport.controller;

import com.transport.transport.model.Transport;
import com.transport.transport.repository.TransportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/transports")
@CrossOrigin(origins = "*")
public class TransportController {

    @Autowired
    private TransportRepository transportRepository;

    private final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploads";

    @PostMapping
    public ResponseEntity<Transport> create(
            @RequestPart("data") Transport transport,
            @RequestPart(value = "carImage", required = false) MultipartFile carImage,
            @RequestPart(value = "ownerImage", required = false) MultipartFile ownerImage
    ) throws IOException {
        if (carImage != null && !carImage.isEmpty()) {
            String carImg = saveFile(carImage);
            transport.setCarImageUrl("/uploads/" + carImg);
        }
        if (ownerImage != null && !ownerImage.isEmpty()) {
            String ownerImg = saveFile(ownerImage);
            transport.setOwnerImageUrl("/uploads/" + ownerImg);
        }

        Transport savedTransport = transportRepository.save(transport);
        return ResponseEntity.ok(savedTransport);
    }

    @GetMapping("/user/{userId}")
public List<Transport> getByUserId(@PathVariable String userId) {
    return transportRepository.findByUserId(userId);
}


    @GetMapping
    public List<Transport> getAll() {
        return transportRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Transport> getById(@PathVariable Long id) {
        Optional<Transport> optionalTransport = transportRepository.findById(id);
        return optionalTransport.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Transport> update(
            @PathVariable Long id,
            @RequestPart("data") Transport updated,
            @RequestPart(value = "carImage", required = false) MultipartFile carImage,
            @RequestPart(value = "ownerImage", required = false) MultipartFile ownerImage
    ) throws IOException {
        Optional<Transport> optionalTransport = transportRepository.findById(id);
        if (optionalTransport.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Transport transport = optionalTransport.get();
        transport.setOwnerName(updated.getOwnerName());
        transport.setPhoneNumber(updated.getPhoneNumber());
        transport.setTargetLocation(updated.getTargetLocation()); // <-- corrected here
        transport.setAvailable(updated.isAvailable());
        transport.setCarName(updated.getCarName());
        transport.setUserId(updated.getUserId());

        if (carImage != null && !carImage.isEmpty()) {
            String carImg = saveFile(carImage);
            transport.setCarImageUrl("/uploads/" + carImg);
        }

        if (ownerImage != null && !ownerImage.isEmpty()) {
            String ownerImg = saveFile(ownerImage);
            transport.setOwnerImageUrl("/uploads/" + ownerImg);
        }

        Transport savedTransport = transportRepository.save(transport);
        return ResponseEntity.ok(savedTransport);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!transportRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        transportRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private String saveFile(MultipartFile file) throws IOException {
        String original = StringUtils.cleanPath(file.getOriginalFilename());
        String fileName = UUID.randomUUID() + "_" + original;
        File dir = new File(UPLOAD_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }
        file.transferTo(new File(dir, fileName));
        return fileName;
    }
}
