package group8.resort.web;

import group8.resort.domain.*;
import group8.resort.service.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.Set;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/staff")
public class StaffController {
    private final StaffService staff;
    private final Clock clock;

    public StaffController(StaffService staff, Clock clock) {
        this.staff = staff;
        this.clock = clock;
    }

    @GetMapping
    String dashboard(Model model) {
        var states = staff.roomStates(LocalDate.now(clock));
        model.addAttribute("availableRooms", states.stream().filter(RoomOffer::available).count());
        model.addAttribute("occupiedRooms", states.stream().filter(o -> "OCCUPIED".equals(o.availability())).count());
        model.addAttribute("heldRooms", states.stream().filter(o -> "HELD".equals(o.availability())).count());
        model.addAttribute("pendingRequests", staff.specialRequests().stream().filter(r -> r.status() == RequestStatus.PENDING).count());
        return "staff";
    }

    @GetMapping("/rooms")
    String rooms(@RequestParam(required = false) LocalDate date,
                 @RequestParam(required = false) LocalDate through, Model model) {
        LocalDate selected = date == null ? LocalDate.now(clock) : date;
        LocalDate last = through == null ? selected.plusDays(6) : through;
        if (last.isBefore(selected) || last.isAfter(selected.plusDays(29))) {
            model.addAttribute("error", "Choose an inventory range from 1 to 30 days.");
            last = selected.plusDays(6);
        }
        model.addAttribute("date", selected);
        model.addAttribute("through", last);
        var rooms = staff.rooms();
        model.addAttribute("rooms", rooms);
        var states = staff.roomStates(selected);
        model.addAttribute("roomStates", states);
        model.addAttribute("stateByRoom", states.stream().collect(
            java.util.stream.Collectors.toMap(o -> o.room().id(), RoomOffer::availability)));
        var inventory = staff.inventory(selected, last);
        model.addAttribute("inventory", inventory);
        model.addAttribute("inventoryDays", inventory.size());
        model.addAttribute("peakReserved", inventory.stream().mapToLong(StaffService.DailyInventory::reserved).max().orElse(0));
        return "staff-rooms";
    }

    @GetMapping("/rooms/new")
    String newRoom(@RequestParam(required = false) LocalDate date,
                   @RequestParam(required = false) LocalDate through, Model model) {
        model.addAttribute("date", date);
        model.addAttribute("through", through);
        return form(model, new Room(0,"",RoomType.STANDARD,BigDecimal.ZERO,1,"",RoomStatus.AVAILABLE,false));
    }

    @GetMapping("/rooms/{id}")
    String editRoom(@PathVariable long id, @RequestParam(required = false) LocalDate date,
                    @RequestParam(required = false) LocalDate through, Model model) {
        model.addAttribute("date", date);
        model.addAttribute("through", through);
        return form(model, staff.room(id));
    }

    @PostMapping("/rooms/{id}")
    String save(@PathVariable long id, @RequestParam String number, @RequestParam RoomType type,
                @RequestParam BigDecimal nightlyRate, @RequestParam int capacity,
                @RequestParam(defaultValue = "") String facilities,
                @RequestParam(defaultValue = "AVAILABLE") RoomStatus status,
                @RequestParam(defaultValue = "false") boolean catalogueFields,
                @RequestParam(required = false) String themeCode, @RequestParam(required = false) Set<Amenity> amenity,
                @RequestParam(required = false) LocalDate date, @RequestParam(required = false) LocalDate through,
                Model model, RedirectAttributes redirect) {
        Set<Amenity> selected = catalogueFields ? (amenity == null ? Set.of() : amenity) : null;
        RoomCommand command = new RoomCommand(id, number, type, nightlyRate, capacity, facilities, status, themeCode, selected);
        try {
            if (id == 0) {
                staff.addRoom(command);
            } else {
                staff.editRoom(command);
            }
            redirect.addFlashAttribute("success", "Room saved.");
            return roomListRedirect(id, date, through, redirect);
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
            model.addAttribute("date", date);
            model.addAttribute("through", through);
            model.addAttribute("selectedAmenities", selected == null ? Set.of() : selected);
            return form(model, new Room(id, number, type, nightlyRate, capacity, facilities, status, false, themeCode));
        }
    }

    private String roomListRedirect(long id, LocalDate date, LocalDate through, RedirectAttributes redirect) {
        if (date == null && through == null) return "redirect:/staff/rooms";
        if (date != null) redirect.addAttribute("date", date.toString());
        if (through != null) redirect.addAttribute("through", through.toString());
        return "redirect:/staff/rooms#" + (id == 0 ? "add-room" : "edit-room-" + id);
    }

    @PostMapping("/rooms/{id}/status")
    String status(@PathVariable long id, @RequestParam RoomStatus status,
                  @RequestParam(required = false) LocalDate date, @RequestParam(required = false) LocalDate through,
                  RedirectAttributes redirect) {
        try {
            staff.setRoomStatus(id, status);
            redirect.addFlashAttribute("success", "Room status updated.");
        } catch (RuleViolation error) {
            redirect.addFlashAttribute("error", error.getMessage());
        }
        return roomListRedirect(id, date, through, redirect);
    }

    @PostMapping("/rooms/{id}/delete")
    String delete(@PathVariable long id, @RequestParam(required = false) LocalDate date,
                  @RequestParam(required = false) LocalDate through, RedirectAttributes redirect) {
        try {
            staff.deleteRoom(id);
            redirect.addFlashAttribute("success", "Room removed from the catalogue.");
        } catch (RuleViolation error) {
            redirect.addFlashAttribute("error", error.getMessage());
        }
        return roomListRedirect(0, date, through, redirect);
    }

    @GetMapping("/bookings")
    String bookings(@RequestParam(required = false) Integer bookingId, @RequestParam(required = false) String customer,
                    @RequestParam(required = false) LocalDate date, @RequestParam(required = false) BookingStatus status,
                    Model model) {
        BookingFilter filter = new BookingFilter(bookingId, customer == null || customer.isBlank() ? null : customer.strip(),
            date, status);
        model.addAttribute("filter", filter);
        model.addAttribute("statuses", BookingStatus.values());
        var orders = staff.searchBookings(filter);
        model.addAttribute("bookings", orders.bookings());
        model.addAttribute("bookingRooms", staff.bookingRooms(orders));
        return "staff-bookings";
    }

    @GetMapping("/requests")
    String requests(Model model) {
        model.addAttribute("requests", staff.specialRequests());
        model.addAttribute("statuses", RequestStatus.values());
        return "staff-requests";
    }

    @PostMapping("/requests/{id}")
    String requestStatus(@PathVariable long id, @RequestParam RequestStatus status, RedirectAttributes redirect) {
        try {
            staff.updateRequestStatus(id, status);
            redirect.addFlashAttribute("success", "Request status updated.");
        } catch (RuleViolation error) {
            redirect.addFlashAttribute("error", error.getMessage());
        }
        return "redirect:/staff/requests";
    }

    private String form(Model model, Room room) {
        model.addAttribute("room", room);
        model.addAttribute("types", RoomType.values());
        model.addAttribute("themes", staff.themes());
        model.addAttribute("amenityOptions", Amenity.values());
        if (!model.containsAttribute("selectedAmenities")) {
            model.addAttribute("selectedAmenities", room.id() == 0 ? Set.of() : staff.amenities(room.id()));
        }
        model.addAttribute("statuses", RoomStatus.values());
        return "staff-room-form";
    }
}
