-- =============================================================================
-- Morya Foodstuff Trading LLC - Seed Data
-- 4 Confirmed Active Commodities (Published for Wholesale Catalogue)
-- =============================================================================

INSERT INTO products (id, name, slug, description, category, is_published, is_featured, sort_order)
VALUES
    (
        '11111111-1111-1111-1111-111111111101',
        'Dry Whole Ginger',
        'dry-whole-ginger',
        'Commercial grade sun-dried natural whole ginger rhizomes. Clean sorted and prepared for international containerized shipping and UAE wholesale commercial supply.',
        'Spices & Foodstuff',
        true,
        true,
        1
    ),
    (
        '11111111-1111-1111-1111-111111111102',
        'Dry Ginger Slices',
        'dry-ginger-slices',
        'Uniformly sliced and dehydrated ginger pieces engineered for food processing, extraction, and commercial spice blending. Moisture-controlled packaging.',
        'Spices & Foodstuff',
        true,
        true,
        2
    ),
    (
        '11111111-1111-1111-1111-111111111103',
        'Nutmeg',
        'nutmeg',
        'Whole dried aromatic nutmeg seeds (Myristica fragrans) sorted by count and weight parameters. Export quality for bulk commercial food manufacturing.',
        'Spices & Foodstuff',
        true,
        true,
        3
    ),
    (
        '11111111-1111-1111-1111-111111111104',
        'Turmeric',
        'turmeric',
        'High-curcumin golden yellow dried whole turmeric fingers and milled commercial lots. Fully compliant with UAE import health and phytosanitary requirements.',
        'Spices & Foodstuff',
        true,
        true,
        4
    )
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    slug = EXCLUDED.slug,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    is_published = EXCLUDED.is_published,
    is_featured = EXCLUDED.is_featured,
    sort_order = EXCLUDED.sort_order;
