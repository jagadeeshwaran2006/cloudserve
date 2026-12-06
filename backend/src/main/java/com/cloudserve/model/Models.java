package com.cloudserve.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Shared domain models for CloudServe single-table DynamoDB entities and API payloads.
 */
public final class Models {

    private Models() {
    }

    public static class UserProfile {
        public String id;
        public String name;
        public String email;
        public String role; // CUSTOMER, PROVIDER, ADMIN
        public String title;
        public String bio;
        public String location;
        public String verificationStatus; // APPROVED, PENDING, REJECTED
        public boolean available;
        public List<String> portfolioImages = new ArrayList<>();
        public List<String> skills = new ArrayList<>();
        public double rating;
        public int completedJobs;
    }

    public static class ServiceItem {
        public String id;
        public String providerId;
        public String providerName;
        public String title;
        public String category;
        public String description;
        public double price;
        public int deliveryDays;
        public double rating;
        public int reviewCount;
        public boolean available;
        public List<String> features = new ArrayList<>();
        public String createdAt;
    }

    public static class BookingRecord {
        public String id;
        public String serviceId;
        public String serviceTitle;
        public String customerId;
        public String customerName;
        public String providerId;
        public String providerName;
        public String date;
        public String timeSlot;
        public String status; // PENDING, ACCEPTED, IN_PROGRESS, COMPLETED, REJECTED, CANCELLED
        public double price;
        public String paymentStatus; // PAID, REFUNDED, PENDING
        public String notes;
        public String createdAt;
    }

    public static class ReviewRecord {
        public String id;
        public String serviceId;
        public String bookingId;
        public String providerId;
        public String customerId;
        public String customerName;
        public int rating;
        public String comment;
        public String providerReply;
        public String status; // PUBLISHED, HIDDEN
        public String createdAt;
    }

    public static class PaymentRecord {
        public String id;
        public String bookingId;
        public String customerId;
        public String providerId;
        public String serviceTitle;
        public double amount;
        public String currency;
        public String method;
        public String status; // PAID, REFUNDED
        public String reference;
        public String createdAt;
    }

    public static class NotificationRecord {
        public String id;
        public String userId;
        public String title;
        public String message;
        public String type; // BOOKING, PAYMENT, SYSTEM, REVIEW
        public boolean read;
        public String createdAt;
    }

    public static class SupportTicket {
        public String id;
        public String userId;
        public String userName;
        public String subject;
        public String category;
        public String description;
        public String status; // OPEN, IN_PROGRESS, RESOLVED
        public String adminNote;
        public String createdAt;
    }

    public static class CategoryItem {
        public String id;
        public String name;
        public String slug;
        public String description;
        public boolean active;
    }
}
