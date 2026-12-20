
import { useState } from "react";
import { Search, SlidersHorizontal, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { products, sports } from "../data/products";
import JerseyPreview from "../components/JerseyPreview";

export default function Products({
  category,
  onCategoryChange,
  onCustomise
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [maxPrice, setMaxPrice] = useState(2000);

  const filteredProducts = products
    .filter((product) =>
      category === "All" || product.sport === category
    )
    .filter((product) =>
      `${product.name} ${product.sport}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .filter((product) => product.price <= maxPrice)
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return a.id - b.id;
    });

  return (
    <section className="catalogue" id="products">
      <span className="section-label">
        FIND YOUR PERFECT FIT
      </span>

      <h2>EXPLORE OUR COLLECTION</h2>

      <p className="catalogue-description">
        Choose your sport. Pick your jersey.
        Make it uniquely yours.
      </p>

      <div className="category-filters">
        {["All", ...sports].map((sport) => (
          <button
            key={sport}
            className={category === sport ? "active" : ""}
            onClick={() => onCategoryChange(sport)}
          >
            {sport}
          </button>
        ))}
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search jerseys..."
            aria-label="Search jerseys"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="price-filter">
          <SlidersHorizontal size={18} />

          <label>
            Max price: ₹{maxPrice}

            <input
              type="range"
              min="500"
              max="2000"
              step="100"
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(Number(e.target.value))
              }
            />
          </label>
        </div>

        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </div>

      <p className="result-count">
        Showing {filteredProducts.length} products
      </p>

      <div className="product-grid">
        {filteredProducts.map((product) => (
          <motion.article
            className="product-card"
            key={product.id}
            whileHover={{ y: -6 }}
          >
            <div className="product-image">
              <span className="product-tag">
                CUSTOMISABLE
              </span>

              <JerseyPreview
                colour={product.colour}
                pattern={product.pattern}
                sport={product.sport}
              />
            </div>

            <div className="product-details">
              <span className="product-category">
                {product.sport}
              </span>

              <h3>{product.name}</h3>

              <p className="product-price">
                ₹{product.price.toLocaleString("en-IN")}
              </p>

              <button
                className="customise-btn"
                onClick={() => onCustomise(product)}
              >
                Customise Now
                <ArrowRight size={18} />
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="empty-products">
          <Search size={40} />
          <h3>No products found</h3>
          <p>Try changing your search or filters.</p>

          <button
            className="primary-btn"
            onClick={() => {
              setSearch("");
              onCategoryChange("All");
              setMaxPrice(2000);
              setSort("default");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
