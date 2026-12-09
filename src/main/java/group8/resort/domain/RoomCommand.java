package group8.resort.domain;

import java.math.BigDecimal;
import java.util.Set;

public record RoomCommand(long roomId, String number, RoomType type, BigDecimal nightlyRate, int capacity,
                          String facilities, RoomStatus status, String themeCode, Set<Amenity> amenities) {
    public RoomCommand(long roomId, String number, RoomType type, BigDecimal nightlyRate, int capacity,
                       String facilities, RoomStatus status) {
        this(roomId, number, type, nightlyRate, capacity, facilities, status, null, null);
    }
}
