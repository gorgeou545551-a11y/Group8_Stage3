package group8.resort.service;

import group8.resort.domain.*;
import group8.resort.repository.*;
import java.time.*;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
@PreAuthorize("hasRole('STAFF')")
public class StaffService {
    private final RoomRepository rooms;
    private final BookingRepository bookings;
    private final SpecialRequestRepository requests;
    private final Clock clock;

    public StaffService(RoomRepository rooms, BookingRepository bookings, SpecialRequestRepository requests, Clock clock) {
        this.rooms = rooms;
        this.bookings = bookings;
        this.requests = requests;
        this.clock = clock;
    }

    public List<Room> rooms() { return rooms.catalogue(); }

    public Room room(long id) { return rooms.findById(id).filter(r -> !r.deleted()).orElseThrow(); }

    public List<RoomOffer> roomStates(LocalDate date) {
        return rooms.offers(new SearchCriteria(new StayDates(date, date.plusDays(1)), null, 1), clock.instant());
    }

    public record DailyInventory(LocalDate date, long available, long held, long occupied, long offline) {
        public long reserved() { return held + occupied; }
        public long total() { return reserved() + available + offline; }
    }

    public List<DailyInventory> inventory(LocalDate first) {
        return inventory(first, first.plusDays(6));
    }

    public List<DailyInventory> inventory(LocalDate first, LocalDate last) {
        var now = clock.instant();
        return first.datesUntil(last.plusDays(1)).map(date -> {
            var states = rooms.offers(new SearchCriteria(new StayDates(date, date.plusDays(1)), null, 1), now);
            long available = states.stream().filter(RoomOffer::available).count();
            long held = states.stream().filter(o -> "HELD".equals(o.availability())).count();
            long occupied = states.stream().filter(o -> "OCCUPIED".equals(o.availability())).count();
            return new DailyInventory(date, available, held, occupied, states.size() - available - held - occupied);
        }).toList();
    }

    public Map<Integer, List<BookingRoom>> bookingRooms(BookingList orders) {
        return bookings.roomsFor(orders.bookings().stream().map(BookingSummary::booking).toList());
    }

    public java.util.Set<Long> occupiedRooms(LocalDate date) { return bookings.occupiedRooms(date); }

    public List<RoomTheme> themes() { return rooms.themes(); }

    public Set<Amenity> amenities(long id) { return rooms.amenities(id); }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Room addRoom(RoomCommand command) {
        Rules.require(command.status() != null, "Select a room status.");
        return save(command, 0, command.status(), null);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Room editRoom(RoomCommand command) {
        Room room = lockActiveRoom(command.roomId());
        Rules.require(command.capacity() > 0, "Capacity must be positive.");
        if (command.capacity() < room.capacity()) {
            checkCapacityConflicts(room.id(), command.capacity());
        }
        return save(command, room.id(), room.status(), room.themeCode());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void deleteRoom(long id) {
        Room room = lockActiveRoom(id);
        checkConflicts(id);
        rooms.softDelete(room);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Room setRoomStatus(long id, RoomStatus status) {
        Room room = lockActiveRoom(id);
        Rules.require(status != null, "Select a room status.");
        if (status != RoomStatus.AVAILABLE && status != room.status()) {
            checkConflicts(id);
        }
        return rooms.save(room.setStatus(status));
    }

    public BookingList searchBookings(BookingFilter filter) {
        return bookings.search(filter);
    }

    public List<SpecialRequest> specialRequests() { return requests.findAll(); }

    public SpecialRequest updateRequestStatus(long id, RequestStatus status) {
        Rules.require(status != null, "Select a request status.");
        return requests.updateStatus(id, status);
    }

    private Room lockActiveRoom(long id) {
        Room room = rooms.lockRoom(id);
        if (room.deleted()) {
            throw new java.util.NoSuchElementException();
        }
        return room;
    }

    private void checkConflicts(long id) {
        Rules.require(bookings.findConflicts(id, clock.instant()).isEmpty(),
            "An active hold or confirmed stay prevents this change.");
    }

    private void checkCapacityConflicts(long id, int newCapacity) {
        boolean exceedsNewCapacity = bookings.maxActiveGuestCount(id, clock.instant()) > newCapacity;
        Rules.require(!exceedsNewCapacity,
            "The new capacity is below the guest count of an active hold or confirmed stay.");
    }

    private Room save(RoomCommand command, long id, RoomStatus status, String priorTheme) {
        String number = Rules.text(command.number(), 30, "Room number");
        String facilities = command.facilities() == null ? "" : command.facilities().strip();
        Rules.require(facilities.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 65535,
            "Facilities text is too long.");
        Rules.require(command.type() != null, "Select a room type.");
        Rules.require(command.capacity() > 0, "Capacity must be positive.");
        String theme = command.amenities() == null ? priorTheme : command.themeCode();
        if (theme != null && theme.isBlank()) theme = null;
        Rules.require(theme == null || rooms.theme(theme).isPresent(), "Select a valid room theme.");
        try {
            Room saved = rooms.save(new Room(id, number, command.type(), Rules.money(command.nightlyRate()),
                command.capacity(), facilities, status, false, theme));
            if (command.amenities() != null) rooms.replaceAmenities(saved.id(), command.amenities());
            return saved;
        } catch (DuplicateKeyException ex) {
            throw new RuleViolation("That room number already exists.");
        }
    }
}

