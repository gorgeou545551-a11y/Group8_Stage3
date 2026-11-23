-- Optional sample data for a newly initialized local demonstration database.
-- All three demo web accounts use ResortDemo8.
INSERT INTO customer(name,email,password_hash) VALUES
 ('Demo Customer','customer@example.test','$2a$10$k13lEcYqemXLEk4oOpA4SesUQYS5.shjEy4hCB6HoRXYJs9yhmAFy'),
 ('Demo Member','member@example.test','$2a$10$k13lEcYqemXLEk4oOpA4SesUQYS5.shjEy4hCB6HoRXYJs9yhmAFy');
INSERT INTO staff_account(email,password_hash) VALUES
 ('staff@example.test','$2a$10$k13lEcYqemXLEk4oOpA4SesUQYS5.shjEy4hCB6HoRXYJs9yhmAFy');
INSERT INTO room(room_number,room_type,nightly_rate,capacity,facilities,status) VALUES
 ('101','STANDARD',280.00,2,'Wi-Fi, twin beds and private bathroom','AVAILABLE'),
 ('201','DELUXE',420.00,2,'Wi-Fi, king bed and balcony','AVAILABLE'),
 ('301','FAMILY',640.00,5,'Wi-Fi, two bedrooms and kitchenette','AVAILABLE'),
 ('202','DELUXE',420.00,2,'Wi-Fi and king bed','UNDER_MAINTENANCE');
SET @member := (SELECT customer_id FROM customer WHERE email='member@example.test');
START TRANSACTION;
INSERT INTO membership(customer_id,active,start_date) VALUES(@member,TRUE,DATE(UTC_TIMESTAMP() + INTERVAL 8 HOUR));
INSERT INTO membership_payment_record(membership_id,amount,method,paid_at)
VALUES(LAST_INSERT_ID(),99.00,'Alipay',UTC_TIMESTAMP(6));
COMMIT;

