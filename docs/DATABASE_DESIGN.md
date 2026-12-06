# CloudServe — DynamoDB Single-Table Design

CloudServe uses **Amazon DynamoDB** with a single table (`CloudServeTable`) and one Global Secondary Index (`GSI1`) to support fast, scalable queries across all marketplace entities.

## Table Keys

| Key | Purpose |
|-----|---------|
| `PK` | Partition key (`ENTITY#<id>`) |
| `SK` | Sort key (`METADATA` or sub-entity key) |
| `GSI1PK` | Secondary partition key for listing by type, user, provider, or category |
| `GSI1SK` | Secondary sort key for time-ordered or status-ordered queries |

## Entity Access Patterns

| Entity | `PK` | `SK` | `GSI1PK` | `GSI1SK` | Attributes |
|--------|------|------|----------|----------|------------|
| **User** | `USER#<userId>` | `METADATA` | `ROLE#<role>` | `USER#<email>` | `name`, `email`, `role` (`CUSTOMER` \| `PROVIDER` \| `ADMIN`), `avatar`, `bio`, `specialty`, `verificationStatus` (`PENDING` \| `APPROVED` \| `REJECTED`), `availability`, `portfolioImages` |
| **Category** | `CATEGORY#<catId>` | `METADATA` | `CATEGORIES` | `CATEGORY#<name>` | `name`, `slug`, `description`, `icon`, `active` |
| **Service** | `SERVICE#<serviceId>` | `METADATA` | `CATEGORY#<category>` | `SERVICE#<serviceId>` | `providerId`, `providerName`, `title`, `description`, `category`, `price`, `deliveryDays`, `rating`, `reviewCount`, `available`, `features` |
| **Booking** | `BOOKING#<bookingId>` | `METADATA` | `CUSTOMER#<customerId>` | `DATE#<date>#<bookingId>` | `serviceId`, `serviceTitle`, `customerId`, `customerName`, `providerId`, `providerName`, `date`, `timeSlot`, `status` (`PENDING` \| `ACCEPTED` \| `IN_PROGRESS` \| `COMPLETED` \| `REJECTED` \| `CANCELLED`), `price`, `notes`, `paymentStatus` |
| **Review** | `SERVICE#<serviceId>` | `REVIEW#<reviewId>` | `PROVIDER#<providerId>` | `CREATED#<isoDate>` | `bookingId`, `customerId`, `customerName`, `rating` (1-5), `comment`, `providerReply`, `moderated` |
| **Payment** | `PAYMENT#<paymentId>` | `METADATA` | `CUSTOMER#<customerId>` | `CREATED#<isoDate>` | `bookingId`, `providerId`, `amount`, `currency`, `method`, `transactionStatus` (`PAID` \| `REFUNDED` \| `PENDING`), `reference` |
| **Notification** | `USER#<userId>` | `NOTIF#<isoDate>#<id>` | `NOTIF#<userId>` | `READ#<bool>#<isoDate>` | `title`, `message`, `type`, `read`, `createdAt` |
| **Support Ticket** | `TICKET#<ticketId>` | `METADATA` | `TICKETS` | `STATUS#<status>#<isoDate>` | `userId`, `userName`, `subject`, `category`, `description`, `status` (`OPEN` \| `IN_PROGRESS` \| `RESOLVED`), `adminNote`, `createdAt` |

## Booking Conflict Prevention

To prevent double-booking the same provider slot:
1. Create a slot lock item with `PK = LOCK#<providerId>#<date>#<timeSlot>` and `SK = LOCK`.
2. Execute a DynamoDB `TransactWriteItems` transaction with `attribute_not_exists(PK)` on the lock item alongside creating the `BOOKING#<bookingId>` item.
3. If the booking is cancelled or rejected, delete the lock item so the slot becomes available again.

## Security Note

Payment card numbers, CVVs, or raw bank credentials are **never** stored in DynamoDB. Only tokenized gateway references, amounts, and transaction statuses are persisted.
