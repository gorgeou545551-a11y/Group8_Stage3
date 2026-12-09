package group8.resort;

import group8.resort.repository.BookingRepository;
import group8.resort.repository.RoomRepository;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import static org.assertj.core.api.Assertions.assertThat;

@EnabledIfEnvironmentVariable(named = "RESORT_UPGRADE_DB_URL", matches = "jdbc:mysql://[^/]+/motion_v3_upgrade(?:_[a-z0-9]+)?(?:[?].*)?")
class FlywayMigrationMySqlTest {
    @Test
    void populatedV2UpgradesWithoutChangingLegacyRows() {
        var dataSource = new DriverManagerDataSource(System.getenv("RESORT_UPGRADE_DB_URL"),
            System.getenv("RESORT_DB_USER"), System.getenv("RESORT_DB_PASSWORD"));
        var sql = new JdbcTemplate(dataSource);
        String schema = sql.queryForObject("SELECT DATABASE()", String.class);
        assertThat(schema).matches("motion_v3_upgrade(?:_[a-z0-9]+)?");
        assertThat(sql.queryForObject("""
            SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()
            """, Integer.class)).as("Use a fresh disposable schema for the upgrade test").isZero();

        Flyway.configure().dataSource(dataSource).target("2").load().migrate();
        seedLegacyRows(sql);
        var before = legacySnapshot(sql);

        Flyway current = Flyway.configure().dataSource(dataSource).load();
        assertThat(current.migrate().migrationsExecuted).isEqualTo(2);
        current.validate();
        assertThat(legacySnapshot(sql)).isEqualTo(before);
        assertThat(current.migrate().migrationsExecuted).isZero();
        assertThat(sql.queryForList("SELECT version FROM flyway_schema_history ORDER BY installed_rank", String.class))
            .containsExactly("1", "2", "3", "4");
        assertThat(sql.queryForObject("SELECT COUNT(*) FROM room_theme", Integer.class)).isEqualTo(6);
        assertThat(sql.queryForObject("SELECT COUNT(*) FROM room_amenity", Integer.class)).isZero();
        assertThat(sql.queryForObject("SELECT COUNT(*) FROM room WHERE theme_code IS NOT NULL", Integer.class)).isZero();
        assertThat(sql.queryForObject("SELECT COUNT(*) FROM booking_extra_room", Integer.class)).isZero();
        assertThat(sql.queryForObject("SELECT COUNT(*) FROM booking WHERE request_token IS NOT NULL OR contact_phone IS NOT NULL",
            Integer.class)).isZero();
        assertThat(new BookingRepository(sql).rooms(1)).singleElement().satisfies(room -> {
            assertThat(room.number()).isEqualTo("501");
            assertThat(room.guestCount()).isEqualTo(2);
            assertThat(room.guestName()).isEqualTo("Legacy Group");
        });
        assertThat(new RoomRepository(sql).findById(1).orElseThrow().capacity()).isEqualTo(7);
        var counts = new LinkedHashMap<String, Integer>();
        before.forEach((table, rows) -> counts.put(table, rows.size()));
        System.out.println("Verified identical V2/V4 row counts and legacy column values: " + counts);
    }

    private void seedLegacyRows(JdbcTemplate sql) {
        sql.update("INSERT INTO customer(name,email,password_hash) VALUES('Legacy Guest','legacy@example.test','fixture')");
        sql.update("INSERT INTO staff_account(email,password_hash) VALUES('staff@example.test','fixture')");
        sql.update("""
            INSERT INTO room(room_number,room_type,nightly_rate,capacity,facilities,status,deleted) VALUES
             ('501','FAMILY',340.00,7,'Staff verified text','AVAILABLE',FALSE),
             ('701','STANDARD',240.00,2,'Preserve maintenance','UNDER_MAINTENANCE',FALSE),
             ('801','DELUXE',540.00,3,'Archived inventory','UNAVAILABLE',TRUE)
            """);
        sql.update("""
            INSERT INTO booking(customer_id,room_id,check_in,check_out,guest_name,guest_count,contact_email,
             quoted_total,hold_until,status,room_number_snapshot,room_type_snapshot,rate_snapshot) VALUES
             (1,1,'2026-10-02','2026-10-04','Legacy Group',2,'legacy@example.test',
              612.00,'2026-10-01 12:15:00','CONFIRMED','501','FAMILY',340.00),
             (1,2,'2026-11-03','2026-11-04','Other Guest',1,'legacy@example.test',
              240.00,'2026-11-02 12:15:00','EXPIRED','701','STANDARD',240.00)
            """);
        sql.update("INSERT INTO payment VALUES(1,1,612.00,'Alipay','2026-10-01 12:07:00')");
        sql.update("INSERT INTO membership(customer_id,active,start_date) VALUES(1,TRUE,'2026-08-01')");
        sql.update("""
            INSERT INTO membership_payment_record(membership_id,amount,method,paid_at)
             VALUES(1,99.00,'Wechat','2026-08-01 00:00:00')
            """);
        sql.update("INSERT INTO special_request(booking_id,text,status) VALUES(1,'Preserve note','ACKNOWLEDGED')");
        sql.update("INSERT INTO reminder_log(booking_id,state,attempt_count) VALUES(1,'DELIVERY_UNKNOWN',1)");
    }

    private Map<String, List<Map<String, Object>>> legacySnapshot(JdbcTemplate sql) {
        var snapshot = new LinkedHashMap<String, List<Map<String, Object>>>();
        snapshot.put("flyway_v1_v2", sql.queryForList("""
            SELECT installed_rank,version,description,type,script,checksum,success
            FROM flyway_schema_history WHERE version IN ('1','2') ORDER BY installed_rank
            """));
        snapshot.put("customer", sql.queryForList("SELECT * FROM customer ORDER BY customer_id"));
        snapshot.put("staff_account", sql.queryForList("SELECT * FROM staff_account ORDER BY staff_id"));
        snapshot.put("room", sql.queryForList("""
            SELECT room_id,room_number,room_type,nightly_rate,capacity,facilities,status,deleted FROM room ORDER BY room_id
            """));
        snapshot.put("booking", sql.queryForList("""
            SELECT booking_id,customer_id,room_id,check_in,check_out,guest_name,guest_count,contact_email,
             quoted_total,hold_until,status,room_number_snapshot,room_type_snapshot,rate_snapshot
            FROM booking ORDER BY booking_id
            """));
        snapshot.put("payment", sql.queryForList("SELECT * FROM payment ORDER BY payment_id"));
        snapshot.put("membership", sql.queryForList("SELECT * FROM membership ORDER BY membership_id"));
        snapshot.put("membership_payment_record", sql.queryForList("SELECT * FROM membership_payment_record ORDER BY id"));
        snapshot.put("special_request", sql.queryForList("SELECT * FROM special_request ORDER BY id"));
        snapshot.put("reminder_log", sql.queryForList("SELECT * FROM reminder_log ORDER BY id"));
        return snapshot;
    }
}
