package com.transport.transport.repository;

import com.transport.transport.model.Transport;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;



public interface TransportRepository extends JpaRepository<Transport, Long> {
    List<Transport> findByAverageNoteGreaterThanEqual(double note);
     List<Transport> findByUserId(String userId);
} 