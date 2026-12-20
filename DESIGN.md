# Charge & Dine design system

The interface is a bright, welcoming ordering experience for drivers using a phone at a public charging bay. A warm-white and pale-mint canvas keeps menus easy to read in daylight; evergreen identifies primary actions and trusted states, sky-blue marks charging context, and amber or rose remain reserved for waiting and error states. The QR code is the entry point, food photography makes both menu paths tangible, and the 3D station scene confirms where delivery happens.

## Visual language

- Warm-white surfaces with pale mint and sky-blue regions, dark evergreen text, and visible slate borders.
- Evergreen for primary controls and verified handoff; sky-blue for charging context; amber and rose for state feedback.
- Compact rounded controls, clear step choices, readable food menus, and high-contrast status labels.
- Geist is the interface face; monospace is reserved for the delivery OTP.
- 3D geometry, map markers, QR codes, and food photography serve real product information rather than decoration.

## Interaction

- The landing page leads with the 3D station and shows an individual scannable QR for every parking bay; each code opens the customer welcome with its station and spot preselected.
- Vendor and admin destinations live in a compact Team access menu rather than competing with customer ordering.
- Display demo prices and order totals in Indian rupees (INR), without paise.
- Local Demo mode persists records across browser tabs; configured Supabase mode uses database records and Realtime subscriptions.
- Every action has a status, disabled/loading state, or an actionable error. Vendor order lists are scoped to the selected vendor account.

## Responsive and accessibility notes

- Dashboard layouts collapse to single-column mobile flows; forms remain labeled and controls expose keyboard focus.
- Use status text alongside color, preserve native select/input behavior, and provide descriptive labels for QR downloads and map controls.
- Map tiles require a network connection. Food photographs are served as unoptimized Unsplash URLs.
