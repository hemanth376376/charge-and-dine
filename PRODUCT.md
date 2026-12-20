# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- EV drivers at public charging stations ordering food while their vehicle charges.
- Restaurant and station-café teams receiving, preparing, and delivering orders to a vehicle's parking bay.
- Station administrators monitoring orders, partners, parking, and service coverage.

## Product Purpose

Charge & Dine lets EV drivers order from a station café or a nearby restaurant and receive delivery at their charging spot. Success means a driver can identify their vehicle and bay, place an order, follow its progress, and verify delivery without leaving the charging area.

## Positioning

A parking-spot QR code connects a food order to the charging station and bay. Vehicle registration and color help the courier find the customer; a one-time handoff code confirms delivery.

## Operating Context

Drivers arrive at an EV charging station, scan a code posted at their parking spot, select food, and wait with their vehicle. Vendors act on assigned orders through the prepare-and-deliver workflow. Administrators manage station coverage and partner listings.

## Capabilities and Constraints

- Next.js App Router, TypeScript, Tailwind CSS, shadcn-style UI primitives, Three.js / React Three Fiber, Leaflet, QR code generation, Lucide, and optional Supabase Realtime.
- Local Demo mode requires no credentials and stores its records in browser local storage; cross-tab updates use the browser storage event.
- Supabase mode provides shared database records and Realtime updates when configured.
- The sample environment contains one charging station, eight parking spots, one café, five in-radius restaurants, one out-of-radius restaurant, sample menu items, vehicles, and orders at different stages.
- Real vendor/customer authentication, payment processing, and production authorization policies are not part of this demo.

## Brand Commitments

- Product name: Charge & Dine.
- The user specified a premium, futuristic EV-themed experience using electric blue, neon green, dark navy, and white, with a 3D station visual, food imagery, and responsive layouts.
- The user specified an INR price display and a welcoming, QR-first customer flow with café and restaurant choices.

## Evidence on Hand

- The application and database seed data are the only evidence. Station, partner, vehicle, menu, and order examples are synthetic demo records, not real businesses or operating metrics.

## Product Principles

- Delivery should reach the vehicle's actual bay.
- Keep order progress visible to customers, vendors, and station operators.
- Make the demo useful before account credentials are configured.
- Let vendors act only on orders assigned to their account in the vendor interface.
