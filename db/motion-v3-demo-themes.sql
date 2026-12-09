-- Optional fixtures for a disposable demo database only.
-- These records represent simulated inventory and do not configure an existing hotel.
INSERT INTO room(room_number,room_type,nightly_rate,capacity,facilities,status,theme_code) VALUES
 ('DEMO-T01','DELUXE',780.00,2,'Coral colour palette','AVAILABLE','coral-sunrise'),
 ('DEMO-T02','DELUXE',680.00,2,'Floral colour palette','AVAILABLE','summer-in-bloom'),
 ('DEMO-T03','DELUXE',720.00,2,'Woodland design','AVAILABLE','woodland-hideaway'),
 ('DEMO-T04','DELUXE',860.00,2,'Night sky design','AVAILABLE','starlight-retreat'),
 ('DEMO-T05','FAMILY',920.00,4,'Family design','AVAILABLE','little-explorers'),
 ('DEMO-T06','DELUXE',1080.00,2,'Moonlit courtyard design','AVAILABLE','moonlit-soak');
INSERT INTO room_amenity(room_id,amenity_code)
SELECT room_id,'WIFI' FROM room WHERE room_number IN ('DEMO-T01','DEMO-T02','DEMO-T03','DEMO-T04','DEMO-T05','DEMO-T06');
