package group8.resort.service;

import group8.resort.domain.*;
import group8.resort.repository.*;
import java.time.Clock;
import java.util.*;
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

    public List<RoomOffer> offers(SearchCriteria criteria, RoomFilter filter) {
        if (filter.minPrice() != null) Rules.money(filter.minPrice());
        if (filter.maxPrice() != null) Rules.money(filter.maxPrice());
        Rules.require(filter.minPrice() == null || filter.maxPrice() == null
            || filter.minPrice().compareTo(filter.maxPrice()) <= 0, "Minimum price must not exceed maximum price.");
        if (filter.theme() != null && !filter.theme().isBlank()) {
            Rules.require(rooms.theme(filter.theme()).isPresent(), "Select a valid theme.");
        }
        var tags = filter.amenities().isEmpty() ? Map.<Long, Set<Amenity>>of() : rooms.catalogueAmenities();
        var visible = offers(criteria).stream().filter(offer -> {
            Room room = offer.room();
            return (filter.theme() == null || filter.theme().isBlank() || filter.theme().equals(room.themeCode()))
                && (filter.minPrice() == null || room.nightlyRate().compareTo(filter.minPrice()) >= 0)
                && (filter.maxPrice() == null || room.nightlyRate().compareTo(filter.maxPrice()) <= 0)
                && tags.getOrDefault(room.id(), Set.of()).containsAll(filter.amenities());
        });
        return switch (filter.sort()) {
            case "price" -> visible.sorted(Comparator.comparing(o -> o.room().nightlyRate())).toList();
            case "price-desc" -> visible.sorted(Comparator.comparing((RoomOffer o) -> o.room().nightlyRate()).reversed()).toList();
            case "capacity" -> visible.sorted(Comparator.comparingInt(o -> o.room().capacity())).toList();
            default -> visible.toList();
        };
    }

    public List<RoomTheme> themes() { return rooms.themes(); }

    public Map<String, RoomTheme> themesByCode() {
        return themes().stream().collect(java.util.stream.Collectors.toUnmodifiableMap(RoomTheme::code, theme -> theme));
    }

    public RoomTheme theme(String code) { return rooms.theme(code).orElseThrow(); }

    public Set<Amenity> amenities(long roomId) { return rooms.amenities(roomId); }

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
