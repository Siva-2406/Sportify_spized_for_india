const {
  getActiveCatalogue
} = require("./catalogueService");
function registerProductRoutes(
  app,
  db,
  requireAuth,
  requireAdmin
) {
  // Public catalogue
  app.get("/api/products", async (req, res) => {
    try {
      const products = await getActiveCatalogue(db);
  
      res.set("Cache-Control", "no-store");
      res.json({ products });

    } catch (error) {
      console.error("Catalogue error:", error.code);
  
      res.status(500).json({
        message: "Unable to load products."
      });
    }
  });
  // Admin sports list
  app.get(
    "/api/admin/sports",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const [rows] = await db.execute(`
          SELECT
            s.sport_slug,
            s.is_active,
            s.updated_at,
            COUNT(p.product_id) AS total_products,
            SUM(
              CASE WHEN p.is_active = TRUE
              THEN 1 ELSE 0 END
            ) AS active_products
          FROM catalog_sports s
          LEFT JOIN catalog_products p
            ON s.sport_slug = p.sport_slug
          GROUP BY
            s.sport_slug,
            s.is_active,
            s.updated_at
          ORDER BY s.sport_slug
        `);

        res.set("Cache-Control", "no-store");

        res.json({
          sports: rows.map((row) => ({
            slug: row.sport_slug,
            isActive: Boolean(row.is_active),
            totalProducts: Number(row.total_products),
            activeProducts: Number(row.active_products),
            inactiveProducts:
              Number(row.total_products) -
              Number(row.active_products),
            visibleProducts: row.is_active
              ? Number(row.active_products)
              : 0,
            updatedAt: row.updated_at
          }))
        });
  
      } catch (error) {
        console.error("Admin sports:", error.code);
  
        res.status(500).json({
          message: "Unable to load sports."
        });
      }
    }
  );

// Update sport visibility
app.patch(
  "/api/admin/sports/:slug",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {
      const { slug } = req.params;
      const { isActive } = req.body || {};

      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          message: "Invalid sport availability."
        });
      }

      const [result] = await db.execute(
        `UPDATE catalog_sports
         SET is_active = ?
         WHERE sport_slug = ?`,
        [isActive ? 1 : 0, slug]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Sport not found."
        });
      }

      res.json({
        message: "Sport visibility updated.",
        sport: {
          slug,
          isActive
        }
      });

    } catch (error) {
      console.error("Sport update:", error.code);

      res.status(500).json({
        message: "Unable to update sport visibility."
      });
    }
  }
);
  // Admin product list
  app.get(
    "/api/admin/products",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const [rows] = await db.execute(
          `SELECT
             product_id,
             name,
             sport_slug,
             garment_type,
             price,
             is_active,
             updated_at
           FROM catalog_products
           ORDER BY sport_slug, name`
        );

        res.json({
          products: rows.map((row) => ({
            id: row.product_id,
            name: row.name,
            sportSlug: row.sport_slug,
            garmentType: row.garment_type,
            price: Number(row.price),
            isActive: Boolean(row.is_active),
            updatedAt: row.updated_at
          }))
        });

      } catch (error) {
        console.error("Admin products:", error.code);
        res.status(500).json({
          message: "Unable to load admin products."
        });
      }
    }
  );

  // Update product price and availability
  app.patch(
    "/api/admin/products/:productId",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { productId } = req.params;
        const { price, isActive } = req.body || {};

        if (
          typeof price !== "number" ||
          !Number.isFinite(price) ||
          price < 0 ||
          price > 1000000 ||
          Math.abs(price * 100 - Math.round(price * 100)) > 0.000001
        ) {
          return res.status(400).json({
            message: "Invalid product price."
          });
        }

        if (typeof isActive !== "boolean") {
          return res.status(400).json({
            message: "Invalid availability status."
          });
        }

        const [result] = await db.execute(
          `UPDATE catalog_products
           SET price = ?, is_active = ?
           WHERE product_id = ?`,
          [price, isActive ? 1 : 0, productId]
        );

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Product not found."
          });
        }

        res.json({
          message: "Product updated successfully.",
          product: {
            id: productId,
            price,
            isActive
          }
        });

      } catch (error) {
        console.error("Product update:", error.code);
        res.status(500).json({
          message: "Unable to update product."
        });
      }
    }
  );
}

module.exports = { registerProductRoutes };