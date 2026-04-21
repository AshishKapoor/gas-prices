-- 15 real-ish chai addas / cafes around Mumbai and Pune
INSERT OR IGNORE INTO venues (id, name, description, address, latitude, longitude, rating, rating_count, opening_hours, specialty, phone) VALUES
(1,  'Sharma''s Chai Adda',         'Iconic hilltop chai stall with breathtaking valley views', 'Near Khandala Ghat, Mumbai-Pune Expressway', 18.7580, 73.4000, 4.8, 2045, '5AM-10PM', 'Filter Chai & Samosas', '+91 98765 11111'),
(2,  'The Bikers Cafe',             'Dedicated biker hangout with imported coffee and full breakfast', 'Pune-Nashik Highway, Chakan', 18.7606, 73.8603, 4.5, 1230, '7AM-11PM', 'Cold Brew & Egg Rolls', '+91 98765 22222'),
(3,  'Highway Chai Corner',         'Classic roadside chai and batata vada since 1978', 'NH-48, Khopoli Toll Naka', 18.7863, 73.3445, 4.3, 890, '24 Hours', 'Cutting Chai & Batata Vada', '+91 98765 33333'),
(4,  'Lonavala Brew House',         'Artisan coffee in the heart of hill station', 'Main Market, Lonavala', 18.7481, 73.4072, 4.6, 1560, '8AM-10PM', 'Chikki Chai & Mountain Blend', '+91 98765 44444'),
(5,  'Malshej Ghat Chai Point',     'Misty ghat tea stall with monsoon magic', 'Malshej Ghat Top, Thane District', 19.4200, 73.6700, 4.7, 780, '6AM-8PM', 'Masala Chai & Corn Bhutta', NULL),
(6,  'Pune Old City Irani Cafe',    'Heritage Irani cafe running since 1955', 'Deccan Gymkhana, Pune', 18.5074, 73.8357, 4.4, 3200, '7AM-11PM', 'Irani Chai & Bun Maska', '+91 98765 66666'),
(7,  'Tamhini Ghat View Point',     'Scenic waterfall viewpoint with chai & Maggi', 'Tamhini Ghat, Mulshi', 18.5150, 73.5000, 4.5, 620, '7AM-7PM', 'Ginger Chai & Maggi Noodles', NULL),
(8,  'Alibaug Beachside Chai',      'Beachfront chai with fresh coconut water combo', 'Alibaug Beach Road, Alibaug', 18.6414, 72.8722, 4.2, 445, '6AM-9PM', 'Coconut Chai & Fish Fry', '+91 98765 88888'),
(9,  'Rajmachi Fort Trail Cafe',    'Trek rest stop with hot chai at 1200m altitude', 'Rajmachi Village, Khopoli', 18.8200, 73.4200, 4.6, 340, '6AM-6PM', 'Lemon Chai & Poha', NULL),
(10, 'Matheran Cloud Cafe',         'No-vehicle eco resort cafe inside Matheran', 'Charlotte Lake Road, Matheran', 18.9800, 73.2700, 4.7, 890, '7AM-8PM', 'Rose Chai & Chikki', '+91 98765 10101'),
(11, 'Lavasa Waterfront Espresso',  'European-style lakeside espresso bar', 'Lavasa City Centre, Pune', 18.4100, 73.5100, 4.3, 1100, '8AM-11PM', 'Espresso & Waffles', '+91 98765 11011'),
(12, 'Nashik Vineyard Chai Stop',   'Unique chai meets wine country experience', 'Sula Vineyards Road, Nashik', 20.0063, 73.6847, 4.4, 560, '9AM-6PM', 'Green Tea & Grape Juice', '+91 98765 12121'),
(13, 'Old Mumbai Highway Dhaba',    'Classic punjabi dhaba on the old Mumbai-Pune road', 'Old Pune-Mumbai Road, Khopoli', 18.7900, 73.3200, 4.1, 2100, '24 Hours', 'Kadak Chai & Dal Makhani', '+91 98765 13131'),
(14, 'Imagica Junction Cafe',       'Popular pit stop near Imagica theme park', 'Khopoli-Pali Road, near Imagica', 18.7700, 73.3100, 4.0, 780, '9AM-10PM', 'Masala Tea & Samosa Chaat', '+91 98765 14141'),
(15, 'Bhushi Dam Chai Wala',        'Famous lakeside chai stall at Bhushi Dam', 'Bhushi Dam Road, Lonavala', 18.7600, 73.3900, 4.5, 1800, '6AM-9PM', 'Adrak Chai & Wada Pav', '+91 98765 15151');

-- Seed photos for first 5 venues
INSERT OR IGNORE INTO venue_photos (venue_id, url, is_cover) VALUES
(1, '/uploads/venue_1_cover.jpg', 1),
(1, '/uploads/venue_1_1.jpg', 0),
(1, '/uploads/venue_1_2.jpg', 0),
(2, '/uploads/venue_2_cover.jpg', 1),
(2, '/uploads/venue_2_1.jpg', 0),
(3, '/uploads/venue_3_cover.jpg', 1),
(4, '/uploads/venue_4_cover.jpg', 1),
(5, '/uploads/venue_5_cover.jpg', 1);

-- Seed a few sample rides
INSERT OR IGNORE INTO rides (id, venue_id, title, distance_km, elevation_gain_m, estimated_mins, polyline, start_lat, start_lng, weather_celsius, status) VALUES
(1, 1, 'Mumbai to Sharma''s Chai Adda (Khandala)', 84.5, 520, 95, '[{"lat":19.0760,"lng":72.8777},{"lat":18.9600,"lng":73.1200},{"lat":18.7580,"lng":73.4000}]', 19.0760, 72.8777, 22.0, 'planned'),
(2, 4, 'Pune Lonavala Ghats Ride', 67.2, 380, 75, '[{"lat":18.5204,"lng":73.8567},{"lat":18.6300,"lng":73.6200},{"lat":18.7481,"lng":73.4072}]', 18.5204, 73.8567, 19.0, 'planned'),
(3, 7, 'Tamhini Ghat Waterfall Circuit', 45.8, 650, 65, '[{"lat":18.5204,"lng":73.8567},{"lat":18.5150,"lng":73.5000}]', 18.5204, 73.8567, 18.5, 'completed');

-- Seed some reviews
INSERT OR IGNORE INTO reviews (venue_id, rating, reviewer, body) VALUES
(1, 5, 'Arjun M', 'Best chai I''ve had on the entire Mumbai-Pune stretch. The view is insane!'),
(1, 5, 'Priya K', 'Stopped here on our Royal Enfield ride. The masala chai is absolutely divine.'),
(1, 4, 'Rohan S', 'Great vibes, amazing view. Gets crowded on weekends.'),
(2, 5, 'Vikram P', 'Finally a proper biker cafe on NH-48. Cold brew is top notch.'),
(2, 4, 'Anjali R', 'Love the biker aesthetic. Parking space is great for bikes.'),
(4, 5, 'Suresh T', 'Chikki chai is unique and delicious. Must try!');

-- Seed some check-ins
INSERT OR IGNORE INTO checkins (venue_id, ride_id, note) VALUES
(1, 1, 'Made it to Khandala! Best ride ever!'),
(4, 2, 'Lonavala views are breathtaking this time of year'),
(7, 3, 'Waterfalls at Tamhini are roaring in monsoon');
