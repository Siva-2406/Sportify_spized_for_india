# DISEK Database Schema & Migrations

Run these SQL files **in exact order** on a fresh MySQL 8.0, TiDB Cloud, or Railway MySQL database.

> Note: On hosted databases (TiDB Cloud / Railway MySQL), select your target database first and skip `CREATE DATABASE` / `USE sportify_studio;` if the host gives you a different database name.

## Import Order (Fresh Database)

1. `schema.sql` — `users`, `orders` (includes Google OAuth + idempotency columns)
2. `chat_migration.sql` — `chat_conversations`, `chat_messages`
3. `migrations/001_catalog_products.sql` — `catalog_products`
4. `migrations/002_catalog_sports.sql` — `catalog_sports` (seeds all 15 sports)
5. `migrations/003_product_reviews.sql` — reviews, photos, votes, reports, moderation logs
6. `migrations/004_custom_designs.sql` — `custom_designs`, `design_review_logs`
7. `migrations/005_design_review_version.sql` — adds `review_version` to `custom_designs`
8. `migrations/006_app_settings.sql` — `app_settings` (chatbot toggle)
9. `migrations/007_chat_knowledge_tables.sql` — reconstructed 5 `chat_knowledge_*` tables
10. `migrations/008_chat_knowledge_seed.sql` — seeds default knowledge sources
11. `migrations/009_admin_notifications.sql` — `admin_notification_reads`, `admin_notification_preferences`
12. `migrations/010_order_tracking_and_language.sql` — `order_status_history`, `payments`, `users.preferred_language`, order tracking columns

After importing the schema, seed the 86-product catalogue safely (idempotent — preserves existing data):

```powershell
cd server
npm run seed
```

## Backup Before Any Change

```powershell
mysqldump -h YOUR_HOST -P 3306 -u YOUR_USER -p --single-transaction YOUR_DB_NAME > backup_YYYYMMDD.sql
```

## Archived Legacy Files

`archive/` contains superseded SQL files kept only for reference (`migration.sql`, `google_auth_migration.sql`, `007_chat_knowledge_legacy.sql`). **Do not run them** on a fresh database.
