# CHANGELOG — DISEK

All changes made while merging **Repo A (`sportify_studio`)** and **Repo B (`Sportify_spized_for_india`)** into the `disek/` monorepo.

## [New DiSEK Opening Animation] (2026-12-28)

### Changed
- **Opening Intro (`SportifyIntro.jsx`, `intro.css`, `index.html`):** Implemented the exact cinematic `DiSEK` opening animation supplied in `DiSEK_ design your sportswear in 3D.html` — midnight navy `#0f1420` backdrop, staggered `D i S E K` blur/slide/scale-pop reveal (`Jost` geometric font), slow cinematic zoom (`5.6s` + `0.8s` fade-out), 5 sweeping `#a8864a` gold speedlines, click-anywhere / `Escape` / `Skip Intro` dismissal, `prefers-reduced-motion` support, and bumped session key (`disek_intro_seen_v2`) so visitors see the new intro once per session (and `?replayIntro=1` replays on demand).

## [DISEK AI Chatbot — Guest Support, RAG Knowledge Base, Copy & Bottom-Right UI] (2026-12-27)

### Changed & Added
- **Bottom-Right `Ask DISEK AI` Launcher (`SportifyChatbot.jsx`, `ChatbotLauncher.jsx`, `chatbot.css`):** Removed the guest visibility block so **all visitors** (guests and signed-in customers; still hidden for admin portal accounts) see the sleek bottom-right **`Ask DISEK AI`** pill button with online status indicator.
- **Upgraded Chat Window (`ChatWindow.jsx`, `ChatMessage.jsx`, `chatApi.js`):** Header set to **`DISEK AI` / `Your Smart Sportswear Assistant`**, updated welcome message & 7 interactive suggestion chips, added **Copy Response** button with `"Copied"` feedback, guest-friendly transient history (zero `401` console errors), multi-turn context sent to backend, and crisp contrast for primary action buttons/links in Light & Dark modes.
- **Verified Website Knowledge Base (`server/disekKnowledgeBase.js`, `server/knowledgeIndexer.js`):** Added structured verified brand info, all real website routes, Men/Women/Kids (2–16Y) size guide summary, 3D customization steps, team/bulk order workflow, shipping/replacement policies, and Tamil/Tanglish/Hindi/Telugu/Kannada/Malayalam/Bengali language detection.
- **Backend RAG & Guest API (`server/chatRoutes.js`, `server/aiConfig.js`):**
  - Enabled guest + authenticated chat on `POST /api/chat/message` via `optionalAuth` (strictly keeping order lookups, history, feedback, and escalation authenticated).
  - Fixed RAG bug where `knowledgeRetrieval.retrieveRelevantChunks()` was skipped for Gemini (now runs for **both `gemini` AND `ollama`**).
  - Added smart auto-detection in `aiConfig.js` (uses `gemini` + default `gemini-2.5-flash` automatically when `GEMINI_API_KEY` is set on the server).
  - Added multi-turn conversation memory (`last 8 turns`) + honest structured fallback from live MySQL catalogue/routes/policies when `GEMINI_API_KEY` is not yet configured on Railway (zero fake simulated AI).

## [Navbar, Hero Clarity, Checkout/Orders, Size Guide, Auth Context, Language Popover & Real Sports Photos] (2026-12-27)

### Changed
- **Navbar (`Header.jsx`, `header.css`, `ThemeToggle.jsx`):** Removed the sound toggle icon from the navbar, highlighted the **3D Studio** button dynamically using the active theme accent (`--tricolour-saffron` + `--accent-ink`), added clear descriptive tooltips on all navbar toggles (`Appearance`, `Search`, `Wishlist`, `Cart`, `Account`, `Menu`), and replaced the plain `<select>` language switcher with a sleek accessible custom popover dropdown (`LanguageSelector.jsx`) displaying code badges, native names, English labels, and active checkmarks.
- **Hero Slider Clarity (`home.css`):** Lightened the center/right scrim overlay so all 5 campaign photographs display sharply while preserving left-side text contrast and 3-second auto-advance.
- **Checkout & Orders UI (`checkout.css`, `orders.css`):** Fixed mismatched checkout classes (`.si-checkout-main`, `.si-checkout-card`, `.si-checkout-summary`, `.si-co-items`, `.si-pay-options`, `.dk-addr-grid`, `.dk-check-row`), upgraded payment radio cards and sticky order summary sidebar, and polished Orders tracking timeline for Light & Dark modes.
- **Complete Size Guide (`sizeCharts.js`, `StaticInfoPages.jsx`, `pages.css`):** Added Men (`XS–4XL`), Women contoured (`XS–3XL`), and ALL Kids/Youth age categories (`2–3Y`, `4–5Y`, `6–7Y`, `8–9Y`, `10–11Y`, `12–13Y`, `14–15Y`, `16Y`) across Jerseys, Singlets, Shorts/Trousers/Skirts, and Swimwear, plus interactive Category tabs, **`cm` / `inches` toggle**, and **How to Measure** guide cards.
- **Sign-In Destination Clarity (`AuthPage.jsx`, `auth.css`):** Added a clear banner showing the exact portal/page being signed into (e.g., `Checkout & Payment`, `My Orders & Tracking`, `Customer Account Dashboard`, `3D Customization Studio`) plus a direct `Staff / Admin login →` link.
- **Sports Directory & Detail Pages (`AllSportsPage.jsx`, `SportCategoryView.jsx`, `sports.css`):** Replaced flat 2D card illustrations with real editorial sports photography (`SPORT_EDITORIAL_GALLERY`), full-bleed photo hero banners with layered scrims, category & template count pills, single-row scrollable filter pills, and equal-height cards.

## [Full Website UI/UX & Accessibility Overhaul] (2026-12-27)

### Fixed & Improved
- **WCAG AA Light/Dark Contrast (`tokens.css`, `global.css`):** Added dedicated `--accent-text` token across all 4 themes × Light/Dark modes (`#8F6400` Solar Light / `#FFD629` Dark, `#B94E00` Royal Light / `#FF9D42` Dark, `#3F6212` Carbon Light / `#C5F542` Dark, `#C2410C` Tricolour Light / `#FF8144` Dark) so kickers, step numbers, ratings, reset links, and active icons stay razor-sharp on white and dark surfaces. Sharpened Light Mode `--border-strong` tokens, removed `html`/`body` background cross-fade (eliminates mid-grey flash on theme toggle), and themed `input[type="range"]` globally with `accent-color: var(--tricolour-saffron)`.
- **Header Nav Hierarchy (`header.css`):** Replaced the competing permanent yellow fill on `"3D Studio"` with a crisp bordered nav link (solid yellow reserved for hover/active route).
- **Homepage Flow & Balanced Cards (`HomePage.jsx`, `home.css`, `translation.json`):** Fixed orphan 7th slot in `Popular Team Kits` (`kabaddi-pro-jersey` → `kabaddi-comp-jersey`, now a balanced 8-card 4×2 grid with equal heights & 2-line title clamp), removed the redundant duplicate 15-sport grid (Bento Grid + L→R marquee remain right below the Hero), tightened hero frosted bar with subtle metric dividers + 2×2 mobile grid, aligned bulk CTA to primary brand yellow, styled AI Designer teaser & FAQ accordions with dedicated themed classes, and fixed Slide 5 copy (`"Complete Team Roster Ordering."`).
- **Cart Empty State & Pluralization (`CartPage.jsx`, `cart.css`, `translation.json`):** Centered bag icon badge in `.si-cart-empty-box`, fixed i18next pluralization (`_one`/`_other`: `"0 items"`), and replaced hardcoded `#9A3412` shipping hint ink with `var(--ink-primary)`.
- **Products, Sports & Reviews (`products.css`, `sports.css`, `reviews.css`):** Unified active size/category filter pills to yellow accent, equalized card heights across rows, added crisp top breathing room, and fixed star/action contrast.
- **Auth Google Button Overflow (`GoogleSignInButton.jsx`, `auth.css`):** Dynamically measures container width (`ResizeObserver`, clamped `200–320px`) instead of hardcoded `360px` so the Google button never overflows inside `/login` or `/register` cards, with brightened `#C8D4E6` panel text.

## [Hero Slider Campaign Refresh & Cleaner Controls] (2026-12-27)

### Changed
- **Removed Arrow Buttons (`HeroSlider.jsx`, `home.css`):** Removed previous/next circular arrow buttons and dead `.si-hero-arrows`/`.si-hero-nav-btn` styles; pagination dots, 3-second auto-advance, hover/focus pause, and touch swipe remain active.
- **Slightly Taller Hero Banner (`home.css`):** Increased `.si-hero` height from `410px–470px` to `500px–560px` (`430px` minimum on mobile `<= 768px`) for stronger visual presence.
- **Cohesive 5-Slide Campaign Photography (`mediaAssets.js`, `HeroSlider.jsx`):** Replaced Slides 3, 4, and 5 with brand-new deep navy, crisp white, and sporty yellow 16:9 campaign visuals (`hero_disek_categories.jpg`, `hero_disek_action.jpg`, `hero_disek_teams.jpg`) matching Slides 1 & 2 (`hero_disek_athletes.jpg`, `hero_disek_studio.jpg`).

## [Dark Mode UI & Text Contrast Upgrade] (2026-12-27)

### Changed
- **Brighter Dark Mode Text & Borders (`tokens.css`, `themeConfig.js`):** Upgraded `--ink-primary` (`#F8FAFC`), `--ink-secondary` (`#C8D4E6` Solar, `#D0DDF2` Royal, `#C8D3D6` Carbon, `#CBD6EA` Tricolour), `--ink-muted`, `--border-hairline`/`--border-strong`, and status colours (`#4ADE80`, `#FCD34D`, `#FCA5A5`, `#93C5FD`) across all 4 themes, plus subtle inner-edge card highlights.
- **Global Dark UI Polish (`global.css`, `header.css`, `footer.css`):** Brightened placeholders (`#9AA9BF`), native `<select>` options, `.si-btn-outline` hover states, dark inputs/tables/badges, nav links, utility strip, and footer links/bottom text.

## [Hero 3s Speed, High-Contrast Metrics, Clean Bento & Studio Caption] (2026-12-27)

### Changed
- **Hero Slider (`HeroSlider.jsx`, `home.css`):** Changed auto-advance interval to **3 seconds (`3000ms`)**. Added full-frame layered dark gradient scrim + frosted glass dark backing (`rgba(12, 20, 36, 0.78)`) behind the bottom controls & metrics bar (`15`, `75`, `360°`, `INR ₹`) so overlay text is razor-sharp over every slide.
- **Dedicated Sport Divisions Bento & Marquee (`SportDivisionCard.jsx`, `dedicated-sports.css`):** Removed sport icon pills and colour swatch dots for a cleaner editorial look, deepened the card bottom gradient scrim for strong text contrast, and aligned the CTA cleanly.
- **3D Studio Stage Caption (`CustomizerStudioShell.jsx`):** Removed the inline `3D Model: ... by Ikal.Ichwan (CC BY 4.0)` text from the viewport caption bar (`client/public/models/CREDITS.md` remains preserved for license records).

## [Dedicated Sport Divisions — Bento Grid & L→R Seamless Showcase] (2026-12-27)

### Added
- **`DedicatedSportDivisions.jsx`, `SportDivisionCard.jsx`, `dedicated-sports.css`:** Placed directly below the Hero Slider on `HomePage.jsx` with heading **DEDICATED SPORT DIVISIONS — Choose Your Sport. Enter Its 3D Studio.**
  - Featured **Bento Grid** highlighting 6 flagship sports (Cricket hero span, Football wide span, Kabaddi, Basketball, Badminton, Swimming) with unique photos, live colour palette dots from `SPORT_REGISTRY`, template counts, icons, and `EXPLORE 3D STUDIO →` CTAs.
  - Seamless GPU-accelerated **Left-to-Right horizontal auto-moving showcase** looping all **15 sports** smoothly (pauses on hover/focus, swipeable on mobile, `prefers-reduced-motion` safe, zero intrusive pause button).
- **`/studio/:sportSlug` Route Aliases (`AppRoutes.jsx`):** Added clean redirects from `/studio` and `/studio/<slug>` straight to `/customize/<slug>` for all 15 independent sport 3D studios.

## [Complete 4-Theme Website Customization System] (2026-12-27)

### Added
- **4 Global Themes × Light & Dark Mode (`themeConfig.js`, `tokens.css`):**
  1. **Solar Performance** *(default)* — White × Sporty Yellow (`#FFD629`) × Deep Navy (`#101D35`)
  2. **Royal Sport** — Royal Blue (`#174EA6`) × Orange (`#FF8A24`) × Titanium (`#F7F9FC` / `#14274A`)
  3. **Carbon Velocity** — Ice White × Neon Green (`#C5F542`) × Graphite (`#151C24` / `#101418`)
  4. **Indian Tricolour** — Saffron (`#FF671F`) × White × India Green (`#046A38`) × Ashoka Navy (`#06038D`)
- **Semantic CSS Aliases (`tokens.css`):** Exposed `--color-background`, `--color-surface`, `--color-surface-secondary`, `--color-primary`, `--color-accent`, `--color-text`, `--color-text-secondary`, `--color-border`, `--color-success`, `--color-error`, `--color-card`, `--color-input`, and `--color-shadow` alongside all existing variables.
- **Additive DB Migration & API (`017_user_theme_preferences.sql`, `initDatabase.js`, `customerProfileRoutes.js`):** Added `users.selected_theme` and `users.appearance_mode` plus `PATCH /api/customer/theme`. Restores per-account theme on login and resets safely to default on logout.
- **Theme Customizer Modal (`ThemeCustomizerModal.jsx`, `theme-customizer.css`):** Accessible 4-theme card selector with Light & Dark mini-previews, palette swatches, `Selected` indicator, segmented Light / Dark / System switch, cross-tab sync, instant live preview, and honest save-state status.
- **Profile Page CTA (`CustomerDashboardPage.jsx`):** Added **PERSONALIZE YOUR DISEK EXPERIENCE** section with prominent **CUSTOMIZE WEBSITE THEME** button.

## [Premium UI Animations, Web Audio Sound Effects & Feedback System] (2026-12-27)

### Added
- **`client/src/services/sound/SoundManager.js` & `client/src/hooks/useSoundEffects.js`:** Lightweight singleton **Web Audio API** synthesizer (0 external audio files, 0 KB network cost) with **9 distinct sounds**: `addToCart`, `orderSuccess`, `logout`, `removeFromCart`, `wishlistAdd`, `wishlistRemove`, `buttonClick`, `error`, and `saveDesign`. Defaults to **OFF** (`localStorage["disek-sound-enabled"]`), guards double-clicks, and handles autoplay blocks gracefully.
- **`client/src/components/feedback/`:** Reusable `AnimatedCheckmark` (SVG stroke draw + expanding ripple), `SoundToggle` (header ON/OFF indicator), `OrderSuccessModal` (celebration popup with confetti burst + `VIEW MY ORDER` / `CONTINUE SHOPPING`), and `feedback.css` (`prefers-reduced-motion` safe).

### Changed
- **Order Success (`OrderSuccessPage.jsx`):** Upgraded to animated SVG green checkmark + subtle confetti + `"ORDER PLACED SUCCESSFULLY!"` / `"Your game. Your style. Your order is confirmed!"`, guarded per `orderId` in `sessionStorage` so refresh never replays sounds, and displays `"PAYMENT PENDING"` when online payment is pending.
- **Logout Flow (`SignOutConfirmModal.jsx`, `AuthContext.jsx`, `CustomerDashboardPage.jsx`):** Upgraded to `"READY TO LEAVE?"` / `"CANCEL"` / `"YES, LOG OUT"` with animated exit door icon; plays `logout` sound strictly after `authApi.logout()` succeeds.
- **Cart, Wishlist, Save Design & Error Wiring (`CartContext.jsx`, `UserLibraryContext.jsx`, `ToastContext.jsx`, `Header.jsx`):** Added cart-icon bounce (`dk-cart-bounce`), header `<SoundToggle />`, and distinct sound feedback on add/remove cart, wishlist toggle, save design, and error toasts. Compacted `480px` mobile header sizing to prevent overflow.

## [Customer Registration, Profile, Address Book & Interactive Delivery Map] (2026-12-27)

### Added
- **India States & Districts Dataset (`server/data/indiaStatesDistricts.json`, `client/src/data/indiaStatesDistricts.json`):** Normalized official dataset covering all **36 States & Union Territories** (28 States + 8 UTs) and **731 real districts** (incl. all 38 Tamil Nadu districts, Ladakh, J&K, merged DNH & DD).
- **Additive Database Migration (`database/migrations/016_customer_profile_and_addresses.sql` & `server/scripts/initDatabase.js`):** Extends `users` with `mobile_number`, `state`, `district`, `terms_accepted_at`, `updated_at`; adds `customer_addresses` table with split fields + `latitude`/`longitude`/`formatted_address`/`map_provider`/`location_accuracy`/`is_default`; extends `orders` with `delivery_latitude`, `delivery_longitude`, `delivery_formatted_address`, `delivery_map_provider` for immutable order snapshots.
- **Backend APIs (`server/customerProfileRoutes.js`):** `GET /api/locations/states-districts`, `GET/PATCH /api/customer/profile`, `GET/POST /api/customer/addresses`, `PATCH/DELETE /api/customer/addresses/:id`, `PATCH /api/customer/addresses/:id/default`, and `GET /api/admin/customers/:customerId`. Enforces strict Indian `+91` mobile, 6-digit PIN, canonical state-district membership, and coordinate validation.
- **Reusable Location & Map UI (`client/src/components/location/`):** `SearchableSelect`, `AddressFormFields` (split fields + `Home`/`Work`/`Other` pills), `DeliveryLocationMapModal` (free **Leaflet + OpenStreetMap + Nominatim** — zero API key required, explicit permission-gated GPS, draggable pin, search, reverse geocoding, graceful offline/denied fallbacks), and `MiniLocationMap`.

### Changed
- **Customer Registration (`AuthPage.jsx`):** Added mandatory `+91` Mobile Number, searchable State/UT, dynamically filtered searchable District, and Terms & Privacy consent checkbox.
- **Customer Dashboard (`CustomerDashboardPage.jsx`):** Replaced browser-local address display with full DB-backed Profile editing (synced to `AuthContext`) and complete DB-backed Address Book CRUD with map previews.
- **Checkout (`CheckoutPage.jsx`):** 3-step delivery flow with selectable saved DB address cards, inline split address form + **Choose Your Exact Location** button, Delivery Location Confirmation card with `MiniLocationMap`, and immutable delivery snapshot + coordinates saved to MySQL `orders`.
- **Admin Portal (`AdminCustomers.jsx`, `AdminOrderDetails.jsx`):** Added State/District filters, mobile/location columns, expandable customer profile with saved addresses & order history, and interactive `MiniLocationMap` inside Order Details.

## [Outfit + Inter Typography Pairing] (2026-12-27)

### Changed
- **`client/index.html` & `client/src/styles/tokens.css`:** Switched `--font-display` from `Montserrat` to **`Outfit`** (`500, 600, 700, 800`) for logo, hero headings, sports titles, navigation highlights, and buttons while keeping **`Inter`** (`400, 500, 600, 700`) for product details, prices, descriptions, checkout, and dashboards.

## [Home Hero Redesign, Language English Labels & Split Auth UI] (2026-12-27)

### Added
- **2 New Solar Performance Hero Banners:** Generated unbranded 16:9 deep-navy/white/yellow hero images (`hero_disek_athletes.jpg` & `hero_disek_studio.jpg`) in `client/src/assets/images/` replacing the old tricolour team banner as Slides 1 & 2.

### Changed
- **Compact Hero Slider & Animations (`HeroSlider.jsx`, `home.css`):** Reduced hero height (`410px–470px` desktop) and card media heights (`si-category-card-media` `190px`, `si-editorial-card img` `215px`), added smooth Ken Burns subtle zoom, staggered headline/CTA entrance (`siHeroRise`), progress-fill active indicator dot (`siDotProgress`), ghost secondary button, and `prefers-reduced-motion` support.
- **Language Dropdown English Labels (`LanguageSelector.jsx`, `Footer.jsx`):** Every non-English option now displays both its native script and English name everywhere (e.g., `தமிழ் (Tamil)`, `हिन्दी (Hindi)`, `বাংলা (Bengali)`, `मराठी (Marathi)`, `తెలుగు (Telugu)`).
- **Split Sign-In / Sign-Up & Branded Sign-Out (`AuthPage.jsx`, `auth.css`, `SignOutConfirmModal.jsx`):** Redesigned Auth into a 2-column DISEK-branded card with email/password form + `D` logo on the left and a deep-navy **Continue with Google** panel on the right (responsive stack on mobile), plus a matching DISEK-branded Sign-Out confirmation modal.

## [Montserrat + Inter Typography System] (2026-12-27)

### Changed
- **`client/index.html`:** Loaded **`Montserrat`** (`500, 600, 700, 800`) and **`Inter`** (`400, 500, 600, 700`) via one optimized Google Fonts request alongside `JetBrains Mono` and the 4 Indic Noto fallback fonts (`display=swap`).
- **`client/src/styles/tokens.css` & `global.css`:** Split `--font-display` (`Montserrat` for brand logo, headings, kickers, hero/promo banners, navigation highlights, and buttons) from `--font-body` (`Inter` for product names, descriptions, prices, forms, tables, checkout, dashboards, chatbot, and general UI). Added standardized `--leading-*` and `--tracking-*` tokens and removed the legacy `Arial` override in `App.css`.
- **Portals & Readability:** Updated KPI figures (`admin-portal.css`, `admin.css`, `dashboard.css`, `reviews.css`), featured product titles/prices (`home.css`), 3D Studio rail labels (`customizer.css`), and active category tab contrast (`products.css` `#101D35` text on `#FFD629`). Replaced leftover `#FFD1B8` peach accents in `sports.css` and `footer.css` with `#FFD629` yellow.

## [Removed Indian-Flag / Tricolour Branding & Copy] (2026-12-27)

### Changed
- **Visual Identity & Chrome:** Replaced all orange/white/green tricolour flag bars, emblems, and icons with the clean navy (`#101D35` / `#0C1424`) + yellow (`#FFD629`) DISEK system across `client/public/favicon.svg`, `.tricolour-bar` (`global.css`), Header emblem (`D` monogram badge, removed `INDIA` label), Footer, MobileMenu, AdminLayout, PortalFrame, PortalShellPage, Chatbot launcher/avatar/CSS, Intro jersey/top bar/pen/15 sport icons (`SportIcons15.jsx`), and PDF/PNG order receipts (`orderPdfGenerator.ts`, `orderImageGenerator.ts`).
- **Intro Animation:** Replaced `"SPIZED FOR INDIA"` / `"Made for India"` with `"CUSTOM 3D STUDIO"` / `"Pro Teamwear"` and added missing `M`, `U`, and `3` stroke glyphs to `client/src/features/Intro/utils/svgTextStrokes.js` so the handwriting reveal renders completely.
- **International Copy & All 6 Locales:** Removed `"DISEK INDIA"`, `"Indian Tricolour"`, `"Proudly Styled in Saffron, White & India Green"`, `"BHARAT"` sample teams, and India-centric marketing copy across `client/index.html`, `brand.js`, `HeroSlider.jsx`, `HomePage.jsx`, `AboutPage.jsx`, `HowItWorksPage.jsx`, `StaticInfoPages.jsx`, `ProductImageGallery.jsx`, `ColourPicker.tsx`, `AIDesignSuggestions.tsx`, `AIDesignInput.tsx`, `MaterialManager.ts`, `UVTextureManager.ts`, `12` sport configs, and all `6` i18n locale files (`en`, `ta`, `hi`, `bn`, `mr`, `te`). Preserved `INR ₹` checkout functionality, 6-language support, and internal IDs (`patternId: "tricolour"`, CSS variables) for zero breakage.

## [Yellow/Navy Theme Tokens & Slim Hero Scrim] (2026-12-27)

### Changed
- **`client/src/styles/tokens.css`:** Applied exact Light (`#FFFFFF`, `#F2F4F7`, `#101D35`, `#586477`, `#FFD629`, `#EAB900`, `#E1E5EB`, `#16834A`) and Dark (`#0C1424`, `#111D30`, `#17243A`, `#FFFFFF`, `#AAB6C8`, `#FFD629`, `#FFE36B`, `#29374B`) theme colour codes with AAA-contrast `#101D35` text on `#FFD629` accents.
- **`client/src/styles/global.css` & `header.css`:** Set `.si-btn-primary` and `.si-count-dot` text colour to `var(--accent-ink, #101D35)` for sharp readability on `#FFD629` yellow.
- **`client/src/features/Home/styles/home.css`:** Reduced `.si-hero-scrim` from full-screen to left `min(62%, 780px)` fading to transparent (and compact bottom `72%` on mobile `<= 768px`), plus `#FFD629` hero kicker.

## [Full DISEK Rebrand, 15/15 Sport Photos, UI Polish & Sign-Out Modal] (2026-12-27)

### Added
- **4 Final AI-Generated Sport Photos (`boxing`, `chess`, `handball`, `swimming`):** Now **15/15 sports** have unique photorealistic unbranded images under `client/public/images/sports/<slug>/hero.jpg` (17 JPGs total; recorded in `client/public/images/CREDITS.md`).
- **Configurable Vite dev proxy target (`client/vite.config.js`):** Reads `process.env.VITE_API_PROXY_TARGET || 'http://localhost:5000'` so local dev can seamlessly talk to either local Express+MySQL or the live Railway API without hardcoding URLs.

### Changed
- **Full Rebrand `Sportify` → `DISEK` (66 files, 135 replacements):** Updated all user-facing strings across `client/src/`, `client/index.html`, all 6 i18n locales (`en`, `ta`, `hi`, `bn`, `mr`, `te`), `server/`, and `README.md` (`DISEK`, `DISEK INDIA`, `DISEK Studio`, `disek.in`, intro handwriting `DISEK / SPIZED FOR INDIA`). Preserved technical identifiers (`sportify_studio`, `sportify_token`, `sportify-india-theme`, CSS `si-*` prefix, internal component names) for zero breakage.
- **UI Polish (`client/src/features/Home/styles/home.css`):** Deeper navy hero scrim for sharp Montserrat white-text contrast, subtle zoom-on-hover sport photography, elevated card hover lift, and rounded card corners. Fixed stray duplicate CSS properties in `.si-home-sport-tile:hover`.
- **Sign-Out Confirmation Everywhere:** Wired `<SignOutConfirmModal />` into `AdminLayout.jsx` and `CustomerDashboardPage.jsx` (matching Production, Team, and Support portals).
- **Code Quality:** Removed unused `designId` warning in `UserLibraryContext.jsx`.

## [Typography Update — Montserrat Across Full Website] (2026-12-21)

### Changed
- **`client/index.html`:** Loaded **Montserrat** (`ital,wght@0,100..900;1,100..900`) via Google Fonts alongside `JetBrains Mono` and all 5 Indic Noto fonts (`Tamil`, `Devanagari`, `Bengali`, `Telugu`).
- **`client/src/styles/tokens.css`:** Set both `--font-display` and `--font-body` to **`'Montserrat'`** first (keeping Indic Noto fallbacks so all 6 languages render cleanly).

## [Removed Team Pro Subscription Model] (2026-12-21)

### Removed
- Removed Team Pro ₹10 subscription paywall, routes, API client, Admin Subscriptions page, and `subscriptionRoutes.js` / `016_team_pro_subscription.sql` (no database tables dropped in production — safe non-destructive removal).
- Restored **free open access** to the **Team & Club Portal** (`/team`), while **keeping** CSV roster import, bulk quotations, and the **Sign-Out Confirmation Modal** (`SignOutConfirmModal.jsx`).

## [Sportify Team Pro Subscription — ₹10 / 30 Days & Sign-Out Confirmation] (2026-12-21)

### Added
- **`database/migrations/016_team_pro_subscription.sql` & `server/scripts/initDatabase.js`:** Additive migration adding `subscription_plans` (seeded with `team_pro`: `₹10.00 / 30 days`), `customer_subscriptions`, and `subscription_transactions`. Reuses existing Phase E `teams`, `team_roster_members`, and `team_quotations` (zero data deleted on expiry).
- **`server/subscriptions/subscriptionRoutes.js`:** Public `GET /api/subscriptions/plan`, authenticated `GET /api/subscriptions/me` (auto-marks expired rows), `POST /api/subscriptions/create-order` (authoritative DB price, blocks `test_only` in production), transactional idempotent `POST /api/subscriptions/verify` (timing-safe HMAC-SHA256), and `authorize('admin')`-protected `GET /api/admin/subscriptions` + `PATCH /api/admin/subscriptions/plan` (audit-logged).
- **`client/src/services/subscriptionApi.js`:** Centralized client API service.
- **`client/src/components/TeamProPaywallModal.jsx`:** ₹10 / 30 Days subscription popup (benefits, garment-cost-separate notice, one-time manual renewal notice, `Subscribe Now – ₹10`, `Maybe Later`).
- **`client/src/components/SignOutConfirmModal.jsx`:** Confirmation dialog (`"Are you sure you want to sign out?"`, `"Stay Signed In"`, `"Yes, Sign Out"`, Team Pro reminder) wired into `PortalFrame.jsx`.
- **`client/src/features/AdminDashboard/pages/AdminSubscriptionsPage.jsx` (`/admin/subscriptions`):** Real-data subscriber stats, revenue, status filter, and editable plan price/duration/active toggle.

### Changed
- **`client/src/features/Portals/TeamPortalPage.jsx`:** Added live Team Pro access gate, expiry/renewal banner (preserves existing saved teams), and **CSV Roster Import** with duplicate jersey validation.
- **`server/server.js`, `AppRoutes.jsx`, `AdminLayout.jsx`:** Registered routes and admin sidebar entry.

## [Visual, Typography, Icons & 6-Language Backend Upgrade] (2026-12-21)

### Added
- **`client/src/components/SportIcon.jsx`:** Reusable 15-sport icon component wrapping the bespoke vector pictograms from `SportIcons15.jsx`, displayed on every card in the homepage 15-sport grid alongside `<SportImage />`.
- **`server/i18n/messages.js`:** Centralized 6-language (`en`, `ta`, `hi`, `bn`, `mr`, `te`) backend localization catalog & `i18nMiddleware` (`Accept-Language` header / `?lang=` query param → `req.lang`, `req.t(key)`).

### Changed
- **`client/index.html` & `client/src/styles/tokens.css`:** Loaded **Inter**, **Manrope**, and **Poppins** alongside all 5 Indic Noto fonts (`Tamil`, `Devanagari`, `Bengali`, `Telugu`). Upgraded design tokens to deep navy/charcoal (`#0F172A`), electric blue (`#2563EB`), vibrant orange (`#EA580C` / AA-safe `#C2410C`), crisp white/soft grey (`#FFFFFF` / `#F8FAFC`), and professional status colours across light and dark modes.
- **`client/src/features/Home/components/HeroSlider.jsx`:** Removed the pause/play control completely and added `object-fit: cover` / `object-position: center 20%` framing.
- **`client/src/services/apiClient.js`:** Automatically sends `Accept-Language` header matching the active i18n locale on every API call.
- **`server/server.js`:** Wired `i18nMiddleware` into `/health`, `/api` 404, CORS, and global error handlers.
- *Pending honest note:* Image generation for the 4 remaining sport photos (`boxing`, `chess`, `handball`, `swimming`) returned upstream `HTTP 503` (no server capacity for `gemini-nano-banana-3`). Those 4 cards continue using the clean `<SportImage />` gradient + `<SportIcon />` fallback.

## [3D Studio Upgrade — Swimming, Boxing, Athletics & Archery GLBs] (2026-12-21)

### Fixed / Upgraded
- **`client/src/features/Customizer/engine/ModelLoader/poloGlbMaterials.ts`:**
  - Enabled **8 existing dedicated GLB silhouettes** (`base_swimsuit.glb`, `base_jammers.glb`, `base_sleeveless.glb`, `jersey_vneck_sleeveless.glb`, `base_shorts.glb`, `base_trousers.glb`, `base_tracksuit.glb`, `base_skirt.glb`, `base_dress.glb`) inside `shouldUsePoloGlbModel()` and `getPoloGlbPath()` so Swimming, Boxing, Athletics, and Archery now render their **real GLB models** instead of falling back to parametric shapes.
  - Mapped `waistband` to its own independent `"waistband"` customization zone (previously grouped under `"trim"`).
- **4 Sport Model Configs** (`swimmingModelConfig.js`, `boxingModelConfig.js`, `athleticsModelConfig.js`, `archeryModelConfig.js`): Wired real `glbUrl` + `modelPaths` and expanded `allowedPatterns` with the new procedural patterns (`chevron`, `radialGradient`, `twoToneSplit`, `colorBlocks`, `hexagons`, `triangles`, `zigzag`, `digitalPixel`, `pinstripes`).
- **`client/src/features/Sports/Archery/data/archeryConfig.js`:** Enabled `"full"` sleeve option on `archery-comp-tee` so archers can customize the long-sleeve jersey (`jersey_premium_full.glb`).

## [Rebrand to Sportify & Push to main] (2026-12-21)

### Changed
- Renamed all visible brand strings from `DISEK` / `DISEK – Spized for India` back to **`Sportify`** (`SPORTIFY INDIA`, `Sportify Studio`, `sportifyindia.in`) across **59 files** (118 replacements), including all 6 i18n locales, `Header`, `Footer`, `HeroSlider`, `SportifyIntro` handwriting animation, `PortalsHubPage`, `index.html`, and `server/` messages. Technical identifiers (`@disek.demo` demo staff guard, `sportify_studio` DB, `sportify_token` cookie) preserved untouched.
- Safely merged `origin/main` history via `--allow-unrelated-histories -s ours` (zero history lost, no force-push) and pushed to `main` on `https://github.com/Siva-2406/Sportify_spized_for_india.git`.

## [UI/UX Redesign Branch — Restored DISEK Intro, 5-Portal Hub & Hero Alignment] (2026-12-21)

### Added
- **Connected GitHub remote `origin` (`https://github.com/Siva-2406/Sportify_spized_for_india.git`)** read-only and created branch **`feature/full-project-ui-ux-redesign`** from `disek-upgrade` (never modified `main`).
- **`client/src/features/Portals/PortalsHubPage.jsx` (`/portals`):** Five-portal selection dashboard (Customer, Admin, Production, Team/Club, Customer Support) with coordinated icons/accents and `"Shared Backend, Database and Storage."` footer bar. Linked in `Header.jsx`.
- **Single-stroke `K` glyph in `client/src/features/Intro/utils/svgTextStrokes.js`:** Matches the exact `20x28` vector grid for animated handwriting of `DISEK`.

### Changed
- **Restored original animated loading screen (`client/src/features/Intro/components/SportifyIntro.jsx`):** Mounted in `App.jsx` so it plays **once per session** on initial site open (not on every route navigation). Preserved 100% of the original 15-sport icon fly-in, `JerseyHeroSvg`, fountain-pen handwriting stroke animation, exact timings (`1650/2250/3700/4250/4650ms`), `Skip Intro`, `Escape`, and `prefers-reduced-motion` bypass; updated ONLY the text from `SPORTIFY FOR INDIA / BY SPIZED` to **`DISEK / SPIZED FOR INDIA`**.
- **`client/src/features/Home/components/HeroSlider.jsx`:** Updated Slide 1 heading to **`DESIGN YOUR GAME. WEAR YOUR IDENTITY.`**, supporting text, CTAs (`Start Customizing` / `Explore Sports`), and Slide 2 alt text (`Sportify` → `DISEK`).

## [Reliability Batch 4 — 3D GLB Sourcing Audit & Archetype Matrix] (2026-12-21)

### Changed
- **`docs/3D_MODEL_SPEC.md`:** Added the full Batch 4 Archetype Status Matrix covering all 21 existing verified GLB models (`ready` / `prototype`) and the 4 optional dedicated garments marked `in_development` (`cycling_jersey.glb`, `rugby_jersey.glb`, `hoodie.glb`, `cricket_jersey_pro.glb`).

## [Reliability Batch 3 — Homepage UI Upgrade] (2026-12-21)

### Changed
- **`client/src/features/Home/pages/HomePage.jsx`:**
  - Replaced flat `GarmentIllustration2D` SVGs in the 15-sport explorer grid with `<SportImage />` (11 dedicated AI-generated sport photos with lazy loading & fixed `4 / 3` anti-CLS aspect ratio; honest gradient + icon fallback for the 4 pending sports).
  - Added **"Try AI Designer in Studio"** teaser band linking directly to `/customize/cricket`.
  - Updated Bulk Team Orders CTA to link directly to the live **Team & Club Portal** (`/team`), keeping `/contact` as a secondary option.
  - Added native keyboard-accessible **FAQ accordion** (`<details>`/`<summary>`) containing only true project facts (zero fake stats/testimonials).
  - Added `loading="lazy"` to editorial spotlight images.

## [Reliability Batch 2 — AI Design & Chatbox Hardening] (2026-12-21)

### Changed
- **`server/aiProvider.js`:** Added `fetchWithRetry` (exponential backoff for transient `429`/`5xx`, fast fail on `401`/`403`), cost-safe `MAX_SAFE_TOKENS = 1500` cap, and friendly error codes (`AI_NOT_CONFIGURED`, `AI_QUOTA`, `AI_AUTH`, `AI_UPSTREAM`) without leaking keys or stack traces.
- **`server/aiDesignRoutes.js`:** Synced `SUPPORTED_PATTERNS` with all **20 core studio patterns** (plus legacy presets), added `sanitizeDesignChanges` (validates hex colours, rejects unsupported patterns, trims/caps player name, team name, and jersey number), and updated `503` response to name the exact missing env vars (`AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_CHAT_MODEL`).
- **`client/src/features/Chatbot/components/ChatWindow.jsx`:** Added visible `"AI can make mistakes. Verify prices, sizing, and policies before ordering."` disclaimer below the chat input. (Verified `MarkdownLite` already blocks raw HTML and unsafe URLs.)

## [Reliability Batch 1 — Connections, Contract Fix & Smoke Tests] (2026-12-21)

### Added
- **Root `package.json` & `scripts/dev.js`:** One-command local runner (`npm run dev`), plus `db:setup`, `db:demo`, `build`, `validate:glbs`, and `smoke` scripts. Zero extra dependencies.
- **`POST /api/chat/escalate` in `server/chatRoutes.js`:** Fixed the missing-route mismatch called by `client/src/features/Chatbot/services/chatApi.js`; now inserts a real ticket into Phase E `support_tickets` + `support_messages` inside a DB transaction.
- **`server/scripts/smokeTest.js`:** Automated HTTP smoke test suite checking `/health`, `/api/health`, 15-sport live catalogue, payment config safety, chat availability, unauthenticated `401` guards on 8 protected endpoints, and non-leaking invalid login handling.

### Changed
- **`server/server.js`:** Hardened MySQL connection pool with `queueLimit: 50`, `connectTimeout: 10000`, `enableKeepAlive: true`, and `keepAliveInitialDelay: 10000`.
- **`README.md`:** Added Root Commands section and updated missing `server/.env` local checklist.

## [Phase E — Production, Support & Team/Club Portals + 3D Studio Upgrade] (2026-12-21)

### Added
- **`database/migrations/015_phase_e_portals.sql`:** Additive migration adding `production_jobs`, `support_tickets`, `support_messages`, `teams`, `team_roster_members` (with unique `(team_id, jersey_number)` constraint), and `team_quotations`. Includes rollback note.
- **`server/portals/productionRoutes.js`:** `authorize('production','admin')`-protected `/api/production/jobs` queue with server-enforced status transitions, mandatory rejection reasons, optional QC notes, order timeline sync, and `audit_logs`.
- **`server/portals/supportRoutes.js`:** Customer-scoped & staff-scoped `/api/support/tickets` with conversation threads, hidden internal notes (`is_internal = 0` for customers), priorities, and escalations.
- **`server/portals/teamRoutes.js`:** `authorize('team','admin')`-protected `/api/team/teams`, `/roster` (blocks duplicate jersey numbers per team with HTTP `409`), and `/quotations`.
- **`client/src/services/portalsApi.js`:** Centralized API helper for all three portals.
- **`client/src/features/Portals/PortalFrame.jsx`, `ProductionPortalPage.jsx`, `SupportPortalPage.jsx`, `TeamPortalPage.jsx`:** Replaced "Under development" portal shells with real database-backed UIs (zero fake numbers).
- **`docs/3D_MODEL_SPEC.md`, `client/public/models/CREDITS.md`, `server/scripts/validateGlbs.js`:** Full 21-GLB inventory with exact material zones, CC BY 4.0 attributions, artist spec, and automated CLI validator.
- **`client/src/features/Customizer/components/GlbLoadingOverlay.tsx`:** Anti-flicker 3D loader (150 ms show delay, 400 ms min display, real progress stages, slow-load timeout with Retry & 2D fallback, accessible `role="status"`).

### Changed
- **`server/server.js` & `server/scripts/initDatabase.js`:** Registered Phase E portal routes and idempotent table creation.
- **`client/src/app/routes/AppRoutes.jsx`:** Replaced `PortalShellPage` placeholders with live `ProductionPortalPage`, `SupportPortalPage`, and `TeamPortalPage`.
- **`client/src/features/Customizer/engine/UVTextureManager/UVTextureManager.ts` & `garment.types.ts`:** Expanded procedural pattern engine to all 20 core patterns (plus legacy sport presets preserved for backward compatibility).
- **`client/src/features/Customizer/engine/ModelViewer/ModelViewer.tsx`:** Wired `<GlbLoadingOverlay />`.

## [Phase D — Payments Provider Layer & Razorpay Test Mode] (2026-12-21)

### Added
- **`database/migrations/014_payments_provider_upgrade.sql`:** Additive migration adding `payment_status_history` (FK to `payments.id`) to audit every payment state transition. Includes rollback note.
- **`server/payments/paymentProviders.js`:** Pluggable `PaymentProvider` registry supporting `cod` (Cash on Delivery), `razorpay` (test mode, enabled only when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set), and `test_only` (development placeholder, strictly disabled when `NODE_ENV=production`). Implements timing-safe HMAC-SHA256 verification (`crypto.timingSafeEqual`) for both payment and webhook signatures.
- **`server/payments/paymentRoutes.js`:** Registered `GET /api/payments/config` (public availability, never exposes secrets), `POST /api/payments/create-order` (computes exact amount in INR/paise from MySQL `orders.total`, ignores client-sent totals), `POST /api/payments/verify` (transactional signature verification + `order_status_history` + `audit_logs`), and `POST /api/payments/webhook` (raw-body `x-razorpay-signature` verification for `payment.captured` / `payment.failed`).
- **`client/src/services/paymentApi.js`:** Centralized client payment API module (`getConfig`, `createOrder`, `verifyRazorpay`), exported from `client/src/services/index.js`.
- **Unit tests (`scratch/test_payments.js`):** 4/4 passing tests for production gating (`test_only` & missing Razorpay keys disabled), public-only `keyId` exposure, and timing-safe HMAC payment/webhook signature verification.

### Changed
- **`server/server.js`:** Captures `req.rawBody` for `/api/payments/webhook` and registers `registerPaymentRoutes`.
- **`server/scripts/initDatabase.js`:** Creates `payment_status_history` idempotently during deployment bootstrap.
- **`README.md`:** Updated Feature Status and added Phase D Payments & Razorpay setup documentation.

## [Phase A — Full DISEK – Spized for India Rebrand] (2026-12-21)

### Added
- **Original geometric monogram SVG favicon** (`client/public/favicon.svg`) using DISEK's tricolour navy/saffron/green palette.

### Changed
- Replaced **83 visible brand occurrences** (`Sportify India`, `SPORTIFY INDIA`, `Sportify Studio`, `sportifyindia.in`) with **`DISEK – Spized for India`**, **`DISEK INDIA`**, **`DISEK Studio`**, and **`disek.in`** across **40 files**, including `Header.jsx`, `Footer.jsx`, `MobileMenu.jsx`, `brand.js`, all **6 i18n locale files** (`en`, `ta`, `hi`, `bn`, `mr`, `te`), About/Contact/Checkout/Orders/PDF/Image generators, Admin Dashboard, Customizer, Chatbot, and `server/` AI prompts.
- *Intentionally preserved technical identifiers:* database name (`sportify_studio`), JWT cookie name (`sportify_token`), `localStorage` keys (`sportify-india-theme`), and CSS class prefixes (`si-*`) so existing sessions, carts, and live database data stay unbroken.

## [UI/UX Batch 3 — Page-by-Page UX, 404, Route Titles, Password Toggle] (2026-12-21)

### Added
- **`client/src/features/About/pages/NotFoundPage.jsx`:** Branded, accessible 404 page replacing the silent catch-all redirect.
- **`client/src/components/RouteTitleUpdater.jsx`:** Sets descriptive route-level `document.title` (`DISEK – Spized for India`) across storefronts, 3D studios, auth, and staff portals.

### Changed
- **`client/index.html`:** Updated `<title>` and Open Graph meta tags to `DISEK – Spized for India`.
- **`client/src/app/routes/AppRoutes.jsx`:** Wired `<RouteTitleUpdater />` and `<NotFoundPage />`.
- **`client/src/features/Sports/_shared/SportCategoryView.jsx`:** Upgraded sport hero visual to `<SportImage priority />` (anti-CLS `aspect-ratio`, `fetchPriority="high"`, branded gradient fallback for the 4 pending sports).
- **`client/src/features/Authentication/pages/AuthPage.jsx` & `AdminLoginPage.jsx`:** Added accessible password visibility toggle (`Eye` / `EyeOff`).
- **`README.md`:** Added Design System, Sport Images, and `CREDITS.md` guide.

## [UI/UX Batch 2 — AI-Generated Sport Images & CREDITS] (2026-12-21)

### Added
- **11 dedicated AI-generated sport image sets (13 JPG files)** under `client/public/images/sports/<slug>/`: `archery`, `athletics`, `badminton` (+ `gallery-1.jpg`), `basketball`, `cricket`, `football` (+ `gallery-1.jpg`), `hockey`, `kabaddi`, `kho-kho`, `tennis`, `volleyball`.
- **`client/public/images/CREDITS.md`:** Full attribution labelling every image as AI-generated and listing the 4 pending sports (`boxing`, `chess`, `handball`, `swimming`) that hit image-generation quota `429`.
- **`client/src/components/ui/SportImage.jsx`:** Lazy-loading, `aspect-ratio` anti-CLS, `fetchPriority="high"` hero support, meaningful `alt`, and branded gradient + icon fallback for missing/failed images.
- **`database/migrations/013_sport_images.sql`:** Additive migration adding nullable `image_url` and `banner_url` columns to `catalog_sports` and setting paths for the 11 populated sports only.

### Changed
- **`client/src/constants/mediaAssets.js`:** Wired `SPORT_EDITORIAL_GALLERY` to the 11 local sport image paths (and empty arrays for the 4 pending sports so the UI shows the honest gradient fallback instead of unrelated photos).

## [UI/UX Batch 1 — Design System & Global Layout] (2026-12-21)

### Added
- **`client/src/components/ui/`:** Reusable accessible UI primitive library (`Button`, `Badge`, `Card`, `Input`, `Select`, `Textarea`, `Skeleton`, `Spinner`, `EmptyState`, `ErrorState`, `Modal`, `Drawer`, `Tabs`, `Pagination`).
- **Skip-to-content link** in `client/src/app/layouts/MainLayout.jsx` (`#main-content`) for keyboard navigation.

### Changed
- **`client/src/styles/tokens.css`:** Expanded design tokens with WCAG AA-safe action saffron (`--tricolour-saffron-btn: #D94D0C`), neutral scale, status info token, type scale, 4px/8px spacing scale, radius scale, elevation scale, z-index scale, and dark-mode calibration.
- **`client/src/styles/global.css`:** Added `.si-btn-danger`, `.si-btn-lg`, `.si-btn-full`, `.si-skip-link`, `.si-input`/`.si-select`/`.si-textarea`/`.si-field*`, `.si-badge-*`, `.si-table*`, `.si-skeleton`, `.si-modal-panel`, `.si-drawer-panel`, `.si-state-panel`, `.si-tabs-list`, and `.si-pagination`.

## [Admin Portal + Restricted Admin Google Sign-In + RBAC] (2026-12-21)

### Added
- **`database/migrations/012_admin_portal_rbac_and_audit.sql`:** Additive migration extending `users.role` ENUM (`customer`, `admin`, `production`, `team`, `support`), adding `users.is_active`, `audit_logs`, `security_events`, `product_variants`, `stock_adjustments`, and default `app_settings`. Zero data loss, includes rollback note.
- **`server/authMiddleware.js`:** Reusable `authorize(...roles)` RBAC middleware, `logAudit()`, and `logSecurityEvent()` (never logs tokens).
- **`server/adminPortalRoutes.js`:** Real-data, `authorize('admin')`-protected APIs for `/api/admin/audit-logs`, `/api/admin/staff` (self/last-admin guards), `/api/admin/customers/:id/status`, `/api/admin/payments` (read-only), `/api/admin/inventory` & transactional `/adjust`, `/api/admin/reports/sales` (with CSV formula escaping), and `/api/admin/settings`.
- **`server/scripts/seedDemoStaff.js` (`npm run seed:demo`):** Idempotent bcrypt seeder for `admin/production/team/support@disek.demo` (refuses to run when `NODE_ENV=production`).
- **`POST /api/auth/admin/google`:** Restricted Admin Google Sign-In verified against `ADMIN_GOOGLE_EMAILS` allowlist (empty = disabled; non-allowlisted = generic `403` + `security_events` log; allowlisted = create/promote to `admin` + `audit_logs`).
- **`client/src/features/AdminDashboard/pages/AdminLoginPage.jsx`:** Dedicated `/admin/login` page with Google Sign-In + email/password form.
- **`client/src/features/AdminDashboard/pages/AdminPortalPages.jsx`:** Staff Management, Payments, Inventory, Reports (CSV export), and Audit Log pages.
- **`client/src/components/ProtectedRoute.jsx` & `client/src/features/Portals/PortalShellPage.jsx`:** Reusable role guard and clean "Under development" portal shells for `/production`, `/team`, `/support`.

### Changed
- **`server/googleAuth.js`:** Kept `POST /api/auth/google` strictly customer-only (blocks privileged roles, never promotes even allowlisted emails).
- **`server/server.js`:** Wired `authorize('admin')`, blocked `@disek.demo` accounts when `NODE_ENV=production`, checked `users.is_active`, registered `adminPortalRoutes`.
- **`server/scripts/initDatabase.js`:** Added idempotent schema creation/alter for RBAC, `audit_logs`, `security_events`, `product_variants`, `stock_adjustments`, and default settings.
- **`client/src/features/AdminDashboard/components/AdminRouteGuard.jsx`:** Fixed duplicate return redirecting unauthenticated users to `/admin/login`.
- **`client/src/features/AdminDashboard/components/AdminLayout.jsx` & `AppRoutes.jsx`:** Updated sidebar branding to `DISEK INDIA`, added Staff/Inventory/Payments/Reports/Audit Log links, and registered `/admin/login`, `/production`, `/team`, `/support`.
- **`client/src/features/Authentication/pages/AuthPage.jsx`:** Role-based redirect after email/password login.
- **`server/.env.example`:** Added placeholder `ADMIN_GOOGLE_EMAILS=`.

## [Phase C — Google Sign-In for Customer Portal] (2026-12-21)

### Added
- **`database/migrations/011_google_signin_linking.sql`:** Documents reuse of existing `google_sub`, `picture_url`, `email_verified`, `auth_provider`, and nullable `password_hash` columns (no duplicate columns, zero data loss), plus rollback note.
- **`@react-oauth/google`:** Installed in `client/`.

### Changed
- **`server/googleAuth.js`:**
  - Switched `POST /api/auth/google` from returning `409` on existing emails to **safe verified-email account linking** (`auth_provider = 'hybrid'` when linking a local password account).
  - Strictly blocks Google Sign-In from logging into, linking, creating, or upgrading privileged roles (`role !== 'customer'` returns `403`).
  - Reads `GOOGLE_CLIENT_ID` safely at request time (returns `503` if missing, never crashes), rejects unverified/invalid/expired tokens, ignores client-supplied email/name, never logs tokens, and issues the same `httpOnly` JWT session cookie via `createSession`.
- **`server/server.js`:**
  - Password login on Google-only accounts (`password_hash IS NULL`) now returns HTTP `401` with `"This account uses Google Sign-In."`.
  - `GET /api/auth/me` now includes `pictureUrl`, `authProvider`, and `emailVerified` (additive).
- **`client/src/app/providers/AppProviders.jsx`:** Wraps the app in `<GoogleOAuthProvider>` only when `VITE_GOOGLE_CLIENT_ID` is set.
- **`client/src/features/Authentication/components/GoogleSignInButton.jsx`:** Upgraded to `<GoogleLogin />` from `@react-oauth/google`; hides cleanly when `VITE_GOOGLE_CLIENT_ID` is missing; displays clear loading, popup-closed, token-rejected, and network-error messages.
- **`client/src/features/Authentication/pages/AuthPage.jsx`:** Hides the Google button and `"OR"` divider cleanly when `VITE_GOOGLE_CLIENT_ID` is unset.
- **`client/src/context/AuthContext.jsx`:** Calls `googleLogout()` on sign-out before clearing the backend cookie session.
- **`client/src/features/Authentication/styles/auth.css`:** Styled `@react-oauth/google` container and loading mask.
- **`.env` files (gitignored):** Set public `VITE_GOOGLE_CLIENT_ID` in `client/.env` and `GOOGLE_CLIENT_ID` in `server/.env`. `.env.example` files remain placeholder-only.

## [Step 3 — Integration & Deploy-Ready Base] (2026-12-21)

### Added
- **Monorepo layout:** `client/` (frontend), `server/` (Express 5 + MySQL backend), `database/` (schema, additive migrations, archive), `README.md`, `CHANGELOG.md`, `.gitignore`.
- **`database/migrations/007_chat_knowledge_tables.sql`:** Reconstructed `CREATE TABLE IF NOT EXISTS` DDL for the 5 missing knowledge-base tables (`chat_knowledge_sources`, `chat_knowledge_faqs`, `chat_knowledge_documents`, `chat_knowledge_chunks`, `chat_knowledge_sync_logs`) matching exact columns queried by `knowledgeStorage.js`, `adminKnowledgeRoutes.js`, `knowledgeIndexer.js`, and `knowledgeRetrieval.js`.
- **`database/migrations/010_order_tracking_and_language.sql`:** Additive migration ported from Repo B adding `users.preferred_language`, order tracking columns (`order_reference`, `discount`, `tax_amount`, `courier_partner`, `tracking_number`, `expected_delivery_date`, `cancellation_reason`, `updated_at`), `order_status_history`, and `payments`.
- **`database/README.md`:** Documented exact import order for fresh databases and backup command.
- **`server/orderTrackingRoutes.js`:** Real MySQL implementations of `PATCH /api/auth/language`, `GET /api/orders/:orderId`, `GET /api/orders/:orderId/tracking`, `POST /api/orders/:orderId/cancel`, and `POST /api/orders/:orderId/reorder` (gracefully handles databases before migration 010 is applied).
- **`server/scripts/seedDevAdmin.js`:** Replaces manual MySQL admin update; strictly blocked when `NODE_ENV=production`.
- **`server/scripts/createAdmin.js`:** Safe one-time admin creator reading credentials from env vars or CLI flags (never hardcoded).
- **`client/.env.example` & `server/.env.example`:** Complete placeholder variable lists.
- **Ported from Repo B into `client/`:**
  - `index.html` (Noto fonts for Indian scripts + dark-mode pre-paint script)
  - `src/constants/brand.js` (6 active languages: `en`, `ta`, `hi`, `bn`, `mr`, `te`)
  - `src/i18n/locales/` + `src/i18n/__tests__/i18nAudit.test.ts`
  - `src/features/Intro/` (intro animation components)
  - `src/features/Orders/services/` (`orderPdfGenerator.ts`, `orderImageGenerator.ts`), `utils/orderLogic.ts`, `components/` (`CancelOrderModal.jsx`, `OrderTrackingTimeline.jsx`), `__tests__/orderLogic.test.ts`
  - `src/features/AdminDashboard/__tests__/adminEngine.test.ts`
  - `src/features/Sports/Cricket/models/cricketModelConfig.js` (adds `honeycomb` pattern & `microfiber` fabric)

### Changed
- **`server/catalogue.json`:** Merged the 15 extra products from Repo B's `serverCatalog.json` into Repo A's 71 products (**86 total** across 15 sports).
- **`server/adminKnowledgeRoutes.js`:** Removed duplicate `POST /api/admin/chat/knowledge/upload` route handler (previously registered twice at lines 70 and 203).
- **`server/server.js`:**
  - Added `helmet` (with cross-origin resource policy for GLB assets) and `app.set("trust proxy", 1)`.
  - Added fail-fast `JWT_SECRET` check (>= 32 chars in production).
  - Updated CORS to allow comma-separated `CLIENT_ORIGIN` / `ALLOWED_CORS_ORIGINS` / `APP_ORIGIN` (plus `localhost` only when `NODE_ENV !== "production"`).
  - Added `DB_SSL` env support for TiDB Cloud / managed MySQL SSL connections.
  - Added `GET /health` alias alongside `GET /api/health` returning HTTP 503 when DB is unreachable.
  - Updated session cookies to support `COOKIE_SAMESITE` (`none` + `secure` in cross-origin prod, `lax` in local dev).
  - Added `registerLimiter` on `/api/auth/register` and `orderLimiter` on `POST /api/orders`.
  - Added `"honeycomb"` to `allowedPatterns` (also updated in `server/aiDesignRoutes.js`).
  - Wired `orderTrackingRoutes` and `recordOrderStatusHistory` into order creation and admin status updates.
  - Added global Express 5 error handler that never leaks stack traces in production.
  - Removed unused `require("./products")` import (`server/products.js` kept for reference).
- **`server/seedCatalogue.js`:** Added `DB_SSL` support and safe `.env` loading when running in cloud dashboards.
- **`server/package.json`:** Renamed to `disek-server`; added `start`, `dev`, `seed`, `seed:dev-admin`, `create-admin` scripts and `helmet` dependency.
- **`client/package.json`:** Renamed to `disek-client`; removed unused server packages (`express`, `bcryptjs`, `cookie-parser`, `dotenv`, `jsonwebtoken`) and unused `axios`; added `jspdf`.
- **`client/src/services/apiClient.js` & `chatApi.js`:** Standardized on `VITE_API_URL` (with backwards-compatible fallback to `VITE_API_BASE_URL`) and added `X-Requested-With: XMLHttpRequest`.
- **`client/src/services/authApi.js`:** Added `updateLanguage(language)`.
- **`client/src/services/orderApi.js`:** Added `getOrderById`, `getOrderTracking`, `cancelOrder`, `reorderItems`.
- **`client/vercel.json`:** Cleaned up stale hardcoded Railway URL; configured SPA rewrite (`/(.*) -> /index.html`).
- **`database/migrations/`:** Renamed `007_chat_knowledge.sql` → `008_chat_knowledge_seed.sql` (removed hardcoded `USE sportify_studio;`), renamed `008_admin_notifications.sql` → `009_admin_notifications.sql`, and moved superseded legacy SQL (`migration.sql`, `google_auth_migration.sql`, old `007`) to `database/archive/`.

### Intentionally Excluded from Repo B
- Root `server.js` (in-memory arrays wiping data on restart + hardcoded `admin@sportify.studio` / `admin1234`)
- Legacy `backend/` folder (superseded 10-route MySQL copy)
- Duplicate root `t-shirt_polo_lengan_pendek.glb`
- `public/assets/aistudio/` scratch HTML/paste artifacts
- `bun.lock` (standardized on `npm`)

### Still Pending (Next Phases)
- **Phase A:** Full DISEK rebrand (logo SVG, titles, header/footer text, favicon).
- **Phase B:** Upgrade remaining garments from `parametric-prototype` to verified GLBs (21 GLBs already live in `client/public/models/`).
- **Phase C:** Update `server/googleAuth.js` to link existing local accounts by verified Google email (currently returns `409 Conflict`).
- **Phase D:** Razorpay test-mode provider layer + webhook signature verification.
- **Phase E:** Production, Team/Club, and Customer Support portals + role-based access + non-prod demo staff seeder.
- **Uploads:** Move base64 images (`review_photos.image_data`, `custom_designs.preview_data`, logos) from MySQL to Cloudinary.
- **UI wiring:** Wire the staged Repo B Order Detail/Tracking/Cancel/PDF components and Intro component into `client/src/app/routes/AppRoutes.jsx`.
