package group8.resort.web;

import group8.resort.domain.*;
import group8.resort.service.*;
import java.math.BigDecimal;
import java.time.LocalDate;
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

    public CustomerController(BookingService bookings, RoomService rooms, PaymentService payments,
                              MembershipService memberships) {
        this.bookings = bookings;
        this.rooms = rooms;
        this.payments = payments;
        this.memberships = memberships;
    }

    @GetMapping
    String dashboard(@AuthenticationPrincipal Principal user, Model model) {
        model.addAttribute("membership", memberships.status(user.id()));
        return "customer";
    }

    @GetMapping("/bookings")
    String history(@AuthenticationPrincipal Principal user, Model model) {
        model.addAttribute("bookings", bookings.history(user.id()));
        return "history";
    }

    @GetMapping("/bookings/new")
    String newBooking(@AuthenticationPrincipal Principal user, @RequestParam long roomId,
                      @RequestParam LocalDate checkIn, @RequestParam LocalDate checkOut,
                      @RequestParam(defaultValue = "1") int guests, Model model) {
        RoomDetails details = rooms.details(roomId, new StayDates(checkIn, checkOut), user, guests);
        var form = new BookingRequest(roomId, details.dates(), "", guests, user.email(), "");
        return bookingForm(model, details.room(), form);
    }

    @PostMapping("/bookings")
    String book(@AuthenticationPrincipal Principal user, @RequestParam long roomId,
                @RequestParam LocalDate checkIn, @RequestParam LocalDate checkOut,
                @RequestParam String guestName, @RequestParam int guestCount,
                @RequestParam String contactEmail, @RequestParam(required = false) String specialRequest,
                Model model) {
        var form = new BookingRequest(roomId, new StayDates(checkIn, checkOut),
            guestName, guestCount, contactEmail, specialRequest);
        try {
            BookingDetails saved = bookings.create(user.id(), form);
            return "redirect:/customer/bookings/" + saved.booking().id();
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
            return bookingForm(model, rooms.activeRoom(roomId), form);
        }
    }

    private String bookingForm(Model model, Room room, BookingRequest form) {
        model.addAttribute("room", room);
        model.addAttribute("form", form);
        return "book";
    }

    @GetMapping("/bookings/{id}")
    String booking(@AuthenticationPrincipal Principal user, @PathVariable int id, Model model) {
        model.addAttribute("details", bookings.view(user.id(), id));
        return "booking-details";
    }

    @GetMapping("/bookings/{id}/payment")
    String payment(@AuthenticationPrincipal Principal user, @PathVariable int id, Model model) {
        BookingDetails detail = bookings.view(user.id(), id);
        if (!detail.payable()) {
            return "redirect:/customer/bookings/" + id;
        }
        model.addAttribute("details", detail);
        return "payment";
    }

    @PostMapping("/bookings/{id}/payment")
    String pay(@AuthenticationPrincipal Principal user, @PathVariable int id, @RequestParam BigDecimal amount,
               @RequestParam String method, RedirectAttributes redirect) {
        try {
            payments.pay(user.id(), id, amount, method);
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
        } catch (RuleViolation error) {
            redirect.addFlashAttribute("error", error.getMessage());
        }
        return "redirect:/customer/membership";
    }
}
