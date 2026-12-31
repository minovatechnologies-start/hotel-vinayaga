import { useState } from "react";
import logo from "../logo.png";
import { API } from "./config.js";

async function post(body) {
  const response = await fetch(API, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export default function DeliveryPage() {
  const [current, setCurrent] = useState(null);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  async function submitLookup(event) {
    event.preventDefault();
    setOrder(null);
    setError("");

    if (!API) {
      setError("config.js-la API URL podunga");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const lookup = {
      pin: formData.get("pin"),
      id: formData.get("id").trim().toUpperCase(),
    };

    try {
      const result = await post({ action: "lookup", ...lookup });
      if (!result.ok) throw new Error(result.error || "Order not found");
      setCurrent(lookup);
      setOrder(result);
    } catch (lookupError) {
      setError(lookupError.message || "Network problem. மறுபடி try பண்ணுங்க.");
    }
  }

  async function completeDelivery(event) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);

    try {
      const result = await post({
        action: "deliver",
        ...current,
        code: formData.get("code"),
        got: formData.get("got"),
      });
      if (!result.ok) throw new Error(result.error || "Delivery was not accepted");
      window.alert("Delivered ✔");
      setOrder(null);
    } catch (deliveryError) {
      setError(
        deliveryError.message || "Network problem. மறுபடி try பண்ணுங்க.",
      );
    }
  }

  return (
    <>
      <header className="site-header delivery-header">
        <div className="header-inner">
          <a className="brand" href="/react.html" aria-label="Vinayaga Hotel home">
            <img src={logo} alt="" />
            <span>
              <strong>Vinayaga Hotel</strong>
              <small>Delivery team</small>
            </span>
          </a>
          <span className="delivery-badge">Delivery portal</span>
        </div>
      </header>
      <main className="delivery-page">
        <div className="delivery-intro">
          <span className="eyebrow">ORDER OPERATIONS</span>
          <h1>Delivery</h1>
          <p>Look up an order and confirm it once it reaches your customer.</p>
        </div>
      <form className="card delivery-panel" onSubmit={submitLookup}>
        <input
          name="pin"
          type="password"
          inputMode="numeric"
          placeholder="Delivery PIN"
          required
        />
        <input
          name="id"
          placeholder="Order ID"
          required
          autoCapitalize="characters"
        />
        <button className="full">Search</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {order && (
        <section className="card delivery-panel delivery-result">
          <div className="delivery-info">
            {`${order.name}\n${order.village} - ${order.landmark}\n${order.address}\n\n${order.items}\n\nவாங்க வேண்டியது: ₹${order.total}`}
          </div>
          <p>
            <a className="btn full green" href={`tel:${order.phone}`}>
              📞 Customer-க்கு Call
            </a>
          </p>
          <form onSubmit={completeDelivery}>
            <input
              name="code"
              inputMode="numeric"
              maxLength="4"
              placeholder="Customer code (4 digit)"
              required
            />
            <select name="got" required defaultValue="">
              <option value="">பணம் எப்படி வாங்கினீங்க?</option>
              <option>Cash</option>
              <option>GPay</option>
            </select>
            <button className="full">Delivered ✔</button>
          </form>
        </section>
      )}
      </main>
      <footer className="site-footer">
        <strong>Vinayaga Hotel</strong>
        <span>Delivery management</span>
      </footer>
    </>
  );
}
