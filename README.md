# BookEase — Appointment Booking & Management System

A personal project by **Junel Jubay** built with React + Vite.

BookEase is a working appointment booking app where users can browse services, choose an available time slot, and submit bookings. It also includes an admin view to manage booking statuses.

## Features
- Service selection and appointment booking form
- Date picker with available time slots
- Prevents double-booking for the same date/time
- Admin view to approve, complete, cancel, or delete bookings
- Booking data saved in browser `localStorage` (persists after refresh)
- Responsive UI

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Notes
This version runs fully on the frontend and stores data locally in the browser. It can be extended with a real backend (Node.js/Express or Laravel) and a MySQL database for multi-user production use.
