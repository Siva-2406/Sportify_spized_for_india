
import { useState } from "react";
import { ArrowLeft, ShoppingBag, Sparkles } from "lucide-react";
import JerseyPreview from "../components/JerseyPreview";

export default function Configurator({
  product,
  onBack,
  onAddToCart
}) {
  const [colour, setColour] = useState(product.colour);
  const [secondary, setSecondary] = useState("#111111");
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [pattern, setPattern] = useState(product.pattern);
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);

  const colours = [
    "#b5ff00", "#2563eb", "#dc2626",
    "#ffffff", "#9333ea", "#ff8c00",
    "#16a34a", "#111111", "#ec4899"
  ];

  const nameCharge = name.trim() ? 100 : 0;
  const numberCharge = number !== "" ? 50 : 0;

  const unitPrice =
    product.price + nameCharge + numberCharge;

  const totalPrice = unitPrice * quantity;

  function recommendDesign() {
    const designs = [
      ["#2563eb", "#ffffff", "stripes"],
      ["#b5ff00", "#111111", "diagonal"],
      ["#dc2626", "#111111", "stripes"],
      ["#9333ea", "#ffffff", "diagonal"],
      ["#111111", "#ff8c00", "diagonal"]
    ];

    const design =
      designs[Math.floor(Math.random() * designs.length)];

    setColour(design[0]);
    setSecondary(design[1]);
    setPattern(design[2]);
  }

  function addToCart() {
    onAddToCart({
      ...product,
      colour,
      secondary,
      name: name.trim(),
      number,
      pattern,
      size,
      quantity,
      unitPrice,
      totalPrice
    });
  }

  return (
    <section className="configurator">

      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        Back to Collection
      </button>

      <span className="section-label">
        MAKE IT YOURS
      </span>

      <h1>JERSEY DESIGN STUDIO</h1>

      <div className="configurator-grid">

        <div className="preview-panel">

          <span className="preview-label">
            LIVE 2D PREVIEW
          </span>

          <JerseyPreview
            colour={colour}
            secondary={secondary}
            name={name}
            number={number}
            pattern={pattern}
            sport={product.sport}
          />

          <h2>{product.name}</h2>
          <p>{product.sport} Collection</p>

          <button
            className="recommend-btn"
            onClick={recommendDesign}
          >
            <Sparkles size={20} />
            Suggest a Design
          </button>

        </div>

        <div className="customisation-panel">

          <h2>Customise Your Jersey</h2>

          <div className="config-field">
            <label>Primary Colour</label>

            <div className="config-swatches">
              {colours.map((c) => (
                <button
                  key={c}
                  aria-label={`Primary colour ${c}`}
                  className={colour === c ? "active" : ""}
                  style={{ backgroundColor: c }}
                  onClick={() => setColour(c)}
                />
              ))}

              <input
                type="color"
                aria-label="Custom primary colour"
                value={colour}
                onChange={(e) => setColour(e.target.value)}
              />
            </div>
          </div>

          <div className="config-field">
            <label>Secondary Colour</label>

            <div className="config-swatches">
              {colours.map((c) => (
                <button
                  key={c}
                  aria-label={`Secondary colour ${c}`}
                  className={secondary === c ? "active" : ""}
                  style={{ backgroundColor: c }}
                  onClick={() => setSecondary(c)}
                />
              ))}

              <input
                type="color"
                aria-label="Custom secondary colour"
                value={secondary}
                onChange={(e) => setSecondary(e.target.value)}
              />
            </div>
          </div>

          <div className="config-field">
            <label>Design Pattern</label>

            <div className="option-buttons">
              {["solid", "diagonal", "stripes"].map((p) => (
                <button
                  key={p}
                  className={pattern === p ? "active" : ""}
                  onClick={() => setPattern(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="config-field">
            <label htmlFor="player-name">
              Player Name (+₹100)
            </label>

            <input
              id="player-name"
              type="text"
              placeholder="Enter your name"
              maxLength={15}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="config-field">
            <label htmlFor="jersey-number">
              Jersey Number (+₹50)
            </label>

            <input
              id="jersey-number"
              type="text"
              inputMode="numeric"
              placeholder="Enter jersey number"
              value={number}
              onChange={(e) =>
                setNumber(
                  e.target.value.replace(/\D/g, "").slice(0, 2)
                )
              }
            />
          </div>

          <div className="config-field">
            <label>Select Size</label>

            <div className="option-buttons">
              {["S", "M", "L", "XL", "XXL"].map((s) => (
                <button
                  key={s}
                  className={size === s ? "active" : ""}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="config-field">
            <label>Quantity</label>

            <div className="quantity-control">
              <button
                aria-label="Decrease quantity"
                onClick={() =>
                  setQuantity(Math.max(1, quantity - 1))
                }
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity(Math.min(100, quantity + 1))
                }
              >
                +
              </button>
            </div>
          </div>

          <div className="price-summary">

            <div>
              <span>Base price</span>
              <span>₹{product.price}</span>
            </div>

            <div>
              <span>Name printing</span>
              <span>₹{nameCharge}</span>
            </div>

            <div>
              <span>Number printing</span>
              <span>₹{numberCharge}</span>
            </div>

            <div>
              <span>Quantity</span>
              <span>× {quantity}</span>
            </div>

            <div className="total-price">
              <strong>Total Price</strong>
              <strong>
                ₹{totalPrice.toLocaleString("en-IN")}
              </strong>
            </div>

          </div>

          <button
            className="add-cart-btn"
            onClick={addToCart}
          >
            <ShoppingBag size={22} />
            Add to Cart
          </button>

        </div>
      </div>
    </section>
  );
}
