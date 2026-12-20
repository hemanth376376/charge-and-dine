insert into public.stations (id, name, address, lat, lng)
values ('station-riverfront', 'Voltway Riverfront', '88 Battery Avenue, San Francisco, CA', 37.7749, -122.4194)
on conflict (id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng;

insert into public.parking_spots (id, station_id, label, occupied, lat, lng) values
('spot-01', 'station-riverfront', 'A01', false, 37.7749, -122.41882),
('spot-02', 'station-riverfront', 'A02', false, 37.77524, -122.41899),
('spot-03', 'station-riverfront', 'A03', false, 37.77538, -122.4194),
('spot-04', 'station-riverfront', 'A04', false, 37.77524, -122.41981),
('spot-05', 'station-riverfront', 'A05', false, 37.7749, -122.41998),
('spot-06', 'station-riverfront', 'A06', false, 37.77456, -122.41981),
('spot-07', 'station-riverfront', 'A07', false, 37.77442, -122.4194),
('spot-08', 'station-riverfront', 'A08', false, 37.77456, -122.41899)
on conflict (id) do nothing;

insert into public.vendors (id, name, kind, cuisine, rating, lat, lng, eta, image, address, active) values
('cafe-current', 'Current Café', 'cafe', 'Coffee · Bakery · Bowls', 4.9, 37.7754, -122.4188, 12, 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=85', 'Inside Voltway Riverfront', true),
('restaurant-saffron', 'Saffron & Stone', 'restaurant', 'Modern Mediterranean', 4.8, 37.779, -122.4168, 24, 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', '14 Spear Street', true),
('restaurant-nori', 'Nori House', 'restaurant', 'Japanese · Sushi', 4.7, 37.7697, -122.4142, 29, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85', '301 Folsom Street', true),
('restaurant-verde', 'Verde Kitchen', 'restaurant', 'Plant-forward · Salads', 4.9, 37.7818, -122.4261, 22, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', '700 Market Street', true),
('restaurant-firefly', 'Firefly Pizza Co.', 'restaurant', 'Wood-fired pizza', 4.6, 37.7668, -122.4258, 31, 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85', '59 Townsend Street', true),
('restaurant-bao', 'Little Bao Social', 'restaurant', 'Chinese · Dumplings', 4.8, 37.7825, -122.4125, 26, 'https://images.unsplash.com/photo-1563240236-1c4bb9b8b4e6?auto=format&fit=crop&w=900&q=85', '220 Drumm Street', true),
('restaurant-outside', 'Northstar Brasserie', 'restaurant', 'French · Bistro', 4.5, 37.833, -122.411, 48, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85', 'North Beach', true)
on conflict (id) do update set name = excluded.name, kind = excluded.kind, cuisine = excluded.cuisine, rating = excluded.rating, lat = excluded.lat, lng = excluded.lng, eta = excluded.eta, image = excluded.image, address = excluded.address, active = excluded.active;

insert into public.menu_categories (id, vendor_id, name, sort_order) values
('cat-coffee', 'cafe-current', 'Coffee', 1), ('cat-bakery', 'cafe-current', 'Bakery', 2), ('cat-bowls', 'cafe-current', 'Bowls', 3),
('cat-mezze', 'restaurant-saffron', 'Mezze', 1), ('cat-saffron-mains', 'restaurant-saffron', 'Mains', 2), ('cat-saffron-dessert', 'restaurant-saffron', 'Dessert', 3),
('cat-sushi', 'restaurant-nori', 'Sushi', 1), ('cat-nori-mains', 'restaurant-nori', 'Mains', 2), ('cat-sides', 'restaurant-nori', 'Sides', 3),
('cat-salads', 'restaurant-verde', 'Salads', 1), ('cat-verde-bowls', 'restaurant-verde', 'Bowls', 2), ('cat-verde-mains', 'restaurant-verde', 'Mains', 3),
('cat-pizza', 'restaurant-firefly', 'Pizza', 1), ('cat-firefly-sides', 'restaurant-firefly', 'Sides', 2),
('cat-bao', 'restaurant-bao', 'Bao', 1), ('cat-dumplings', 'restaurant-bao', 'Dumplings', 2), ('cat-bao-mains', 'restaurant-bao', 'Mains', 3)
on conflict (id) do nothing;

insert into public.menu_items (id, vendor_id, category, name, description, price, image, prep_minutes, available) values
('espresso', 'cafe-current', 'Coffee', 'Double espresso', 'Rich, locally roasted espresso.', 90, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85', 4, true),
('oat-latte', 'cafe-current', 'Coffee', 'Honey oat latte', 'Double shot, oat milk, wildflower honey.', 130, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85', 6, true),
('matcha', 'cafe-current', 'Coffee', 'Iced matcha cloud', 'Ceremonial matcha with vanilla cold foam.', 140, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85', 5, true),
('croissant', 'cafe-current', 'Bakery', 'Almond croissant', 'Flaky butter pastry, toasted almonds.', 110, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85', 3, true),
('avocado-toast', 'cafe-current', 'Bakery', 'Avocado toast', 'Sourdough, smashed avocado, chili crunch.', 240, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=700&q=85', 9, true),
('power-bowl', 'cafe-current', 'Bowls', 'Green power bowl', 'Quinoa, greens, avocado, tahini.', 300, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85', 10, true),
('blueberry-muffin', 'cafe-current', 'Bakery', 'Blueberry oat muffin', 'Baked this morning with wild blueberries.', 100, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85', 2, true),
('overnight-oats', 'cafe-current', 'Bowls', 'Berry overnight oats', 'Chia, oat milk, seasonal berries.', 180, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85', 5, true),
('hummus-plate', 'restaurant-saffron', 'Mezze', 'Whipped hummus plate', 'Warm pita, za’atar, olive oil.', 280, 'https://images.unsplash.com/photo-1577906096429-f73c2c312435?auto=format&fit=crop&w=700&q=85', 12, true),
('halloumi-bowl', 'restaurant-saffron', 'Mains', 'Crispy halloumi bowl', 'Farro, grilled vegetables, lemon dressing.', 380, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85', 16, true),
('lemon-chicken', 'restaurant-saffron', 'Mains', 'Lemon herb chicken', 'Roasted chicken, couscous, charred lemon.', 460, 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=700&q=85', 19, true),
('olive-cake', 'restaurant-saffron', 'Dessert', 'Olive oil cake', 'Citrus cream, seasonal fruit.', 200, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=85', 6, true),
('salmon-roll', 'restaurant-nori', 'Sushi', 'Salmon avocado roll', 'Eight pieces, fresh Atlantic salmon.', 340, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=85', 14, true),
('miso-ramen', 'restaurant-nori', 'Mains', 'Tonkotsu miso ramen', 'Slow-simmered broth, chashu, soft egg.', 420, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=85', 18, true),
('edamame', 'restaurant-nori', 'Sides', 'Sea salt edamame', 'Steamed young soybeans, flaky salt.', 160, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85', 6, true),
('salmon-don', 'restaurant-nori', 'Mains', 'Salmon donburi', 'Sushi rice, salmon, cucumber, ponzu.', 400, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=700&q=85', 16, true),
('market-salad', 'restaurant-verde', 'Salads', 'Market greens', 'Avocado, citrus, toasted seeds.', 320, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85', 11, true),
('roasted-pumpkin', 'restaurant-verde', 'Bowls', 'Roasted pumpkin bowl', 'Wild rice, pumpkin, greens, maple tahini.', 360, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85', 14, true),
('pesto-pasta', 'restaurant-verde', 'Mains', 'Basil pesto pasta', 'Fresh rigatoni, basil, parmesan.', 380, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=85', 15, true),
('falafel-wrap', 'restaurant-verde', 'Mains', 'Garden falafel wrap', 'Herb falafel, pickled cabbage, green tahini.', 320, 'https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=700&q=85', 12, true),
('margherita', 'restaurant-firefly', 'Pizza', 'Margherita', 'San Marzano tomato, mozzarella, basil.', 360, 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85', 18, true),
('spicy-pepperoni', 'restaurant-firefly', 'Pizza', 'Calabrian pepperoni', 'Hot honey, fennel, mozzarella.', 440, 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85', 19, true),
('truffle-fries', 'restaurant-firefly', 'Sides', 'Parmesan truffle fries', 'Hand-cut potatoes, herbs, aioli.', 220, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=85', 9, true),
('bao-duo', 'restaurant-bao', 'Bao', 'Char siu bao duo', 'Pillowy buns, glazed pork, pickled cucumber.', 260, 'https://images.unsplash.com/photo-1563240236-1c4bb9b8b4e6?auto=format&fit=crop&w=700&q=85', 12, true),
('chicken-dumplings', 'restaurant-bao', 'Dumplings', 'Crispy chicken dumplings', 'Six pieces, black vinegar dip.', 300, 'https://images.unsplash.com/photo-1566119781764-83d6b72838cb?auto=format&fit=crop&w=700&q=85', 13, true),
('coconut-curry', 'restaurant-bao', 'Mains', 'Coconut curry rice bowl', 'Golden curry, seasonal vegetables, jasmine rice.', 380, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=85', 16, true),
('sesame-noodles', 'restaurant-bao', 'Mains', 'Chili sesame noodles', 'Springy noodles, scallion, toasted sesame.', 320, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=85', 12, true),
('chocolate-torte', 'restaurant-saffron', 'Dessert', 'Chocolate tahini torte', 'Dark chocolate, sesame praline.', 220, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85', 7, true)
on conflict (id) do update set vendor_id = excluded.vendor_id, category = excluded.category, name = excluded.name, description = excluded.description, price = excluded.price, image = excluded.image, prep_minutes = excluded.prep_minutes;

insert into public.vehicles (id, registration, color) values
('vehicle-demo-1', 'EV 2048', 'Midnight blue'),
('vehicle-demo-2', 'CA 8VOLT', 'Pearl white'),
('vehicle-demo-3', 'EV 1209', 'Forest green')
on conflict (id) do nothing;

insert into public.orders (id, order_code, otp, status, vendor_id, vendor_name, vendor_kind, vehicle_plate, vehicle_color, parking_spot_label, station_name, subtotal, delivery_fee, total, instructions, created_at) values
('demo-order-1', 'CD-2841', '482913', 'preparing', 'cafe-current', 'Current Café', 'cafe', 'EV 2048', 'Midnight blue', 'A03', 'Voltway Riverfront', 260, 0, 260, 'Please bring to the passenger side.', now() - interval '17 minutes'),
('demo-order-2', 'CD-2840', '615204', 'ready', 'restaurant-nori', 'Nori House', 'restaurant', 'CA 8VOLT', 'Pearl white', 'A06', 'Voltway Riverfront', 340, 70, 410, '', now() - interval '28 minutes'),
('demo-order-3', 'CD-2837', '937140', 'out_for_delivery', 'restaurant-verde', 'Verde Kitchen', 'restaurant', 'EV 1209', 'Forest green', 'A01', 'Voltway Riverfront', 320, 70, 390, 'No cutlery, please.', now() - interval '42 minutes'),
('demo-order-4', 'CD-2832', '250674', 'delivered', 'restaurant-firefly', 'Firefly Pizza Co.', 'restaurant', 'CA 5AMP', 'Silver', 'A08', 'Voltway Riverfront', 360, 70, 430, '', now() - interval '96 minutes')
on conflict (id) do update set subtotal = excluded.subtotal, delivery_fee = excluded.delivery_fee, total = excluded.total;

insert into public.order_items (order_id, menu_item_id, menu_item_name, price, quantity) values
('demo-order-1', 'oat-latte', 'Honey oat latte', 130, 2),
('demo-order-2', 'salmon-roll', 'Salmon avocado roll', 340, 1),
('demo-order-3', 'market-salad', 'Market greens', 320, 1),
('demo-order-4', 'margherita', 'Margherita', 360, 1)
on conflict (order_id, menu_item_id) do update set price = excluded.price;

insert into public.status_history (order_id, status, note, created_at) values
('demo-order-1', 'placed', '', now() - interval '17 minutes'),
('demo-order-1', 'notified', 'Vendor notified', now() - interval '16 minutes'),
('demo-order-1', 'accepted', '', now() - interval '13 minutes'),
('demo-order-1', 'preparing', '', now() - interval '8 minutes'),
('demo-order-2', 'placed', '', now() - interval '28 minutes'),
('demo-order-2', 'notified', 'Vendor notified', now() - interval '27 minutes'),
('demo-order-2', 'accepted', '', now() - interval '25 minutes'),
('demo-order-2', 'preparing', '', now() - interval '20 minutes'),
('demo-order-2', 'ready', '', now() - interval '4 minutes'),
('demo-order-3', 'placed', '', now() - interval '42 minutes'),
('demo-order-3', 'notified', 'Vendor notified', now() - interval '41 minutes'),
('demo-order-3', 'accepted', '', now() - interval '38 minutes'),
('demo-order-3', 'preparing', '', now() - interval '32 minutes'),
('demo-order-3', 'ready', '', now() - interval '18 minutes'),
('demo-order-3', 'out_for_delivery', '', now() - interval '6 minutes'),
('demo-order-4', 'placed', '', now() - interval '96 minutes'),
('demo-order-4', 'notified', 'Vendor notified', now() - interval '95 minutes'),
('demo-order-4', 'accepted', '', now() - interval '91 minutes'),
('demo-order-4', 'preparing', '', now() - interval '81 minutes'),
('demo-order-4', 'ready', '', now() - interval '60 minutes'),
('demo-order-4', 'out_for_delivery', '', now() - interval '48 minutes'),
('demo-order-4', 'delivered', '', now() - interval '39 minutes')
on conflict do nothing;
