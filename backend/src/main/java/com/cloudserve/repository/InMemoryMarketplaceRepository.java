package com.cloudserve.repository;

import com.cloudserve.model.Models.*;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe in-memory repository with realistic starter marketplace seed data.
 * Used for unit tests and local execution without requiring DynamoDB credentials.
 */
public class InMemoryMarketplaceRepository implements MarketplaceRepository {

    private final Map<String, ServiceItem> services = new ConcurrentHashMap<>();
    private final Map<String, BookingRecord> bookings = new ConcurrentHashMap<>();
    private final Map<String, ReviewRecord> reviews = new ConcurrentHashMap<>();
    private final Map<String, UserProfile> users = new ConcurrentHashMap<>();
    private final Map<String, CategoryItem> categories = new ConcurrentHashMap<>();
    private final Map<String, PaymentRecord> payments = new ConcurrentHashMap<>();
    private final Map<String, NotificationRecord> notifications = new ConcurrentHashMap<>();
    private final Map<String, SupportTicket> tickets = new ConcurrentHashMap<>();
    private final Set<String> slotLocks = ConcurrentHashMap.newKeySet();

    public InMemoryMarketplaceRepository() {
        seed();
    }

    private void seed() {
        CategoryItem c1 = new CategoryItem();
        c1.id = "cat-dev";
        c1.name = "Software Development";
        c1.slug = "software-development";
        c1.description = "Full-stack web apps, APIs, cloud architecture & serverless systems";
        c1.active = true;
        categories.put(c1.id, c1);

        CategoryItem c2 = new CategoryItem();
        c2.id = "cat-design";
        c2.name = "Web Design";
        c2.slug = "web-design";
        c2.description = "UI/UX design systems, responsive landing pages & product prototypes";
        c2.active = true;
        categories.put(c2.id, c2);

        CategoryItem c3 = new CategoryItem();
        c3.id = "cat-marketing";
        c3.name = "Digital Marketing";
        c3.slug = "digital-marketing";
        c3.description = "SEO audits, paid acquisition campaigns & conversion growth";
        c3.active = true;
        categories.put(c3.id, c3);

        CategoryItem c4 = new CategoryItem();
        c4.id = "cat-it";
        c4.name = "IT Support";
        c4.slug = "it-support";
        c4.description = "Cloud security, DevOps pipelines, troubleshooting & infrastructure";
        c4.active = true;
        categories.put(c4.id, c4);

        UserProfile provider = new UserProfile();
        provider.id = "prov-1";
        provider.name = "Aarav Mehta";
        provider.email = "provider@cloudserve.dev";
        provider.role = "PROVIDER";
        provider.title = "Principal Cloud & Full-Stack Architect";
        provider.bio = "AWS Certified Solutions Architect helping startups ship scalable React & Java serverless platforms.";
        provider.location = "Bengaluru, India";
        provider.verificationStatus = "APPROVED";
        provider.available = true;
        provider.rating = 4.9;
        provider.completedJobs = 48;
        provider.skills = Arrays.asList("Java 21", "AWS Lambda", "React", "DynamoDB");
        users.put(provider.id, provider);

        UserProfile customer = new UserProfile();
        customer.id = "cust-1";
        customer.name = "Priya Nair";
        customer.email = "customer@cloudserve.dev";
        customer.role = "CUSTOMER";
        customer.location = "Chennai, India";
        customer.verificationStatus = "APPROVED";
        customer.available = true;
        users.put(customer.id, customer);

        ServiceItem s1 = new ServiceItem();
        s1.id = "srv-1";
        s1.providerId = "prov-1";
        s1.providerName = "Aarav Mehta";
        s1.title = "AWS Serverless API & DynamoDB Architecture";
        s1.category = "Software Development";
        s1.description = "Production-grade API Gateway, Java Lambda, and single-table DynamoDB setup with SAM template and CI/CD.";
        s1.price = 299.0;
        s1.deliveryDays = 5;
        s1.rating = 4.9;
        s1.reviewCount = 1;
        s1.available = true;
        s1.features = Arrays.asList("AWS SAM IaC", "Single-Table DynamoDB", "Cognito JWT Auth");
        s1.createdAt = Instant.now().toString();
        services.put(s1.id, s1);

        ServiceItem s2 = new ServiceItem();
        s2.id = "srv-2";
        s2.providerId = "prov-1";
        s2.providerName = "Aarav Mehta";
        s2.title = "Responsive React SaaS Frontend & Design System";
        s2.category = "Web Design";
        s2.description = "Mobile-first React application with accessible dashboards, smooth state management, and Lighthouse optimization.";
        s2.price = 249.0;
        s2.deliveryDays = 4;
        s2.rating = 4.8;
        s2.reviewCount = 0;
        s2.available = true;
        s2.features = Arrays.asList("Mobile & Desktop UI", "Role Dashboards", "Performance Tuned");
        s2.createdAt = Instant.now().toString();
        services.put(s2.id, s2);

        ReviewRecord r1 = new ReviewRecord();
        r1.id = "rev-1";
        r1.serviceId = "srv-1";
        r1.bookingId = "bkg-seed-1";
        r1.providerId = "prov-1";
        r1.customerId = "cust-1";
        r1.customerName = "Priya Nair";
        r1.rating = 5;
        r1.comment = "Delivered our serverless API cleanly ahead of schedule with crystal-clear docs.";
        r1.status = "PUBLISHED";
        r1.createdAt = Instant.now().toString();
        reviews.put(r1.id, r1);
    }

    private String lockKey(String providerId, String date, String timeSlot) {
        return providerId + "#" + date + "#" + timeSlot;
    }

    @Override
    public List<ServiceItem> listServices() {
        return new ArrayList<>(services.values());
    }

    @Override
    public Optional<ServiceItem> getService(String id) {
        return Optional.ofNullable(services.get(id));
    }

    @Override
    public ServiceItem saveService(ServiceItem item) {
        services.put(item.id, item);
        return item;
    }

    @Override
    public boolean deleteService(String id) {
        return services.remove(id) != null;
    }

    @Override
    public List<BookingRecord> listBookings() {
        return new ArrayList<>(bookings.values());
    }

    @Override
    public Optional<BookingRecord> getBooking(String id) {
        return Optional.ofNullable(bookings.get(id));
    }

    @Override
    public BookingRecord createBookingWithSlotLock(BookingRecord booking) {
        String key = lockKey(booking.providerId, booking.date, booking.timeSlot);
        if (!slotLocks.add(key)) {
            throw new IllegalStateException("Selected provider time slot is already booked.");
        }
        bookings.put(booking.id, booking);
        return booking;
    }

    @Override
    public BookingRecord updateBooking(BookingRecord booking) {
        bookings.put(booking.id, booking);
        return booking;
    }

    @Override
    public void releaseSlotLock(String providerId, String date, String timeSlot) {
        slotLocks.remove(lockKey(providerId, date, timeSlot));
    }

    @Override
    public List<ReviewRecord> listReviews() {
        return new ArrayList<>(reviews.values());
    }

    @Override
    public ReviewRecord saveReview(ReviewRecord review) {
        reviews.put(review.id, review);
        return review;
    }

    @Override
    public Optional<ReviewRecord> getReview(String serviceId, String reviewId) {
        ReviewRecord r = reviews.get(reviewId);
        if (r != null && Objects.equals(r.serviceId, serviceId)) {
            return Optional.of(r);
        }
        return Optional.empty();
    }

    @Override
    public List<UserProfile> listUsers() {
        return new ArrayList<>(users.values());
    }

    @Override
    public Optional<UserProfile> getUser(String id) {
        return Optional.ofNullable(users.get(id));
    }

    @Override
    public UserProfile saveUser(UserProfile user) {
        users.put(user.id, user);
        return user;
    }

    @Override
    public List<CategoryItem> listCategories() {
        return new ArrayList<>(categories.values());
    }

    @Override
    public CategoryItem saveCategory(CategoryItem category) {
        categories.put(category.id, category);
        return category;
    }

    @Override
    public List<PaymentRecord> listPayments() {
        return new ArrayList<>(payments.values());
    }

    @Override
    public PaymentRecord savePayment(PaymentRecord payment) {
        payments.put(payment.id, payment);
        return payment;
    }

    @Override
    public List<NotificationRecord> listNotifications(String userId) {
        List<NotificationRecord> out = new ArrayList<>();
        for (NotificationRecord n : notifications.values()) {
            if (Objects.equals(n.userId, userId)) {
                out.add(n);
            }
        }
        return out;
    }

    @Override
    public NotificationRecord saveNotification(NotificationRecord notification) {
        notifications.put(notification.id, notification);
        return notification;
    }

    @Override
    public List<SupportTicket> listTickets() {
        return new ArrayList<>(tickets.values());
    }

    @Override
    public Optional<SupportTicket> getTicket(String id) {
        return Optional.ofNullable(tickets.get(id));
    }

    @Override
    public SupportTicket saveTicket(SupportTicket ticket) {
        tickets.put(ticket.id, ticket);
        return ticket;
    }
}
