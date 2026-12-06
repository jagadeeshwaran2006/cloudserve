package com.cloudserve.service;

import com.cloudserve.model.Models.*;
import com.cloudserve.repository.MarketplaceRepository;

import java.time.Instant;
import java.util.*;

/**
 * Logical domain services (Service catalog, Booking lifecycle, Reviews, Payments,
 * Notifications, Support Tickets, and Admin operations) inside the Lambda monolith.
 */
public class MarketplaceService {

    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
            "PENDING", Set.of("ACCEPTED", "REJECTED", "CANCELLED"),
            "ACCEPTED", Set.of("IN_PROGRESS", "CANCELLED"),
            "IN_PROGRESS", Set.of("COMPLETED")
    );

    private final MarketplaceRepository repo;

    public MarketplaceService(MarketplaceRepository repo) {
        this.repo = repo;
    }

    public List<ServiceItem> listServices(String category, String query) {
        List<ServiceItem> all = repo.listServices();
        List<ServiceItem> filtered = new ArrayList<>();
        String q = query == null ? "" : query.trim().toLowerCase();
        for (ServiceItem s : all) {
            if (category != null && !category.isBlank() && !category.equalsIgnoreCase("ALL")
                    && !category.equalsIgnoreCase(s.category)) {
                continue;
            }
            if (!q.isEmpty()) {
                String hay = (safe(s.title) + " " + safe(s.description) + " " + safe(s.providerName) + " " + safe(s.category)).toLowerCase();
                if (!hay.contains(q)) {
                    continue;
                }
            }
            filtered.add(s);
        }
        return filtered;
    }

    public Optional<ServiceItem> getService(String id) {
        return repo.getService(id);
    }

    public ServiceItem createService(ServiceItem item) {
        if (isBlank(item.title) || isBlank(item.category) || item.price <= 0) {
            throw new IllegalArgumentException("Service title, category, and positive price are required.");
        }
        item.id = isBlank(item.id) ? "srv-" + shortId() : item.id;
        item.createdAt = Instant.now().toString();
        if (item.deliveryDays <= 0) {
            item.deliveryDays = 3;
        }
        return repo.saveService(item);
    }

    public Optional<ServiceItem> updateService(String id, ServiceItem patch) {
        Optional<ServiceItem> existingOpt = repo.getService(id);
        if (existingOpt.isEmpty()) {
            return Optional.empty();
        }
        ServiceItem existing = existingOpt.get();
        if (!isBlank(patch.title)) existing.title = patch.title;
        if (!isBlank(patch.description)) existing.description = patch.description;
        if (!isBlank(patch.category)) existing.category = patch.category;
        if (patch.price > 0) existing.price = patch.price;
        if (patch.deliveryDays > 0) existing.deliveryDays = patch.deliveryDays;
        existing.available = patch.available;
        if (patch.features != null && !patch.features.isEmpty()) {
            existing.features = patch.features;
        }
        return Optional.of(repo.saveService(existing));
    }

    public boolean deleteService(String id) {
        return repo.deleteService(id);
    }

    public BookingRecord createBooking(BookingRecord booking) {
        if (isBlank(booking.serviceId) || isBlank(booking.customerId)
                || isBlank(booking.date) || isBlank(booking.timeSlot)) {
            throw new IllegalArgumentException("serviceId, customerId, date, and timeSlot are required.");
        }
        ServiceItem service = repo.getService(booking.serviceId)
                .orElseThrow(() -> new IllegalArgumentException("Service not found: " + booking.serviceId));
        if (!service.available) {
            throw new IllegalStateException("This service is currently unavailable for booking.");
        }

        booking.id = "bkg-" + shortId();
        booking.serviceTitle = service.title;
        booking.providerId = service.providerId;
        booking.providerName = service.providerName;
        booking.price = service.price;
        booking.status = "PENDING";
        booking.paymentStatus = "PAID";
        booking.createdAt = Instant.now().toString();

        BookingRecord saved = repo.createBookingWithSlotLock(booking);

        PaymentRecord payment = new PaymentRecord();
        payment.id = "pay-" + shortId();
        payment.bookingId = saved.id;
        payment.customerId = saved.customerId;
        payment.providerId = saved.providerId;
        payment.serviceTitle = saved.serviceTitle;
        payment.amount = saved.price;
        payment.currency = "USD";
        payment.method = "Card (Sandbox)";
        payment.status = "PAID";
        payment.reference = "TXN-" + shortId().toUpperCase();
        payment.createdAt = Instant.now().toString();
        repo.savePayment(payment);

        notifyUser(saved.providerId, "New Booking Request",
                "New appointment requested for " + saved.serviceTitle + " on " + saved.date + " (" + saved.timeSlot + ").",
                "BOOKING");
        notifyUser(saved.customerId, "Booking Confirmed",
                "Your booking " + saved.id + " was submitted and payment of $" + saved.price + " succeeded.",
                "PAYMENT");

        return saved;
    }

    public List<BookingRecord> listBookings(String userId, String role) {
        List<BookingRecord> all = repo.listBookings();
        if (isBlank(userId) || "ADMIN".equalsIgnoreCase(role)) {
            return all;
        }
        List<BookingRecord> out = new ArrayList<>();
        for (BookingRecord b : all) {
            if ("PROVIDER".equalsIgnoreCase(role) && Objects.equals(b.providerId, userId)) {
                out.add(b);
            } else if (Objects.equals(b.customerId, userId) || Objects.equals(b.providerId, userId)) {
                out.add(b);
            }
        }
        return out;
    }

    public BookingRecord updateBookingStatus(String bookingId, String targetStatus) {
        if (isBlank(targetStatus)) {
            throw new IllegalArgumentException("Target status is required.");
        }
        String normalized = targetStatus.trim().toUpperCase();
        BookingRecord booking = repo.getBooking(bookingId)
                .orElseThrow(() -> new NoSuchElementException("Booking not found: " + bookingId));

        Set<String> allowed = ALLOWED_TRANSITIONS.getOrDefault(booking.status, Set.of());
        if (!allowed.contains(normalized)) {
            throw new IllegalStateException("Cannot transition booking from " + booking.status + " to " + normalized);
        }

        booking.status = normalized;
        if ("REJECTED".equals(normalized) || "CANCELLED".equals(normalized)) {
            booking.paymentStatus = "REFUNDED";
            repo.releaseSlotLock(booking.providerId, booking.date, booking.timeSlot);
        }

        BookingRecord updated = repo.updateBooking(booking);
        notifyUser(booking.customerId, "Booking " + normalized,
                "Booking " + booking.serviceTitle + " is now " + normalized + ".",
                "BOOKING");
        return updated;
    }

    public ReviewRecord submitReview(ReviewRecord review) {
        if (isBlank(review.serviceId) || isBlank(review.customerId) || review.rating < 1 || review.rating > 5) {
            throw new IllegalArgumentException("Valid serviceId, customerId, and rating (1-5) are required.");
        }
        ServiceItem service = repo.getService(review.serviceId)
                .orElseThrow(() -> new IllegalArgumentException("Service not found."));

        review.id = "rev-" + shortId();
        review.providerId = service.providerId;
        review.status = "PUBLISHED";
        review.createdAt = Instant.now().toString();
        repo.saveReview(review);

        // Recalculate service average rating
        List<ReviewRecord> serviceReviews = new ArrayList<>();
        for (ReviewRecord r : repo.listReviews()) {
            if (Objects.equals(r.serviceId, service.id) && "PUBLISHED".equals(r.status)) {
                serviceReviews.add(r);
            }
        }
        double sum = 0;
        for (ReviewRecord r : serviceReviews) sum += r.rating;
        service.reviewCount = serviceReviews.size();
        service.rating = serviceReviews.isEmpty() ? 0 : Math.round((sum / serviceReviews.size()) * 10.0) / 10.0;
        repo.saveService(service);

        return review;
    }

    public List<ReviewRecord> listReviews(String serviceId) {
        List<ReviewRecord> all = repo.listReviews();
        if (isBlank(serviceId)) return all;
        List<ReviewRecord> filtered = new ArrayList<>();
        for (ReviewRecord r : all) {
            if (Objects.equals(r.serviceId, serviceId)) filtered.add(r);
        }
        return filtered;
    }

    public List<UserProfile> listProviders() {
        List<UserProfile> out = new ArrayList<>();
        for (UserProfile u : repo.listUsers()) {
            if ("PROVIDER".equalsIgnoreCase(u.role)) out.add(u);
        }
        return out;
    }

    public UserProfile verifyProvider(String providerId, String verificationStatus) {
        UserProfile provider = repo.getUser(providerId)
                .orElseThrow(() -> new NoSuchElementException("Provider not found: " + providerId));
        String status = verificationStatus == null ? "APPROVED" : verificationStatus.trim().toUpperCase();
        if (!Set.of("APPROVED", "REJECTED", "PENDING").contains(status)) {
            throw new IllegalArgumentException("Invalid verification status: " + status);
        }
        provider.verificationStatus = status;
        return repo.saveUser(provider);
    }

    public List<CategoryItem> listCategories() {
        return repo.listCategories();
    }

    public CategoryItem saveCategory(CategoryItem category) {
        if (isBlank(category.name)) {
            throw new IllegalArgumentException("Category name is required.");
        }
        if (isBlank(category.id)) category.id = "cat-" + shortId();
        if (isBlank(category.slug)) category.slug = category.name.toLowerCase().replaceAll("[^a-z0-9]+", "-");
        return repo.saveCategory(category);
    }

    public List<PaymentRecord> listPayments() {
        return repo.listPayments();
    }

    public List<NotificationRecord> listNotifications(String userId) {
        return repo.listNotifications(userId);
    }

    public SupportTicket createTicket(SupportTicket ticket) {
        if (isBlank(ticket.subject) || isBlank(ticket.description)) {
            throw new IllegalArgumentException("Ticket subject and description are required.");
        }
        ticket.id = "tkt-" + shortId();
        ticket.status = "OPEN";
        ticket.createdAt = Instant.now().toString();
        return repo.saveTicket(ticket);
    }

    public List<SupportTicket> listTickets() {
        return repo.listTickets();
    }

    public Map<String, Object> getAdminAnalytics() {
        List<UserProfile> users = repo.listUsers();
        List<BookingRecord> bookings = repo.listBookings();
        List<PaymentRecord> payments = repo.listPayments();
        List<ServiceItem> services = repo.listServices();

        long customers = users.stream().filter(u -> "CUSTOMER".equalsIgnoreCase(u.role)).count();
        long providers = users.stream().filter(u -> "PROVIDER".equalsIgnoreCase(u.role)).count();
        double revenue = payments.stream()
                .filter(p -> "PAID".equalsIgnoreCase(p.status))
                .mapToDouble(p -> p.amount)
                .sum();

        Map<String, Object> metrics = new LinkedHashMap<>();
        metrics.put("totalCustomers", customers);
        metrics.put("totalProviders", providers);
        metrics.put("totalServices", services.size());
        metrics.put("totalBookings", bookings.size());
        metrics.put("totalRevenue", revenue);
        return metrics;
    }

    private void notifyUser(String userId, String title, String message, String type) {
        if (isBlank(userId)) return;
        NotificationRecord n = new NotificationRecord();
        n.id = "ntf-" + shortId();
        n.userId = userId;
        n.title = title;
        n.message = message;
        n.type = type;
        n.read = false;
        n.createdAt = Instant.now().toString();
        repo.saveNotification(n);
    }

    private static boolean isBlank(String val) {
        return val == null || val.trim().isEmpty();
    }

    private static String safe(String val) {
        return val == null ? "" : val;
    }

    private static String shortId() {
        return UUID.randomUUID().toString().substring(0, 8);
    }
}
