package group8.resort.domain;

import java.math.BigDecimal;

public record BookingRoom(long roomId, String number, RoomType type, String guestName,
                          int guestCount, BigDecimal nightlyRate) {}
