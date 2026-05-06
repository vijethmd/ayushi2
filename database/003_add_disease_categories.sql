USE ayushi_db;

INSERT INTO diseases (disease_name, ayurvedic_category, description) VALUES
('Vicharchika', 'Twak Vikara', 'Skin inflammation, itching, and recurrent rash patterns'),
('Kasa', 'Pranavaha Srotas', 'Cough and respiratory irritation requiring follow-up'),
('Artava Dushti', 'Stree Roga', 'Menstrual health disorders and cycle irregularity'),
('Bala Agnimandya', 'Bal Roga', 'Pediatric low appetite and weak digestive fire')
ON DUPLICATE KEY UPDATE
  ayurvedic_category = VALUES(ayurvedic_category),
  description = VALUES(description);
