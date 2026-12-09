ALTER TABLE booking
 ADD COLUMN contact_phone VARCHAR(32),
 ADD COLUMN request_token CHAR(36) CHARACTER SET ascii COLLATE ascii_bin,
 ADD UNIQUE KEY booking_customer_request (customer_id, request_token);

CREATE TABLE booking_extra_room (
 booking_id INT NOT NULL,
 room_id BIGINT NOT NULL,
 guest_name VARCHAR(100) NOT NULL,
 guest_count INT NOT NULL CHECK(guest_count > 0),
 room_number_snapshot VARCHAR(30) NOT NULL,
 room_type_snapshot VARCHAR(20) COLLATE utf8mb4_0900_bin NOT NULL CHECK(room_type_snapshot IN ('STANDARD','DELUXE','FAMILY')),
 rate_snapshot DECIMAL(12,2) NOT NULL CHECK(rate_snapshot >= 0),
 PRIMARY KEY (booking_id, room_id),
 INDEX booking_extra_room_unit (room_id, booking_id),
 FOREIGN KEY (booking_id) REFERENCES booking(booking_id) ON DELETE CASCADE,
 FOREIGN KEY (room_id) REFERENCES room(room_id)
) ENGINE=InnoDB;

CREATE SQL SECURITY INVOKER VIEW booking_room_all AS
 SELECT booking_id, room_id, guest_name, guest_count, room_number_snapshot,
        room_type_snapshot, rate_snapshot, TRUE AS primary_room
 FROM booking
 UNION ALL
 SELECT booking_id, room_id, guest_name, guest_count, room_number_snapshot,
        room_type_snapshot, rate_snapshot, FALSE AS primary_room
 FROM booking_extra_room;
