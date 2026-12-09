package group8.resort.repository;

import group8.resort.domain.*;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class RoomRepository extends JdbcRepository {
    private static final RowMapper<Room> ROOM = (r,n) -> new Room(r.getLong("room_id"),
        r.getString("room_number"), RoomType.valueOf(r.getString("room_type")), r.getBigDecimal("nightly_rate"),
        r.getInt("capacity"), r.getString("facilities"), RoomStatus.valueOf(r.getString("status")), r.getBoolean("deleted"), r.getString("theme_code"));

    public RoomRepository(JdbcTemplate sql) { super(sql); }

    private static final RowMapper<RoomTheme> THEME = (r,n) -> new RoomTheme(r.getString("code"),
        r.getString("name"), r.getString("image_file"), r.getString("description"), r.getInt("concept_capacity"));

    public List<RoomTheme> themes() {
        return sql.query("SELECT * FROM room_theme ORDER BY display_order", THEME);
    }

    public Optional<RoomTheme> theme(String code) {
        return one("SELECT * FROM room_theme WHERE code=?", THEME, code);
    }

    public Set<Amenity> amenities(long roomId) {
        var tags = EnumSet.noneOf(Amenity.class);
        tags.addAll(sql.query("SELECT amenity_code FROM room_amenity WHERE room_id=?",
            (r,n) -> Amenity.valueOf(r.getString(1)), roomId));
        return tags;
    }

    public Map<Long, Set<Amenity>> catalogueAmenities() {
        var tags = new HashMap<Long, Set<Amenity>>();
        sql.query("""
            SELECT a.room_id, a.amenity_code FROM room_amenity a JOIN room r ON r.room_id=a.room_id WHERE r.deleted=FALSE
            """, r -> {
                tags.computeIfAbsent(r.getLong("room_id"), id -> EnumSet.noneOf(Amenity.class))
                    .add(Amenity.valueOf(r.getString("amenity_code")));
            });
        return tags;
    }

    public void replaceAmenities(long roomId, Set<Amenity> amenities) {
        sql.update("DELETE FROM room_amenity WHERE room_id=?", roomId);
        for (Amenity tag : amenities) {
            sql.update("INSERT INTO room_amenity(room_id,amenity_code) VALUES(?,?)", roomId, tag.name());
        }
    }

    public Optional<Room> findById(long id) {
        return one("SELECT * FROM room WHERE room_id=?", ROOM, id);
    }

    public Room lockRoom(long id) {
        return one("SELECT * FROM room WHERE room_id=? FOR UPDATE", ROOM, id).orElseThrow();
    }

    public List<Room> catalogue() {
        return sql.query("SELECT * FROM room WHERE deleted=FALSE ORDER BY room_number", ROOM);
    }

    public RoomList findAvailable(SearchCriteria criteria, Instant now) {
        String type = criteria.type() == null ? null : criteria.type().name();
        return new RoomList(sql.query("""
            SELECT r.* FROM room r
            WHERE r.deleted=FALSE AND r.status='AVAILABLE' AND r.capacity>=?
              AND (? IS NULL OR r.room_type=?)
              AND NOT EXISTS (
                SELECT 1 FROM booking_room_all br JOIN booking b ON b.booking_id=br.booking_id WHERE br.room_id=r.room_id
                  AND b.check_in<? AND b.check_out>? AND
            """ + BookingRepository.ACTIVE + ") ORDER BY r.room_number",
            ROOM, criteria.guestCount(), type, type, criteria.dates().checkOut(), criteria.dates().checkIn(), utc(now)));
    }

    public List<RoomOffer> offers(SearchCriteria criteria, Instant now) {
        String type = criteria.type() == null ? null : criteria.type().name();
        return sql.query("""
            SELECT r.*, CASE
              WHEN r.status <> 'AVAILABLE' THEN r.status
              WHEN EXISTS (SELECT 1 FROM booking_room_all br JOIN booking b ON b.booking_id=br.booking_id WHERE br.room_id=r.room_id
                  AND b.check_in<? AND b.check_out>? AND b.status='CONFIRMED') THEN 'OCCUPIED'
              WHEN EXISTS (SELECT 1 FROM booking_room_all br JOIN booking b ON b.booking_id=br.booking_id WHERE br.room_id=r.room_id
                  AND b.check_in<? AND b.check_out>? AND b.status='PENDING_PAYMENT' AND b.hold_until>?) THEN 'HELD'
              ELSE 'AVAILABLE' END AS availability
            FROM room r WHERE r.deleted=FALSE AND r.capacity>=? AND (? IS NULL OR r.room_type=?)
            ORDER BY r.room_number
            """, (r,n) -> new RoomOffer(ROOM.mapRow(r,n), r.getString("availability")),
            criteria.dates().checkOut(), criteria.dates().checkIn(), criteria.dates().checkOut(),
            criteria.dates().checkIn(), utc(now), criteria.guestCount(), type, type);
    }

    public Room save(Room room) {
        if (room.id() == 0) {
            long id = insert("""
                INSERT INTO room(room_number,room_type,nightly_rate,capacity,facilities,status,theme_code)
                VALUES(?,?,?,?,?,?,?)
                """, room.number(), room.type().name(), room.nightlyRate(), room.capacity(),
                room.facilities(), room.status().name(), room.themeCode());
            return findById(id).orElseThrow();
        }
        sql.update("""
            UPDATE room SET room_number=?,room_type=?,nightly_rate=?,capacity=?,facilities=?,status=?,theme_code=?
            WHERE room_id=? AND deleted=FALSE
            """, room.number(), room.type().name(), room.nightlyRate(), room.capacity(), room.facilities(),
            room.status().name(), room.themeCode(), room.id());
        return findById(room.id()).orElseThrow();
    }

    public Room softDelete(Room room) {
        Room deleted = room.softDelete();
        sql.update("UPDATE room SET deleted=TRUE WHERE room_id=?", room.id());
        return deleted;
    }
}
