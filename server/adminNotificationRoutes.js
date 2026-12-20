function registerAdminNotificationRoutes(
  app,
  db,
  requireAuth,
  requireAdmin
) {
  const BASE = "/api/admin/notifications";

  async function getPreferences(adminId) {
    const [rows] = await db.execute(
      `SELECT order_alerts, review_alerts, design_alerts
       FROM admin_notification_preferences
       WHERE admin_user_id = ?`,
      [adminId]
    );

    const row = rows[0];

    return {
      orderAlerts: row ? Boolean(row.order_alerts) : true,
      reviewAlerts: row ? Boolean(row.review_alerts) : true,
      designAlerts: row ? Boolean(row.design_alerts) : true
    };
  }

  async function getNotifications(adminId) {
    const preferences = await getPreferences(adminId);

    const [orders, reviews, designs] = await Promise.all([
      preferences.orderAlerts
        ? db.execute(
            `SELECT order_id, total, created_at
             FROM orders
             ORDER BY created_at DESC, id DESC
             LIMIT 50`
          ).then(([rows]) => rows)
        : [],

      preferences.reviewAlerts
        ? db.execute(
            `SELECT id, product_name, rating, updated_at
             FROM product_reviews
             WHERE status = 'pending'
             ORDER BY updated_at DESC, id DESC
             LIMIT 50`
          ).then(([rows]) => rows)
        : [],

      preferences.designAlerts
        ? db.execute(
            `SELECT design_id, title, submitted_at,
                    review_version
             FROM custom_designs
             WHERE review_status = 'pending'
             ORDER BY submitted_at DESC, design_id DESC
             LIMIT 50`
          ).then(([rows]) => rows)
        : []
    ]);

    const notifications = [
      ...orders.map((order) => ({
        id: `order-${order.order_id}`,
        type: "order",
        title: `New order #${order.order_id}`,
        body: `Order value: Rs. ${Number(order.total).toFixed(2)}`,
        timestamp: order.created_at,
        link: `/admin/orders/${encodeURIComponent(order.order_id)}`
      })),

      ...reviews.map((review) => ({
        id: `review-${review.id}-${new Date(review.updated_at).getTime()}`,
        type: "review",
        title: "Product review awaiting moderation",
        body: `${review.product_name} - ${review.rating}/5 stars`,
        timestamp: review.updated_at,
        link: "/admin/reviews"
      })),

      ...designs.map((design) => ({
        id: `design-${design.design_id}-${design.review_version}`,
        type: "design",
        title: "Design awaiting review",
        body: design.title,
        timestamp: design.submitted_at,
        link: "/admin/designs"
      }))
    ]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() -
          new Date(a.timestamp).getTime()
      )
      .slice(0, 100);

    if (!notifications.length) {
      return {
        notifications: [],
        unreadCount: 0,
        preferences
      };
    }

    const ids = notifications.map((n) => n.id);
    const placeholders = ids.map(() => "?").join(",");

    const [readRows] = await db.execute(
      `SELECT notification_id
       FROM admin_notification_reads
       WHERE admin_user_id = ?
       AND notification_id IN (${placeholders})`,
      [adminId, ...ids]
    );

    const readIds = new Set(
      readRows.map((row) => row.notification_id)
    );

    const result = notifications.map((notification) => ({
      ...notification,
      read: readIds.has(notification.id)
    }));

    return {
      notifications: result,
      unreadCount: result.filter((n) => !n.read).length,
      preferences
    };
  }

  function handleError(res, error) {
    console.error(
      "Admin notification error:",
      error.code || error.name
    );

    return res.status(500).json({
      message: "Unable to process notification request."
    });
  }

  // Fetch notification feed
  app.get(
    BASE,
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        res.set("Cache-Control", "no-store");

        const data = await getNotifications(req.user.id);

        return res.json(data);
      } catch (error) {
        return handleError(res, error);
      }
    }
  );

  // Mark selected notifications as read
  app.patch(
    `${BASE}/read`,
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { ids } = req.body || {};

        if (
          !Array.isArray(ids) ||
          ids.length < 1 ||
          ids.length > 100 ||
          ids.some(
            (id) =>
              typeof id !== "string" ||
              !id.length ||
              id.length > 191
          )
        ) {
          return res.status(400).json({
            message: "Invalid notification IDs."
          });
        }

        const current = await getNotifications(req.user.id);

        const validIds = new Set(
          current.notifications.map((n) => n.id)
        );

        const selected = [...new Set(ids)].filter(
          (id) => validIds.has(id)
        );

        if (selected.length) {
          const placeholders = selected
            .map(() => "(?, ?)")
            .join(",");

          const values = selected.flatMap((id) => [
            req.user.id,
            id
          ]);

          await db.execute(
            `INSERT INTO admin_notification_reads
               (admin_user_id, notification_id)
             VALUES ${placeholders}
             ON DUPLICATE KEY UPDATE
               read_at = read_at`,
            values
          );
        }

        return res.json({
          success: true,
          ...(await getNotifications(req.user.id))
        });
      } catch (error) {
        return handleError(res, error);
      }
    }
  );

  // Fetch admin notification preferences
  app.get(
    `${BASE}/preferences`,
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        res.set("Cache-Control", "no-store");

        return res.json(
          await getPreferences(req.user.id)
        );
      } catch (error) {
        return handleError(res, error);
      }
    }
  );

  // Update admin notification preferences
  app.patch(
    `${BASE}/preferences`,
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const {
          orderAlerts,
          reviewAlerts,
          designAlerts
        } = req.body || {};

        if (
          typeof orderAlerts !== "boolean" ||
          typeof reviewAlerts !== "boolean" ||
          typeof designAlerts !== "boolean"
        ) {
          return res.status(400).json({
            message: "All alert preferences must be boolean."
          });
        }

        await db.execute(
          `INSERT INTO admin_notification_preferences
             (
               admin_user_id,
               order_alerts,
               review_alerts,
               design_alerts
             )
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             order_alerts = ?,
             review_alerts = ?,
             design_alerts = ?`,
          [
            req.user.id,
            orderAlerts,
            reviewAlerts,
            designAlerts,
            orderAlerts,
            reviewAlerts,
            designAlerts
          ]
        );

        return res.json({
          success: true,
          ...(await getNotifications(req.user.id))
        });
      } catch (error) {
        return handleError(res, error);
      }
    }
  );
}

module.exports = {
  registerAdminNotificationRoutes
};