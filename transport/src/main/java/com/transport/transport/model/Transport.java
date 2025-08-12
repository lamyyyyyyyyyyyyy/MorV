package com.transport.transport.model;

import jakarta.persistence.*;  // ✅ Fixed typo
import lombok.*;

@Entity
@Table(name = "transports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String ownerName;
    private String phoneNumber;
    private String carName;
    private String targetLocation;
    private boolean available;

    private String carImageUrl;
    private String ownerImageUrl;
    private double averageNote;

    private String userId;
}
