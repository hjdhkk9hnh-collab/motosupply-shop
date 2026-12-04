-- MotoSupply schema. Idempotent: safe to run repeatedly.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS manufacturers (
  id serial PRIMARY KEY, slug text UNIQUE NOT NULL, name text NOT NULL,
  sort int NOT NULL DEFAULT 0, active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS models (
  id serial PRIMARY KEY,
  manufacturer_id int NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
  slug text NOT NULL, name text NOT NULL,
  segment text NOT NULL DEFAULT 'bike',          -- bike | scooter
  year_from int, year_to int,                    -- set the real range in the admin
  active boolean NOT NULL DEFAULT true,
  UNIQUE (manufacturer_id, slug)
);
CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY, slug text UNIQUE NOT NULL,
  name_he text NOT NULL, name_en text NOT NULL, name_ar text NOT NULL, sort int NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS suppliers (
  id serial PRIMARY KEY, name text NOT NULL, contact text, notes text
);
CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  sku text UNIQUE NOT NULL,                      -- internal stock code
  oem_number text NOT NULL,                      -- as printed on the part / catalog
  oem_norm text NOT NULL,                        -- normalized: upper-case, letters and digits only
  manufacturer_id int NOT NULL REFERENCES manufacturers(id),
  category_id int REFERENCES categories(id),
  condition text NOT NULL DEFAULT 'oem' CHECK (condition IN ('oem','aftermarket')),
  name_he text NOT NULL, name_en text, name_ar text,
  description_he text, description_en text, description_ar text,
  price numeric(10,2) NOT NULL DEFAULT 0,        -- customer price, VAT included
  old_price numeric(10,2),
  cost numeric(10,2),                            -- purchase cost, excl. VAT
  supplier_id int REFERENCES suppliers(id),
  stock int NOT NULL DEFAULT 0,
  delivery_days_min int NOT NULL DEFAULT 2, delivery_days_max int NOT NULL DEFAULT 5,
  image_url text,
  kit boolean NOT NULL DEFAULT false, featured boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true,
  search_text text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS products_oem_uq ON products (manufacturer_id, oem_norm, condition);
CREATE INDEX IF NOT EXISTS products_cat_idx ON products (category_id) WHERE active;
CREATE INDEX IF NOT EXISTS products_oem_trgm ON products USING gin (oem_norm gin_trgm_ops);
CREATE INDEX IF NOT EXISTS products_search_trgm ON products USING gin (search_text gin_trgm_ops);

CREATE TABLE IF NOT EXISTS fitments (
  id serial PRIMARY KEY,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  model_id int NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  year_from int, year_to int,                    -- NULL = all years of the model
  UNIQUE (product_id, model_id)
);
CREATE INDEX IF NOT EXISTS fitments_model_idx ON fitments (model_id);

CREATE TABLE IF NOT EXISTS coupons (
  code text PRIMARY KEY, kind text NOT NULL CHECK (kind IN ('percent','fixed')),
  value numeric(10,2) NOT NULL, min_total numeric(10,2) NOT NULL DEFAULT 0,
  max_uses int, uses int NOT NULL DEFAULT 0, expires_at date, active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS orders (
  id serial PRIMARY KEY, no text UNIQUE NOT NULL, status text NOT NULL DEFAULT 'new',
  customer_name text NOT NULL, phone text NOT NULL, email text,
  delivery text NOT NULL, city text, street text, notes text,
  payment_method text NOT NULL DEFAULT 'cod',
  subtotal numeric(10,2) NOT NULL, discount numeric(10,2) NOT NULL DEFAULT 0,
  shipping numeric(10,2) NOT NULL DEFAULT 0, total numeric(10,2) NOT NULL,
  coupon_code text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);
CREATE TABLE IF NOT EXISTS order_items (
  id serial PRIMARY KEY, order_id int NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id int REFERENCES products(id) ON DELETE SET NULL,
  sku text NOT NULL, oem_number text NOT NULL, name text NOT NULL,
  qty int NOT NULL CHECK (qty > 0), unit_price numeric(10,2) NOT NULL, unit_cost numeric(10,2)
);
CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL);

-- ---- v2: images, kits, colors ----
ALTER TABLE products ADD COLUMN IF NOT EXISTS color text;
CREATE TABLE IF NOT EXISTS images (
  id serial PRIMARY KEY,
  owner text NOT NULL CHECK (owner IN ('product','kit','banner')),
  owner_id int NOT NULL DEFAULT 0,
  pos int NOT NULL DEFAULT 0,
  mime text NOT NULL, data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS images_owner_idx ON images (owner, owner_id, pos);
CREATE TABLE IF NOT EXISTS kits (
  id serial PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('maintenance','plastic')),
  manufacturer_id int NOT NULL REFERENCES manufacturers(id),
  model_id int REFERENCES models(id) ON DELETE SET NULL,
  year_from int, year_to int, color text,
  name_he text NOT NULL, name_en text, name_ar text,
  description_he text, description_en text, description_ar text,
  price numeric(10,2) NOT NULL, old_price numeric(10,2),
  featured boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS kit_items (
  kit_id int NOT NULL REFERENCES kits(id) ON DELETE CASCADE,
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  qty int NOT NULL DEFAULT 1 CHECK (qty > 0),
  PRIMARY KEY (kit_id, product_id)
);
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS kit_id int;

-- ---- v2: interactive 3D viewer (assets are uploaded by the owner; none are bundled) ----
CREATE TABLE IF NOT EXISTS models3d (
  id serial PRIMARY KEY,
  model_id int NOT NULL UNIQUE REFERENCES models(id) ON DELETE CASCADE,
  glb_url text,                       -- hosted .glb URL (any CDN / Vercel Blob), or leave empty and upload a small file
  glb_data bytea,                     -- small uploaded .glb (serverless request limit ~4.5MB)
  license text NOT NULL,              -- required: who made it and under which license (shown as a credit)
  generation text,                    -- e.g. the model years this asset represents
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS model3d_hotspots (
  id serial PRIMARY KEY,
  model3d_id int NOT NULL REFERENCES models3d(id) ON DELETE CASCADE,
  label_he text NOT NULL, label_en text, label_ar text,
  category_slug text REFERENCES categories(slug) ON UPDATE CASCADE ON DELETE SET NULL,
  position text NOT NULL, normal text NOT NULL DEFAULT '0 1 0'
);
CREATE TABLE IF NOT EXISTS model3d_colors (
  id serial PRIMARY KEY,
  model3d_id int NOT NULL REFERENCES models3d(id) ON DELETE CASCADE,
  label_he text NOT NULL, label_en text, label_ar text,
  hex text NOT NULL, material text NOT NULL         -- material name inside the .glb that gets recolored
);
