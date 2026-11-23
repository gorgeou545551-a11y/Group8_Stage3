package group8.resort.repository;

import group8.resort.domain.*;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class RoomRepository extends JdbcRepository {
    private static final RowMapper<Room> ROOM = (r,n) -> new Room(r.getLong("room_id"),
        r.getString("room_number"), RoomType.valueOf(r.getString("room_type")), r.getBigDecimal("nightly_rate"),
        r.getInt("capacity"), r.getString("facilities"), RoomStatus.valueOf(r.getString("status")), r.getBoolean("deleted"));

    public RoomRepository(JdbcTemplate sql) { super(sql); }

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
                SELECT 1 FROM booking b WHERE b.room_id=r.room_id
                  AND b.check_in<? AND b.check_out>? AND
            """ + BookingRepository.ACTIVE + ") ORDER BY r.room_number",
            ROOM, criteria.guestCount(), type, type, criteria.dates().checkOut(), criteria.dates().checkIn(), utc(now)));
    }

    public Room save(Room room) {
        if (room.id() == 0) {
            long id = insert("""
                INSERT INTO room(room_number,room_type,nightly_rate,capacity,facilities,status)
                VALUES(?,?,?,?,?,?)
                """, room.number(), room.type().name(), room.nightlyRate(), room.capacity(),
                room.facilities(), room.status().name());
            return findById(id).orElseThrow();
        }
        sql.update("""
            UPDATE room SET room_number=?,room_type=?,nightly_rate=?,capacity=?,facilities=?,status=?
            WHERE room_id=? AND deleted=FALSE
            """, room.number(), room.type().name(), room.nightlyRate(), room.capacity(), room.facilities(),
            room.status().name(), room.id());
        return findById(room.id()).orElseThrow();
    }

    public Room softDelete(Room room) {
        Room deleted = room.softDelete();
        sql.update("UPDATE room SET deleted=TRUE WHERE room_id=?", room.id());
        return deleted;
    }
}
