-- Grants the app user broader privileges so Prisma Migrate can create/drop
-- its shadow database (required for `prisma migrate dev`).
-- By default, MYSQL_USER only gets privileges scoped to MYSQL_DATABASE,
-- which is not enough for Prisma's shadow DB workflow.
GRANT ALL PRIVILEGES ON *.* TO 'app'@'%';
FLUSH PRIVILEGES;