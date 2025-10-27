CREATE TABLE IF NOT EXISTS tariffs (
  "boxPrice" numeric,
  "coefficient" integer,
  "date" date,
  "sku" bigint,
  PRIMARY KEY ("sku", "date")
);