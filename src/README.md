# Sportify India — Modular Frontend Architecture Guide

## 1. Architecture Overview
The Sportify India frontend lives inside the repository's existing `/src/` root directory so Vite build scripts and untouched backend/database folders remain 100% protected. Every major website capability and every individual sport is isolated in its own feature folder under `/src/features/`.

### Backend & Database Protection Boundary
The following backend and database paths are **strictly untouched**:
- `/backend/` (Express backend, `products.js`, `server.js`)
- `/backend/database/` (`schema.sql`)
- `/server.js` (runtime unified dev/production proxy host)
- `/src/data/products.js` (referenced by `/server.js` for product validation)

---

## 2. Folder Tree
```text
src/
├── app/
│   ├── layouts/              # MainLayout (Header + Footer) & StudioLayout (Full-bleed 3D Studio)
│   ├── providers/            # AppProviders (Router, Toast, Auth, Cart, UserLibrary)
│   └── routes/               # AppRoutes registering all 15 sports, 15 customizers, and storefront routes
├── assets/
│   └── images/               # Campaign photography & studio visuals
├── constants/                # Brand config, Indian States/UTs, cm Size Charts, Media imports
├── context/                  # AuthContext, CartContext, ToastContext, UserLibraryContext
├── hooks/                    # Re-exported shared hooks (useAuth, useCart, useToast, useUserLibrary)
├── services/                 # apiClient, authApi, orderApi, adminApi, storageService
├── styles/                   # tokens.css (Indian Tricolour #FF671F / #FFFFFF / #046A38) & global.css
├── utils/                    # INR formatters & Indian mobile/PIN/logo validators
└── features/
    ├── Header/               # Tricolour header bar, search, cart/wishlist counts, auth links
    ├── Footer/               # 15-sport directory, policies, language roadmap
    ├── Navigation/           # Breadcrumbs & MobileMenu drawer
    ├── Home/                 # Campaign hero, 15-sport explorer, 4-step workflow, 3D promo, featured kits
    ├── Sports/               # 15 independent sport folders + shared templates & registry
    │   ├── _shared/          # SportCategoryView & SportCustomizerView reusable presenters
    │   ├── Cricket/
    │   ├── Kabaddi/
    │   ├── KhoKho/
    │   ├── Badminton/
    │   ├── Football/
    │   ├── Archery/
    │   ├── Boxing/
    │   ├── Athletics/
    │   ├── Hockey/
    │   ├── Volleyball/
    │   ├── Chess/
    │   ├── Swimming/
    │   ├── Basketball/
    │   ├── Handball/
    │   ├── Tennis/
    │   ├── AllSportsPage.jsx
    │   └── registry.js
    ├── Customizer/           # Shared Three.js / React Three Fiber 3D Studio Engine
    │   ├── engine/
    │   │   ├── CameraControls/
    │   │   ├── Lighting/
    │   │   ├── MaterialManager/
    │   │   ├── ModelLoader/  # Multi-archetype procedural garment meshes + GLB hook
    │   │   ├── ModelViewer/
    │   │   └── UVTextureManager/
    │   ├── components/       # ColourPicker, PatternPicker, TextEditor, LogoUploader, PreviewControls, 2D SVG fallback
    │   ├── hooks/            # useDesignState (Undo/Redo stack)
    │   └── services/         # designExportService (PNG export + cart payload builder)
    ├── Products/             # Full catalog listing with sport, garment, size, price & search filters
    ├── ProductDetails/       # PDP with garment-specific cm size charts, quick-add & 3D entry
    ├── Wishlist/             # Browser-local wishlist management
    ├── Cart/                 # Kit bag with 3D/2D previews, roster breakdown & INR totals
    ├── Checkout/             # Indian mobile, 6-digit PIN & State/UT checkout submitting to /api/orders
    ├── Authentication/       # Login & Register connected to /api/auth/*
    ├── Orders/               # OrderHistoryPage & OrderSuccessPage
    ├── UserDashboard/        # Profile, Orders, Saved 3D Designs, Saved Addresses, Bulk Enquiries
    ├── AdminDashboard/       # Role-protected admin console connected to /api/admin/*
    ├── Contact/              # Contact & Bulk Team Order Enquiry page
    └── About/                # About, How It Works, FAQ, Size Guide, Shipping & Returns, Privacy, Terms
```

---

## 3. All 15 Independent Sport Modules
Each folder under `/src/features/Sports/<SportName>/` contains:
- `models/<sport>ModelConfig.js`: Default garment archetype, collar/sleeve options, `glbUrl` drop-in slot, allowed patterns, supported fabrics, and default panel colours.
- `data/<sport>Config.js`: Sport metadata, 5 editable templates (75 total across all 15 sports), and sport-specific apparel products mapped to valid `backendProductId` values (`1–18`) so checkout works cleanly with the untouched backend.
- `pages/<Sport>Page.jsx`: Sport storefront entry.
- `customizer/<Sport>Customizer.jsx`: Sport 3D Customizer entry.
- `index.js`: Clean barrel exports consumed by `/src/features/Sports/registry.js`.

---

## 4. How to Edit a Single Sport or Feature
- **Edit Cricket only**: Open `/src/features/Sports/Cricket/` — update `data/cricketConfig.js` for products/templates, `models/cricketModelConfig.js` for 3D defaults or GLB model paths, or replace `pages/CricketPage.jsx` / `customizer/CricketCustomizer.jsx` with fully custom layouts without touching any other sport.
- **Edit Cart only**: Open `/src/features/Cart/` — all UI, layout, and styles are self-contained inside `pages/CartPage.jsx` and `styles/cart.css`.
- **Add a 16th Sport**: Create `/src/features/Sports/<NewSport>/` mirroring the Cricket folder structure, then register it in `/src/features/Sports/registry.js`. Routes (`/sports/:slug` and `/customize/:slug`) update automatically.

---

## 5. Swapping Procedural 3D Prototypes for GLB Models
All 15 sports currently render distinct procedural multi-part 3D garments (`jersey`, `singlet`, `polo`, `tracksuit`, `shorts`, `trousers`, `skirt`, `swimsuit`, `jammers`) via `/src/features/Customizer/engine/ModelLoader/GarmentMeshes.jsx` with live 1024px `CanvasTexture` UV overlays.
To drop in custom `.glb` assets:
1. Place your `.glb` file under `/public/models/<sport>/<garment>.glb`.
2. Set `glbUrl: "/models/<sport>/<garment>.glb"` inside that sport's `models/<sport>ModelConfig.js`.
3. Connect `useGLTF(glbUrl)` inside `ModelLoader` to bind `UVTextureManager` materials onto named mesh nodes.

---

## 6. Backend API Contract & Local-Storage Fallbacks
### Live Backend APIs (Untouched)
- `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`
- `GET /api/orders`, `POST /api/orders`
- `GET /api/admin/dashboard`, `PATCH /api/admin/orders/:orderId/status`

### Browser-Local Persistence (Transparently Labeled in UI)
Because backend code is protected, these convenience features persist in `localStorage` via `/src/services/storageService.js`:
- Saved 3D Design Drafts (`sportify-india-saved-designs`)
- Wishlist (`sportify-india-wishlist`)
- Saved Checkout Addresses (`sportify-india-addresses`)
- Bulk Team Enquiries (`sportify-india-bulk-enquiries`)
- Shopping Cart (`sportify-cart`)

When backend endpoints for catalog CRUD, cloud saved designs, or enquiries are added in the future, wire them in `/src/services/` without modifying UI components.
