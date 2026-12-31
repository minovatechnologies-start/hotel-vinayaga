import { useEffect, useMemo, useRef, useState } from "react";
import logo from "../logo.png";
import { API, PHONE, WHATSAPP } from "./config.js";
import { DEMO_DATA, ORDER_STEPS } from "./data.js";
import { calculateTotals, clampQuantity } from "./order-utils.js";

const MIN_ORDER = 100;
const ORDER_STORAGE_KEY = "order";
const ORDER_HISTORY_STORAGE_KEY = "orderHistory";

function isOrderFinished(status) {
  return status === "Delivered" || status === "Cancelled";
}

function readSavedOrder() {
  try {
    return JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveOrder(order) {
  try {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    return;
  }
}

function readOrderHistory() {
  try {
    const orders = JSON.parse(localStorage.getItem(ORDER_HISTORY_STORAGE_KEY));
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

function saveOrderHistory(orders) {
  try {
    localStorage.setItem(ORDER_HISTORY_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    return;
  }
}

function upsertOrderHistory(orders, order) {
  const previous = orders.find((item) => item.id === order.id);
  return [
    { ...previous, ...order },
    ...orders.filter((item) => item.id !== order.id),
  ];
}

async function post(body) {
  const response = await fetch(API, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

function Header({ onNavigate }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#shop" aria-label="Vinayaga Hotel home">
          <img src={logo} alt="" />
          <span>
            <strong>Vinayaga Hotel</strong>
            <small>வீட்டுக்கே சாப்பாடு · Home delivery</small>
          </span>
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          <a
            href="#shop"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("shop");
            }}
          >
            Menu
          </a>
          <a
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("about");
            }}
          >
            About
          </a>
          <a
            href="#orders"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("orders");
            }}
          >
            Orders
          </a>
        </nav>
      </div>
    </header>
  );
}

function OrderHistory({ orders, error }) {
  return (
    <section id="orders" className="orders-page">
      <div className="section-heading">
        <span className="eyebrow">YOUR RECENT ORDERS</span>
        <h2>Orders</h2>
        <p>See your order details and the latest status.</p>
      </div>
      {error && <p role="alert">{error}</p>}
      {orders.length === 0 ? (
        <p className="card">இன்னும் எந்த order-மும் இல்லை · No orders yet.</p>
      ) : (
        <div className="order-history-list">
          {orders.map((order) => {
            const items = Object.entries(order.items || {}).filter(
              ([, quantity]) => Number(quantity) > 0,
            );

            return (
              <article className="card order-history-card" key={order.id}>
                <div className="order-history-heading">
                  <h3>Order {order.id}</h3>
                  {order.total != null && <strong>₹{order.total}</strong>}
                </div>
                <p className="order-history-items">
                  {items.length
                    ? items
                        .map(([name, quantity]) => `${name} × ${quantity}`)
                        .join(" · ")
                    : "Item details unavailable"}
                </p>
                <StatusSteps order={order} />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ContactActions() {
  const whatsappNumber = WHATSAPP.replace(/\D/g, "");

  return (
    <>
      {PHONE && (
        <a className="btn full" href={`tel:${PHONE}`}>
          📞 Call பண்ணி order பண்ணுங்க
        </a>
      )}
      {whatsappNumber && (
        <a
          className="btn full green"
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
        >
          💬 WhatsApp
        </a>
      )}
    </>
  );
}

function StatusSteps({ order }) {
  const activeStep = ORDER_STEPS.findIndex(([status]) => status === order.status);

  return (
    <div className="tracking-steps">
      <div>
        {ORDER_STEPS.map(([status, label], index) => (
          <div
            className={`step ${index <= activeStep ? "on" : ""}`}
            key={status}
          >
            {label}
          </div>
        ))}
      </div>
      {order.code && order.status !== "Delivered" && (
        <div className="tracking-code">
          <p>Food வாங்கும் போது இந்த code சொல்லுங்க:</p>
          <div className="code">{order.code}</div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ item, quantity, onQuantityChange }) {
  const imageName = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className={`card item ${item.available ? "" : "off"}`}>
      <img
        className="food"
        src={`/food/${imageName}.jpg`}
        alt=""
        onError={(event) => event.currentTarget.remove()}
      />
      <div className="grow">
        <b>{item.name}</b>₹{Number(item.price)}
      </div>
      {item.available ? (
        <div className="qty">
          <button
            type="button"
            aria-label={`Remove one ${item.name}`}
            onClick={() => onQuantityChange(quantity - 1)}
          >
            −
          </button>
          <span>{quantity}</span>
          <button
            type="button"
            aria-label={`Add one ${item.name}`}
            onClick={() => onQuantityChange(quantity + 1)}
          >
            +
          </button>
        </div>
      ) : (
        <div>தீர்ந்துடுச்சு</div>
      )}
    </div>
  );
}

export default function OrderPage() {
  const [data, setData] = useState(API ? null : DEMO_DATA);
  const [view, setView] = useState(() =>
    readSavedOrder() ? "tracking" : "shop",
  );
  const [orderHistory, setOrderHistory] = useState(readOrderHistory);
  const [historyError, setHistoryError] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [menuError, setMenuError] = useState("");
  const [cart, setCart] = useState({});
  const [villageName, setVillageName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [sending, setSending] = useState(false);
  const [trackingError, setTrackingError] = useState("");
  const [trackedOrder, setTrackedOrder] = useState(() => {
    const savedOrder = readSavedOrder();
    return savedOrder
      ? { ...savedOrder, status: savedOrder.status || "New" }
      : null;
  });
  const orderFormRef = useRef(null);
  const village = data?.villages.find((item) => item.name === villageName);
  const totals = useMemo(
    () => calculateTotals(data?.menu || [], cart, village),
    [data, cart, village],
  );
  const landmarks = village
    ? [...village.landmarks, "வேற இடம் · Other"]
    : [];

  function updateOrderHistory(order) {
    setOrderHistory((current) => {
      const updated = upsertOrderHistory(current, order);
      saveOrderHistory(updated);
      return updated;
    });
  }

  useEffect(() => {
    if (!API) return undefined;
    let active = true;

    const loadLiveData = async () => {
      const liveUrl = new URL(API);
      liveUrl.searchParams.set("_", String(Date.now()));

      try {
        const response = await fetch(liveUrl.toString(), {
          cache: "no-store",
        });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        const result = await response.json();
        if (!result.ok) throw new Error(result.error || "Menu unavailable");
        if (active) {
          setData(result);
          setMenuError("");
        }
      } catch {
        if (active) {
          setMenuError("Menu load ஆகல. Page-a refresh பண்ணுங்க, இல்ல call பண்ணுங்க.");
        }
      }
    };

    loadLiveData();
    const interval = window.setInterval(loadLiveData, 30000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!trackedOrder || !API) return undefined;
    let active = true;

    const checkStatus = async () => {
      try {
        const result = await post({
          action: "status",
          id: trackedOrder.id,
          phone: trackedOrder.phone,
        });
        if (active && result.ok) {
          const updatedOrder = { ...trackedOrder, ...result };
          setTrackedOrder(updatedOrder);
          updateOrderHistory({
            id: updatedOrder.id,
            phone: updatedOrder.phone,
            status: updatedOrder.status,
            code: updatedOrder.code,
          });
          if (isOrderFinished(updatedOrder.status)) {
            if (readSavedOrder()?.id === updatedOrder.id) {
              try {
                localStorage.removeItem(ORDER_STORAGE_KEY);
              } catch {
                // Keep the tracking card usable if browser storage is unavailable.
              }
            }
            window.clearInterval(interval);
          } else {
            saveOrder({
              id: updatedOrder.id,
              phone: updatedOrder.phone,
              status: updatedOrder.status,
              code: updatedOrder.code,
            });
          }
          setTrackingError("");
        }
      } catch {
        if (active) setTrackingError("Status update unavailable right now.");
      }
    };

    checkStatus();
    const interval = window.setInterval(checkStatus, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [trackedOrder?.id, trackedOrder?.phone]);

  useEffect(() => {
    if (!trackedOrder) return;
    updateOrderHistory(trackedOrder);
  }, [trackedOrder?.id]);

  useEffect(() => {
    if (view !== "orders" || !API) return undefined;
    let active = true;

    const refreshOrders = async () => {
      const pendingOrders = readOrderHistory().filter(
        (order) => !isOrderFinished(order.status),
      );
      const results = await Promise.all(
        pendingOrders.map(async (order) => {
          try {
            const result = await post({
              action: "status",
              id: order.id,
              phone: order.phone,
            });
            if (!result.ok) throw new Error("Order status unavailable");
            return {
              ...order,
              status: result.status,
              code: result.code || order.code,
            };
          } catch {
            if (active) {
              setHistoryError("Some order statuses could not be refreshed.");
            }
            return null;
          }
        }),
      );

      if (!active) return;
      setOrderHistory((current) => {
        let updated = current;
        results.forEach((order) => {
          if (!order) return;
          updated = upsertOrderHistory(updated, order);
          if (isOrderFinished(order.status)) {
            const savedOrder = readSavedOrder();
            if (savedOrder?.id === order.id) {
              try {
                localStorage.removeItem(ORDER_STORAGE_KEY);
              } catch {
                // Keep the history available if browser storage is unavailable.
              }
            }
          }
        });
        saveOrderHistory(updated);
        return updated;
      });
    };

    setHistoryError("");
    refreshOrders();
    return () => {
      active = false;
    };
  }, [view]);

  function changeQuantity(name, nextQuantity) {
    setCart((current) => ({
      ...current,
      [name]: clampQuantity(nextQuantity),
    }));
  }

  function openOrderDetails() {
    setDetailsOpen(true);
    window.requestAnimationFrame(() => {
      orderFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function resetCart() {
    setCart({});
    setVillageName("");
    setLandmark("");
    setDetailsOpen(false);
  }

  function continueOrder() {
    resetCart();
    setView("shop");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigate(viewName) {
    if (
      view === "tracking" &&
      (viewName === "shop" || viewName === "orders" || viewName === "about")
    ) {
      resetCart();
    }
    if (viewName === "orders") setHistoryError("");
    setView(viewName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (totals.food < MIN_ORDER) {
      window.alert(`Minimum order ₹${MIN_ORDER}`);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const orderedItems = { ...cart };
    const order = {
      action: "order",
      name: formData.get("name"),
      phone: formData.get("phone"),
      village: villageName,
      landmark,
      address: formData.get("address"),
      pay: formData.get("pay"),
      items: orderedItems,
    };

    setSending(true);
    try {
      let id = "DEMO";
      if (API) {
        const result = await post(order);
        if (!result.ok) throw new Error(result.error || "Order was not accepted");
        id = result.id;
      }
      const saved = { id, phone: order.phone, status: "New" };
      const historyEntry = {
        ...saved,
        items: { ...orderedItems },
        total: totals.total,
        createdAt: new Date().toISOString(),
      };
      saveOrder(saved);
      updateOrderHistory(historyEntry);
      setTrackedOrder(historyEntry);
      setView("tracking");
      window.scrollTo(0, 0);
    } catch (error) {
      window.alert(
        `Order போகல: ${error.message}\nமறுபடி try பண்ணுங்க, இல்ல call பண்ணுங்க.`,
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Header onNavigate={navigate} />
      <main className="page-shell">
        {view === "tracking" && trackedOrder ? (
          <section className="card tracking-card">
            <h2>
              உங்க order: <span>{trackedOrder.id}</span>
            </h2>
            <StatusSteps order={trackedOrder} />
            <p>
              {trackedOrder.status === "Cancelled"
                ? "❌ Order cancel ஆயிடுச்சு. Hotel-க்கு call பண்ணுங்க."
                : API
                  ? trackingError || "Status தானா update ஆகும்."
                  : "DEMO: order இன்னும் hotel-க்கு போகாது."}
            </p>
            <button
              className="full"
              onClick={continueOrder}
            >
              Continue order
            </button>
          </section>
        ) : view === "shop" ? (
          <>
            <section id="shop">
              <div className="section-heading">
                <span className="eyebrow">MADE FRESH, DELIVERED WITH CARE</span>
                <h2>Our Menu</h2>
                <p>Choose your favourites and we’ll bring them to your door.</p>
              </div>
              {menuError ? (
                <p role="alert">{menuError}</p>
              ) : !data ? (
                <p>Loading...</p>
              ) : (
                <div className="menu-grid">
                  {data.menu.map((item) => (
                    <MenuItem
                      item={item}
                      key={item.name}
                      quantity={cart[item.name] || 0}
                      onQuantityChange={(quantity) =>
                        changeQuantity(item.name, quantity)
                      }
                    />
                  ))}
                </div>
              )}
              {data && (
                <form
                  ref={orderFormRef}
                  className={`card order-form ${detailsOpen ? "" : "hide"}`}
                  onSubmit={submitOrder}
                >
                  <h2>உங்க விவரம் · Your details</h2>
                  <input
                    name="name"
                    placeholder="பெயர் · Name"
                    required
                    maxLength="50"
                  />
                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="Phone (10 digit)"
                    pattern="[6-9][0-9]{9}"
                    required
                    maxLength="10"
                  />
                  <select
                    name="village"
                    value={villageName}
                    onChange={(event) => {
                      setVillageName(event.target.value);
                      setLandmark("");
                    }}
                    required
                  >
                    <option value="">ஊர் select பண்ணுங்க · Village</option>
                    {data.villages.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name} - delivery ₹{item.charge}
                      </option>
                    ))}
                  </select>
                  <select
                    name="landmark"
                    value={landmark}
                    onChange={(event) => setLandmark(event.target.value)}
                    required
                  >
                    <option value="">Landmark select பண்ணுங்க</option>
                    {landmarks.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <textarea
                    name="address"
                    placeholder="வீடு அடையாளம் · House details"
                    maxLength="200"
                  />
                  <select name="pay" defaultValue="Cash">
                    <option>Cash</option>
                    <option>GPay</option>
                  </select>
                  <p>
                    Food ₹{totals.food} + Delivery ₹{totals.delivery} = ₹
                    {totals.total}
                  </p>
                  <button className="full" disabled={sending}>
                    {sending ? "Sending..." : "Order பண்ணு ✔"}
                  </button>
                </form>
              )}
            </section>
            <div id="bar">
              <button
                className="full"
                onClick={openOrderDetails}
              >
                🛒 ₹{totals.total} · Order
              </button>
            </div>
          </>
        ) : view === "orders" ? (
          <OrderHistory
            orders={orderHistory}
            error={historyError}
          />
        ) : (
          <section id="about" className="about-section card">
            <h2>எங்கள் கதை 🙏</h2>
            <p>
              அர்ஜுனன் மாஸ்டர், அலங்காநத்தம் பிரிவுல ஒரு ஹோட்டல்ல தொழிலாளியா
              வேலை பார்த்தவர். அதுக்கப்புறம் சின்னதா ஒரு Night Hotel ஆரம்பிச்சார்.
              இன்னைக்கு வரைக்கும் மக்களுக்கு சாப்பாடு கொடுத்துட்டு இருக்கோம்.
            </p>
            <p>
              ஹோட்டல் துறையில அவருக்கு 20 வருஷ அனுபவம் இருக்கு. அது உங்க
              எல்லாருக்கும் தெரியும்.
            </p>
            <p>இப்போ அவரோட பேரைக் காப்பாத்த, உங்க வீடு தேடி வர்றோம். 🛵</p>
            <p>🕕 மாலை 6 – இரவு 10 மணி வரை order பண்ணலாம்</p>
            <p>⏱️ சுமார் 30 நிமிஷத்துல சாப்பாடு உங்க கையில</p>
            <p>🍛 ருசியிலயும் தரத்துல எந்தக் குறையும் இருக்காது</p>
            <p>உங்க ஆதரவு எப்பவும் வேணும். நன்றி!</p>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-brand">
          <strong>Vinayaga Hotel</strong>
          <span>Made with care · Home delivery</span>
        </div>
        <div className="footer-contact">
          <ContactActions />
        </div>
      </footer>
    </>
  );
}
