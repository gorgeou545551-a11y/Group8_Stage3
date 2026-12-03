package group8.resort.service;

import group8.resort.domain.*;
import group8.resort.repository.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
public class BookingService {
    private final RoomRepository rooms;
    private final BookingRepository bookings;
    private final MembershipRepository memberships;
    private final PaymentRepository payments;
    private final SpecialRequestRepository requests;
    private final Clock clock;

    public BookingService(RoomRepository rooms, BookingRepository bookings, MembershipRepository memberships,
                          PaymentRepository payments, SpecialRequestRepository requests, Clock clock) {
        this.rooms = rooms;
        this.bookings = bookings;
        this.memberships = memberships;
        this.payments = payments;
        this.requests = requests;
        this.clock = clock;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingDetails create(long customerId, BookingRequest request) {
        String name = Rules.text(request.guestName(), 100, "Guest name");
        String email = Rules.email(request.contactEmail());
        String note = request.specialRequest();
        Rules.require(note == null || note.codePointCount(0, note.length()) <= 500,
            "Special request must be at most 500 characters.");
        Room room = rooms.lockRoom(request.roomId());
        Instant now = clock.instant();
        Rules.dates(request.dates(), Clock.fixed(now, clock.getZone()));
        Rules.require(room.isBookable(request.guestCount()), "The room cannot accommodate this booking.");
        Rules.require(bookings.findOverlaps(room.id(), request.dates(), now, null).isEmpty(),
            "The room is unavailable for these dates.");

        boolean active = memberships.findByCustomer(customerId).filter(Membership::active).isPresent();
        BigDecimal quote = Rules.money(Rules.charge(
            room.nightlyRate().multiply(BigDecimal.valueOf(request.dates().nights())), active));
        Booking booking = bookings.save(new Booking(0, customerId, room.id(), request.dates(), name,
            request.guestCount(), email, quote, now.plus(Duration.ofMinutes(10)), BookingStatus.PENDING_PAYMENT,
            room.number(), room.type(), room.nightlyRate()));
        SpecialRequest saved = note == null || note.isBlank() ? null
            : requests.saveRequest(booking.id(), note, RequestStatus.PENDING);
        return new BookingDetails(booking, null, saved, true);
    }

    @Transactional(readOnly = true)
    public BookingDetails view(long customerId, int bookingId) {
        Booking booking = bookings.findByIdAndCustomerId(bookingId, customerId).orElseThrow();
        var receipt = payments.findSuccess(bookingId).map(PaymentRecord::receipt).orElse(null);
        return new BookingDetails(booking, receipt, requests.findByBooking(bookingId).orElse(null),
            booking.status() == BookingStatus.PENDING_PAYMENT && booking.holdUntil().isAfter(clock.instant()));
    }

    public Instant now() { return clock.instant(); }

    public List<Booking> history(long customer) { return bookings.history(customer); }

    public int expireDueHolds(Instant now) { return bookings.expireDueHolds(now); }

    public int completeDueBookings(LocalDate today) { return bookings.completeDueBookings(today); }
}
