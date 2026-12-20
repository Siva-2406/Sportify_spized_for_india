const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");

const FIT_OPTIONS = new Set([
  "runs_small",
  "true_to_size",
  "runs_large"
]);

function validateReview(body) {
  const {
    productId,
    rating,
    title,
    comment,
    fitFeedback,
    photos
  } = body || {};

  if (
    typeof productId !== "string" ||
    !productId.trim() ||
    productId.length > 150
  ) {
    return "Invalid product ID.";
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Rating must be between 1 and 5.";
  }

  if (
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 120
  ) {
    return "Title must contain 3 to 120 characters.";
  }

  if (
    typeof comment !== "string" ||
    comment.trim().length < 10 ||
    comment.trim().length > 1500
  ) {
    return "Comment must contain 10 to 1500 characters.";
  }

  if (
    fitFeedback != null &&
    !FIT_OPTIONS.has(fitFeedback)
  ) {
    return "Invalid fit feedback.";
  }

  if (
    photos !== undefined &&
    (!Array.isArray(photos) || photos.length > 0)
  ) {
    return "Photo uploads are temporarily unavailable.";
  }

  return null;
}

async function getReviewProduct(db, productId) {
  const [rows] = await db.execute(
    `SELECT
       p.product_id,
       p.name,
       p.sport_slug,
       p.product_data
     FROM catalog_products p
     INNER JOIN catalog_sports s
       ON p.sport_slug = s.sport_slug
     WHERE p.product_id = ?
       AND p.is_active = TRUE
       AND s.is_active = TRUE`,
    [productId]
  );

  if (!rows.length) return null;

  const row = rows[0];

  const data =
    typeof row.product_data === "string"
      ? JSON.parse(row.product_data)
      : row.product_data;

  return {
    id: row.product_id,
    name: row.name,
    sportSlug: row.sport_slug,
    sportName:
      data?.sportName ||
      data?.sport ||
      row.sport_slug
  };
}

async function hasVerifiedPurchase(db, userId, productId) {
  const [rows] = await db.execute(
    `SELECT 1
     FROM orders
     WHERE user_id = ?
       AND status = 'Delivered'
       AND JSON_CONTAINS(
         items,
         JSON_OBJECT('catalogProductId', ?)
       )
     LIMIT 1`,
    [userId, productId]
  );

  return rows.length > 0;
}

function registerReviewRoutes(app, db, requireAuth, requireAdmin, optionalAuth) {
  const reviewLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Too many review requests. Please try again shortly."
    }
  });

  // PUBLIC REVIEW RETRIEVAL
  async function listReviews(req, res) {
    try {
      const productId =
        req.params.productId ||
        req.query.productId;

      const sportSlug =
        req.params.sportSlug ||
        req.query.sportSlug;

      if (
        productId !== undefined &&
        (typeof productId !== "string" ||
          productId.length > 150)
      ) {
        return res.status(400).json({
          message: "Invalid product filter."
        });
      }

      if (
        sportSlug !== undefined &&
        (typeof sportSlug !== "string" ||
          sportSlug.length > 100)
      ) {
        return res.status(400).json({
          message: "Invalid sport filter."
        });
      }
      const conditions = ["r.status = 'approved'"];
      const params = [];

      if (productId && productId !== "all") {
        conditions.push("r.product_id = ?");
        params.push(productId);
      }

      if (sportSlug && sportSlug !== "all") {
        conditions.push("r.sport_slug = ?");
        params.push(sportSlug);
      }

      const baseWhere = conditions.join(" AND ");
      const baseParams = [...params];

      // Rating summary before applying rating filters
      const [summaryRows] = await db.execute(
        `SELECT
           COUNT(*) AS totalCount,
           COALESCE(AVG(r.rating), 0) AS averageRating,
           COALESCE(SUM(r.verified_purchase), 0) AS verifiedCount,
           SUM(r.rating = 5) AS star5,
           SUM(r.rating = 4) AS star4,
           SUM(r.rating = 3) AS star3,
           SUM(r.rating = 2) AS star2,
           SUM(r.rating = 1) AS star1
         FROM product_reviews r
         WHERE ${baseWhere}`,
        baseParams
      );

      const stats = summaryRows[0];

      const rating = Number(req.query.rating);

      if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
        conditions.push("r.rating = ?");
        params.push(rating);
      }

      if (req.query.verifiedOnly === "true") {
        conditions.push("r.verified_purchase = TRUE");
      }

      const search = String(req.query.q || "")
        .trim()
        .slice(0, 100);

      if (search) {
        const term = `%${search}%`;

        conditions.push(
          `(r.title LIKE ?
            OR r.comment LIKE ?
            OR r.product_name LIKE ?
            OR r.sport_name LIKE ?)`
        );

        params.push(term, term, term, term);
      }

      const sortOptions = {
        recent: "r.created_at DESC",
        highest: "r.rating DESC, r.created_at DESC",
        lowest: "r.rating ASC, r.created_at DESC",
        helpful: "r.helpful_count DESC, r.created_at DESC"
      };

      const sortKey = String(req.query.sort || "recent");

      const orderBy = Object.hasOwn(sortOptions, sortKey)
        ? sortOptions[sortKey]
        : sortOptions.recent;

      const requestedPage = Number(req.query.page || 1);
      const requestedLimit = Number(req.query.limit || 50);

      const page =
        Number.isSafeInteger(requestedPage) &&
        requestedPage > 0
          ? Math.min(requestedPage, 1000000)
          : 1;

      const limit =
        Number.isInteger(requestedLimit) &&
        requestedLimit > 0
          ? Math.min(requestedLimit, 50)
          : 50;

      const offset = (page - 1) * limit;

      const [filteredCounts] = await db.execute(
        `SELECT COUNT(*) AS total
         FROM product_reviews r
         WHERE ${conditions.join(" AND ")}`,
         params
      );

      const filteredTotal = Number(filteredCounts[0].total);

      const viewerId = req.user?.role === "customer" ? req.user.id : null;

      const [rows] = await db.execute(
        `SELECT
           r.*,
           u.name AS author_name,
           EXISTS (
             SELECT 1 FROM review_helpful_votes v
             WHERE v.review_id = r.id AND v.user_id = ?
           ) AS viewer_has_voted
         FROM product_reviews r
         INNER JOIN users u ON r.user_id = u.id
         WHERE ${conditions.join(" AND ")}
         ORDER BY ${orderBy}, r.id DESC
         LIMIT ${limit} OFFSET ${offset}`,
         [viewerId, ...params]
      );

      const reviews = rows.map((row) => ({
        id: row.id,
        authorName: row.author_name,
        productId: row.product_id,
        productName: row.product_name,
        sportSlug: row.sport_slug,
        sportName: row.sport_name,
        rating: Number(row.rating),
        title: row.title,
        comment: row.comment,
        fitFeedback: row.fit_feedback,
        verifiedPurchase: Boolean(row.verified_purchase),
        status: row.status,
        helpfulCount: Number(row.helpful_count),
        photos: [],
        isOwner: viewerId !== null && Number(row.user_id) === Number(viewerId),
        viewerHasVoted: Boolean(row.viewer_has_voted),
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }));

      res.set("Cache-Control", "no-store");

      return res.json({
        reviews,
        pagination: {
          page,
          limit,
          total: filteredTotal,
          totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
          hasNextPage: page * limit < filteredTotal,
          hasPreviousPage: page > 1
        },
        summary: {
          averageRating: Number(
            Number(stats.averageRating || 0).toFixed(2)
          ),
          totalCount: Number(stats.totalCount || 0),
          verifiedCount: Number(stats.verifiedCount || 0),
          breakdown: {
            5: Number(stats.star5 || 0),
            4: Number(stats.star4 || 0),
            3: Number(stats.star3 || 0),
            2: Number(stats.star2 || 0),
            1: Number(stats.star1 || 0)
          }
        }
      });
    } catch (error) {
      console.error(
        "List reviews error:",
        error.code || "UNKNOWN"
      );

      return res.status(500).json({
        message: "Unable to load reviews."
      });
    }
  }

  app.get("/api/reviews", optionalAuth, listReviews);

  app.get(
    "/api/products/:productId/reviews",
    optionalAuth,
    listReviews
  );

  app.get(
    "/api/sports/:sportSlug/reviews",
    optionalAuth,
    listReviews
  );

  // GET LOGGED-IN CUSTOMER'S REVIEWS
  app.get(
    "/api/reviews/me",
    requireAuth,
    async (req, res) => {
      try {
        if (req.user.role !== "customer") {
          return res.status(403).json({
            message: "Customer access required."
          });
        }

        const conditions = ["r.user_id = ?"];
        const params = [req.user.id];

        const productId = req.query.productId;

        if (productId !== undefined) {
          if (
            typeof productId !== "string" ||
            !productId.trim() ||
            productId.length > 150
          ) {
            return res.status(400).json({
              message: "Invalid product ID."
            });
          }

          conditions.push("r.product_id = ?");
          params.push(productId);
        }

        const [rows] = await db.execute(
          `SELECT
             r.*,
             u.name AS author_name
           FROM product_reviews r
           INNER JOIN users u ON r.user_id = u.id
           WHERE ${conditions.join(" AND ")}
           ORDER BY r.created_at DESC, r.id DESC
           LIMIT 100`,
          params
        );

        const reviews = rows.map((row) => ({
          id: row.id,
          authorName: row.author_name,
          productId: row.product_id,
          productName: row.product_name,
          sportSlug: row.sport_slug,
          sportName: row.sport_name,
          rating: Number(row.rating),
          title: row.title,
          comment: row.comment,
          fitFeedback: row.fit_feedback,
          verifiedPurchase: Boolean(row.verified_purchase),
          status: row.status,
          helpfulCount: Number(row.helpful_count),
          reportCount: Number(row.report_count),
          photos: [],
          isOwner: true,
          viewerHasVoted: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }));

        res.set("Cache-Control", "no-store");

        return res.json({ reviews });

      } catch (error) {
        console.error(
          "My reviews error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to load your reviews."
        });
      }
    }
  );

  // CREATE CUSTOMER REVIEW
  app.post(
    "/api/reviews",
    requireAuth,
    reviewLimiter,
    async (req, res) => {
      try {
        if (req.user.role !== "customer") {
          return res.status(403).json({
            message: "Only customers can submit product reviews."
          });
        }

        const validationError = validateReview(req.body);

        if (validationError) {
          return res.status(400).json({
            message: validationError
          });
        }

        const {
          productId,
          rating,
          title,
          comment,
          fitFeedback
        } = req.body;

        const product = await getReviewProduct(
          db,
          productId
        );

        if (!product) {
          return res.status(404).json({
            message: "Product is unavailable."
          });
        }

        const verifiedPurchase = await hasVerifiedPurchase(
          db,
          req.user.id,
          product.id
        );

        const reviewId = crypto.randomUUID();

        await db.execute(
          `INSERT INTO product_reviews (
            id,
            user_id,
            product_id,
            product_name,
            sport_slug,
            sport_name,
            rating,
            title,
            comment,
            fit_feedback,
            verified_purchase,
            status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
          [
            reviewId,
            req.user.id,
            product.id,
            product.name,
            product.sportSlug,
            product.sportName,
            rating,
            title.trim(),
            comment.trim(),
            fitFeedback || null,
            verifiedPurchase
          ]
        );

        return res.status(201).json({
          message: "Review submitted for moderation.",
          review: {
            id: reviewId,
            productId: product.id,
            productName: product.name,
            sportSlug: product.sportSlug,
            sportName: product.sportName,
            rating,
            title: title.trim(),
            comment: comment.trim(),
            fitFeedback: fitFeedback || null,
            verifiedPurchase,
            status: "pending",
            photos: [],
            helpfulCount: 0,
            reportCount: 0,
            isOwner: true
          }
        });
      } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            message: "You have already reviewed this product."
          });
        }

        console.error("Create review error:", error.code || "UNKNOWN");

        return res.status(500).json({
          message: "Unable to submit review."
        });
      }
    }
  );

  // UPDATE CUSTOMER REVIEW
  app.put(
    "/api/reviews/:reviewId",
    requireAuth,
    reviewLimiter,
    async (req, res) => {
      try {
        if (req.user.role !== "customer") {
          return res.status(403).json({
            message: "Customer access required."
          });
        }

        const reviewId = req.params.reviewId;

        const validationError = validateReview(req.body);

        if (validationError) {
          return res.status(400).json({
            message: validationError
          });
        }

        const [rows] = await db.execute(
          `SELECT id, product_id
           FROM product_reviews
           WHERE id = ? AND user_id = ?`,
          [reviewId, req.user.id]
        );

        if (!rows.length) {
          return res.status(404).json({
            message: "Review not found."
          });
        }

        const {
          productId,
          rating,
          title,
          comment,
          fitFeedback
        } = req.body;

        if (productId !== rows[0].product_id) {
          return res.status(400).json({
            message: "Review product cannot be changed."
          });
        }

        const verifiedPurchase =
          await hasVerifiedPurchase(
            db,
            req.user.id,
            productId
          );

        const [result] = await db.execute(
          `UPDATE product_reviews
           SET rating = ?,
               title = ?,
               comment = ?,
               fit_feedback = ?,
               verified_purchase = ?,
               status = 'pending'
           WHERE id = ? AND user_id = ?`,
          [
            rating,
            title.trim(),
            comment.trim(),
            fitFeedback || null,
            verifiedPurchase,
            reviewId,
            req.user.id
          ]
        );

        if (!result.affectedRows) {
          return res.status(404).json({
            message: "Review not found."
          });
        }

        return res.json({
          message: "Review updated and submitted for moderation.",
          review: {
            id: reviewId,
            productId,
            rating,
            title: title.trim(),
            comment: comment.trim(),
            fitFeedback: fitFeedback || null,
            verifiedPurchase,
            status: "pending",
            photos: [],
            isOwner: true
          }
        });
      } catch (error) {
        console.error(
          "Update review error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to update review."
        });
      }
    }
  );

  // DELETE CUSTOMER REVIEW
  app.delete(
    "/api/reviews/:reviewId",
    requireAuth,
    reviewLimiter,
    async (req, res) => {
      try {
        if (req.user.role !== "customer") {
          return res.status(403).json({
            message: "Customer access required."
          });
        }

        const reviewId = req.params.reviewId;

        const [result] = await db.execute(
          `DELETE FROM product_reviews
           WHERE id = ? AND user_id = ?`,
          [reviewId, req.user.id]
        );

        if (!result.affectedRows) {
          return res.status(404).json({
            message: "Review not found."
          });
        }

        return res.json({
          message: "Review deleted successfully."
        });
      } catch (error) {
        console.error(
          "Delete review error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to delete review."
        });
      }
    }
  );

  // TOGGLE HELPFUL VOTE
  app.post(
    "/api/reviews/:reviewId/helpful",
    requireAuth,
    reviewLimiter,
    async (req, res) => {
      let connection;

      try {
        if (req.user.role !== "customer") {
          return res.status(403).json({
            message: "Customer access required."
          });
        }

        const reviewId = req.params.reviewId;
        const userId = req.user.id;

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [reviews] = await connection.execute(
          `SELECT id, user_id
           FROM product_reviews
           WHERE id = ? AND status = 'approved'
           FOR UPDATE`,
          [reviewId]
        );

        if (!reviews.length) {
          await connection.rollback();

          return res.status(404).json({
            message: "Review not found."
          });
        }

        if (Number(reviews[0].user_id) === Number(userId)) {
          await connection.rollback();

          return res.status(400).json({
            message: "You cannot vote on your own review."
          });
        }

        const [votes] = await connection.execute(
          `SELECT review_id
           FROM review_helpful_votes
           WHERE review_id = ? AND user_id = ?`,
          [reviewId, userId]
        );

        let viewerHasVoted;

        if (votes.length) {
          await connection.execute(
            `DELETE FROM review_helpful_votes
             WHERE review_id = ? AND user_id = ?`,
            [reviewId, userId]
          );

          viewerHasVoted = false;
        } else {
          await connection.execute(
            `INSERT INTO review_helpful_votes (
               review_id, user_id
             ) VALUES (?, ?)`,
            [reviewId, userId]
          );

          viewerHasVoted = true;
        }

        const [counts] = await connection.execute(
          `SELECT COUNT(*) AS total
           FROM review_helpful_votes
           WHERE review_id = ?`,
          [reviewId]
        );

        const helpfulCount = Number(counts[0].total);

        await connection.execute(
          `UPDATE product_reviews
           SET helpful_count = ?
           WHERE id = ?`,
          [helpfulCount, reviewId]
        );

        await connection.commit();

        return res.json({
          helpfulCount,
          viewerHasVoted
        });

      } catch (error) {
        if (connection) {
          await connection.rollback().catch(() => {});
        }

        console.error(
          "Helpful vote error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to update helpful vote."
        });

      } finally {
        if (connection) connection.release();
      }
    }
  );

  // REPORT CUSTOMER REVIEW
  app.post(
    "/api/reviews/:reviewId/report",
    requireAuth,
    reviewLimiter,
    async (req, res) => {
      let connection;

      try {
        if (req.user.role !== "customer") {
          return res.status(403).json({
            message: "Customer access required."
          });
        }

        const reviewId = req.params.reviewId;
        const userId = req.user.id;
        const { reason } = req.body || {};

        if (
          typeof reason !== "string" ||
          !reason.trim() ||
          reason.trim().length > 200
        ) {
          return res.status(400).json({
            message: "Provide a valid report reason."
          });
        }

        const allowedReasons = new Set([
          "spam",
          "inappropriate",
          "fake",
          "image"
        ]);

        const category = reason
          .split(":")[0]
          .trim()
          .toLowerCase();

        if (!allowedReasons.has(category)) {
          return res.status(400).json({
            message: "Invalid report category."
          });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [reviews] = await connection.execute(
          `SELECT id, user_id
           FROM product_reviews
           WHERE id = ? AND status = 'approved'
           FOR UPDATE`,
          [reviewId]
        );

        if (!reviews.length) {
          await connection.rollback();

          return res.status(404).json({
            message: "Review not found."
          });
        }

        if (Number(reviews[0].user_id) === Number(userId)) {
          await connection.rollback();

          return res.status(400).json({
            message: "You cannot report your own review."
          });
        }

        await connection.execute(
          `INSERT INTO review_reports (
             id,
             review_id,
             reporter_user_id,
             reason
           ) VALUES (?, ?, ?, ?)`,
          [
            crypto.randomUUID(),
            reviewId,
            userId,
            reason.trim()
          ]
        );

        const [counts] = await connection.execute(
          `SELECT COUNT(*) AS total
           FROM review_reports
           WHERE review_id = ?`,
          [reviewId]
        );

        await connection.execute(
          `UPDATE product_reviews
           SET report_count = ?
           WHERE id = ?`,
          [Number(counts[0].total), reviewId]
        );

        await connection.commit();

        return res.status(201).json({
          message: "Review reported for admin moderation."
        });

      } catch (error) {
        if (connection) {
          await connection.rollback().catch(() => {});
        }

        if (error.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            message: "You have already reported this review."
          });
        }

        console.error(
          "Report review error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to report review."
        });

      } finally {
        if (connection) connection.release();
      }
    }
  );

  // ADMIN REVIEW LISTING
  app.get(
    "/api/admin/reviews",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const conditions = ["1 = 1"];
        const params = [];

        const allowedStatuses = [
          "approved",
          "pending",
          "hidden",
          "rejected"
        ];

        if (allowedStatuses.includes(req.query.status)) {
          conditions.push("r.status = ?");
          params.push(req.query.status);
        }

        if (
          typeof req.query.sportSlug === "string" &&
          req.query.sportSlug &&
          req.query.sportSlug !== "all"
        ) {
          conditions.push("r.sport_slug = ?");
          params.push(req.query.sportSlug);
        }

        const search = String(req.query.q || "")
          .trim()
          .slice(0, 100);

        if (search) {
          const term = `%${search}%`;

          conditions.push(
            `(u.name LIKE ?
              OR r.product_name LIKE ?
              OR r.title LIKE ?
              OR r.comment LIKE ?)`
          );

          params.push(term, term, term, term);
        }

        if (req.query.reportedOnly === "true") {
          conditions.push("r.report_count > 0");
        }

        const [rows] = await db.execute(
          `SELECT r.*, u.name AS author_name
           FROM product_reviews r
           INNER JOIN users u ON r.user_id = u.id
           WHERE ${conditions.join(" AND ")}
           ORDER BY r.created_at DESC, r.id DESC
           LIMIT 50`,
          params
        );

        const reviews = rows.map((row) => ({
          id: row.id,
          authorName: row.author_name,
          productId: row.product_id,
          productName: row.product_name,
          sportSlug: row.sport_slug,
          sportName: row.sport_name,
          rating: Number(row.rating),
          title: row.title,
          comment: row.comment,
          fitFeedback: row.fit_feedback,
          verifiedPurchase: Boolean(row.verified_purchase),
          status: row.status,
          helpfulCount: Number(row.helpful_count),
          reportCount: Number(row.report_count),
          photos: [],
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }));

        const [countRows] = await db.execute(
          `SELECT
             COUNT(*) AS total,
             SUM(status = 'approved') AS approved,
             SUM(status = 'pending') AS pending,
             SUM(status = 'hidden') AS hidden,
             SUM(status = 'rejected') AS rejected,
             SUM(report_count > 0) AS flagged
           FROM product_reviews`
        );

        const counts = Object.fromEntries(
          Object.entries(countRows[0]).map(
            ([key, value]) => [key, Number(value || 0)]
          )
        );

        const [logs] = await db.execute(
          `SELECT
             l.id,
             l.review_id AS reviewId,
             u.name AS adminName,
             l.previous_status AS previousStatus,
             l.new_status AS newStatus,
             l.note,
             l.created_at AS createdAt
           FROM review_moderation_logs l
           LEFT JOIN users u ON l.admin_user_id = u.id
           ORDER BY l.created_at DESC, l.id DESC
           LIMIT 30`
        );

        res.set("Cache-Control", "no-store");

        return res.json({
          reviews,
          counts,
          moderationLogs: logs
        });

      } catch (error) {
        console.error(
          "Admin reviews error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to load admin reviews."
        });
      }
    }
  );

  // ADMIN REVIEW MODERATION
  app.patch(
    "/api/admin/reviews/:reviewId/status",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      let connection;

      try {
        const reviewId = req.params.reviewId;
        const { status, note = "" } = req.body || {};

        const allowedStatuses = [
          "approved",
          "pending",
          "hidden",
          "rejected"
        ];

        if (!allowedStatuses.includes(status)) {
          return res.status(400).json({
            message: "Invalid moderation status."
          });
        }

        if (
          typeof note !== "string" ||
          note.trim().length > 255
        ) {
          return res.status(400).json({
            message: "Moderation note must not exceed 255 characters."
          });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.execute(
          `SELECT id, status
           FROM product_reviews
           WHERE id = ?
           FOR UPDATE`,
          [reviewId]
        );

        if (!rows.length) {
          await connection.rollback();

          return res.status(404).json({
            message: "Review not found."
          });
        }

        const previousStatus = rows[0].status;

        if (previousStatus === status) {
          await connection.rollback();

          return res.json({
            message: "Review already has this status.",
            review: { id: reviewId, status }
          });
        }

        await connection.execute(
          `UPDATE product_reviews
           SET status = ?
           WHERE id = ?`,
          [status, reviewId]
        );

        await connection.execute(
          `INSERT INTO review_moderation_logs (
             id,
             review_id,
             admin_user_id,
             previous_status,
             new_status,
             note
           ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            crypto.randomUUID(),
            reviewId,
            req.user.id,
            previousStatus,
            status,
            note.trim() || null
          ]
        );

        await connection.commit();

        return res.json({
          message: "Review status updated successfully.",
          review: {
            id: reviewId,
            status
          }
        });

      } catch (error) {
        if (connection) {
          await connection.rollback().catch(() => {});
        }

        console.error(
          "Moderation error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to moderate review."
        });

      } finally {
        if (connection) connection.release();
      }
    }
  );

  // ADMIN PERMANENT REVIEW DELETION
  app.delete(
    "/api/admin/reviews/:reviewId",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      let connection;

      try {
        const reviewId = req.params.reviewId;

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.execute(
          `SELECT id, status
           FROM product_reviews
           WHERE id = ?
           FOR UPDATE`,
          [reviewId]
        );

        if (!rows.length) {
          await connection.rollback();

          return res.status(404).json({
            message: "Review not found."
          });
        }

        await connection.execute(
          `INSERT INTO review_moderation_logs (
             id,
             review_id,
             admin_user_id,
             previous_status,
             new_status,
             note
           ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            crypto.randomUUID(),
            reviewId,
            req.user.id,
            rows[0].status,
            "deleted",
            "Review permanently deleted by admin."
          ]
        );

        await connection.execute(
          `DELETE FROM product_reviews
           WHERE id = ?`,
          [reviewId]
        );

        await connection.commit();

        return res.json({
          message: "Review permanently deleted."
        });

      } catch (error) {
        if (connection) {
          await connection.rollback().catch(() => {});
        }

        console.error(
          "Admin review deletion error:",
          error.code || "UNKNOWN"
        );

        return res.status(500).json({
          message: "Unable to delete review."
        });

      } finally {
        if (connection) connection.release();
      }
    }
  );

}

module.exports = { registerReviewRoutes };
