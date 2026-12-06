package com.cloudserve;

import com.amazonaws.services.lambda.runtime.Context;
import com.amazonaws.services.lambda.runtime.RequestHandler;
import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPEvent;
import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPResponse;
import com.cloudserve.model.Models.*;
import com.cloudserve.repository.DynamoDbMarketplaceRepository;
import com.cloudserve.repository.InMemoryMarketplaceRepository;
import com.cloudserve.repository.MarketplaceRepository;
import com.cloudserve.service.MarketplaceService;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import software.amazon.awssdk.services.dynamodb.DynamoDbClient;

import java.util.*;

/**
 * Main AWS Lambda entry point for CloudServe HTTP API Gateway routes.
 */
public class ApiHandler implements RequestHandler<APIGatewayV2HTTPEvent, APIGatewayV2HTTPResponse> {

    private static final Gson GSON = new Gson();
    private final MarketplaceService marketplace;
    private final String corsOrigin;

    public ApiHandler() {
        this(createDefaultRepository(), env("CORS_ALLOWED_ORIGIN", "*"));
    }

    public ApiHandler(MarketplaceRepository repository, String corsOrigin) {
        this.marketplace = new MarketplaceService(repository);
        this.corsOrigin = corsOrigin;
    }

    private static MarketplaceRepository createDefaultRepository() {
        String tableName = System.getenv("TABLE_NAME");
        if (tableName != null && !tableName.isBlank()) {
            return new DynamoDbMarketplaceRepository(DynamoDbClient.create(), tableName);
        }
        return new InMemoryMarketplaceRepository();
    }

    private static String env(String key, String fallback) {
        String value = System.getenv(key);
        return (value == null || value.isBlank()) ? fallback : value;
    }

    @Override
    public APIGatewayV2HTTPResponse handleRequest(APIGatewayV2HTTPEvent event, Context context) {
        String method = extractMethod(event);
        String path = normalizePath(extractPath(event));

        if ("OPTIONS".equalsIgnoreCase(method)) {
            return json(200, Map.of("status", "ok"));
        }

        try {
            if ("GET".equalsIgnoreCase(method) && "/health".equals(path)) {
                return json(200, Map.of(
                        "status", "UP",
                        "service", "CloudServe Serverless API",
                        "runtime", System.getProperty("java.version")
                ));
            }

            // Services
            if ("GET".equalsIgnoreCase(method) && "/api/services".equals(path)) {
                Map<String, String> q = event.getQueryStringParameters();
                String category = q == null ? null : q.get("category");
                String search = q == null ? null : q.get("q");
                return json(200, marketplace.listServices(category, search));
            }
            if ("POST".equalsIgnoreCase(method) && "/api/services".equals(path)) {
                ServiceItem body = GSON.fromJson(event.getBody(), ServiceItem.class);
                return json(201, marketplace.createService(body));
            }
            if (path.startsWith("/api/services/")) {
                String id = path.substring("/api/services/".length());
                if ("GET".equalsIgnoreCase(method)) {
                    return marketplace.getService(id)
                            .map(s -> json(200, s))
                            .orElseGet(() -> json(404, Map.of("error", "Service not found")));
                }
                if ("PUT".equalsIgnoreCase(method)) {
                    ServiceItem patch = GSON.fromJson(event.getBody(), ServiceItem.class);
                    return marketplace.updateService(id, patch)
                            .map(s -> json(200, s))
                            .orElseGet(() -> json(404, Map.of("error", "Service not found")));
                }
                if ("DELETE".equalsIgnoreCase(method)) {
                    boolean deleted = marketplace.deleteService(id);
                    return deleted ? json(200, Map.of("deleted", id)) : json(404, Map.of("error", "Service not found"));
                }
            }

            // Bookings
            if ("POST".equalsIgnoreCase(method) && "/api/bookings".equals(path)) {
                BookingRecord body = GSON.fromJson(event.getBody(), BookingRecord.class);
                return json(201, marketplace.createBooking(body));
            }
            if ("GET".equalsIgnoreCase(method) && "/api/bookings".equals(path)) {
                Map<String, String> q = event.getQueryStringParameters();
                String userId = q == null ? null : q.get("userId");
                String role = q == null ? null : q.get("role");
                return json(200, marketplace.listBookings(userId, role));
            }
            if ("PATCH".equalsIgnoreCase(method) && path.matches("^/api/bookings/[^/]+/status$")) {
                String id = path.split("/")[3];
                JsonObject obj = GSON.fromJson(event.getBody(), JsonObject.class);
                String status = obj != null && obj.has("status") ? obj.get("status").getAsString() : "";
                return json(200, marketplace.updateBookingStatus(id, status));
            }

            // Reviews
            if ("GET".equalsIgnoreCase(method) && "/api/reviews".equals(path)) {
                Map<String, String> q = event.getQueryStringParameters();
                String serviceId = q == null ? null : q.get("serviceId");
                return json(200, marketplace.listReviews(serviceId));
            }
            if ("POST".equalsIgnoreCase(method) && "/api/reviews".equals(path)) {
                ReviewRecord body = GSON.fromJson(event.getBody(), ReviewRecord.class);
                return json(201, marketplace.submitReview(body));
            }

            // Providers & Verification
            if ("GET".equalsIgnoreCase(method) && "/api/providers".equals(path)) {
                return json(200, marketplace.listProviders());
            }
            if ("PATCH".equalsIgnoreCase(method) && path.matches("^/api/providers/[^/]+/verify$")) {
                String id = path.split("/")[3];
                JsonObject obj = GSON.fromJson(event.getBody(), JsonObject.class);
                String status = obj != null && obj.has("status") ? obj.get("status").getAsString() : "APPROVED";
                return json(200, marketplace.verifyProvider(id, status));
            }

            // Categories
            if ("GET".equalsIgnoreCase(method) && "/api/categories".equals(path)) {
                return json(200, marketplace.listCategories());
            }
            if ("POST".equalsIgnoreCase(method) && "/api/categories".equals(path)) {
                CategoryItem body = GSON.fromJson(event.getBody(), CategoryItem.class);
                return json(201, marketplace.saveCategory(body));
            }

            // Payments, Notifications, Tickets, Admin Analytics
            if ("GET".equalsIgnoreCase(method) && "/api/payments".equals(path)) {
                return json(200, marketplace.listPayments());
            }
            if ("GET".equalsIgnoreCase(method) && "/api/notifications".equals(path)) {
                Map<String, String> q = event.getQueryStringParameters();
                String userId = q == null ? "" : q.getOrDefault("userId", "");
                return json(200, marketplace.listNotifications(userId));
            }
            if ("GET".equalsIgnoreCase(method) && "/api/tickets".equals(path)) {
                return json(200, marketplace.listTickets());
            }
            if ("POST".equalsIgnoreCase(method) && "/api/tickets".equals(path)) {
                SupportTicket body = GSON.fromJson(event.getBody(), SupportTicket.class);
                return json(201, marketplace.createTicket(body));
            }
            if ("GET".equalsIgnoreCase(method) && "/api/admin/analytics".equals(path)) {
                return json(200, marketplace.getAdminAnalytics());
            }

            return json(404, Map.of("error", "Route not found", "method", method, "path", path));
        } catch (IllegalArgumentException e) {
            return json(400, Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return json(409, Map.of("error", e.getMessage()));
        } catch (NoSuchElementException e) {
            return json(404, Map.of("error", e.getMessage()));
        } catch (Exception e) {
            if (context != null && context.getLogger() != null) {
                context.getLogger().log("Unhandled error: " + e.getMessage());
            }
            return json(500, Map.of("error", "Internal server error"));
        }
    }

    private String extractMethod(APIGatewayV2HTTPEvent event) {
        if (event.getRequestContext() != null && event.getRequestContext().getHttp() != null) {
            return event.getRequestContext().getHttp().getMethod();
        }
        return "GET";
    }

    private String extractPath(APIGatewayV2HTTPEvent event) {
        if (event.getRawPath() != null) {
            return event.getRawPath();
        }
        if (event.getRequestContext() != null && event.getRequestContext().getHttp() != null) {
            return event.getRequestContext().getHttp().getPath();
        }
        return "/";
    }

    private String normalizePath(String rawPath) {
        if (rawPath == null || rawPath.isEmpty()) return "/";
        // Strip stage prefix if present (e.g., /prod/api/services -> /api/services)
        for (String stage : List.of("/prod", "/dev", "/staging")) {
            if (rawPath.startsWith(stage + "/")) {
                return rawPath.substring(stage.length());
            }
        }
        return rawPath;
    }

    private APIGatewayV2HTTPResponse json(int statusCode, Object body) {
        Map<String, String> headers = new LinkedHashMap<>();
        headers.put("Content-Type", "application/json");
        headers.put("Access-Control-Allow-Origin", corsOrigin);
        headers.put("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        headers.put("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Demo-User-Id,X-Demo-Role");
        return APIGatewayV2HTTPResponse.builder()
                .withStatusCode(statusCode)
                .withHeaders(headers)
                .withBody(GSON.toJson(body))
                .build();
    }
}
