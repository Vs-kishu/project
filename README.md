# Creators.app — Login & Booking flows

Frontend assignment: the creator login/onboarding and booking flows from the
[Figma file](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1),
built to match the design as closely as possible.

**Stack:** Vite 7, React 19, TypeScript (strict). Plain CSS, no UI or router libraries. Screens are driven by state.

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # type-check + production build into dist/
```

## Demo logins

| What | Value |
| --- | --- |
| Existing creator, email | `aanya@example.com` / `Aanya@123` |
| Existing creator, mobile | `+91 98765 43210`, code `123456` |
| New creator | any other email or mobile number |

The demo date is fixed to **Mon, Oct 5 2026**.

### Demo mode: `?demo`

Two helpers that aren't in the design are hidden by default, so the screens match Figma. Add `?demo` to the URL to show them:

- a note with the demo logins on the sign-in screens
- a **time switcher** (bottom-left) that sets the clock to 1:45, 3:50 or 4:02 PM. Use it to see Kabir's 4:00 PM call go from "Opens at 3:50 PM" to the join window (C48, C51) and to "Join now" (C50, C51b).

## How to reach each Figma screen

### 01 — Creator registration & login

| Figma screen | How to get there |
| --- | --- |
| Landing page | Open the app |
| 3a Sign in / sign up (email, phone) | *Sign In* or *Join as a Creator*; *Use Mobile Number* switches to phone |
| 3a Invalid email | Type e.g. `aanya@` and continue |
| 3b Existing account / incorrect password | `aanya@example.com`, then any wrong password |
| 3b Reset password, check your inbox | *Forgot password?* on the password screen |
| 3c New account / weak password | Any other email, then a short password such as `weak123` |
| 3e OTP / incorrect code | Mobile number, then any code other than `123456` |
| 3f Profile completion and its errors | After signing up: no photo, a file over 5 MB or not PNG/JPG, a taken username (`aanya`, `admin`) |
| 3f Crop photo | Upload a photo |
| 3g Your website | Continue from the profile |

### Bookings

| Figma screen | How to get there |
| --- | --- |
| C0 First-time intro | Sign up as a new creator; the Bookings page shows the intro |
| C1 Bookings landing | Sign in as Aanya, then open *Bookings* |
| C23 View details | *View details* on a request |
| C36 Decline modal, C32 after decline | *Decline* on Priya's request, then confirm (the toast has *Undo*) |
| C49 ⋯ menu | ⋯ on an upcoming call |
| C48, C50, C51, C51b Call states | `?demo`, then use the time switcher |
| C5 Availability, C25 add hours, C26 copy hours | *Manage availability & Pricing*, then **+** or *Copy* on a day |
| C27 Unavailable days | *Add unavailable days*; pick Oct 20–22 to see the booked-calls warning |
| C40, C40b Saving / saved | Change anything, then *Save availability* |
| C41, C42 Unsaved changes | Change something, then leave the page or switch tabs |

## Where the Figma screens disagree

Some screens contradict each other. In each case I followed the majority of screens, or the choice that keeps the flow working:

- **Bookings stats cards:** four Bookings screens show the four stats cards and three don't (C23, C36, C49). They are shown.
- **Availability / Pricing tabs:** six Availability screens have no tabs; C27, C41 and C42 do. The tabs are kept, so the Pricing tab can be reached and C42 (switching tabs with unsaved changes) works. Pricing has no Figma screen, so it uses the Availability tab's styling.
- **Brand requests:** C23 and C36 show a Fans/Brands switch; the other screens list only fan requests. Only fan requests are listed.
- **⋯ menu wording:** C49's red item reads "Cancel all upcoming calls" in a single call's menu, but the layer is named "Cancel call". It is labelled **Cancel call** and cancels only that call.
- **Sidebar account:** every screen shows "Karina Dang". The app shows the signed-in creator.
- **Smaller differences:**
  - **Card positions:** the sign-in card's position varies slightly across the filled-in screens.
  - **Button colour:** PRO-002 uses a purple Continue button; the dark one used everywhere else is kept.
  - **Website preview:** 3g shows "Maya Chen"; the preview shows the creator's own name and photo.

## Project layout

```
src/
  auth/         landing, sign-in, password, OTP, profile + crop, website preview
  dashboard/    shell, sidebar, Home, call alerts and call room
    bookings/   Bookings page, details panel, decline / cancel / schedule modals
    availability/  weekly hours, unavailable days, booking rules, pricing
  components/   shared UI and icons
  lib/          demo data, time helpers, demo mode
  styles/       base tokens (from Figma), auth, dashboard, availability
```
