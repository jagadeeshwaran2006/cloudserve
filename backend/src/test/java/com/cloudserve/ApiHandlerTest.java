package com.cloudserve;

import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPEvent;
import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPResponse;
import com.cloudserve.model.Models.*;
import com.cloudserve.repository.InMemoryMarketplaceRepository;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Type;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class ApiHandlerTest {

    private static final Gson GSON = new Gson();
    private ApiHandler handler;

    @BeforeEach
    void setUp() {
        handler = new ApiHandler(new InMemoryMarketplaceRepository(), "*");
    }

    private APIGatewayV2HTTPEvent request(String method, String path, Object body, Map<String, String> query) {
        APIGatewayV2HTTPEvent.RequestContext.Http http = APIGatewayV2HTTPEvent.RequestContext.Http.builder()
                .withMethod(method)
                .withPath(path)
                .build();
        APIGatewayV2HTTPEvent.RequestContext ctx = APIGatewayV2HTTPEvent.RequestContext.builder()
                .withHttp(http)
                .build();
        return APIGatewayV2HTTPEvent.builder()
                .withRawPath(path)
                .withRequestContext(ctx)
                .withQueryStringParameters(query)
                .withBody(body == null ? null : GSON.toJson(body))
                .build();
    }

    @Test
    void healthEndpointReturnsUp() {
        APIGatewayV2HTTPResponse res = handler.handleRequest(request("GET", "/health", null, null), null);
        assertEquals(200, res.getStatusCode());
        assertTrue(res.getBody().contains("\"status\":\"UP\""));
    }

    @Test
    void serviceCrudFlowWorks() {
        ServiceItem create = new ServiceItem();
        create.providerId = "prov-1";
        create.providerName = "Aarav Mehta";
        create.title = "CloudWatch Observability Setup";
        create.category = "IT Support";
        create.description = "Dashboards, alarms, and structured logs";
        create.price = 180.0;
        create.available = true;

        APIGatewayV2HTTPResponse createdRes = handler.handleRequest(request("POST", "/api/services", create, null), null);
        assertEquals(201, createdRes.getStatusCode());
        ServiceItem saved = GSON.fromJson(createdRes.getBody(), ServiceItem.class);
        assertNotNull(saved.id);

        APIGatewayV2HTTPResponse listRes = handler.handleRequest(
                request("GET", "/api/services", null, Map.of("q", "Observability")), null);
        assertEquals(200, listRes.getStatusCode());
        Type listType = new TypeToken<List<ServiceItem>>() {}.getType();
        List<ServiceItem> items = GSON.fromJson(listRes.getBody(), listType);
        assertEquals(1, items.size());

        APIGatewayV2HTTPResponse deleteRes = handler.handleRequest(
                request("DELETE", "/api/services/" + saved.id, null, null), null);
        assertEquals(200, deleteRes.getStatusCode());
    }

    @Test
    void bookingPreventsSlotConflictAndEnforcesLifecycle() {
        BookingRecord booking = new BookingRecord();
        booking.serviceId = "srv-1";
        booking.customerId = "cust-1";
        booking.customerName = "Priya Nair";
        booking.date = "2026-12-20";
        booking.timeSlot = "10:00 AM";
        booking.notes = "Need DynamoDB GSI review";

        APIGatewayV2HTTPResponse createRes = handler.handleRequest(request("POST", "/api/bookings", booking, null), null);
        assertEquals(201, createRes.getStatusCode());
        BookingRecord saved = GSON.fromJson(createRes.getBody(), BookingRecord.class);
        assertEquals("PENDING", saved.status);

        // Duplicate booking on the same provider slot must return 409 Conflict
        APIGatewayV2HTTPResponse conflictRes = handler.handleRequest(request("POST", "/api/bookings", booking, null), null);
        assertEquals(409, conflictRes.getStatusCode());

        // Provider accepts -> starts -> completes
        APIGatewayV2HTTPResponse acceptRes = handler.handleRequest(
                request("PATCH", "/api/bookings/" + saved.id + "/status", Map.of("status", "ACCEPTED"), null), null);
        assertEquals(200, acceptRes.getStatusCode());
        assertTrue(acceptRes.getBody().contains("\"status\":\"ACCEPTED\""));

        APIGatewayV2HTTPResponse progressRes = handler.handleRequest(
                request("PATCH", "/api/bookings/" + saved.id + "/status", Map.of("status", "IN_PROGRESS"), null), null);
        assertEquals(200, progressRes.getStatusCode());

        APIGatewayV2HTTPResponse completeRes = handler.handleRequest(
                request("PATCH", "/api/bookings/" + saved.id + "/status", Map.of("status", "COMPLETED"), null), null);
        assertEquals(200, completeRes.getStatusCode());
        assertTrue(completeRes.getBody().contains("\"status\":\"COMPLETED\""));
    }

    @Test
    void reviewSubmissionUpdatesServiceRating() {
        ReviewRecord rev = new ReviewRecord();
        rev.serviceId = "srv-2";
        rev.customerId = "cust-1";
        rev.customerName = "Priya Nair";
        rev.rating = 5;
        rev.comment = "Exceptional mobile layout and design polish!";

        APIGatewayV2HTTPResponse res = handler.handleRequest(request("POST", "/api/reviews", rev, null), null);
        assertEquals(201, res.getStatusCode());

        APIGatewayV2HTTPResponse srvRes = handler.handleRequest(request("GET", "/api/services/srv-2", null, null), null);
        ServiceItem updated = GSON.fromJson(srvRes.getBody(), ServiceItem.class);
        assertEquals(1, updated.reviewCount);
        assertEquals(5.0, updated.rating);
    }
}
