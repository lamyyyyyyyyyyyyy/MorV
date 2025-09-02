package com.hotel.hotel.controller;

import com.hotel.hotel.model.*;
import com.hotel.hotel.repository.*;
import com.hotel.hotel.service.CmiPaymentService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin("*")
public class PaymentController {

    private final CmiPaymentService cmiService;
    private final PaymentRepository paymentRepo;
    private final HotelRepository hotelRepo;
    private final RoomRepository roomRepo;

    public PaymentController(CmiPaymentService cmiService, PaymentRepository paymentRepo,
                             HotelRepository hotelRepo, RoomRepository roomRepo) {
        this.cmiService = cmiService;
        this.paymentRepo = paymentRepo;
        this.hotelRepo = hotelRepo;
        this.roomRepo = roomRepo;
    }

    // Original booking endpoint
    @PostMapping("/book/{roomId}")
    public ResponseEntity<?> bookRoom(@PathVariable Long roomId) {
        try {
            Room room = roomRepo.findById(roomId)
                                .orElseThrow(() -> new RuntimeException("Room not found"));

            // ⚠️ Disabled availability check for testing
            // if (room.getStatus() != RoomStatus.AVAILABLE) {
            //     return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Room not available");
            // }

            String orderId = UUID.randomUUID().toString();

            Payment payment = new Payment();
            payment.setOrderId(orderId);
            payment.setRoom(room);
            payment.setHotel(room.getHotel());
            payment.setAmount(room.getPrice());
            payment.setCurrency("MAD");
            payment.setStatus("PENDING");
            paymentRepo.save(payment);

            Map<String, String> cmiFields = cmiService.createPayment(
                    room.getPrice(),
                    orderId,
                    "http://localhost:5173/payment-success"
            );

            return ResponseEntity.ok(cmiFields);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body("Error booking room: " + e.getMessage());
        }
    }

    // Callback endpoint
    @PostMapping("/callback")
    public ResponseEntity<String> paymentCallback(@RequestParam Map<String,String> params) {
        String orderId = params.get("orderId");
        String responseCode = params.get("responseCode");

        if (orderId == null || responseCode == null) {
            return ResponseEntity.badRequest().body("Missing parameters");
        }

        Payment payment = paymentRepo.findAll().stream()
                .filter(p -> p.getOrderId().equals(orderId))
                .findFirst()
                .orElse(null);

        if (payment == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Payment not found");
        }

        if ("00".equals(responseCode)) {
            payment.setStatus("SUCCESS");
            payment.getRoom().setStatus(RoomStatus.BOOKED);
        } else {
            payment.setStatus("FAILED");
        }
        paymentRepo.save(payment);

        return ResponseEntity.ok("Payment " + payment.getStatus());
    }

    // ✅ Mock CMI endpoint for local testing
    @PostMapping("/mock-cmi")
    public ResponseEntity<Void> mockCmiPayment(@RequestParam Map<String, String> fields) {
        System.out.println("Received mock payment fields: " + fields);

        // Redirect to frontend success page
        HttpHeaders headers = new HttpHeaders();
        headers.add("Location", "http://localhost:5173/payment-success");
        return new ResponseEntity<>(headers, HttpStatus.FOUND);
    }
}
