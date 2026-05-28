-- Seed data for Farm Inventory

-- Categories
INSERT INTO categories (name, description, icon) VALUES
  ('Seeds & Crops', 'Planting seeds and harvested crops', '🌱'),
  ('Livestock', 'Animals and livestock on the farm', '🐄'),
  ('Equipment', 'Farm machinery and tools', '🚜'),
  ('Feed & Supplements', 'Animal feed, fertilizers, supplements', '🌾'),
  ('Chemicals & Pesticides', 'Herbicides, pesticides, fungicides', '🧪'),
  ('Produce', 'Ready-to-sell farm produce', '🥦'),
  ('Infrastructure', 'Fencing, irrigation, structures', '🏗️')
ON CONFLICT (name) DO NOTHING;

-- Locations
INSERT INTO locations (name, description, type) VALUES
  ('North Field', '50-acre grain field on the north side', 'field'),
  ('South Pasture', 'Grazing pasture for cattle, 80 acres', 'field'),
  ('Main Barn', 'Primary livestock housing and hay storage', 'barn'),
  ('Equipment Shed', 'Storage for tractors and machinery', 'barn'),
  ('Cold Storage A', 'Refrigerated storage for produce', 'storage'),
  ('Greenhouse 1', 'Seedling and vegetable greenhouse', 'greenhouse'),
  ('Chemical Store', 'Locked storage for pesticides and chemicals', 'storage')
ON CONFLICT (name) DO NOTHING;

-- Suppliers
INSERT INTO suppliers (name, contact_email, contact_phone, address) VALUES
  ('AgriSeed Co.', 'orders@agriseed.com', '+1-800-247-3330', '123 Farm Rd, Iowa City, IA'),
  ('FeedRight Ltd.', 'sales@feedright.com', '+1-800-333-4455', '45 Mill Lane, Omaha, NE'),
  ('Machinery World', 'parts@machineryworld.com', '+1-800-555-9900', '789 Industrial Blvd, Tulsa, OK'),
  ('GreenSprout Supplies', 'info@greensprout.com', '+1-800-111-2233', '22 Nursery Way, Denver, CO'),
  ('SafeChem Inc.', 'orders@safechem.com', '+1-800-777-8811', '5 Chemical Park, Houston, TX')
ON CONFLICT DO NOTHING;

-- Items
INSERT INTO items (name, description, quantity, unit, unit_price, category_id, location_id, supplier_id, reorder_threshold, notes) VALUES
  ('Corn Seed (Pioneer P1197)', 'High-yield hybrid corn seed', 500, 'lbs', 4.50,
    (SELECT id FROM categories WHERE name='Seeds & Crops'),
    (SELECT id FROM locations WHERE name='Cold Storage A'),
    (SELECT id FROM suppliers WHERE name='AgriSeed Co.'),
    100, 'Plant May-June, 30" row spacing'),

  ('Wheat Seed (WB4458)', 'Winter wheat variety', 800, 'lbs', 2.80,
    (SELECT id FROM categories WHERE name='Seeds & Crops'),
    (SELECT id FROM locations WHERE name='Cold Storage A'),
    (SELECT id FROM suppliers WHERE name='AgriSeed Co.'),
    150, 'Plant September-October'),

  ('Holstein Dairy Cows', 'Mature dairy cows, vaccinated', 24, 'head', 1800.00,
    (SELECT id FROM categories WHERE name='Livestock'),
    (SELECT id FROM locations WHERE name='South Pasture'),
    NULL, 5, 'Monthly vet check required'),

  ('Suffolk Sheep', 'Breeding flock', 45, 'head', 350.00,
    (SELECT id FROM categories WHERE name='Livestock'),
    (SELECT id FROM locations WHERE name='South Pasture'),
    NULL, 10, 'Shearing scheduled for spring'),

  ('John Deere 6110M Tractor', '110hp utility tractor, 2019', 1, 'unit', 95000.00,
    (SELECT id FROM categories WHERE name='Equipment'),
    (SELECT id FROM locations WHERE name='Equipment Shed'),
    (SELECT id FROM suppliers WHERE name='Machinery World'),
    1, 'Last service: March 2025'),

  ('Irrigation Sprinkler System', 'Center pivot irrigation, 1/4 mile span', 2, 'units', 45000.00,
    (SELECT id FROM categories WHERE name='Infrastructure'),
    (SELECT id FROM locations WHERE name='North Field'),
    (SELECT id FROM suppliers WHERE name='Machinery World'),
    1, NULL),

  ('Cattle Feed (Hay Bales)', 'Round bales, mixed grass hay', 120, 'bales', 55.00,
    (SELECT id FROM categories WHERE name='Feed & Supplements'),
    (SELECT id FROM locations WHERE name='Main Barn'),
    (SELECT id FROM suppliers WHERE name='FeedRight Ltd.'),
    30, 'Store dry, off ground'),

  ('Roundup Herbicide', 'Glyphosate 41% concentrate', 40, 'gallons', 28.00,
    (SELECT id FROM categories WHERE name='Chemicals & Pesticides'),
    (SELECT id FROM locations WHERE name='Chemical Store'),
    (SELECT id FROM suppliers WHERE name='SafeChem Inc.'),
    10, 'Keep locked. Restricted use pesticide.'),

  ('Sweet Corn (Harvest Ready)', 'This week''s harvest, ready for market', 200, 'dozen', 3.50,
    (SELECT id FROM categories WHERE name='Produce'),
    (SELECT id FROM locations WHERE name='Cold Storage A'),
    NULL, 0, 'Sell within 5 days'),

  ('Tomatoes (Roma)', 'Greenhouse-grown Roma tomatoes', 150, 'lbs', 1.20,
    (SELECT id FROM categories WHERE name='Produce'),
    (SELECT id FROM locations WHERE name='Greenhouse 1'),
    NULL, 0, NULL),

  ('NPK Fertilizer 10-10-10', 'Balanced granular fertilizer', 2000, 'lbs', 0.45,
    (SELECT id FROM categories WHERE name='Feed & Supplements'),
    (SELECT id FROM locations WHERE name='Chemical Store'),
    (SELECT id FROM suppliers WHERE name='SafeChem Inc.'),
    500, 'Apply pre-planting'),

  ('Hand Tools Set', 'Shovels, rakes, hoes — set of 20', 3, 'sets', 180.00,
    (SELECT id FROM categories WHERE name='Equipment'),
    (SELECT id FROM locations WHERE name='Main Barn'),
    (SELECT id FROM suppliers WHERE name='Machinery World'),
    1, NULL)
ON CONFLICT DO NOTHING;
