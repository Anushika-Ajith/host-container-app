📌 Host Application
=========================================

This is the **Host Application** of the assignment, built with **React, Redux, React Router, and Webpack Module Federation**. The Host acts as the **shell** that loads and integrates multiple microfrontends (remotes) dynamically at runtime, managing global state, routing, and shared UI.

🚀 Features
-----------

*   Provides the **main shell** for the platform.
    
*   Configures **routing and layout** across host and remote applications.
    
*   Manages **global state** using Redux Toolkit.
    
*   Dynamically consumes **remote applications** via Webpack Module Federation.
    
*   Handles **cross-application communication** (navigation, authentication state, shared store).
    
*   Provides **error boundaries** for safe remote loading.
    

🛠️ Tech Stack
--------------

*   **React 18** – UI framework
    
*   **React Router v6** – Routing and navigation
    
*   **Redux Toolkit** – State management
    
*   **Webpack 5 Module Federation** – Microfrontend architecture
    
*   **TypeScript** – Type safety
    

⚙️ Setup & Installation
-----------------------

### 1\. Clone the repository & switch to the host-app branch

* git clone https://github.com/Anushika-Ajith/host-container-app.git
* cd host-test-b
* git checkout host-app

### 2\. Install dependencies

`   npm install   `

### 3\. Start development server

`   npm run start   `

Runs the host app at [http://localhost:3000](http://localhost:3000).



# Architecture Design Decisions

This host application is built using **Webpack Module Federation** to orchestrate multiple independent microfrontends (remotes). Below are the key design decisions and their rationale:

## 1. Module Federation for Microfrontends

**Decision:** Use Webpack Module Federation for runtime remote loading instead of build-time imports.

**Rationale:**
* Independent deployment of remotes without rebuilding the host.
* Teams can work in isolation on features (Booking, Auth, etc.).
* Runtime configuration via `remotes.config.json` makes adding/removing remotes flexible.

## 2. Host-Centric Orchestration

**Decision:** Host owns navigation, authentication, and global state; remotes only contribute feature modules.

**Rationale:**
* Clear separation of responsibilities: host = shell, remotes = features.
* Prevents remotes from duplicating routing or auth logic.
* Ensures consistent UX across modules (shared Navbar, Snackbar, theming).

## 3. Dynamic Plugin Registration

**Decision:** Each remote must expose a `pluginMeta` file with its routes and metadata.

**Rationale:**
* Predictable way for the host to discover and register routes.
* Decouples host from remote internals.
* Supports extensibility (remotes may also expose reducers, icons, nav items).

## 4. Shared Redux Store

**Decision:** Host manages a single Redux store; remotes inject reducers dynamically.

**Rationale:**
* Centralized state consistency (auth, role, permissions).
* Prevents version conflicts by sharing `react-redux` as singleton.
* Isolates remote state slices while still interoperating with host.

## 5. Role-Based Access Control (RBAC)

**Decision:** Access control is enforced in the host using `userHasAccess`.

**Rationale:**
* Single source of truth for permissions.
* Prevents fragmented auth logic across remotes.
* Guarantees consistent access enforcement.

## 6. Graceful Degradation

**Decision:** If a remote fails to load, the app continues running with alerts.

**Rationale:**
* Improves resilience (one broken remote doesn't crash host).
* Provides clear user feedback.
* Allows partial functionality during outages.

## 7. Shared Dependencies

**Decision:** React, ReactDOM, Redux, and MUI are shared as singletons in federation config.

**Rationale:**
* Prevents duplicate React instances (avoids hooks/runtime errors).
* Reduces bundle size.
* Keeps UI consistent with shared theme.

## 8. UI Shell Composition

**Decision:** Host provides global shell (Navbar, routing, layout); remotes provide pages.

**Rationale:**
* Unified look-and-feel across all modules.
* Ensures design consistency (MUI theme).
* Supports shell upgrades without redeploying remotes.

---

# Communication Strategies Between Host and Remotes

The host and remotes communicate through **runtime contracts** rather than direct coupling. The key strategies are:

## 1. Remote Loading

* Host fetches `remotes.config.json` at startup.
* `loadRemote(remoteName, url)` dynamically injects `<script>` tags and initializes remotes.
* If loading fails, the host logs and shows an error alert.

## 2. Metadata-Driven Route Registration

* Remotes expose `pluginMeta` with:
  * `name`
  * `routes` (path, component, permissions)
* Host dynamically imports this metadata and registers routes in Redux.
* Host's router (`<Routes>`) decides visibility and access.

## 3. State Sharing (Redux Integration)

* Shared dependencies (`react-redux`) ensure a single Redux instance.
* Remotes may provide reducers (e.g., `bookingReducer`).
* Host injects these reducers dynamically under a unique key.

## 4. Centralized Navigation

* Host uses React Router for all navigation.
* Remotes only export components, never manage routing.
* Route visibility is controlled by host (role + permissions).

## 5. Error Handling & User Feedback

* If a remote is missing or fails, host shows a `MuiAlert`.
* Other remotes remain functional.
* Host shows global login prompts and fallback messages with `Snackbar`.

## 6. UI Composition

* Host provides Navbar, global Snackbar, layout.
* Remotes plug into this shell via feature pages.
* Guarantees consistent UX while enabling independent remote development.
