-- ============================================================================
-- MORYA FOODSTUFF TRADING LLC - PRODUCT CATEGORIES & DISPLAY ORDER MIGRATION
-- Idempotent migration ensuring `category` and `display_order` exist and
-- remain synchronized with `sort_order` used by existing admin RPC functions.
-- ============================================================================

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS category VARCHAR(100) NOT NULL DEFAULT 'Whole Spices';

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;

-- Backfill display_order from existing sort_order where unset
UPDATE public.products
SET display_order = sort_order
WHERE display_order = 0 AND sort_order <> 0;

-- Keep sort_order and display_order synchronized cleanly
CREATE OR REPLACE FUNCTION public.sync_product_display_order()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.display_order = 0 AND NEW.sort_order <> 0 THEN
      NEW.display_order := NEW.sort_order;
    ELSIF NEW.sort_order = 0 AND NEW.display_order <> 0 THEN
      NEW.sort_order := NEW.display_order;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.sort_order IS DISTINCT FROM OLD.sort_order AND NEW.display_order = OLD.display_order THEN
      NEW.display_order := NEW.sort_order;
    ELSIF NEW.display_order IS DISTINCT FROM OLD.display_order AND NEW.sort_order = OLD.sort_order THEN
      NEW.sort_order := NEW.display_order;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_product_display_order ON public.products;
CREATE TRIGGER trg_sync_product_display_order
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_product_display_order();

CREATE INDEX IF NOT EXISTS idx_products_category_display_order
  ON public.products (category, display_order)
  WHERE is_published = true AND is_archived = false;
