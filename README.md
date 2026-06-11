# NexMart 🛍️

NexMart is a premium, high-fidelity React + Vite e-commerce storefront web application designed with elegant glassmorphic dark-mode aesthetics, custom CSS animations, real-time product catalogs, catalog search, filters, user role emulation, order dispatch systems, and admin analytics dashboards.

## Features

- **Product Catalog**: Live search and category-based filtering.
- **Dynamic Shopping Cart**: Instant quantity adjustment, price calculation, and checkout flows.
- **Secure Checkout Emulation**: Validated shipping and mockup payment input forms.
- **Interactive Orders System**: Users can track their order history and statuses dynamically.
- **Admin Dashboard**: Live revenue analytics, total order trackers, low stock alarms, inventory addition, and order status update system.
- **Aesthetic Dark Theme**: Premium custom styling featuring HSL-harmonized typography, subtle glow highlights, micro-animations, and glassmorphism.

## Resolved Architecture & State Bugfixes

1. **Decoupled Styles & Logic**: Re-architected code to extract all CSS styling into a dedicated CSS file `src/index.css` following Vite modular standard patterns.
2. **Synchronized Orders Tracking**: Resolved a major state-isolation bug where orders placed in the cart were isolated inside the cart component's local state. Orders now propagate seamlessly to both the **My Orders** screen and the **Admin Dashboard** in real time.
3. **Smart Inventory Adjustment**: Integrated an order-placement stock adjustment system that decrements available stock for each ordered item, reflecting low-stock and out-of-stock badges dynamically across catalog and admin sections.

---

## Getting Started

### Prerequisites

You need [Node.js](https://nodejs.org/) installed on your computer.

### Installation

1. Clone or download the repository.
2. Navigate to the project directory:
   ```bash
   cd "d:\e comerce"
   ```
3. Install the required dependencies:
   ```bash
   npm install
   ```

### Running the App

Start the Vite local development server:
```bash
npm run dev
```
Open the local URL (usually `http://localhost:5173`) in your web browser.

### Building for Production

To build the static HTML/CSS/JS bundles for hosting/production deployment:
```bash
npm run build
```
The production bundle will be generated under the `dist/` directory.

---

## Demo Accounts

For demo and testing purposes, use the **Quick Login** buttons on the login screen or type the credentials below:

- **Admin User**:
  - Email: `admin@shop.com`
  - Password: `admin123`
- **Standard User**:
  - Email: `user@shop.com`
  - Password: `user123`
