# Database Providers: PostgreSQL & MySQL

Nexora uses **PostgreSQL** as its primary production database and provides a **MySQL-compatible** Prisma schema (`apps/api/prisma/schema.mysql.prisma`) for environments requiring MySQL 8.0+.

## Provider-Specific Differences

1. **Case-Insensitive Search**:
   - PostgreSQL supports `mode: 'insensitive'` in Prisma `contains` filters.
   - MySQL uses column collation (`utf8mb4_unicode_ci` by default), so `mode: 'insensitive'` is not supported in Prisma's MySQL query builder. Our query helper checks `process.env.DB_PROVIDER === 'mysql'` and omits `mode: 'insensitive'` when running against MySQL.
2. **JSON Fields**:
   - PostgreSQL stores `Json` as `JSONB` (indexable).
   - MySQL 8.0 stores `Json` as native `JSON`.
3. **Decimal Precision**:
   - Both providers use `@db.Decimal(12, 2)` for currency and `@db.Decimal(5, 2)` / `@db.Decimal(6, 2)` for hours.

## Running Migrations

### PostgreSQL (Default)
```bash
npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma
```

### MySQL
```bash
npx prisma generate --schema=apps/api/prisma/schema.mysql.prisma
npx prisma db push --schema=apps/api/prisma/schema.mysql.prisma
```
