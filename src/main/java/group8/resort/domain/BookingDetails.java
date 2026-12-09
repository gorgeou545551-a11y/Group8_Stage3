package group8.resort.domain;

import java.util.List;

public record BookingDetails(Booking booking, Receipt receipt, SpecialRequest request, boolean payable,
                             List<BookingRoom> rooms, String contactPhone) {
    public BookingDetails(Booking booking, Receipt receipt, SpecialRequest request, boolean payable) {
        this(booking, receipt, request, payable, List.of(new BookingRoom(booking.roomId(), booking.roomNumber(),
            booking.roomType(), booking.guestName(), booking.guestCount(), booking.nightlyRate())), null);
    }
}
