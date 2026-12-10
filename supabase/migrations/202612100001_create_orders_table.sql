-- ============================================================================
-- Nurdan Damla — Orders Table Migration (PostgreSQL / Supabase)
-- ============================================================================
-- Features:
--   • UUID primary key & atomic sequential order_number (ND-0001, ND-0002, ...)
--   • Strict column check constraints (status, email status, HH:mm time format)
--   • Database-level double-booking protection via partial unique index
--   • Strict Row Level Security (RLS): zero public/anon read or write access
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Atomic sequence for human-readable unique order numbers (ND-0001, ND-0002, ...)
CREATE SEQUENCE IF NOT EXISTS public.orders_order_number_seq
  START WITH 1
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE DEFAULT (
    'ND-' || lpad(nextval('public.orders_order_number_seq')::text, 4, '0')
  ),
  customer_name text NOT NULL CHECK (char_length(btrim(customer_name)) BETWEEN 2 AND 80),
  book_id text NOT NULL CHECK (char_length(btrim(book_id)) BETWEEN 1 AND 64),
  book_name text NOT NULL CHECK (char_length(btrim(book_name)) BETWEEN 1 AND 120),
  pickup_date date NOT NULL,
  pickup_time text NOT NULL CHECK (pickup_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  timezone text NOT NULL DEFAULT 'Asia/Tashkent',
  pickup_location text NOT NULL CHECK (char_length(btrim(pickup_location)) BETWEEN 2 AND 240),
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'completed', 'cancelled')
  ),
  email_notification_status text NOT NULL DEFAULT 'pending' CHECK (
    email_notification_status IN ('pending', 'sent', 'failed')
  ),
  email_last_error text,
  email_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Link sequence ownership cleanly to orders.order_number
ALTER SEQUENCE public.orders_order_number_seq OWNED BY public.orders.order_number;

-- Database-level protection against booking the same date + time slot twice
-- Cancelled or completed orders automatically release the slot.
CREATE UNIQUE INDEX IF NOT EXISTS orders_unique_active_slot_idx
  ON public.orders (pickup_date, pickup_time)
  WHERE status IN ('pending', 'confirmed');

-- Query performance indexes
CREATE INDEX IF NOT EXISTS orders_pickup_date_status_idx
  ON public.orders (pickup_date, status);

CREATE INDEX IF NOT EXISTS orders_created_at_desc_idx
  ON public.orders (created_at DESC);

CREATE INDEX IF NOT EXISTS orders_email_status_idx
  ON public.orders (email_notification_status)
  WHERE email_notification_status <> 'sent';

-- Automatically maintain updated_at on every row update
CREATE OR REPLACE FUNCTION public.set_orders_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_orders_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Public / anon / authenticated client roles have ZERO direct access.
-- All reads & writes go exclusively through Nuxt 4 server routes using
-- the server-only Supabase secret key (service_role).
-- ============================================================================
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.orders FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.orders_order_number_seq FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.orders TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.orders_order_number_seq TO service_role;
