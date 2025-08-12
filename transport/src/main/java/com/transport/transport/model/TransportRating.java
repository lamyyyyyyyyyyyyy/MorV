package com.transport.transport.model;

import jakarta.persistence.*; // ✅ correct spelling
import lombok.*;

@Entity
@Table(name = "transport_ratings") // ✅ table name added
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransportRating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long transportId;
    private Long userId;
    private int note;
}
