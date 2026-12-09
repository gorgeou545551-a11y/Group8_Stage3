package group8.resort.domain;

import java.util.List;
import java.util.UUID;

public record GroupBookingRequest(StayDates dates, List<GuestRoom> rooms, String contactEmail,
                                  String contactPhone, String specialRequest, UUID requestToken) {
    public static final int MAX_ROOMS = 20;

    public record GuestRoom(long roomId, String guestName, int guestCount) {}
}
