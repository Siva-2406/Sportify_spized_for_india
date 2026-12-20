async function getActiveCatalogue(db) {
  const [rows] = await db.execute(
    `SELECT
       p.product_id,
       p.price,
       p.product_data
     FROM catalog_products p
     INNER JOIN catalog_sports s
       ON p.sport_slug = s.sport_slug
     WHERE p.is_active = TRUE
       AND s.is_active = TRUE
     ORDER BY p.sport_slug, p.name`
  );

  return rows.map((row) => ({
    ...(typeof row.product_data === "string"
      ? JSON.parse(row.product_data)
      : row.product_data),
    id: row.product_id,
    price: Number(row.price)
  }));
}

module.exports = { getActiveCatalogue };