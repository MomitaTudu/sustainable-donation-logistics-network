# Sustainable Donation Logistics Network

## About the Project

The Sustainable Donation Logistics Network is a full-stack platform for coordinating surplus food and clothing donations. It connects donors with verified non-governmental organizations (NGOs), while volunteers help coordinate pickups and deliveries so useful goods can reach people who need them.

The platform supports donation listings, food expiry information, NGO document review, and a claim-to-delivery workflow. Account access is managed with JSON Web Token (JWT) authentication and role-based permissions.

## Features

- **Secure Accounts:** JWT authentication and role-based access for donors, volunteers, and NGOs.
- **NGO Verification:** Submit NGO details and documents for review.
- **Donation Listings:** Create and browse surplus food and clothing donations.
- **Food Expiry Tracking:** Include expiry information in food listings.
- **Donation Claims:** Allow eligible NGOs to claim available donations.
- **Delivery Coordination:** Organize volunteer pickups and deliveries.
- **Handoff Tracking:** Follow donation progress through delivery.
- **Role-Based Dashboards:** Show relevant information and activity for each user type.

## Technology

- **Frontend:** React, Vite, and React Router
- **Backend:** Python, Django, and Django REST Framework
- **Database:** PostgreSQL
- **Authentication:** JWT