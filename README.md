# LocalBid Monorepo

LocalBid is a monorepo for a **location-based marketplace** where customers find nearby products, make offers, and vendors manage listings and negotiations.

## Repository Structure

- `/` — Laravel 12 REST API backend
- `/mobile` — Expo React Native mobile app

## Running the Monorepo

### Backend

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed --class=RoleSeeder
php artisan queue:work redis --daemon
php artisan serve
```

### Mobile

```bash
cd mobile
cp .env.example .env
npm install
npm run start
```

Set `EXPO_PUBLIC_API_URL` in `/mobile/.env` to the Laravel API URL (for example `http://localhost:8000`).

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Requirements](#requirements)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Subscriptions](#subscriptions)
- [Architecture](#architecture)

---

## Features

- 📍 **Location-based product search** using MariaDB `ST_Distance_Sphere`
- 💰 **Offer/Bidding system** with accept, counter, decline, and 24-hour expiry
- 🖼️ **Image search** for automotive parts via Google Vision API (freemium)
- 🔔 **Push notifications** via Firebase Cloud Messaging (FCM)
- 💳 **Subscriptions** via Stripe (Laravel Cashier)
- 🔐 **Role-based auth** (customer/vendor) via Laravel Sanctum + Spatie Permission
- ☁️ **File storage** on AWS S3

---

## Tech Stack

| Component | Technology |
|---|---|
| Framework | Laravel 12 |
| Database | MariaDB (with spatial support) |
| Cache/Queue | Redis |
| Auth | Laravel Sanctum |
| Payments | Laravel Cashier (Stripe) |
| Push Notifications | Firebase Cloud Messaging |
| Image Analysis | Google Vision API |
| File Storage | AWS S3 |
| Roles & Permissions | Spatie Laravel Permission |

---

## Requirements

- PHP 8.2+
- Composer
- MariaDB 10.6+ (with spatial support)
- Redis
- Node.js (optional, for asset compilation)

---

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/cusson/localBid.git
cd localBid

# 2. Install PHP dependencies
composer install

# 3. Copy environment file
cp .env.example .env

# 4. Generate application key
php artisan key:generate

# 5. Configure your .env file (see Environment Configuration below)

# 6. Run database migrations
php artisan migrate

# 7. Seed roles
php artisan db:seed --class=RoleSeeder

# 8. Create storage symlink
php artisan storage:link

# 9. Start queue worker
php artisan queue:work redis --daemon

# 10. Start the server
php artisan serve
```

---

## Environment Configuration

Copy `.env.example` to `.env` and configure the following variables:

### Database
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=localbid
DB_USERNAME=root
DB_PASSWORD=your_password
```

### Redis
```env
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379
CACHE_STORE=redis
QUEUE_CONNECTION=redis
```

### AWS S3
```env
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=your_s3_bucket_name
FILESYSTEM_DISK=s3
```

### Stripe
```env
STRIPE_KEY=pk_live_...
STRIPE_SECRET=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Firebase Cloud Messaging
```env
FIREBASE_SERVER_KEY=your_firebase_server_key
```

### Google Vision API
```env
# Path to your Google Cloud service account JSON credentials file
GOOGLE_APPLICATION_CREDENTIALS=/path/to/google-vision-credentials.json
```

---

## API Endpoints

All responses follow the format:
```json
{
  "success": true,
  "message": "Success message",
  "data": { ... }
}
```

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/register` | Register new user | No |
| POST | `/api/login` | Login and get token | No |
| POST | `/api/logout` | Logout | Yes |
| PATCH | `/api/user/fcm-token` | Update FCM token | Yes |

#### Register
```http
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "phone": "+1234567890",
  "password": "password123",
  "password_confirmation": "password123",
  "role": "customer",
  "email": "john@example.com"
}
```

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "phone": "+1234567890",
  "password": "password123",
  "role": "customer"
}
```

---

### Products

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/products` | Search/list products | No | Any |
| POST | `/api/products` | Create product listing | Yes | Vendor + Subscription |
| PUT | `/api/products/{id}` | Update product | Yes | Vendor (owner) |
| DELETE | `/api/products/{id}` | Delete product | Yes | Vendor (owner) |

#### Search Products by Location
```http
GET /api/products?keyword=brake&lat=-26.2041&lng=28.0473&radius=10000
```
- `keyword` (optional): Search term
- `lat` / `lng` (optional): User coordinates for proximity sort
- `radius` (optional): Search radius in meters (default: 50000)

#### Create Product
```http
POST /api/products
Authorization: ******
Content-Type: application/json

{
  "name": "Brake Pads - Toyota Corolla",
  "description": "OEM brake pads for Toyota Corolla 2018-2022",
  "price": 149.99,
  "category": "automotive",
  "lat": -26.2041,
  "lng": 28.0473,
  "images": ["https://s3.amazonaws.com/bucket/image1.jpg"]
}
```

Categories: `automotive`, `electronics`, `furniture`, `clothing`, `other`

---

### Offers

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/offers` | List offers | Yes | Any |
| POST | `/api/offers` | Make an offer | Yes | Customer |
| PUT | `/api/offers/{id}/counter` | Counter an offer | Yes | Vendor |
| PUT | `/api/offers/{id}/accept` | Accept an offer | Yes | Vendor |
| PUT | `/api/offers/{id}/decline` | Decline an offer | Yes | Vendor |
| GET | `/api/offers/{id}/contact` | Get vendor contact (accepted only) | Yes | Customer |

#### Make an Offer
```http
POST /api/offers
Authorization: ******
Content-Type: application/json

{
  "product_id": 1,
  "offer_price": 120.00
}
```

#### Counter an Offer
```http
PUT /api/offers/1/counter
Authorization: ******
Content-Type: application/json

{
  "counter_price": 135.00
}
```

---

### Image Search

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/image-search` | Search by image | Yes | Customer |

- Free users: **3 searches/day**
- Subscribed users: **unlimited**

```http
POST /api/image-search
Authorization: ******
Content-Type: multipart/form-data

image: [file]
lat: -26.2041
lng: 28.0473
```

---

### Subscriptions

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/subscribe` | Subscribe to a plan | Yes |
| POST | `/api/unsubscribe` | Cancel subscription | Yes |
| GET | `/api/subscription/status` | Get subscription status | Yes |
| POST | `/api/stripe/webhook` | Stripe webhook handler | No |

#### Subscribe
```http
POST /api/subscribe
Authorization: ******
Content-Type: application/json

{
  "plan": "price_1234567890",
  "payment_method": "pm_card_visa"
}
```

---

## Authentication

The API uses **Laravel Sanctum** for token-based authentication.

1. Register or login to receive a ******
2. Include the token in all authenticated requests:
   ```
   Authorization: ******
   ```

### User Roles
- **customer** — can search products, make offers, perform image searches
- **vendor** — can create/manage product listings, respond to offers

---

## Subscriptions

### Vendor Subscription
- Required to create product listings
- Subscribe via `POST /api/subscribe` with a Stripe price ID

### Customer Subscription
- Unlocks unlimited image searches (free tier: 3/day)

### Stripe Webhooks
Configure your Stripe webhook to point to:
```
https://yourdomain.com/api/stripe/webhook
```

---

## Architecture

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── AuthController.php         # Registration, login, logout
│   │   ├── ProductController.php      # Product CRUD + proximity search
│   │   ├── OfferController.php        # Offer bidding system
│   │   ├── ImageSearchController.php  # AI image search
│   │   └── SubscriptionController.php # Stripe subscriptions
│   ├── Middleware/
│   │   ├── CheckVendorSubscription.php   # Blocks unsubscribed vendors
│   │   └── CheckImageSearchLimit.php     # Enforces 3/day free limit
│   └── Resources/
│       ├── UserResource.php
│       ├── ProductResource.php
│       └── OfferResource.php
├── Jobs/
│   ├── DeleteExpiredImage.php    # Deletes S3 image after 5 min
│   └── ExpireAcceptedOffer.php   # Expires offer after 24 hrs
├── Models/
│   ├── User.php
│   ├── Product.php
│   ├── Offer.php
│   └── ImageSearch.php
├── Notifications/
│   ├── SearchMatchAlert.php         # Vendor: product in search results
│   ├── ImageSearchAlert.php         # Automotive vendor: image search
│   ├── OfferStatusNotification.php  # Customer: offer status changed
│   └── NewOfferNotification.php     # Vendor: new offer received
├── Services/
│   ├── LocationService.php      # ST_Distance_Sphere proximity
│   ├── ImageSearchService.php   # Google Vision API
│   └── OfferService.php         # Offer state transitions
└── Traits/
    └── ApiResponse.php          # Consistent JSON responses
```

---

## Queue Jobs

Queue workers must be running for delayed jobs to execute:

```bash
php artisan queue:work redis --daemon
```

| Job | Delay | Action |
|-----|-------|--------|
| `DeleteExpiredImage` | 5 minutes | Deletes uploaded image from S3 + DB |
| `ExpireAcceptedOffer` | 24 hours | Sets offer status to `expired` |

---

## Push Notifications (FCM)

Update user's FCM token after login:
```http
PATCH /api/user/fcm-token
Authorization: ******

{ "fcm_token": "device_fcm_token_here" }
```

Notifications are stored in the `notifications` table and sent via FCM.

---

## License

MIT
