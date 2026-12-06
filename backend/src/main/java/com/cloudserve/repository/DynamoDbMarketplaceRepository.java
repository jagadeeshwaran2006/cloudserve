package com.cloudserve.repository;

import com.cloudserve.model.Models.*;
import com.google.gson.Gson;
import software.amazon.awssdk.services.dynamodb.DynamoDbClient;
import software.amazon.awssdk.services.dynamodb.model.*;

import java.util.*;

/**
 * Single-table DynamoDB repository for CloudServeTable.
 * Stores all marketplace entities using PK/SK + GSI1 patterns and enforces
 * booking slot conflict prevention with DynamoDB conditional transactions.
 */
public class DynamoDbMarketplaceRepository implements MarketplaceRepository {

    private static final Gson GSON = new Gson();
    private final DynamoDbClient client;
    private final String tableName;

    public DynamoDbMarketplaceRepository(DynamoDbClient client, String tableName) {
        this.client = client;
        this.tableName = tableName;
    }

    private <T> List<T> scanByPrefix(String pkPrefix, Class<T> clazz) {
        ScanRequest request = ScanRequest.builder()
                .tableName(tableName)
                .filterExpression("begins_with(PK, :prefix) AND SK = :sk")
                .expressionAttributeValues(Map.of(
                        ":prefix", AttributeValue.builder().s(pkPrefix).build(),
                        ":sk", AttributeValue.builder().s("METADATA").build()
                ))
                .build();
        List<T> items = new ArrayList<>();
        ScanResponse response = client.scan(request);
        for (Map<String, AttributeValue> row : response.items()) {
            AttributeValue payload = row.get("payload");
            if (payload != null && payload.s() != null) {
                items.add(GSON.fromJson(payload.s(), clazz));
            }
        }
        return items;
    }

    private <T> Optional<T> getItem(String pk, String sk, Class<T> clazz) {
        GetItemResponse response = client.getItem(GetItemRequest.builder()
                .tableName(tableName)
                .key(Map.of(
                        "PK", AttributeValue.builder().s(pk).build(),
                        "SK", AttributeValue.builder().s(sk).build()
                ))
                .build());
        if (!response.hasItem() || !response.item().containsKey("payload")) {
            return Optional.empty();
        }
        return Optional.of(GSON.fromJson(response.item().get("payload").s(), clazz));
    }

    private void putEntity(String pk, String sk, String gsi1pk, String gsi1sk, Object entity) {
        Map<String, AttributeValue> item = new HashMap<>();
        item.put("PK", AttributeValue.builder().s(pk).build());
        item.put("SK", AttributeValue.builder().s(sk).build());
        item.put("GSI1PK", AttributeValue.builder().s(gsi1pk).build());
        item.put("GSI1SK", AttributeValue.builder().s(gsi1sk).build());
        item.put("payload", AttributeValue.builder().s(GSON.toJson(entity)).build());
        client.putItem(PutItemRequest.builder().tableName(tableName).item(item).build());
    }

    @Override
    public List<ServiceItem> listServices() {
        return scanByPrefix("SERVICE#", ServiceItem.class);
    }

    @Override
    public Optional<ServiceItem> getService(String id) {
        return getItem("SERVICE#" + id, "METADATA", ServiceItem.class);
    }

    @Override
    public ServiceItem saveService(ServiceItem item) {
        putEntity("SERVICE#" + item.id, "METADATA", "CATEGORY#" + item.category, "SERVICE#" + item.id, item);
        return item;
    }

    @Override
    public boolean deleteService(String id) {
        client.deleteItem(DeleteItemRequest.builder()
                .tableName(tableName)
                .key(Map.of(
                        "PK", AttributeValue.builder().s("SERVICE#" + id).build(),
                        "SK", AttributeValue.builder().s("METADATA").build()
                ))
                .build());
        return true;
    }

    @Override
    public List<BookingRecord> listBookings() {
        return scanByPrefix("BOOKING#", BookingRecord.class);
    }

    @Override
    public Optional<BookingRecord> getBooking(String id) {
        return getItem("BOOKING#" + id, "METADATA", BookingRecord.class);
    }

    @Override
    public BookingRecord createBookingWithSlotLock(BookingRecord booking) {
        String lockPk = "LOCK#" + booking.providerId + "#" + booking.date + "#" + booking.timeSlot;
        Map<String, AttributeValue> lockItem = Map.of(
                "PK", AttributeValue.builder().s(lockPk).build(),
                "SK", AttributeValue.builder().s("LOCK").build(),
                "bookingId", AttributeValue.builder().s(booking.id).build()
        );
        Map<String, AttributeValue> bookingItem = Map.of(
                "PK", AttributeValue.builder().s("BOOKING#" + booking.id).build(),
                "SK", AttributeValue.builder().s("METADATA").build(),
                "GSI1PK", AttributeValue.builder().s("CUSTOMER#" + booking.customerId).build(),
                "GSI1SK", AttributeValue.builder().s("DATE#" + booking.date + "#" + booking.id).build(),
                "payload", AttributeValue.builder().s(GSON.toJson(booking)).build()
        );

        try {
            client.transactWriteItems(TransactWriteItemsRequest.builder()
                    .transactItems(
                            TransactWriteItem.builder()
                                    .put(Put.builder()
                                            .tableName(tableName)
                                            .item(lockItem)
                                            .conditionExpression("attribute_not_exists(PK)")
                                            .build())
                                    .build(),
                            TransactWriteItem.builder()
                                    .put(Put.builder()
                                            .tableName(tableName)
                                            .item(bookingItem)
                                            .build())
                                    .build()
                    )
                    .build());
        } catch (TransactionCanceledException ex) {
            throw new IllegalStateException("Selected provider time slot is already booked.", ex);
        }
        return booking;
    }

    @Override
    public BookingRecord updateBooking(BookingRecord booking) {
        putEntity("BOOKING#" + booking.id, "METADATA",
                "CUSTOMER#" + booking.customerId,
                "DATE#" + booking.date + "#" + booking.id,
                booking);
        return booking;
    }

    @Override
    public void releaseSlotLock(String providerId, String date, String timeSlot) {
        String lockPk = "LOCK#" + providerId + "#" + date + "#" + timeSlot;
        client.deleteItem(DeleteItemRequest.builder()
                .tableName(tableName)
                .key(Map.of(
                        "PK", AttributeValue.builder().s(lockPk).build(),
                        "SK", AttributeValue.builder().s("LOCK").build()
                ))
                .build());
    }

    @Override
    public List<ReviewRecord> listReviews() {
        ScanResponse response = client.scan(ScanRequest.builder()
                .tableName(tableName)
                .filterExpression("begins_with(PK, :pk) AND begins_with(SK, :sk)")
                .expressionAttributeValues(Map.of(
                        ":pk", AttributeValue.builder().s("SERVICE#").build(),
                        ":sk", AttributeValue.builder().s("REVIEW#").build()
                ))
                .build());
        List<ReviewRecord> out = new ArrayList<>();
        for (Map<String, AttributeValue> row : response.items()) {
            AttributeValue payload = row.get("payload");
            if (payload != null && payload.s() != null) {
                out.add(GSON.fromJson(payload.s(), ReviewRecord.class));
            }
        }
        return out;
    }

    @Override
    public ReviewRecord saveReview(ReviewRecord review) {
        putEntity("SERVICE#" + review.serviceId, "REVIEW#" + review.id,
                "PROVIDER#" + review.providerId,
                "CREATED#" + review.createdAt,
                review);
        return review;
    }

    @Override
    public Optional<ReviewRecord> getReview(String serviceId, String reviewId) {
        return getItem("SERVICE#" + serviceId, "REVIEW#" + reviewId, ReviewRecord.class);
    }

    @Override
    public List<UserProfile> listUsers() {
        return scanByPrefix("USER#", UserProfile.class);
    }

    @Override
    public Optional<UserProfile> getUser(String id) {
        return getItem("USER#" + id, "METADATA", UserProfile.class);
    }

    @Override
    public UserProfile saveUser(UserProfile user) {
        putEntity("USER#" + user.id, "METADATA", "ROLE#" + user.role, "USER#" + user.email, user);
        return user;
    }

    @Override
    public List<CategoryItem> listCategories() {
        return scanByPrefix("CATEGORY#", CategoryItem.class);
    }

    @Override
    public CategoryItem saveCategory(CategoryItem category) {
        putEntity("CATEGORY#" + category.id, "METADATA", "CATEGORIES", "CATEGORY#" + category.name, category);
        return category;
    }

    @Override
    public List<PaymentRecord> listPayments() {
        return scanByPrefix("PAYMENT#", PaymentRecord.class);
    }

    @Override
    public PaymentRecord savePayment(PaymentRecord payment) {
        putEntity("PAYMENT#" + payment.id, "METADATA",
                "CUSTOMER#" + payment.customerId,
                "CREATED#" + payment.createdAt,
                payment);
        return payment;
    }

    @Override
    public List<NotificationRecord> listNotifications(String userId) {
        QueryResponse response = client.query(QueryRequest.builder()
                .tableName(tableName)
                .keyConditionExpression("PK = :pk AND begins_with(SK, :sk)")
                .expressionAttributeValues(Map.of(
                        ":pk", AttributeValue.builder().s("USER#" + userId).build(),
                        ":sk", AttributeValue.builder().s("NOTIF#").build()
                ))
                .build());
        List<NotificationRecord> out = new ArrayList<>();
        for (Map<String, AttributeValue> row : response.items()) {
            AttributeValue payload = row.get("payload");
            if (payload != null && payload.s() != null) {
                out.add(GSON.fromJson(payload.s(), NotificationRecord.class));
            }
        }
        return out;
    }

    @Override
    public NotificationRecord saveNotification(NotificationRecord notification) {
        putEntity("USER#" + notification.userId,
                "NOTIF#" + notification.createdAt + "#" + notification.id,
                "NOTIF#" + notification.userId,
                "READ#" + notification.read + "#" + notification.createdAt,
                notification);
        return notification;
    }

    @Override
    public List<SupportTicket> listTickets() {
        return scanByPrefix("TICKET#", SupportTicket.class);
    }

    @Override
    public Optional<SupportTicket> getTicket(String id) {
        return getItem("TICKET#" + id, "METADATA", SupportTicket.class);
    }

    @Override
    public SupportTicket saveTicket(SupportTicket ticket) {
        putEntity("TICKET#" + ticket.id, "METADATA",
                "TICKETS",
                "STATUS#" + ticket.status + "#" + ticket.createdAt,
                ticket);
        return ticket;
    }
}
