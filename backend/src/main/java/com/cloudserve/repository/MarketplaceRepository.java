package com.cloudserve.repository;

import com.cloudserve.model.Models.*;
import java.util.List;
import java.util.Optional;

/**
 * Abstraction over persistence for CloudServe entities (DynamoDB in AWS, in-memory for tests).
 */
public interface MarketplaceRepository {

    List<ServiceItem> listServices();
    Optional<ServiceItem> getService(String id);
    ServiceItem saveService(ServiceItem item);
    boolean deleteService(String id);

    List<BookingRecord> listBookings();
    Optional<BookingRecord> getBooking(String id);
    BookingRecord createBookingWithSlotLock(BookingRecord booking);
    BookingRecord updateBooking(BookingRecord booking);
    void releaseSlotLock(String providerId, String date, String timeSlot);

    List<ReviewRecord> listReviews();
    ReviewRecord saveReview(ReviewRecord review);
    Optional<ReviewRecord> getReview(String serviceId, String reviewId);

    List<UserProfile> listUsers();
    Optional<UserProfile> getUser(String id);
    UserProfile saveUser(UserProfile user);

    List<CategoryItem> listCategories();
    CategoryItem saveCategory(CategoryItem category);

    List<PaymentRecord> listPayments();
    PaymentRecord savePayment(PaymentRecord payment);

    List<NotificationRecord> listNotifications(String userId);
    NotificationRecord saveNotification(NotificationRecord notification);

    List<SupportTicket> listTickets();
    Optional<SupportTicket> getTicket(String id);
    SupportTicket saveTicket(SupportTicket ticket);
}
