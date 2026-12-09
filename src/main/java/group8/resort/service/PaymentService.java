package group8.resort.service;

import group8.resort.domain.*;
import group8.resort.repository.*;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
public class PaymentService {
    public record BookingConfirmed(int bookingId) {}

    private final BookingRepository bookings;
    private final RoomRepository rooms;
    private final PaymentRepository payments;
    private final Clock clock;
    private final ApplicationEventPublisher events;

    public PaymentService(BookingRepository bookings, RoomRepository rooms, PaymentRepository payments,
                          Clock clock, ApplicationEventPublisher events) {
        this.bookings = bookings;
        this.rooms = rooms;
        this.payments = payments;
        this.clock = clock;
        this.events = events;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Receipt pay(long customerId, int bookingId, BigDecimal amount, String method) {
        bookings.findRoomIdByBookingAndCustomer(bookingId, customerId).orElseThrow();
        var assignments = bookings.rooms(bookingId);
        var locked = new java.util.HashMap<Long, Room>();
        assignments.stream().map(BookingRoom::roomId).sorted().forEach(id -> locked.put(id, rooms.lockRoom(id)));
        Booking booking = bookings.lockOwnedBooking(bookingId, customerId).orElseThrow();
        var prior = payments.findSuccess(bookingId);
        if (prior.isPresent()) {
            return prior.get().receipt();
        }
        Instant now = clock.instant();
        Rules.require(booking.status() == BookingStatus.PENDING_PAYMENT && booking.holdUntil().isAfter(now),
            "The booking hold has expired.");
        // Recheck the current capacity against the held guest count before invoking the simulator.
        Rules.require(assignments.stream().allMatch(room -> locked.get(room.roomId()).isBookable(room.guestCount()))
            && bookings.recheckAvailability(bookingId, now),
            "The room is no longer available for this stay.");
        BigDecimal submitted = Rules.money(amount);
        Payment payment = new Payment(bookingId, bookingId, submitted.doubleValue(), method);
        Rules.require(payment.processPayment(), "The simulated payment failed. You can retry before the hold expires.");
        Instant paidAt = clock.instant();
        Rules.require(booking.holdUntil().isAfter(paidAt), "The booking hold has expired.");
        PaymentRecord record = payments.saveSuccess(bookingId, booking.quotedTotal(), method, paidAt);
        bookings.confirm(bookingId, paidAt);
        events.publishEvent(new BookingConfirmed(bookingId));
        return record.receipt();
    }
}
