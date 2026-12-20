-- SAMPLE DATA ONLY. Replace names, prices and stock with your real products.
insert into products (slug, name, category, description, price_lkr, stock) values
  ('wireless-earbuds', 'Wireless earbuds', 'Audio', 'Sample description. Replace with your own.', 9900, 10),
  ('power-bank-20000', '20,000 mAh power bank', 'Power', 'Sample description. Replace with your own.', 8900, 10),
  ('smart-watch', 'Smart watch', 'Wearables', 'Sample description. Replace with your own.', 14900, 10),
  ('gan-charger-65w', '65W GaN charger', 'Power', 'Sample description. Replace with your own.', 6900, 10),
  ('bluetooth-speaker', 'Bluetooth speaker', 'Audio', 'Sample description. Replace with your own.', 11900, 10),
  ('mechanical-keyboard', 'Mechanical keyboard', 'Accessories', 'Sample description. Replace with your own.', 15900, 10),
  ('wifi-smart-plug', 'Wi-Fi smart plug', 'Smart home', 'Sample description. Replace with your own.', 3900, 10),
  ('usb-c-hub-7in1', 'USB-C 7-in-1 hub', 'Accessories', 'Sample description. Replace with your own.', 7900, 10)
on conflict (slug) do nothing;
