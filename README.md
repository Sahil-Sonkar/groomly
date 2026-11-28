# Groomly

A mobile-first salon and barber booking app for India. Customers discover men's, women's, and unisex salons, compare prices in rupees, pick a stylist and a time, and confirm a booking.

## Run

```bash
npm install
npm run dev
```

Log in with any valid Indian mobile number. In the sample build the OTP is `482916`. The sample profile is Arjun Mehta, `98200 41837`.

## Backend

Screens never import the sample catalogue directly for lists, slots, or booking writes. They call `src/services`, which is either:

- the in-memory sample (`src/services/mock.ts`), used when `VITE_API_BASE` is empty
- `src/services/http.ts`, used when `VITE_API_BASE` points at an API

```bash
VITE_API_BASE=https://api.example.com
```

The HTTP client expects:

- `POST /v1/auth/otp`
- `POST /v1/auth/verify`
- `GET /v1/salons`
- `GET /v1/salons/:id`
- `GET /v1/salons/:id/slots`
- `POST /v1/bookings`
- `POST /v1/bookings/:id/cancel`

Bookings, favourites, and the profile shown in the app are cached in the browser until those reads are moved to the same API. Payments in this build confirm a booking only. They do not charge a card or a UPI ID.
