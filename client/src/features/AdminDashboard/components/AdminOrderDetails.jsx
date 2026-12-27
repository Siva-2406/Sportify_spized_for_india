import { X } from "lucide-react";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import { GarmentIllustration2D } from "../../Customizer/components/GarmentIllustration2D";
import { MiniLocationMap } from "../../../components/location";

export function AdminOrderDetails({ order, onClose }) {
  if (!order) return null;

  const customer = order.customer || {};
  const lat = order.deliveryLatitude ?? customer.latitude ?? null;
  const lng = order.deliveryLongitude ?? customer.longitude ?? null;
  const hasCoords =
    lat !== null && lng !== null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));

  return (
    <section className="si-card si-admin-detail">
      <div className="si-admin-detail-head">
        <div>
          <span className="si-kicker">Order Details</span>
          <h2>{order.orderId}</h2>
          <p>{formatDateIN(order.date)}</p>
        </div>

        <button
          type="button"
          className="si-btn si-btn-outline si-btn-sm"
          onClick={onClose}
          aria-label="Close order details"
        >
          <X size={18} />
          Close
        </button>
      </div>

      <div className="si-admin-detail-grid">
        <div>
          <h3>Customer Information</h3>
          <p>Name: {customer.fullName || order.customerName}</p>
          <p>Email: {customer.email || order.customerEmail}</p>
          <p>Phone: {customer.phone ? `+91 ${customer.phone}` : "Not provided"}</p>
        </div>

        <div>
          <h3>Shipping Address</h3>
          <p>{customer.address}</p>
          <p>
            {customer.city}
            {customer.district ? `, ${customer.district}` : ""}
            {customer.state ? `, ${customer.state}` : ""}
          </p>
          <p>PIN: {customer.pincode}</p>
          {hasCoords && (
            <div style={{ marginTop: 10 }}>
              <MiniLocationMap latitude={lat} longitude={lng} height={140} />
            </div>
          )}
        </div>

        <div>
          <h3>Payment Information</h3>
          <p>Method: {order.payment}</p>
          <p>Payment: {order.paymentStatus}</p>
          <p>Order status: {order.status}</p>
        </div>
      </div>

      <h3>Ordered Products</h3>

      {(order.items || []).map((item, index) => {
        const design = item.designSnapshot || {};
        const previewProps = {
        garmentType: design.garmentType || item.garmentType || "jersey",
        colour: design.colours?.body || item.colour || "#06038D",
        secondary: design.colours?.secondary || item.secondary || "#FF671F",
        accent: design.colours?.trim || design.colours?.sidePanels || "#046A38",
        sleeveStyle: design.sleeveStyle || item.sleeveStyle || "half",
        collarStyle: design.collarStyle || item.collarStyle || "round",
        pattern: design.patternId || item.pattern || "solid",
        size: 220
      };
        const roster = design.teamRoster || item.teamRoster || [];

        return (
          <div
            className="si-admin-detail-item"
            key={`${order.orderId}-${index}`}
          >
            <div>
              <h3>{item.productName}</h3>

              <p>Sport: {item.sport || "-"}</p>
              <p>Size: {item.size || "-"}</p>
              <p>Quantity: {item.quantity}</p>
              <p>Category: {item.customerCategory || "-"}</p>
              <p>Fit: {item.fit || "-"}</p>
              <p>Fabric: {item.fabric || "-"}</p>
              <p>Sleeve: {design.sleeveStyle || item.sleeveStyle || "-"}</p>
              <p>Collar: {design.collarStyle || item.collarStyle || "-"}</p>
              <p>Pattern: {item.patternId || item.pattern || "-"}</p>
              <p>Sleeve: {item.sleeveStyle || "-"}</p>
              <p>Collar: {item.collarStyle || "-"}</p>

              <p>
                Player name: {design.text?.playerName || item.name || "-"}
              </p>

              <p>
                Player number: {design.text?.playerNumber || item.number || "-"}
              </p>

              <p>
                Primary colour: {design.colours?.body || item.colour || "-"}
              </p>

              <strong>
                {formatINR(item.totalPrice ?? 0)}
              </strong>
            </div>
            {item.designSnapshot ? (
              <div className="si-admin-design-preview">
                <h3>Customized Design Preview</h3>

                <div className="si-admin-preview-grid">
                  <figure>
                    <GarmentIllustration2D
                      {...previewProps}
                      side="front"
                      name={String(design.text?.teamName || "")}
                  number={String(design.text?.playerNumber || item.number || "")}
                />
                <figcaption>Front View</figcaption>
                  </figure>

                  <figure>
                    <GarmentIllustration2D
                      {...previewProps}
                      colour={design.colours?.back || previewProps.colour}
                      side="back"
                      name={String(design.text?.playerName || item.name || "")}
                      number={String(design.text?.playerNumber || item.number || "")}
                    />
                    <figcaption>Back View</figcaption>
                  </figure>
                </div>

                <p>
                  Approximate 2D preview reconstructed from the saved design.
                </p>
              </div>
            ) : (
              <p>Saved design preview unavailable for this order.</p>
            )}

            {roster.length > 0 && (
              <div className="si-table-wrap">
                <h3>Team Roster</h3>

                <table className="si-admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Number</th>
                      <th>Size</th>
                      <th>Captain</th>
                    </tr>
                  </thead>

                  <tbody>
                    {roster.map((player, i) => (
                      <tr key={player.id || i}>
                        <td>{player.name || "-"}</td>
                        <td>{player.number || "-"}</td>
                        <td>{player.size}</td>
                        <td>{player.isCaptain ? "Yes" : "No"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}

      <div className="si-admin-detail-total">
        <p>Subtotal: {formatINR(order.subtotal)}</p>
        <p>Shipping: {formatINR(order.shipping)}</p>
        <h2>Total: {formatINR(order.total)}</h2>
      </div>
    </section>
  );
}