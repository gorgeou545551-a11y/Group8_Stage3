package group8.resort.service;

import group8.resort.domain.*;
import group8.resort.repository.*;
import java.time.Clock;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class RoomService {
    private final RoomRepository rooms;
    private final BookingRepository bookings;
    private final MembershipRepository memberships;
    private final Clock clock;

    public RoomService(RoomRepository rooms, BookingRepository bookings, MembershipRepository memberships, Clock clock) {
        this.rooms = rooms;
        this.bookings = bookings;
        this.memberships = memberships;
        this.clock = clock;
    }

    public RoomList search(SearchCriteria criteria) {
        Rules.dates(criteria.dates(), clock);
        Rules.require(criteria.guestCount() > 0, "Guest count must be positive.");
        return rooms.findAvailable(criteria, clock.instant());
    }

    public List<RoomOffer> offers(SearchCriteria criteria) {
        Rules.dates(criteria.dates(), clock);
        Rules.require(criteria.guestCount() > 0, "Guest count must be positive.");
        return rooms.offers(criteria, clock.instant());
    }

    public List<Room> catalogue() { return rooms.catalogue(); }

    public Room activeRoom(long id) {
        return rooms.findById(id).filter(room -> !room.deleted()).orElseThrow();
    }

    public RoomDetails details(long id, StayDates dates, Principal customer) {
        return details(id, dates, customer, 1);
    }

    public RoomDetails details(long id, StayDates dates, Principal customer, int guests) {
        Room room = activeRoom(id);
        Rules.require(guests > 0, "Guest count must be positive.");
        Rules.dates(dates, clock);
        String availability = room.status().name();
        if (room.status() == RoomStatus.AVAILABLE) {
            var overlaps = bookings.findOverlaps(id, dates, clock.instant(), null);
            if (overlaps.stream().anyMatch(b -> b.status() == BookingStatus.CONFIRMED)) availability = "OCCUPIED";
            else if (!overlaps.isEmpty()) availability = "HELD";
            else if (!room.isBookable(guests)) availability = "INSUFFICIENT_CAPACITY";
        }
        boolean active = customer != null && "CUSTOMER".equals(customer.role())
            && memberships.findByCustomer(customer.id()).filter(Membership::active).isPresent();
        return new RoomDetails(room, dates, availability, active ? Rules.charge(room.nightlyRate(), true) : null);
    }
}
