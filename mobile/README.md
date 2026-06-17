# LocalBid Mobile

Expo React Native client for the LocalBid marketplace monorepo. The app is scaffolded with Expo SDK 52, Expo Router, Zustand, Axios interceptors, SecureStore auth persistence, location-aware product search, push notifications, image search, maps, and Stripe subscription flows.

## Prerequisites

- Node.js 18+
- npm 9+
- Expo CLI / Expo Go
- EAS CLI (for builds)
- iOS Simulator or Android Emulator/device

## Installation

```bash
cd mobile
cp .env.example .env
npm install
```

## Environment Variables

```env
EXPO_PUBLIC_API_URL=http://localhost:8000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

## Running the App

```bash
# Start Expo
npm run start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Build with EAS

```bash
npm install -g eas-cli
cd mobile
npx eas build --platform android
npx eas build --platform ios
```

## Architecture

- `app/` — Expo Router screens and route groups
- `components/` — reusable UI, product, offer, notification, map, and image-search components
- `services/` — Axios API client + backend endpoint wrappers
- `store/` — Zustand stores for auth, products, offers, notifications
- `hooks/` — location, image search, offer timer, push notifications
- `types/`, `constants/`, `utils/` — shared app primitives

## API Endpoints

All requests use `EXPO_PUBLIC_API_URL`, and authenticated requests automatically attach the stored bearer token header through the shared Axios interceptor.

### Auth
- `POST /api/register`
- `POST /api/login`
- `POST /api/logout`
- `PATCH /api/user/fcm-token`

### Products
- `GET /api/products?search=&lat=&lng=`
- `POST /api/products`
- `PUT /api/products/{id}`
- `DELETE /api/products/{id}`

### Offers
- `GET /api/offers`
- `POST /api/offers`
- `PUT /api/offers/{id}/counter`
- `PUT /api/offers/{id}/accept`
- `PUT /api/offers/{id}/decline`
- `GET /api/offers/{id}/contact`

### Image Search
- `POST /api/image-search`

### Subscriptions
- `POST /api/subscribe`
- `POST /api/unsubscribe`
- `GET /api/subscription/status`
