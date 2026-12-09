package group8.resort.domain;

import java.math.BigDecimal;

public record Room(long id, String number, RoomType type, BigDecimal nightlyRate, int capacity,
                   String facilities, RoomStatus status, boolean deleted, String themeCode) {
    public Room(long id, String number, RoomType type, BigDecimal nightlyRate, int capacity,
                String facilities, RoomStatus status, boolean deleted) {
        this(id, number, type, nightlyRate, capacity, facilities, status, deleted, null);
    }
    public boolean isBookable(int guests) {
        return !deleted && status == RoomStatus.AVAILABLE && guests > 0 && guests <= capacity;
    }
    public Room softDelete() {
        return new Room(id, number, type, nightlyRate, capacity, facilities, status, true, themeCode);
    }
    public Room setStatus(RoomStatus newStatus) {
        return new Room(id, number, type, nightlyRate, capacity, facilities, newStatus, deleted, themeCode);
    }
}
