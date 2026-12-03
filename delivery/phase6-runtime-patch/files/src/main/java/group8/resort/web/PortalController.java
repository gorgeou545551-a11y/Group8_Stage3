package group8.resort.web;

import group8.resort.domain.*;
import group8.resort.service.*;
import java.time.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
public class PortalController {
    private final AccountService accounts;
    private final RoomService rooms;
    private final Clock clock;

    public PortalController(AccountService accounts, RoomService rooms, Clock clock) {
        this.accounts = accounts;
        this.rooms = rooms;
        this.clock = clock;
    }

    @GetMapping("/")
    String entry() { return "redirect:/webjars/group8-resort/motion-v2/story-full.html"; }

    @GetMapping("/home")
    String home() { return "home"; }

    @GetMapping("/experience")
    String experience() { return "experience"; }

    @GetMapping("/login")
    String login() { return "login"; }

    @GetMapping("/register")
    String registration() { return "register"; }

    @PostMapping("/register")
    String register(@RequestParam String name, @RequestParam String email, @RequestParam String password, Model model) {
        try {
            accounts.register(new Registration(name, email, password));
            return "redirect:/login?registered";
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
            model.addAttribute("name", name);
            model.addAttribute("email", email);
            return "register";
        }
    }

    @GetMapping("/rooms")
    String rooms(@RequestParam(required = false) LocalDate checkIn, @RequestParam(required = false) LocalDate checkOut,
                 @RequestParam(required = false) RoomType type, @RequestParam(defaultValue = "1") int guests, Model model) {
        boolean searched = checkIn != null || checkOut != null || type != null || guests != 1;
        LocalDate tomorrow = LocalDate.now(clock).plusDays(1);
        model.addAttribute("checkIn", searched ? checkIn : tomorrow);
        model.addAttribute("checkOut", searched ? checkOut : tomorrow.plusDays(1));
        model.addAttribute("type", type);
        model.addAttribute("guests", guests);
        model.addAttribute("roomTypes", RoomType.values());
        model.addAttribute("searched", searched);
        try {
            model.addAttribute("rooms", searched
                ? rooms.search(new SearchCriteria(new StayDates(checkIn, checkOut), type, guests)).rooms()
                : rooms.catalogue());
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
        }
        return "rooms";
    }

    @GetMapping("/rooms/{id}")
    String details(@PathVariable long id, @RequestParam(required = false) LocalDate checkIn,
                   @RequestParam(required = false) LocalDate checkOut, @RequestParam(defaultValue = "1") int guests,
                   @AuthenticationPrincipal Principal principal, Model model) {
        if (checkIn == null && checkOut == null) {
            checkIn = LocalDate.now(clock).plusDays(1);
            checkOut = checkIn.plusDays(1);
        }
        RoomDetails details = rooms.details(id, new StayDates(checkIn, checkOut), principal, guests);
        model.addAttribute("details", details);
        model.addAttribute("guests", guests);
        return "room-details";
    }
}
