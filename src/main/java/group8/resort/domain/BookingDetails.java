package group8.resort.domain;

import java.util.List;
import java.math.BigDecimal;

public record BookingDetails(Booking booking, Receipt receipt, SpecialRequest request, boolean payable,
                             List<BookingRoom> rooms, String contactPhone) {
    public BigDecimal roomSubtotal() {
        return rooms.stream().map(BookingRoom::nightlyRate).reduce(BigDecimal.ZERO, BigDecimal::add)
            .multiply(BigDecimal.valueOf(booking.dates().nights()));
    }

    public BigDecimal memberSavings() { return roomSubtotal().subtract(booking.quotedTotal()); }

    public BookingDetails(Booking booking, Receipt receipt, SpecialRequest request, boolean payable) {
        this(booking, receipt, request, payable, List.of(new BookingRoom(booking.roomId(), booking.roomNumber(),
            booking.roomType(), booking.guestName(), booking.guestCount(), booking.nightlyRate())), null);
    }
}
