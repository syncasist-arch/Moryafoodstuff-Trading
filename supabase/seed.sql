-- ============================================================================
-- MORYA FOODSTUFF TRADING LLC - FINALIZED 32-COMMODITY B2B EXPORT SEED
-- 100% Idempotent seed across 7 categories under "Dehydrated Products & Whole Spices".
-- Safely archives the 4 legacy slugs so quotation_items FK integrity is preserved
-- and strictly 32 active published products remain visible publicly, each wired to
-- its exact studio bowl photograph.
-- ============================================================================

-- 1. Archive legacy starter slugs without breaking any historical quotation_items FK links
UPDATE public.products
SET
  is_published = false,
  is_archived = true,
  archived_at = COALESCE(archived_at, now()),
  updated_at = now()
WHERE slug IN ('dry-whole-ginger', 'dry-ginger-slices', 'nutmeg', 'turmeric');

-- 2. Upsert all 32 finalized commodities across 7 exact categories
INSERT INTO public.products (
  id,
  name,
  slug,
  description,
  image_url,
  category,
  is_published,
  is_archived,
  archived_at,
  is_featured,
  sort_order,
  display_order
)
VALUES
  -- Category 1: Whole Dry Ginger
  (
    '22222222-2222-2222-2222-222222222201',
    'Whole Dry Ginger (Natural)',
    'whole-dry-ginger-natural',
    'Origin: India. Unbleached whole dry ginger curated for UAE B2B wholesale supply, food manufacturing, and spice re-export. Available in MT, kg, 25kg PP Bags, and export Cartons.',
    '/images/product-ginger.webp',
    'Whole Dry Ginger',
    true,
    false,
    NULL,
    true,
    1,
    1
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    'Whole Dry Ginger (Sulphur-Treated)',
    'whole-dry-ginger-sulphur-treated',
    'Origin: India. Sulphur-treated whole dry ginger supplied for commercial foodstuff wholesalers and industrial spice processors in the UAE. Export packing: 25kg PP Bags, Cartons, MT.',
    '/images/product-ginger.webp',
    'Whole Dry Ginger',
    true,
    false,
    NULL,
    false,
    2,
    2
  ),

  -- Category 2: Dehydrated Ginger Slices & Flakes
  (
    '22222222-2222-2222-2222-222222222203',
    'Dehydrated Ginger Flakes (Natural, Hand-Cut)',
    'dehydrated-ginger-flakes-natural-hand-cut',
    'Origin: India. Natural hand-cut dehydrated ginger flakes graded for commercial foodservice, blending, and wholesale UAE trade. Available in 25kg PP Bags, Cartons, kg, and MT.',
    '/images/product-ginger-slices.webp',
    'Dehydrated Ginger Slices & Flakes',
    true,
    false,
    NULL,
    true,
    3,
    3
  ),
  (
    '22222222-2222-2222-2222-222222222204',
    'Dehydrated Ginger Flakes (Sulphur-Treated, Hand-Cut)',
    'dehydrated-ginger-flakes-sulphur-treated-hand-cut',
    'Origin: India. Sulphur-treated hand-cut dehydrated ginger flakes prepared for bulk wholesale buyers and seasoning houses across the UAE. Packing: 25kg PP Bags, Cartons, MT.',
    '/images/product-ginger-slices.webp',
    'Dehydrated Ginger Slices & Flakes',
    true,
    false,
    NULL,
    false,
    4,
    4
  ),
  (
    '22222222-2222-2222-2222-222222222205',
    'Dehydrated Ginger Flakes (Natural, Machine-Cut)',
    'dehydrated-ginger-flakes-natural-machine-cut',
    'Origin: India. Uniform machine-cut natural dehydrated ginger flakes engineered for commercial extraction, food processing, and wholesale UAE lots. Units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/product-ginger-slices.webp',
    'Dehydrated Ginger Slices & Flakes',
    true,
    false,
    NULL,
    false,
    5,
    5
  ),
  (
    '22222222-2222-2222-2222-222222222206',
    'Dehydrated Ginger Flakes (Sulphur-Treated, Machine-Cut)',
    'dehydrated-ginger-flakes-sulphur-treated-machine-cut',
    'Origin: India. Machine-cut sulphur-treated dehydrated ginger flakes for large-scale spice millers and commercial UAE importers. Trade units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/product-ginger-slices.webp',
    'Dehydrated Ginger Slices & Flakes',
    true,
    false,
    NULL,
    false,
    6,
    6
  ),
  (
    '22222222-2222-2222-2222-222222222207',
    'Ginger Powder',
    'ginger-powder',
    'Origin: India. Finely milled dehydrated ginger powder for industrial food manufacturing, HORECA supply, and UAE commercial trade. Packing: 25kg PP Bags, Cartons, kg, MT.',
    '/images/products/ginger-powder.webp',
    'Dehydrated Ginger Slices & Flakes',
    true,
    false,
    NULL,
    false,
    7,
    7
  ),

  -- Category 3: Dehydrated Onion Products
  (
    '22222222-2222-2222-2222-222222222208',
    'Red Onion Flakes',
    'red-onion-flakes',
    'Origin: India. Dehydrated red onion flakes supplied for UAE foodservice, ready-meal processing, and commercial spice blending. Export trade units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/red-onion-flakes.webp',
    'Dehydrated Onion Products',
    true,
    false,
    NULL,
    false,
    8,
    8
  ),
  (
    '22222222-2222-2222-2222-222222222209',
    'Red Onion Powder',
    'red-onion-powder',
    'Origin: India. Free-flowing dehydrated red onion powder for industrial seasoning formulations and bulk UAE wholesale supply. Packing: 25kg PP Bags, Cartons, kg, MT.',
    '/images/products/red-onion-powder.webp',
    'Dehydrated Onion Products',
    true,
    false,
    NULL,
    false,
    9,
    9
  ),
  (
    '22222222-2222-2222-2222-222222222210',
    'Pink Onion Flakes',
    'pink-onion-flakes',
    'Origin: India. Commercial dehydrated pink onion flakes graded for UAE wholesalers, catering distributors, and food processors. Available in MT, kg, 25kg PP Bags, and Cartons.',
    NULL,
    'Dehydrated Onion Products',
    true,
    false,
    NULL,
    false,
    10,
    10
  ),
  (
    '22222222-2222-2222-2222-222222222211',
    'Pink Onion Powder',
    'pink-onion-powder',
    'Origin: India. Dehydrated pink onion powder for B2B culinary manufacturing, spice mixes, and wholesale distribution across the UAE. Units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Dehydrated Onion Products',
    true,
    false,
    NULL,
    false,
    11,
    11
  ),

  -- Category 4: Dehydrated Tomato Products
  (
    '22222222-2222-2222-2222-222222222212',
    'Dehydrated Tomato Slices (Round Cut)',
    'dehydrated-tomato-slices-round-cut',
    'Origin: India. Round-cut dehydrated tomato slices curated for commercial food manufacturers, HORECA suppliers, and UAE importers. Trade units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Dehydrated Tomato Products',
    true,
    false,
    NULL,
    false,
    12,
    12
  ),
  (
    '22222222-2222-2222-2222-222222222213',
    'Dehydrated Tomato Flakes (Quarter Cut / 1/4 Cut)',
    'dehydrated-tomato-flakes-quarter-cut',
    'Origin: India. Quarter-cut (1/4 cut) dehydrated tomato flakes prepared for dry mixes, sauces, and bulk UAE foodstuff trading. Packing: 25kg PP Bags, Cartons, kg, MT.',
    '/images/products/tomato-flakes.webp',
    'Dehydrated Tomato Products',
    true,
    false,
    NULL,
    false,
    13,
    13
  ),

  -- Category 5: Dehydrated Garlic Products
  (
    '22222222-2222-2222-2222-222222222214',
    'Garlic Flakes',
    'garlic-flakes',
    'Origin: India. Dehydrated garlic flakes supplied in bulk export grades for UAE food processing, spice milling, and wholesale supply. Units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/garlic-flakes.webp',
    'Dehydrated Garlic Products',
    true,
    false,
    NULL,
    false,
    14,
    14
  ),
  (
    '22222222-2222-2222-2222-222222222215',
    'Garlic Powder',
    'garlic-powder',
    'Origin: India. Finely milled dehydrated garlic powder suited for seasoning blenders, HORECA buyers, and commercial UAE importers. Packing: 25kg PP Bags, Cartons, kg, MT.',
    '/images/products/garlic-powder.webp',
    'Dehydrated Garlic Products',
    true,
    false,
    NULL,
    false,
    15,
    15
  ),

  -- Category 6: Specialty Plant Powders
  (
    '22222222-2222-2222-2222-222222222216',
    'Neem Powder',
    'neem-powder',
    'Origin: India. Dehydrated neem leaf powder prepared for commercial trading and wholesale B2B requirements in the UAE market. Trade units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Specialty Plant Powders',
    true,
    false,
    NULL,
    false,
    16,
    16
  ),
  (
    '22222222-2222-2222-2222-222222222217',
    'Curry Leaves Powder',
    'curry-leaves-powder',
    'Origin: India. Aromatic dehydrated curry leaves powder supplied for spice processors, seasoning houses, and UAE wholesale importers. Units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Specialty Plant Powders',
    true,
    false,
    NULL,
    false,
    17,
    17
  ),

  -- Category 7: Whole Spices
  (
    '22222222-2222-2222-2222-222222222218',
    'Black Pepper (Whole)',
    'black-pepper-whole',
    'Origin: India. Machine-cleaned whole black peppercorns graded for UAE commercial spice importers, wholesalers, and grinders. Packing: 25kg PP Bags, Cartons, kg, MT.',
    NULL,
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    18,
    18
  ),
  (
    '22222222-2222-2222-2222-222222222219',
    'Red Chilli (Whole Dried)',
    'red-chilli-whole-dried',
    'Origin: India. Whole dried red chillies supplied for bulk UAE wholesale trade, spice extraction, and foodservice distribution. Trade units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/red-chilli.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    19,
    19
  ),
  (
    '22222222-2222-2222-2222-222222222220',
    'Cumin Seeds (Jeera)',
    'cumin-seeds-jeera',
    'Origin: India. Whole cumin seeds (Jeera) sorted for commercial spice importers, distributors, and culinary processors across the UAE. Units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/cumin-seeds.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    20,
    20
  ),
  (
    '22222222-2222-2222-2222-222222222221',
    'Mustard Seeds',
    'mustard-seeds',
    'Origin: India. Whole mustard seeds available in commercial wholesale lots for UAE foodstuff traders, oil pressers, and condiment makers. Units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/mustard-seeds.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    21,
    21
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'Bay Leaves (Tej Patta)',
    'bay-leaves-tej-patta',
    'Origin: India. Whole dried bay leaves (Tej Patta) packed in bulk export lots for UAE spice wholesalers and commercial kitchens. Packing: 25kg PP Bags, Cartons, kg, MT.',
    NULL,
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    22,
    22
  ),
  (
    '22222222-2222-2222-2222-222222222223',
    'Nutmeg (Whole Jaiphal)',
    'nutmeg-whole-jaiphal',
    'Origin: India. Whole nutmeg (Jaiphal) selected for commercial B2B spice trade, industrial grinding, and UAE wholesale distribution. Available in MT, kg, 25kg PP Bags, Cartons.',
    '/images/product-nutmeg.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    true,
    23,
    23
  ),
  (
    '22222222-2222-2222-2222-222222222224',
    'Coriander Seeds (Dhania)',
    'coriander-seeds-dhania',
    'Origin: India. Whole coriander seeds (Dhania) graded for UAE commercial spice blenders, importers, and wholesale traders. Trade units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    24,
    24
  ),
  (
    '22222222-2222-2222-2222-222222222225',
    'Fennel Seeds (Saunf)',
    'fennel-seeds-saunf',
    'Origin: India. Whole fennel seeds (Saunf) cleaned for commercial foodstuff wholesalers, spice packers, and UAE trade buyers. Units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    25,
    25
  ),
  (
    '22222222-2222-2222-2222-222222222226',
    'Fenugreek Seeds (Methi)',
    'fenugreek-seeds-methi',
    'Origin: India. Whole fenugreek seeds (Methi) offered in bulk commercial export grades for UAE importers and food manufacturers. Packing: 25kg PP Bags, Cartons, kg, MT.',
    '/images/products/fenugreek-seeds.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    26,
    26
  ),
  (
    '22222222-2222-2222-2222-222222222227',
    'Cloves (Whole Laung)',
    'cloves-whole-laung',
    'Origin: India. Whole dried cloves (Laung) curated for UAE B2B spice wholesalers, commercial kitchens, and blend manufacturers. Units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/cloves.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    27,
    27
  ),
  (
    '22222222-2222-2222-2222-222222222228',
    'Green Cardamom (Elaichi)',
    'green-cardamom-elaichi',
    'Origin: India. Whole green cardamom pods (Elaichi) graded for UAE specialty foodstuff importers, wholesalers, and HORECA trade. Packing: 25kg PP Bags, Cartons, kg, MT.',
    '/images/products/green-cardamom.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    28,
    28
  ),
  (
    '22222222-2222-2222-2222-222222222229',
    'Black Cardamom (Badi Elaichi)',
    'black-cardamom-badi-elaichi',
    'Origin: India. Whole black cardamom pods (Badi Elaichi) supplied for commercial masala blenders and bulk UAE spice distributors. Units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/products/black-cardamom.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    29,
    29
  ),
  (
    '22222222-2222-2222-2222-222222222230',
    'Cinnamon Sticks (Dalchini)',
    'cinnamon-sticks-dalchini',
    'Origin: India. Whole cinnamon sticks (Dalchini) prepared in commercial bulk lots for UAE spice importers, bakeries, and food processors. Units: MT, kg, 25kg PP Bags, Cartons.',
    NULL,
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    30,
    30
  ),
  (
    '22222222-2222-2222-2222-222222222231',
    'Turmeric Fingers (Whole Haldi)',
    'turmeric-fingers-whole-haldi',
    'Origin: India. Whole turmeric fingers (Haldi) supplied for UAE wholesale spice traders, industrial milling, and commercial distribution. Trade units: MT, kg, 25kg PP Bags, Cartons.',
    '/images/product-turmeric.webp',
    'Whole Spices',
    true,
    false,
    NULL,
    true,
    31,
    31
  ),
  (
    '22222222-2222-2222-2222-222222222232',
    'Star Anise (Chakra Phool)',
    'star-anise-chakra-phool',
    'Origin: India. Whole star anise pods (Chakra Phool) graded for commercial spice blends, food manufacturing, and UAE B2B trade. Packing: 25kg PP Bags, Cartons, kg, MT.',
    NULL,
    'Whole Spices',
    true,
    false,
    NULL,
    false,
    32,
    32
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = CASE
    WHEN public.products.image_url LIKE 'http%' THEN public.products.image_url
    ELSE EXCLUDED.image_url
  END,
  category = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  is_archived = EXCLUDED.is_archived,
  archived_at = EXCLUDED.archived_at,
  is_featured = EXCLUDED.is_featured,
  sort_order = EXCLUDED.sort_order,
  display_order = EXCLUDED.display_order,
  updated_at = now();
