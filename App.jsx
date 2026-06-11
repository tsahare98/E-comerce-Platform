import { useState, useEffect, createContext, useContext, useReducer } from "react";

// ─── CONTEXTS ─────────────────────────────────────────────────────────────────

const AuthContext = createContext(null);
const CartContext = createContext(null);

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

const USERS = [
  { id: 1, name: "Admin User", email: "admin@shop.com", password: "admin123", role: "admin" },
  { id: 2, name: "Jane Doe", email: "user@shop.com", password: "user123", role: "user" },
];

const INITIAL_PRODUCTS = [
  { id: 1, name: "Noise-Cancelling Headphones", category: "Electronics", price: 249.99, stock: 15, image: "🎧", rating: 4.8, description: "Premium wireless headphones with 40hr battery life." },
  { id: 2, name: "Mechanical Keyboard", category: "Electronics", price: 129.99, stock: 30, image: "⌨️", rating: 4.6, description: "Tactile RGB mechanical keyboard with Cherry MX switches." },
  { id: 3, name: "Ergonomic Office Chair", category: "Furniture", price: 399.99, stock: 8, image: "🪑", rating: 4.9, description: "Lumbar support, adjustable armrests, 5-year warranty." },
  { id: 4, name: "4K Webcam", category: "Electronics", price: 89.99, stock: 22, image: "📷", rating: 4.4, description: "Crystal-clear 4K streaming with built-in ring light." },
  { id: 5, name: "Standing Desk", category: "Furniture", price: 599.99, stock: 5, image: "🖥️", rating: 4.7, description: "Electric height-adjustable desk with memory presets." },
  { id: 6, name: "USB-C Hub", category: "Electronics", price: 49.99, stock: 50, image: "🔌", rating: 4.3, description: "7-in-1 hub with 4K HDMI, SD card, and 100W PD." },
  { id: 7, name: "Leather Laptop Bag", category: "Accessories", price: 79.99, stock: 18, image: "👜", rating: 4.5, description: "Fits 15\" laptops, full-grain leather, lifetime guarantee." },
  { id: 8, name: "Desk Lamp", category: "Furniture", price: 34.99, stock: 40, image: "💡", rating: 4.2, description: "Wireless charging base, touch dimmer, 5 color temps." },
];

const INITIAL_ORDERS = [
  { id: "ORD-001", userId: 2, items: [{ productId: 1, name: "Noise-Cancelling Headphones", qty: 1, price: 249.99 }], total: 249.99, status: "Delivered", date: "2026-05-10" },
  { id: "ORD-002", userId: 2, items: [{ productId: 6, name: "USB-C Hub", qty: 2, price: 49.99 }], total: 99.98, status: "Shipped", date: "2026-05-20" },
];

// ─── CART REDUCER ─────────────────────────────────────────────────────────────

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const exists = state.find(i => i.id === action.product.id);
      return exists
        ? state.map(i => i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i)
        : [...state, { ...action.product, qty: 1 }];
    }
    case "REMOVE": return state.filter(i => i.id !== action.id);
    case "UPDATE_QTY": return state.map(i => i.id === action.id ? { ...i, qty: action.qty } : i).filter(i => i.qty > 0);
    case "CLEAR": return [];
    default: return state;
  }
}

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function StarRating({ rating }) {
  return (
    <div className="product-rating">
      {"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}
      <span style={{ color: "var(--muted)", marginLeft: 4 }}>{rating}</span>
    </div>
  );
}

function CartPanel({ onClose, orders, setOrders, setProducts }) {
  const { cart, dispatch } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [view, setView] = useState("cart"); // cart | checkout | success
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", address: "", city: "", zip: "", card: "", expiry: "", cvv: "" });
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  function placeOrder() {
    const newOrder = {
      id: "ORD-" + String(orders.length + 1).padStart(3, "0"),
      userId: user.id,
      items: cart.map(i => ({ productId: i.id, name: i.name, qty: i.qty, price: i.price })),
      total,
      status: "Processing",
      date: new Date().toISOString().split("T")[0],
    };
    setOrders([...orders, newOrder]);

    // Decrease the stock of ordered products
    setProducts(prevProducts => prevProducts.map(p => {
      const cartItem = cart.find(item => item.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.qty) };
      }
      return p;
    }));

    dispatch({ type: "CLEAR" });
    setView("success");
  }

  return (
    <div className="cart-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="cart-panel">
        {view === "cart" && <>
          <div className="cart-header">
            <h2>🛒 Cart ({cart.length})</h2>
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>
          <div className="cart-body">
            {cart.length === 0
              ? <div className="empty-cart"><div className="big-icon">🛒</div><p>Your cart is empty</p></div>
              : cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-emoji">{item.image}</div>
                  <div className="cart-info">
                    <div className="cart-name">{item.name}</div>
                    <div className="cart-price">${(item.price * item.qty).toFixed(2)}</div>
                  </div>
                  <div className="qty-ctrl">
                    <button className="qty-btn" onClick={() => dispatch({ type: "UPDATE_QTY", id: item.id, qty: item.qty - 1 })}>−</button>
                    <span className="qty-num">{item.qty}</span>
                    <button className="qty-btn" onClick={() => dispatch({ type: "UPDATE_QTY", id: item.id, qty: item.qty + 1 })}>+</button>
                  </div>
                  <button className="qty-btn" onClick={() => dispatch({ type: "REMOVE", id: item.id })} style={{ color: "var(--danger)" }}>🗑</button>
                </div>
              ))}
          </div>
          {cart.length > 0 && (
            <div className="cart-footer">
              <div className="cart-total"><span>Total</span><span>${total.toFixed(2)}</span></div>
              <button className="btn btn-primary btn-full" onClick={() => setView("checkout")}>Proceed to Checkout →</button>
            </div>
          )}
        </>}

        {view === "checkout" && <>
          <div className="cart-header">
            <h2>💳 Checkout</h2>
            <button className="close-btn" onClick={() => setView("cart")}>←</button>
          </div>
          <div className="cart-body">
            <div className="card-title">Shipping Info</div>
            {["name", "email", "address"].map(f => (
              <div className="form-group" key={f}>
                <label className="form-label">{f.charAt(0).toUpperCase() + f.slice(1)}</label>
                <input className="form-input" value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} />
              </div>
            ))}
            <div className="form-row">
              {["city", "zip"].map(f => (
                <div className="form-group" key={f}>
                  <label className="form-label">{f.charAt(0).toUpperCase() + f.slice(1)}</label>
                  <input className="form-input" value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} />
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="card-title">Payment</div>
            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input className="form-input" placeholder="•••• •••• •••• ••••" value={form.card} onChange={e => setForm({ ...form, card: e.target.value })} />
            </div>
            <div className="form-row">
              {["expiry", "cvv"].map(f => (
                <div className="form-group" key={f}>
                  <label className="form-label">{f === "expiry" ? "Expiry (MM/YY)" : "CVV"}</label>
                  <input className="form-input" value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} />
                </div>
              ))}
            </div>
            <div className="divider" />
            {cart.map(i => (
              <div key={i.id} className="order-summary-item">
                <span>{i.name} ×{i.qty}</span>
                <span>${(i.price * i.qty).toFixed(2)}</span>
              </div>
            ))}
            <div className="order-summary-item total">
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
          <div className="cart-footer">
            <button className="btn btn-primary btn-full" onClick={placeOrder}>Place Order 🎉</button>
          </div>
        </>}

        {view === "success" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "2rem", textAlign: "center" }}>
            <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🎉</div>
            <div style={{ fontFamily: "Syne, sans-serif", fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>Order Placed!</div>
            <p style={{ color: "var(--muted)", marginBottom: "2rem" }}>Thanks for your purchase. Your order is being processed.</p>
            <button className="btn btn-primary" onClick={onClose}>Continue Shopping</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PAGES ────────────────────────────────────────────────────────────────────

function LoginPage() {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin() {
    const ok = login(email, password);
    if (!ok) setError("Invalid credentials. Try the quick login buttons.");
  }

  function quickLogin(role) {
    const u = role === "admin" ? USERS[0] : USERS[1];
    login(u.email, u.password);
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-title">Welcome back 👋</div>
        <div className="login-sub">Sign in to continue shopping</div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>
        {error && <div className="error-msg">{error}</div>}
        <button className="btn btn-primary btn-full" style={{ marginTop: "1rem" }} onClick={handleLogin}>Sign In</button>
        <div className="quick-login">
          <p>Quick Login (Demo)</p>
          <div className="quick-btns">
            <button className="quick-btn" onClick={() => quickLogin("admin")}>🔑 Admin Login</button>
            <button className="quick-btn" onClick={() => quickLogin("user")}>👤 User Login</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CatalogPage({ products }) {
  const { cart, dispatch } = useContext(CartContext);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const categories = ["All", ...new Set(products.map(p => p.category))];

  const filtered = products.filter(p =>
    (cat === "All" || p.category === cat) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const inCart = id => cart.find(i => i.id === id);

  return (
    <>
      <div className="page-header">
        <div className="page-title">Product Catalog</div>
        <div className="page-sub">{filtered.length} products available</div>
      </div>
      <div className="filters">
        <input className="search-input" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
        {categories.map(c => (
          <button key={c} className={`filter-chip ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="product-grid">
        {filtered.map(p => (
          <div key={p.id} className="product-card">
            <div className="product-emoji">{p.image}</div>
            <div className="product-category">{p.category}</div>
            <div className="product-name">{p.name}</div>
            <div className="product-desc">{p.description}</div>
            <StarRating rating={p.rating} />
            <div className="product-footer">
              <div className="product-price">${p.price}</div>
              <span className={`stock-badge ${p.stock === 0 ? "out" : p.stock < 10 ? "low" : ""}`}>
                {p.stock === 0 ? "Out of stock" : p.stock < 10 ? `Only ${p.stock} left` : `${p.stock} in stock`}
              </span>
            </div>
            <button
              className={`btn ${inCart(p.id) ? "btn-success" : "btn-primary"} btn-full`}
              disabled={p.stock === 0}
              onClick={() => dispatch({ type: "ADD", product: p })}
            >
              {inCart(p.id) ? `✓ Added (${inCart(p.id).qty})` : "Add to Cart"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function OrdersPage({ orders }) {
  const { user } = useContext(AuthContext);
  const userOrders = user.role === "admin" ? orders : orders.filter(o => o.userId === user.id);

  return (
    <>
      <div className="page-header">
        <div className="page-title">My Orders</div>
        <div className="page-sub">{userOrders.length} orders total</div>
      </div>
      {userOrders.length === 0
        ? <div style={{ textAlign: "center", padding: "4rem", color: "var(--muted)" }}><div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📦</div><p>No orders yet. Start shopping!</p></div>
        : <div className="orders-list">
          {userOrders.map(o => (
            <div key={o.id} className="order-card">
              <div className="order-header">
                <div className="order-id">{o.id}</div>
                <span className={`status-badge status-${o.status}`}>{o.status}</span>
              </div>
              <div className="order-items">
                {o.items.map(i => `${i.name} ×${i.qty}`).join(", ")}
              </div>
              <div className="order-meta">
                <span className="order-date">📅 {o.date}</span>
                <span className="order-total">${o.total.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>}
    </>
  );
}

function AdminPage({ products, setProducts, orders, setOrders }) {
  const [tab, setTab] = useState("products");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", category: "Electronics", price: "", stock: "", image: "📦", description: "", rating: "4.5" });

  function openAdd() { setEditing(null); setForm({ name: "", category: "Electronics", price: "", stock: "", image: "📦", description: "", rating: "4.5" }); setShowModal(true); }
  function openEdit(p) { setEditing(p); setForm({ name: p.name, category: p.category, price: p.price, stock: p.stock, image: p.image, description: p.description, rating: p.rating }); setShowModal(true); }
  function saveProduct() {
    const prod = { ...form, price: +form.price, stock: +form.stock, rating: +form.rating };
    if (editing) setProducts(products.map(p => p.id === editing.id ? { ...p, ...prod } : p));
    else setProducts([...products, { ...prod, id: Date.now() }]);
    setShowModal(false);
  }
  function deleteProduct(id) { setProducts(products.filter(p => p.id !== id)); }
  function updateOrderStatus(id, status) { setOrders(orders.map(o => o.id === id ? { ...o, status } : o)); }

  const revenue = orders.reduce((s, o) => s + o.total, 0);

  return (
    <>
      <div className="page-header">
        <div className="page-title">Admin Dashboard</div>
        <div className="page-sub">Manage your store</div>
      </div>
      <div className="stats-grid">
        {[
          { label: "Total Products", value: products.length, sub: `${products.filter(p => p.stock > 0).length} in stock` },
          { label: "Total Orders", value: orders.length, sub: `${orders.filter(o => o.status === "Processing").length} processing` },
          { label: "Revenue", value: `$${revenue.toFixed(0)}`, sub: "All time" },
          { label: "Low Stock", value: products.filter(p => p.stock < 10).length, sub: "Need restock" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="admin-tabs">
        {["products", "orders", "users"].map(t => (
          <button key={t} className={`admin-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <div className="card-title" style={{ margin: 0, border: "none", padding: 0 }}>Products</div>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Product</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td><div style={{ display: "flex", alignItems: "center", gap: 8 }}>{p.image} <span style={{ fontWeight: 600 }}>{p.name}</span></div></td>
                    <td><span className="filter-chip" style={{ padding: "3px 10px", fontSize: "0.75rem" }}>{p.category}</span></td>
                    <td>${p.price}</td>
                    <td><span className={`stock-badge ${p.stock === 0 ? "out" : p.stock < 10 ? "low" : ""}`}>{p.stock}</span></td>
                    <td>⭐ {p.rating}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="card">
          <div className="card-title">All Orders</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order ID</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 700 }}>{o.id}</td>
                    <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{o.items.map(i => `${i.name} ×${i.qty}`).join(", ")}</td>
                    <td style={{ color: "var(--accent2)", fontWeight: 700 }}>${o.total.toFixed(2)}</td>
                    <td style={{ color: "var(--muted)" }}>{o.date}</td>
                    <td>
                      <select className="form-select" style={{ width: "auto", padding: "4px 8px", fontSize: "0.8rem" }} value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)}>
                        {["Processing", "Shipped", "Delivered", "Cancelled"].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card">
          <div className="card-title">Registered Users</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {USERS.map(u => (
                  <tr key={u.id}>
                    <td style={{ color: "var(--muted)" }}>{u.id}</td>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ color: "var(--muted)" }}>{u.email}</td>
                    <td><span className={`tag tag-${u.role}`}>{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? "Edit Product" : "Add Product"}</div>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            {[
              { key: "name", label: "Product Name" }, { key: "description", label: "Description" },
              { key: "price", label: "Price ($)" }, { key: "stock", label: "Stock Qty" },
              { key: "rating", label: "Rating (0-5)" }, { key: "image", label: "Emoji Icon" },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {["Electronics", "Furniture", "Accessories"].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: "1rem" }}>
              <button className="btn btn-primary btn-full" onClick={saveProduct}>{editing ? "Save Changes" : "Add Product"}</button>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("catalog");
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  function login(email, password) {
    const u = USERS.find(u => u.email === email && u.password === password);
    if (u) { setUser(u); return true; }
    return false;
  }
  function logout() { setUser(null); setPage("catalog"); dispatch({ type: "CLEAR" }); }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <CartContext.Provider value={{ cart, dispatch }}>
        <div className="app">
          <nav className="nav">
            <div className="nav-brand" onClick={() => setPage("catalog")}>
              🛍️ <span>Nex</span>Mart
            </div>
            {user && (
              <div className="nav-links">
                <button className={`nav-btn ${page === "catalog" ? "active" : ""}`} onClick={() => setPage("catalog")}>Catalog</button>
                <button className={`nav-btn ${page === "orders" ? "active" : ""}`} onClick={() => setPage("orders")}>Orders</button>
                {user.role === "admin" && (
                  <button className={`nav-btn ${page === "admin" ? "active" : ""}`} onClick={() => setPage("admin")}>Admin</button>
                )}
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {user && (
                <>
                  <button className="cart-btn" onClick={() => setCartOpen(true)}>
                    🛒 Cart
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </button>
                  <div className="user-chip">
                    👤 {user.name.split(" ")[0]}
                    <span className={`role-badge ${user.role}`}>{user.role}</span>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
                </>
              )}
            </div>
          </nav>

          {!user
            ? <LoginPage />
            : <div className="main">
                {page === "catalog" && <CatalogPage products={products} />}
                {page === "orders" && <OrdersPage orders={orders} />}
                {page === "admin" && user.role === "admin" && <AdminPage products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} />}
              </div>
          }

          {cartOpen && <CartPanel onClose={() => setCartOpen(false)} orders={orders} setOrders={setOrders} setProducts={setProducts} />}
        </div>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}
