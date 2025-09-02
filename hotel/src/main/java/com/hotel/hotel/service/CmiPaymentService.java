package com.hotel.hotel.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@Service
public class CmiPaymentService {

    @Value("${cmi.merchantId}")
    private String MERCHANT_ID;

    @Value("${cmi.secretKey}")
    private String SECRET_KEY;

    // Use local mock page for testing
    private static final String MOCK_CMI_URL = "http://localhost:8084/api/payments/mock-cmi";

    public Map<String, String> createPayment(double amount, String orderId, String returnUrl) {
        Map<String, String> fields = new HashMap<>();

        // Convert amount to cents
        BigDecimal amountInCents = BigDecimal.valueOf(amount)
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP);

        // Transaction date format
        String transactionDateTime = new SimpleDateFormat("yyyyMMddHHmmss").format(new Date());

        fields.put("merchantId", MERCHANT_ID);
        fields.put("orderId", orderId);
        fields.put("amount", amountInCents.toString());
        fields.put("currency", "504"); // MAD
        fields.put("normalReturnUrl", returnUrl);
        fields.put("cancelReturnUrl", returnUrl + "?status=cancel");
        fields.put("automaticResponseUrl", returnUrl + "/callback");
        fields.put("transactionDateTime", transactionDateTime);

        // Generate HMAC signature
        fields.put("signature", generateMac(fields));

        // Action URL points to mock page for testing
        fields.put("actionUrl", MOCK_CMI_URL);

        return fields;
    }

    private String generateMac(Map<String, String> fields) {
        try {
            List<String> keys = new ArrayList<>(fields.keySet());
            Collections.sort(keys, String.CASE_INSENSITIVE_ORDER);

            StringBuilder sb = new StringBuilder();
            for (String k : keys) {
                sb.append(k).append("=").append(fields.get(k)).append("&");
            }

            if (sb.length() > 0) sb.deleteCharAt(sb.length() - 1);

            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(SECRET_KEY.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(sb.toString().getBytes(StandardCharsets.UTF_8));

            StringBuilder hex = new StringBuilder();
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }

            return hex.toString().toUpperCase();
        } catch (Exception e) {
            throw new RuntimeException("Cannot generate MAC", e);
        }
    }
}
