
CREATE TABLE public.restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  description TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  currency TEXT NOT NULL DEFAULT 'USD',
  opening_hours TEXT,
  is_open BOOLEAN NOT NULL DEFAULT true,
  whatsapp_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.restaurants TO anon, authenticated;
GRANT ALL ON public.restaurants TO service_role;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Restaurants are publicly viewable" ON public.restaurants FOR SELECT USING (true);

CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are publicly viewable" ON public.categories FOR SELECT USING (true);
CREATE INDEX ON public.categories(restaurant_id, display_order);

CREATE TABLE public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  description TEXT,
  ingredients TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_price NUMERIC(10,2),
  image_url TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  spicy_level INT NOT NULL DEFAULT 0 CHECK (spicy_level BETWEEN 0 AND 5),
  prep_time_minutes INT,
  calories INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.menu_items TO anon, authenticated;
GRANT ALL ON public.menu_items TO service_role;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Menu items are publicly viewable" ON public.menu_items FOR SELECT USING (true);
CREATE INDEX ON public.menu_items(restaurant_id, category_id);
CREATE INDEX ON public.menu_items(restaurant_id, is_featured);

INSERT INTO public.restaurants (id, business_name, tagline, description, phone, email, address, currency, opening_hours, is_open, whatsapp_number)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Skyline Hotel & Restaurant',
  'Elevated dining, served fresh.',
  'A modern hotel restaurant blending classic comfort food with contemporary flair. Locally sourced, chef crafted.',
  '+1 (555) 010-2030',
  'hello@skylinehotel.com',
  '500 Skyline Avenue, Downtown',
  'USD',
  'Mon–Sun · 7:00 AM – 11:00 PM',
  true,
  '15550102030'
);

INSERT INTO public.categories (id, restaurant_id, name, display_order) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Breakfast', 1),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Burgers',   2),
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Pizza',     3),
  ('aaaaaaaa-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Drinks',    4),
  ('aaaaaaaa-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'Desserts',  5);

INSERT INTO public.menu_items (restaurant_id, category_id, item_name, description, ingredients, price, discount_price, image_url, is_featured, spicy_level, prep_time_minutes, calories) VALUES
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','Avocado Toast','Sourdough, smashed avocado, chili flakes, lemon.','Sourdough, avocado, lemon, chili flakes, sea salt',9.50,null,'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80',true,1,8,320),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','Classic Pancakes','Fluffy buttermilk pancakes with maple syrup.','Flour, buttermilk, eggs, butter, maple syrup',8.00,null,'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',false,0,12,520),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','Eggs Benedict','Poached eggs, ham, hollandaise on a toasted muffin.','Eggs, ham, English muffin, hollandaise',12.00,10.50,'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=800&q=80',true,0,15,610),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000001','Acai Bowl','Acai blend topped with granola, banana and berries.','Acai, banana, berries, granola, honey',10.00,null,'https://images.unsplash.com/photo-1490323914169-4ef723ada719?w=800&q=80',false,0,6,410),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000002','Skyline Classic Burger','Beef patty, cheddar, lettuce, tomato, house sauce.','Beef, cheddar, brioche, lettuce, tomato, pickles',13.50,null,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',true,1,14,720),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000002','Smoky BBQ Burger','Bacon, smoked cheddar, crispy onions, BBQ glaze.','Beef, bacon, smoked cheddar, BBQ sauce, onions',15.00,null,'https://images.unsplash.com/photo-1550317138-10000687a72b?w=800&q=80',false,2,16,860),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000002','Spicy Jalapeño Burger','Jalapeños, pepper jack, chipotle mayo.','Beef, pepper jack, jalapeños, chipotle mayo',14.50,12.00,'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=800&q=80',false,4,14,790),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000002','Garden Veggie Burger','Black bean patty, avocado, sprouts.','Black beans, avocado, sprouts, brioche, tahini',12.00,null,'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&q=80',false,0,12,540),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000003','Margherita','San Marzano tomato, mozzarella, basil.','Tomato, mozzarella, basil, olive oil',12.00,null,'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80',true,0,15,680),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000003','Pepperoni','Mozzarella, pepperoni, oregano.','Tomato, mozzarella, pepperoni, oregano',14.00,null,'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80',false,1,15,820),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000003','Diavola','Spicy salami, chili oil, mozzarella.','Tomato, mozzarella, spicy salami, chili',15.50,null,'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',false,3,16,890),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000003','Truffle Funghi','Mixed mushrooms, mozzarella, truffle oil.','Mushrooms, mozzarella, truffle oil, thyme',17.00,14.50,'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',true,0,17,760),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000004','Fresh Orange Juice','Cold pressed Valencia oranges.','Oranges',5.50,null,'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=800&q=80',false,0,3,180),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000004','Iced Caramel Latte','Espresso, milk, caramel, ice.','Espresso, milk, caramel syrup',5.00,null,'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80',true,0,4,220),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000004','Berry Smoothie','Mixed berries, yogurt, honey.','Strawberry, blueberry, yogurt, honey',6.00,null,'https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=800&q=80',false,0,5,260),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000004','Sparkling Lemonade','House lemonade with mint and soda.','Lemon, mint, soda, cane sugar',4.50,null,'https://images.unsplash.com/photo-1523371683702-1baa83547f8e?w=800&q=80',false,0,3,150),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000005','Tiramisu','Espresso soaked ladyfingers, mascarpone cream.','Mascarpone, espresso, ladyfingers, cocoa',7.50,null,'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80',true,0,6,460),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000005','Molten Chocolate Cake','Warm chocolate cake, vanilla gelato.','Dark chocolate, butter, eggs, flour, gelato',8.00,6.50,'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80',true,0,10,580),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000005','Cheesecake','New York style with berry coulis.','Cream cheese, biscuit base, berries',7.00,null,'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&q=80',false,0,5,520),
('11111111-1111-1111-1111-111111111111','aaaaaaaa-0000-0000-0000-000000000005','Gelato Trio','Three scoops: pistachio, hazelnut, vanilla.','Pistachio, hazelnut, vanilla, milk',6.50,null,'https://images.unsplash.com/photo-1488900128323-21503983a07e?w=800&q=80',false,0,3,380);
