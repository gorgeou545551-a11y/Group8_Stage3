package group8.resort.service;

import group8.resort.domain.*;
import group8.resort.repository.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
public class BookingService {
    private final RoomRepository rooms;
    private final CustomerRepository customers;
    private final BookingRepository bookings;
    private final MembershipRepository memberships;
    private final PaymentRepository payments;
    private final SpecialRequestRepository requests;
    private final Clock clock;

    public BookingService(RoomRepository rooms, BookingRepository bookings, MembershipRepository memberships,
                          PaymentRepository payments, SpecialRequestRepository requests, Clock clock, CustomerRepository customers) {
        this.rooms = rooms;
        this.bookings = bookings;
        this.memberships = memberships;
        this.payments = payments;
        this.requests = requests;
        this.clock = clock;
        this.customers = customers;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingDetails create(long customerId, BookingRequest request) {
        return create(customerId, request, null);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingDetails create(long customerId, BookingRequest request, UUID requestToken) {
        return reserve(customerId, new GroupBookingRequest(request.dates(),
            List.of(new GroupBookingRequest.GuestRoom(request.roomId(), request.guestName(), request.guestCount())),
            request.contactEmail(), null, request.specialRequest(), requestToken), false);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingDetails createGroup(long customerId, GroupBookingRequest request) {
        Rules.require(request.requestToken() != null, "Reload the reservation form before submitting.");
        return reserve(customerId, request, true);
    }

    private BookingDetails reserve(long customerId, GroupBookingRequest request, boolean requirePhone) {
        if (request.requestToken() != null) {
            customers.lockCustomer(customerId);
            var prior = bookings.findRequest(customerId, request.requestToken());
            if (prior.isPresent()) return details(prior.get());
        }

        String email = Rules.email(request.contactEmail());
        String phone = request.contactPhone() == null ? null : request.contactPhone().strip();
        Rules.require((phone == null && !requirePhone) || (phone != null && phone.matches("[+]?[0-9][0-9 ()-]{5,30}")
            && phone.chars().filter(Character::isDigit).count() >= 6), "Enter a valid contact phone number.");
        String note = request.specialRequest();
        Rules.require(note == null || note.codePointCount(0, note.length()) <= 500,
            "Special request must be at most 500 characters.");
        Rules.require(request.rooms() != null && !request.rooms().isEmpty()
            && request.rooms().size() <= GroupBookingRequest.MAX_ROOMS, "Choose between 1 and 20 rooms.");

        var ids = new TreeSet<Long>();
        for (var entry : request.rooms()) {
            Rules.require(entry != null && entry.roomId() > 0 && ids.add(entry.roomId()), "Choose each room only once.");
        }
        var locked = new HashMap<Long, Room>();
        for (long id : ids) locked.put(id, rooms.lockRoom(id));
        Instant now = clock.instant();
        Rules.dates(request.dates(), Clock.fixed(now, clock.getZone()));

        var assigned = new ArrayList<BookingRoom>();
        BigDecimal nightlyTotal = BigDecimal.ZERO;
        for (var entry : request.rooms()) {
            Room room = locked.get(entry.roomId());
            String name = Rules.text(entry.guestName(), 100, "Guest name");
            Rules.require(room.isBookable(entry.guestCount()), "Room " + room.number() + " cannot accommodate this booking.");
            Rules.require(bookings.findOverlaps(room.id(), request.dates(), now, null).isEmpty(),
                "Room " + room.number() + " is unavailable for these dates.");
            assigned.add(new BookingRoom(room.id(), room.number(), room.type(), name, entry.guestCount(), room.nightlyRate()));
            nightlyTotal = nightlyTotal.add(room.nightlyRate());
        }

        boolean active = memberships.findByCustomer(customerId).filter(Membership::active).isPresent();
        BigDecimal quote = Rules.money(Rules.charge(nightlyTotal.multiply(BigDecimal.valueOf(request.dates().nights())), active));
        BookingRoom first = assigned.get(0);
        Booking booking = bookings.save(new Booking(0, customerId, first.roomId(), request.dates(), first.guestName(),
            first.guestCount(), email, quote, now.plus(Duration.ofMinutes(10)), BookingStatus.PENDING_PAYMENT,
            first.number(), first.type(), first.nightlyRate()), phone, request.requestToken());
        for (BookingRoom room : assigned.subList(1, assigned.size())) bookings.addRoom(booking.id(), room);
        SpecialRequest saved = note == null || note.isBlank() ? null
            : requests.saveRequest(booking.id(), note, RequestStatus.PENDING);
        return new BookingDetails(booking, null, saved, true, List.copyOf(assigned), phone);
    }

    @Transactional(readOnly = true)
    public BookingDetails view(long customerId, int bookingId) {
        return details(bookings.findByIdAndCustomerId(bookingId, customerId).orElseThrow());
    }

    private BookingDetails details(Booking booking) {
        int id = booking.id();
        var receipt = payments.findSuccess(id).map(PaymentRecord::receipt).orElse(null);
        return new BookingDetails(booking, receipt, requests.findByBooking(id).orElse(null),
            booking.status() == BookingStatus.PENDING_PAYMENT && booking.holdUntil().isAfter(clock.instant()),
            bookings.rooms(id), bookings.contactPhone(id));
    }

    public Map<Integer, List<BookingRoom>> roomsFor(List<Booking> orders) { return bookings.roomsFor(orders); }

    public Instant now() { return clock.instant(); }

    public List<Booking> history(long customer) { return bookings.history(customer); }

    public int expireDueHolds(Instant now) { return bookings.expireDueHolds(now); }

    public int completeDueBookings(LocalDate today) { return bookings.completeDueBookings(today); }
}
