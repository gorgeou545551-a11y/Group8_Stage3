package group8.resort.domain;

import java.math.BigDecimal;
import java.time.*;
import java.util.List;

public record Booking(int id, long customerId, long roomId, StayDates dates, String guestName, int guestCount, String contactEmail, BigDecimal quotedTotal, Instant holdUntil, BookingStatus status, String roomNumber, RoomType roomType, BigDecimal nightlyRate, String contactPhone) {
    public Booking(int id, long customerId, long roomId, StayDates dates, String guestName, int guestCount,
                   String contactEmail, BigDecimal quotedTotal, Instant holdUntil, BookingStatus status,
                   String roomNumber, RoomType roomType, BigDecimal nightlyRate) {
        this(id, customerId, roomId, dates, guestName, guestCount, contactEmail, quotedTotal, holdUntil, status,
            roomNumber, roomType, nightlyRate, null);
    }
}
