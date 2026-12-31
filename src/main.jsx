import { createRoot } from "react-dom/client";
import OrderPage from "./OrderPage.jsx";
import DeliveryPage from "./DeliveryPage.jsx";
import "../style.css";

const App = window.location.pathname.endsWith("react-delivery.html")
  ? DeliveryPage
  : OrderPage;

createRoot(document.getElementById("root")).render(<App />);
