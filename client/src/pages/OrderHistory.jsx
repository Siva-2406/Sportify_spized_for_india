
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  CalendarDays
} from "lucide-react";

import JerseyPreview from "../components/JerseyPreview";

export default function OrderHistory({
  orders,
  onBack
}) {
  return (
    <section className="history-page">

      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <span className="section-label">
        YOUR SPORTIFY JOURNEY
      </span>

      <h1>MY ORDERS</h1>

      <p className="history-subtitle">
        View and track your customised jersey orders.
      </p>

      {orders.length === 0 ? (
        <div className="empty-cart">

          <Package size={80} />

          <h2>No orders yet</h2>

          <p>Your placed orders will appear here.</p>

          <button
            className="add-cart-btn"
            onClick={onBack}
          >
            <ShoppingBag size={20} />
            Start Shopping
          </button>

        </div>
      ) : (
        <div className="history-list">

          {orders.map((order) => (
            <article
              className="history-card"
              key={order.orderId}
            >

              <div className="history-header">

                <div>
                  <span>ORDER ID</span>

                  <h3 title={order.orderId}>
                    {order.orderId.slice(0, 11)}
                  </h3>
                </div>

                <div className="order-status">
                  {order.status}
                </div>

              </div>

              <div className="history-products">

                {order.items.map((item, index) => (
                  <div
                    className="history-product"
                    key={item.cartId || `${item.id}-${index}`}
                  >

                    <div className="history-image">

                      <JerseyPreview
                        colour={item.colour}
                        secondary={item.secondary}
                        name={item.name}
                        number={item.number}
                        pattern={item.pattern}
                        sport={item.sport}
                      />

                    </div>

                    <div className="history-product-details">

                      <h3>{item.productName}</h3>

                      <p>
                        {item.sport} · Size {item.size}
                      </p>

                      <p>
                        Player: {item.name || "None"}
                        {" · "}
                        Number: {item.number || "None"}
                      </p>

                      <p>
                        Pattern: {item.pattern}
                      </p>

                      <p>
                        Quantity: {item.quantity}
                      </p>

                    </div>

                    <strong className="history-price">
                      ₹{(item.unitPrice * item.quantity)
                        .toLocaleString("en-IN")}
                    </strong>

                  </div>
                ))}

              </div>

              <div className="history-footer">

                <div>
                  <span>Order Date</span>

                  <strong className="history-date">
                    <CalendarDays size={15} />

                    {new Date(order.date)
                      .toLocaleDateString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Payment Method</span>

                  <strong>
                    {order.payment === "cod"
                      ? "Cash on Delivery"
                      : "Demo Online Payment"}
                  </strong>
                </div>

                <div>
                  <span>Payment Status</span>

                  <strong>{order.paymentStatus}</strong>
                </div>

                <div>
                  <span>Delivery City</span>

                  <strong>{order.customer.city}</strong>
                </div>

              </div>

              <div className="history-total">

                <span>Total Amount</span>

                <strong>
                  ₹{order.total.toLocaleString("en-IN")}
                </strong>

              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  );
}
