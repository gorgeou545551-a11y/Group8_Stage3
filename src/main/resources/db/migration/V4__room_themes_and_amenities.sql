CREATE TABLE room_theme (
 code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 name VARCHAR(80) NOT NULL UNIQUE,
 image_file VARCHAR(80) NOT NULL,
 description VARCHAR(400) NOT NULL,
 concept_capacity INT NOT NULL CHECK(concept_capacity > 0),
 display_order INT NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO room_theme(code,name,image_file,description,concept_capacity,display_order) VALUES
 ('coral-sunrise','Coral Sunrise','theme-coral.webp','Coral tones and a low golden horizon evoke the first light at the coast.',2,1),
 ('summer-in-bloom','Summer in Bloom','theme-summer.webp','Soft florals, light fabrics and a summer palette evoke a garden in bloom.',2,2),
 ('woodland-hideaway','Woodland Hideaway','theme-woodland.webp','Warm timber and leafy tones give this design the feel of a quiet forest retreat.',2,3),
 ('starlight-retreat','Starlight Retreat','theme-starlight.webp','Deep blues and small points of light capture the quiet of an evening under the sky.',2,4),
 ('little-explorers','Little Explorers','theme-explorers.webp','Playful woodland motifs make room for family stories and shared adventures.',4,5),
 ('moonlit-soak','Moonlit Soak','theme-moonlit.webp','Bamboo, subdued lighting and warm wood evoke a calm courtyard at dusk.',2,6);

ALTER TABLE room ADD COLUMN theme_code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin,
 ADD FOREIGN KEY (theme_code) REFERENCES room_theme(code);

CREATE TABLE room_amenity (
 room_id BIGINT NOT NULL,
 amenity_code VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 PRIMARY KEY(room_id, amenity_code),
 FOREIGN KEY (room_id) REFERENCES room(room_id) ON DELETE CASCADE,
 CHECK(amenity_code IN ('WIFI','BALCONY','KITCHENETTE','PRIVATE_BATHROOM','TWIN_BEDS','KING_BED','TWO_BEDROOMS'))
) ENGINE=InnoDB;
