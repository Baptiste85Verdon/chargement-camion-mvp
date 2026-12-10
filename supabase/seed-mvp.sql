-- Données de démonstration du MVP (challenge Lean Startup).
--
-- Chargées par les dépôts en mémoire avec `VITE_DONNEES=demo` (voir
-- src/donnees/index.ts) : chaque visiteur repart de ce jeu propre en
-- rechargeant la page. Les tests gardent seed.sql.
--
-- 26 commandes autour de Nantes :
-- - T-2026-201, Porteur 7,2 m, 7 commandes : bien chargée ;
-- - T-2026-202, Fourgon 20 m³, 5 commandes : trop chargée, débordement ;
-- - T-2026-203, Porteur 8,5 m, 3 commandes : peu chargée ;
-- - T-2026-204, Porteur 6,2 m, 6 commandes : très chargée et lourde ;
-- - 5 commandes en liste d'attente, à ajouter à une tournée.

-- ---------------------------------------------------------------------------
-- Modèles de camions : dimensions utiles de la caisse
-- ---------------------------------------------------------------------------
insert into public.modele_camion (id, nom, longueur, largeur, hauteur) values
  ('c0000000-0000-4000-8000-000000000001', 'Porteur 7,2 m', 7200, 2400, 2500),
  ('c0000000-0000-4000-8000-000000000002', 'Porteur 6,2 m', 6200, 2450, 2400),
  ('c0000000-0000-4000-8000-000000000003', 'Porteur 8,5 m', 8500, 2450, 2600),
  ('c0000000-0000-4000-8000-000000000004', 'Fourgon 20 m³', 4400, 2050, 2200)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Catalogue des articles
-- ---------------------------------------------------------------------------
insert into public.article (
  id, reference, nom, famille,
  longueur_emballee, largeur_emballee, hauteur_emballee,
  longueur_nue, largeur_nue, hauteur_nue,
  poids, fragile, orientations, forme, dessus_porteur
) values
  -- Fenêtres : transportées debout (RG-04), fragiles, livrables nues.
  ('a0000000-0000-4000-8000-000000000001', 'FEN-PVC-2V', 'Fenêtre PVC 2 vantaux 150 × 135', 'Fenêtres',
    1500, 1350, 180, 1450, 1300, 80, 45, true, array['debout'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000002', 'FEN-CIN-120', 'Fenêtre cintrée PVC 120 × 140', 'Fenêtres',
    1200, 1400, 180, 1150, 1350, 80, 38, true, array['debout'], 'irreguliere', false),
  ('a0000000-0000-4000-8000-000000000003', 'FEN-PVC-1V', 'Fenêtre PVC 1 vantail 60 × 125', 'Fenêtres',
    650, 1300, 180, 600, 1250, 80, 22, true, array['debout'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000004', 'FEN-ALU-BC', 'Baie coulissante alu 240 × 215', 'Fenêtres',
    2450, 2200, 250, 2400, 2150, 120, 110, true, array['debout'], 'rectangulaire', true),
  -- Fenêtres de toit
  ('a0000000-0000-4000-8000-000000000005', 'VLX-GGL-MK04', 'Fenêtre de toit Velux 78 × 98', 'Fenêtres de toit',
    1040, 840, 230, null, null, null, 21, true, array['a_plat', 'debout'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000006', 'VLX-GGL-SK06', 'Fenêtre de toit Velux 114 × 118', 'Fenêtres de toit',
    1240, 1200, 230, null, null, null, 32, true, array['a_plat', 'debout'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000007', 'VLX-EDW-MK04', 'Raccord d''étanchéité Velux 78 × 98', 'Fenêtres de toit',
    1000, 400, 150, null, null, null, 6, false, array['a_plat'], 'rectangulaire', true),
  -- Plaques de plâtre : à plat ou debout contre une paroi (RG-04).
  ('a0000000-0000-4000-8000-000000000008', 'PLQ-BA13', 'Paquet de plaques BA13 250 × 120', 'Plaques de plâtre',
    2500, 1200, 250, null, null, null, 500, false, array['a_plat', 'contre_paroi'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000009', 'PLQ-BA13H', 'Paquet de plaques BA13 hydro 260 × 120', 'Plaques de plâtre',
    2600, 1200, 260, null, null, null, 600, false, array['a_plat', 'contre_paroi'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000010', 'PLQ-BA18', 'Paquet de plaques BA18 phoniques 250 × 120', 'Plaques de plâtre',
    2500, 1200, 270, null, null, null, 720, false, array['a_plat', 'contre_paroi'], 'rectangulaire', true),
  -- Planches et panneaux
  ('a0000000-0000-4000-8000-000000000011', 'PLA-PIN-4', 'Botte de planches de pin 4 m', 'Planches et panneaux',
    4000, 1000, 400, null, null, null, 800, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000012', 'PLA-DOU-3', 'Botte de planches de douglas 3 m', 'Planches et panneaux',
    3000, 800, 300, null, null, null, 220, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000013', 'PLA-OSB-18', 'Paquet de panneaux OSB 18 mm', 'Planches et panneaux',
    2500, 1250, 450, null, null, null, 700, false, array['a_plat', 'contre_paroi'], 'rectangulaire', true),
  -- Poutres et charpente
  ('a0000000-0000-4000-8000-000000000014', 'POU-LC-2040', 'Poutre lamellé-collé 200 × 400', 'Poutres et charpente',
    8000, 200, 400, null, null, null, 293, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000015', 'POU-BAS-4', 'Bastaing sapin 63 × 175, 4 m', 'Poutres et charpente',
    4000, 175, 63, null, null, null, 15, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000016', 'POU-CHE-4', 'Botte de chevrons 63 × 75, 4 m', 'Poutres et charpente',
    4000, 400, 300, null, null, null, 90, false, array['a_plat'], 'rectangulaire', true),
  -- Maçonnerie
  ('a0000000-0000-4000-8000-000000000017', 'MAC-PAR-20', 'Palette de parpaings 20 cm', 'Maçonnerie',
    1200, 1000, 1050, null, null, null, 1225, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000018', 'MAC-CIM-35', 'Palette de sacs de ciment 35 kg', 'Maçonnerie',
    1200, 1000, 1100, null, null, null, 1425, false, array['a_plat'], 'rectangulaire', true),
  -- Couverture
  ('a0000000-0000-4000-8000-000000000019', 'COU-TUI-MEC', 'Palette de tuiles mécaniques', 'Couverture',
    1200, 1000, 1100, null, null, null, 1150, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000020', 'COU-CRO', 'Carton de crochets de tuile', 'Couverture',
    400, 300, 300, null, null, null, 12, false, array['a_plat'], 'rectangulaire', true),
  -- Isolation : un rouleau n'a pas un dessus porteur (RG-18).
  ('a0000000-0000-4000-8000-000000000021', 'ISO-LV-100', 'Rouleau de laine de verre 100 mm', 'Isolation',
    1200, 400, 400, null, null, null, 12, false, array['a_plat'], 'cylindrique', false),
  -- Quincaillerie
  ('a0000000-0000-4000-8000-000000000022', 'QUI-CAR', 'Carton de quincaillerie', 'Quincaillerie',
    600, 600, 600, null, null, null, 30, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000023', 'QUI-VIS-35', 'Boîte de vis à plaque 3,5 × 35', 'Quincaillerie',
    200, 150, 100, null, null, null, 4, false, array['a_plat'], 'rectangulaire', true),
  ('a0000000-0000-4000-8000-000000000024', 'QUI-RAIL-M48', 'Botte de rails métalliques M48, 3 m', 'Quincaillerie',
    3000, 300, 150, null, null, null, 40, false, array['a_plat'], 'rectangulaire', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Tournées en préparation : le calcul se lance depuis la préparation
-- ---------------------------------------------------------------------------
insert into public.tournee (id, reference, date_livraison, modele_camion_id, statut) values
  ('b0000000-0000-4000-8000-000000000201', 'T-2026-201', '2026-12-11',
    'c0000000-0000-4000-8000-000000000001', 'en_preparation'),
  ('b0000000-0000-4000-8000-000000000202', 'T-2026-202', '2026-12-11',
    'c0000000-0000-4000-8000-000000000004', 'en_preparation'),
  ('b0000000-0000-4000-8000-000000000203', 'T-2026-203', '2026-12-11',
    'c0000000-0000-4000-8000-000000000003', 'en_preparation'),
  ('b0000000-0000-4000-8000-000000000204', 'T-2026-204', '2026-12-12',
    'c0000000-0000-4000-8000-000000000002', 'en_preparation'),
  ('b0000000-0000-4000-8000-000000000200', 'T-2026-200', '2026-12-09',
    'c0000000-0000-4000-8000-000000000003', 'chargee')
on conflict (id) do nothing;

-- Le rang de livraison donne le code affiché : C1 est livrée en premier.
-- En attente, une commande n'a plus de tournée ni de rang.
insert into public.commande (id, tournee_id, numero, destination, ville, rang_livraison) values
  ('d0000000-0000-4000-8000-000000000501', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0501', 'Menuiserie Dubois', 'Orvault', 1),
  ('d0000000-0000-4000-8000-000000000502', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0502', 'Toitures Lebrun', 'Vertou', 2),
  ('d0000000-0000-4000-8000-000000000503', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0503', 'Isolation Garnier', 'Sainte-Luce-sur-Loire', 3),
  ('d0000000-0000-4000-8000-000000000504', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0504', 'Maçonnerie Pereira', 'Saint-Herblain', 4),
  ('d0000000-0000-4000-8000-000000000505', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0505', 'Charpentes Morel', 'Bouguenais', 5),
  ('d0000000-0000-4000-8000-000000000506', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0506', 'SCI Martin', 'Carquefou', 6),
  ('d0000000-0000-4000-8000-000000000507', 'b0000000-0000-4000-8000-000000000201',
    'CMD-2026-0507', 'Chantier Les Ormeaux', 'Rezé', 7),
  ('d0000000-0000-4000-8000-000000000508', 'b0000000-0000-4000-8000-000000000202',
    'CMD-2026-0508', 'Maçonnerie Pereira', 'Couëron', 1),
  ('d0000000-0000-4000-8000-000000000509', 'b0000000-0000-4000-8000-000000000202',
    'CMD-2026-0509', 'Couverture Bernard', 'Orvault', 2),
  ('d0000000-0000-4000-8000-000000000510', 'b0000000-0000-4000-8000-000000000202',
    'CMD-2026-0510', 'Menuiserie Roux', 'Basse-Goulaine', 3),
  ('d0000000-0000-4000-8000-000000000511', 'b0000000-0000-4000-8000-000000000202',
    'CMD-2026-0511', 'Plâtrerie Nguyen', 'Thouaré-sur-Loire', 4),
  ('d0000000-0000-4000-8000-000000000512', 'b0000000-0000-4000-8000-000000000202',
    'CMD-2026-0512', 'Vérandas Lemoine', 'La Chapelle-sur-Erdre', 5),
  ('d0000000-0000-4000-8000-000000000513', 'b0000000-0000-4000-8000-000000000203',
    'CMD-2026-0513', 'M. et Mme Petit', 'Sautron', 1),
  ('d0000000-0000-4000-8000-000000000514', 'b0000000-0000-4000-8000-000000000203',
    'CMD-2026-0514', 'Atelier Fabre', 'Treillières', 2),
  ('d0000000-0000-4000-8000-000000000515', 'b0000000-0000-4000-8000-000000000203',
    'CMD-2026-0515', 'Isolation Garnier', 'Nort-sur-Erdre', 3),
  ('d0000000-0000-4000-8000-000000000516', 'b0000000-0000-4000-8000-000000000204',
    'CMD-2026-0516', 'Maçonnerie Pereira', 'Clisson', 1),
  ('d0000000-0000-4000-8000-000000000517', 'b0000000-0000-4000-8000-000000000204',
    'CMD-2026-0517', 'BTP Laurent', 'Vallet', 2),
  ('d0000000-0000-4000-8000-000000000518', 'b0000000-0000-4000-8000-000000000204',
    'CMD-2026-0518', 'Couverture Bernard', 'Ancenis', 3),
  ('d0000000-0000-4000-8000-000000000519', 'b0000000-0000-4000-8000-000000000204',
    'CMD-2026-0519', 'Plâtrerie Nguyen', 'Le Loroux-Bottereau', 4),
  ('d0000000-0000-4000-8000-000000000520', 'b0000000-0000-4000-8000-000000000204',
    'CMD-2026-0520', 'SCI Martin', 'Saint-Julien-de-Concelles', 5),
  ('d0000000-0000-4000-8000-000000000521', 'b0000000-0000-4000-8000-000000000204',
    'CMD-2026-0521', 'Toitures Lebrun', 'Haute-Goulaine', 6),
  ('d0000000-0000-4000-8000-000000000522', null,
    'CMD-2026-0522', 'Couverture Bernard', 'Orvault', null),
  ('d0000000-0000-4000-8000-000000000523', null,
    'CMD-2026-0523', 'Menuiserie Dubois', 'Saint-Herblain', null),
  ('d0000000-0000-4000-8000-000000000524', null,
    'CMD-2026-0524', 'Vérandas Lemoine', 'Rezé', null),
  ('d0000000-0000-4000-8000-000000000525', null,
    'CMD-2026-0525', 'Plâtrerie Nguyen', 'Carquefou', null),
  ('d0000000-0000-4000-8000-000000000526', null,
    'CMD-2026-0526', 'Charpentes Morel', 'Vertou', null)
on conflict (id) do nothing;

insert into public.ligne_commande (
  id, commande_id, article_id, quantite, nu,
  longueur_propre, largeur_propre, hauteur_propre, poids_propre, poids_estime, numero_ligne
) values
  ('e0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000501',
    'a0000000-0000-4000-8000-000000000001', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000501',
    'a0000000-0000-4000-8000-000000000003', 1, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000003', 'd0000000-0000-4000-8000-000000000502',
    'a0000000-0000-4000-8000-000000000006', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000004', 'd0000000-0000-4000-8000-000000000502',
    'a0000000-0000-4000-8000-000000000007', 1, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000005', 'd0000000-0000-4000-8000-000000000503',
    'a0000000-0000-4000-8000-000000000021', 3, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000006', 'd0000000-0000-4000-8000-000000000503',
    'a0000000-0000-4000-8000-000000000022', 2, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000007', 'd0000000-0000-4000-8000-000000000504',
    'a0000000-0000-4000-8000-000000000017', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000008', 'd0000000-0000-4000-8000-000000000505',
    'a0000000-0000-4000-8000-000000000016', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000009', 'd0000000-0000-4000-8000-000000000505',
    'a0000000-0000-4000-8000-000000000015', 4, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000010', 'd0000000-0000-4000-8000-000000000506',
    'a0000000-0000-4000-8000-000000000011', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000011', 'd0000000-0000-4000-8000-000000000506',
    'a0000000-0000-4000-8000-000000000013', 1, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000012', 'd0000000-0000-4000-8000-000000000507',
    'a0000000-0000-4000-8000-000000000008', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000013', 'd0000000-0000-4000-8000-000000000508',
    'a0000000-0000-4000-8000-000000000018', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000014', 'd0000000-0000-4000-8000-000000000509',
    'a0000000-0000-4000-8000-000000000019', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000015', 'd0000000-0000-4000-8000-000000000510',
    'a0000000-0000-4000-8000-000000000011', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000016', 'd0000000-0000-4000-8000-000000000511',
    'a0000000-0000-4000-8000-000000000008', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000017', 'd0000000-0000-4000-8000-000000000512',
    'a0000000-0000-4000-8000-000000000004', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000018', 'd0000000-0000-4000-8000-000000000512',
    'a0000000-0000-4000-8000-000000000017', 2, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000019', 'd0000000-0000-4000-8000-000000000513',
    'a0000000-0000-4000-8000-000000000003', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000020', 'd0000000-0000-4000-8000-000000000514',
    'a0000000-0000-4000-8000-000000000022', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000021', 'd0000000-0000-4000-8000-000000000514',
    'a0000000-0000-4000-8000-000000000023', 2, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000022', 'd0000000-0000-4000-8000-000000000515',
    'a0000000-0000-4000-8000-000000000021', 4, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000023', 'd0000000-0000-4000-8000-000000000516',
    'a0000000-0000-4000-8000-000000000017', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000024', 'd0000000-0000-4000-8000-000000000517',
    'a0000000-0000-4000-8000-000000000018', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000025', 'd0000000-0000-4000-8000-000000000518',
    'a0000000-0000-4000-8000-000000000005', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000026', 'd0000000-0000-4000-8000-000000000518',
    'a0000000-0000-4000-8000-000000000020', 2, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000027', 'd0000000-0000-4000-8000-000000000519',
    'a0000000-0000-4000-8000-000000000010', 3, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000028', 'd0000000-0000-4000-8000-000000000520',
    'a0000000-0000-4000-8000-000000000013', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000029', 'd0000000-0000-4000-8000-000000000521',
    'a0000000-0000-4000-8000-000000000020', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000030', 'd0000000-0000-4000-8000-000000000522',
    'a0000000-0000-4000-8000-000000000019', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000031', 'd0000000-0000-4000-8000-000000000522',
    'a0000000-0000-4000-8000-000000000021', 1, false, null, null, null, null, false, 2),
  ('e0000000-0000-4000-8000-000000000032', 'd0000000-0000-4000-8000-000000000523',
    'a0000000-0000-4000-8000-000000000002', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000033', 'd0000000-0000-4000-8000-000000000524',
    'a0000000-0000-4000-8000-000000000004', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000034', 'd0000000-0000-4000-8000-000000000525',
    'a0000000-0000-4000-8000-000000000009', 2, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000035', 'd0000000-0000-4000-8000-000000000526',
    'a0000000-0000-4000-8000-000000000012', 1, false, null, null, null, null, false, 1),
  ('e0000000-0000-4000-8000-000000000036', 'd0000000-0000-4000-8000-000000000526',
    'a0000000-0000-4000-8000-000000000024', 2, false, null, null, null, null, false, 2)
on conflict (id) do nothing;

-- Liste d'attente : commandes reportées de T-2026-200, déjà chargée, faute de place.
insert into public.element_attente (
  id, commande_id, ligne_commande_id, tournee_origine_id, rang_origine, motif, cree_le
) values
  ('f0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000522', null,
    'b0000000-0000-4000-8000-000000000200', 1, 'depassement', '2026-12-09T08:00:00+00:00'),
  ('f0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000523', null,
    'b0000000-0000-4000-8000-000000000200', 2, 'depassement', '2026-12-09T08:00:00+00:00'),
  ('f0000000-0000-4000-8000-000000000003', 'd0000000-0000-4000-8000-000000000524', null,
    'b0000000-0000-4000-8000-000000000200', 3, 'depassement', '2026-12-09T08:00:00+00:00'),
  ('f0000000-0000-4000-8000-000000000004', 'd0000000-0000-4000-8000-000000000525', null,
    'b0000000-0000-4000-8000-000000000200', 4, 'depassement', '2026-12-09T08:00:00+00:00'),
  ('f0000000-0000-4000-8000-000000000005', 'd0000000-0000-4000-8000-000000000526', null,
    'b0000000-0000-4000-8000-000000000200', 5, 'depassement', '2026-12-09T08:00:00+00:00')
on conflict (id) do nothing;
