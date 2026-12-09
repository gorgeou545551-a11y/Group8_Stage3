package group8.resort.web;

import group8.resort.domain.*;
import group8.resort.service.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import org.springframework.util.MultiValueMap;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/customer")
public class CustomerController {
    private final BookingService bookings;
    private final RoomService rooms;
    private final PaymentService payments;
    private final MembershipService memberships;
    private final AccountService accounts;

    public CustomerController(BookingService bookings, RoomService rooms, PaymentService payments,
                              MembershipService memberships, AccountService accounts) {
        this.bookings = bookings;
        this.rooms = rooms;
        this.payments = payments;
        this.memberships = memberships;
        this.accounts = accounts;
    }

    @GetMapping
    String dashboard(@AuthenticationPrincipal Principal user, Model model) {
        model.addAttribute("membership", memberships.status(user.id()));
        var history = bookings.history(user.id());
        var now = bookings.now();
        var today = now.atZone(group8.resort.ResortApplication.BUSINESS_ZONE).toLocalDate();
        model.addAttribute("customerName", accounts.customerName(user.id(), user.email()));
        model.addAttribute("bookingCount", history.size());
        model.addAttribute("nextStay", history.stream().filter(b -> b.status() == BookingStatus.CONFIRMED && b.dates().checkOut().isAfter(today)).min(java.util.Comparator.comparing(b -> b.dates().checkIn())).orElse(null));
        model.addAttribute("pendingStay", history.stream().filter(b -> b.status() == BookingStatus.PENDING_PAYMENT && b.holdUntil().isAfter(now)).findFirst().orElse(null));
        return "customer";
    }

    @GetMapping("/bookings")
    String history(@AuthenticationPrincipal Principal user, Model model) {
        var history = bookings.history(user.id());
        model.addAttribute("bookings", history);
        model.addAttribute("bookingRooms", bookings.roomsFor(history));
        model.addAttribute("serverNow", bookings.now());
        return "history";
    }

    @GetMapping("/bookings/new")
    String newBooking(@AuthenticationPrincipal Principal user, @RequestParam long roomId,
                      @RequestParam LocalDate checkIn, @RequestParam LocalDate checkOut,
                      @RequestParam(defaultValue = "1") int guests, Model model) {
        RoomDetails details = rooms.details(roomId, new StayDates(checkIn, checkOut), user, guests);
        if (!"AVAILABLE".equals(details.availability())) {
            return "redirect:/rooms/" + roomId + "?checkIn=" + checkIn + "&checkOut=" + checkOut + "&guests=" + guests;
        }
        var form = new BookingRequest(roomId, details.dates(), accounts.customerName(user.id(), user.email()), guests, user.email(), "");
        model.addAttribute("requestToken", UUID.randomUUID());
        return bookingForm(model, details.room(), form, user.id());
    }

    @PostMapping("/bookings")
    String book(@AuthenticationPrincipal Principal user, @RequestParam long roomId,
                @RequestParam LocalDate checkIn, @RequestParam LocalDate checkOut,
                @RequestParam String guestName, @RequestParam int guestCount,
                @RequestParam String contactEmail, @RequestParam(required = false) String specialRequest,
                @RequestParam(required = false) UUID requestToken, Model model) {
        var form = new BookingRequest(roomId, new StayDates(checkIn, checkOut),
            guestName, guestCount, contactEmail, specialRequest);
        try {
            BookingDetails saved = bookings.create(user.id(), form, requestToken);
            return "redirect:/customer/bookings/" + saved.booking().id();
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
            model.addAttribute("requestToken", requestToken == null ? UUID.randomUUID() : requestToken);
            return bookingForm(model, rooms.activeRoom(roomId), form, user.id());
        }
    }

    @GetMapping("/bookings/group")
    String group(@AuthenticationPrincipal Principal user, @RequestParam LocalDate checkIn,
                 @RequestParam LocalDate checkOut, @RequestParam(defaultValue = "1") int guests,
                 @RequestParam(required = false) Long roomId, Model model) {
        var names = new org.springframework.util.LinkedMultiValueMap<String, String>();
        model.addAttribute("defaultGuests", Math.max(1, guests));
        var selected = roomId == null ? List.<Long>of() : List.of(roomId);
        if (roomId != null) {
            names.set("guestName-" + roomId, accounts.customerName(user.id(), user.email()));
            names.set("guestCount-" + roomId, Integer.toString(guests));
        }
        return groupForm(user, model, new StayDates(checkIn, checkOut), selected, names,
            user.email(), "", "", UUID.randomUUID());
    }

    @PostMapping("/bookings/group")
    String holdGroup(@AuthenticationPrincipal Principal user, @RequestParam LocalDate checkIn,
                     @RequestParam LocalDate checkOut, @RequestParam(name = "selectedRoom", required = false) List<Long> selected,
                     @RequestParam String contactEmail, @RequestParam String contactPhone,
                     @RequestParam(defaultValue = "") String specialRequest,
                     @RequestParam UUID requestToken, @RequestParam MultiValueMap<String, String> fields, Model model) {
        var dates = new StayDates(checkIn, checkOut);
        var ids = selected == null ? List.<Long>of() : selected;
        try {
            if (ids.size() > GroupBookingRequest.MAX_ROOMS) throw new RuleViolation("Choose between 1 and 20 rooms.");
            var guests = ids.stream().map(id -> new GroupBookingRequest.GuestRoom(id,
                fields.getFirst("guestName-" + id), parseGuests(fields.getFirst("guestCount-" + id)))).toList();
            var saved = bookings.createGroup(user.id(),
                new GroupBookingRequest(dates, guests, contactEmail, contactPhone, specialRequest, requestToken));
            return "redirect:/customer/bookings/" + saved.booking().id();
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
            return groupForm(user, model, dates, ids, fields, contactEmail, contactPhone, specialRequest, requestToken);
        }
    }

    private int parseGuests(String value) {
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException error) {
            throw new RuleViolation("Enter a guest count for every selected room.");
        }
    }

    private String groupForm(Principal user, Model model, StayDates dates, List<Long> selected,
                             MultiValueMap<String, String> fields, String email, String phone, String note, UUID token) {
        var choices = new ArrayList<Room>();
        try {
            choices.addAll(rooms.search(new SearchCriteria(dates, null, 1)).rooms());
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
        }
        model.addAttribute("choices", choices);
        model.addAttribute("themesByCode", rooms.themesByCode());
        if (!model.containsAttribute("defaultGuests")) model.addAttribute("defaultGuests", 1);
        model.addAttribute("dates", dates);
        model.addAttribute("selected", new HashSet<>(selected));
        model.addAttribute("fields", fields);
        model.addAttribute("contactEmail", email);
        model.addAttribute("contactPhone", phone);
        model.addAttribute("specialRequest", note);
        model.addAttribute("requestToken", token);
        model.addAttribute("activeMember", memberships.status(user.id()).active());
        return "group-book";
    }

    private String bookingForm(Model model, Room room, BookingRequest form, long customerId) {
        model.addAttribute("room", room);
        model.addAttribute("form", form);
        model.addAttribute("roomTheme", room.themeCode() == null ? null : rooms.theme(room.themeCode()));
        boolean activeMember = memberships.status(customerId).active();
        model.addAttribute("activeMember", activeMember);
        if (form.dates().checkIn() != null && form.dates().checkOut() != null) {
            long nights = form.dates().nights();
            if (nights >= 1 && nights <= 30) {
                BigDecimal subtotal = room.nightlyRate().multiply(BigDecimal.valueOf(nights));
                BigDecimal estimate = (activeMember ? subtotal.multiply(new BigDecimal("0.90")) : subtotal).setScale(2, java.math.RoundingMode.HALF_UP);
                model.addAttribute("estimatedNights", nights);
                model.addAttribute("estimatedSubtotal", subtotal);
                model.addAttribute("estimatedTotal", estimate);
                model.addAttribute("estimatedSavings", subtotal.subtract(estimate));
            }
        }
        return "book";
    }

    @GetMapping("/bookings/{id}")
    String booking(@AuthenticationPrincipal Principal user, @PathVariable int id, Model model) {
        model.addAttribute("details", bookings.view(user.id(), id));
        model.addAttribute("serverNow", bookings.now());
        return "booking-details";
    }

    @GetMapping("/bookings/{id}/payment")
    String payment(@AuthenticationPrincipal Principal user, @PathVariable int id, Model model) {
        BookingDetails detail = bookings.view(user.id(), id);
        if (!detail.payable()) {
            return "redirect:/customer/bookings/" + id;
        }
        model.addAttribute("details", detail);
        model.addAttribute("serverNow", bookings.now());
        return "payment";
    }

    @PostMapping("/bookings/{id}/payment")
    String pay(@AuthenticationPrincipal Principal user, @PathVariable int id, @RequestParam BigDecimal amount,
               @RequestParam String method, RedirectAttributes redirect) {
        try {
            payments.pay(user.id(), id, amount, method);
            redirect.addFlashAttribute("justConfirmed", true);
            return "redirect:/customer/bookings/" + id;
        } catch (RuleViolation | IllegalArgumentException error) {
            redirect.addFlashAttribute("error", error.getMessage());
            return "redirect:/customer/bookings/" + id + "/payment";
        }
    }

    @GetMapping("/membership")
    String membership(@AuthenticationPrincipal Principal user, Model model) {
        model.addAttribute("membership", memberships.status(user.id()));
        model.addAttribute("fee", MembershipService.FEE);
        return "membership";
    }

    @PostMapping("/membership")
    String join(@AuthenticationPrincipal Principal user, @RequestParam BigDecimal amount,
                @RequestParam String method, RedirectAttributes redirect) {
        try {
            memberships.join(user.id(), amount, method);
            redirect.addFlashAttribute("success", "Membership is active. Your member rate applies to new bookings.");
        } catch (RuleViolation error) {
            redirect.addFlashAttribute("error", error.getMessage());
        }
        return "redirect:/customer/membership";
    }
}
