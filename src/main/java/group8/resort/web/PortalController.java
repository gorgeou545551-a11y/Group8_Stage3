package group8.resort.web;

import group8.resort.domain.*;
import group8.resort.service.*;
import java.time.*;
import java.math.BigDecimal;
import java.util.Set;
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
                 @RequestParam(required = false) RoomType type, @RequestParam(defaultValue = "1") int guests,
                 @RequestParam(defaultValue = "all") String availability,
                 @RequestParam(defaultValue = "default") String sort,
                 @RequestParam(required = false) String theme,
                 @RequestParam(required = false) BigDecimal minPrice, @RequestParam(required = false) BigDecimal maxPrice,
                 @RequestParam(required = false) Set<Amenity> amenity, Model model) {
        boolean datesSpecified = checkIn != null || checkOut != null;
        boolean searched = datesSpecified || type != null || guests != 1 || theme != null || minPrice != null
            || maxPrice != null || amenity != null;
        var selectedAmenities = amenity == null ? Set.<Amenity>of() : amenity;
        LocalDate tomorrow = LocalDate.now(clock).plusDays(1);
        model.addAttribute("checkIn", datesSpecified ? checkIn : tomorrow);
        model.addAttribute("checkOut", datesSpecified ? checkOut : tomorrow.plusDays(1));
        model.addAttribute("type", type);
        model.addAttribute("guests", guests);
        model.addAttribute("roomTypes", RoomType.values());
        model.addAttribute("searched", searched);
        var themes = rooms.themes();
        model.addAttribute("themes", themes);
        model.addAttribute("themesByCode", themes.stream().collect(java.util.stream.Collectors.toMap(RoomTheme::code, t -> t)));
        model.addAttribute("filterTheme", theme);
        model.addAttribute("amenityOptions", Amenity.values());
        model.addAttribute("selectedAmenities", selectedAmenities);
        model.addAttribute("minPrice", minPrice);
        model.addAttribute("maxPrice", maxPrice);
        try {
            StayDates dates = new StayDates(datesSpecified ? checkIn : tomorrow, datesSpecified ? checkOut : tomorrow.plusDays(1));
            var offers = rooms.offers(new SearchCriteria(dates, type, guests),
                new RoomFilter(theme, minPrice, maxPrice, selectedAmenities, sort));
            model.addAttribute("availableCount", offers.stream().filter(RoomOffer::available).count());
            model.addAttribute("offerCount", offers.size());
            model.addAttribute("nights", dates.nights());
            model.addAttribute("availability", availability);
            model.addAttribute("sort", sort);
            var visible = offers.stream().filter(o -> !"available".equals(availability) || o.available());
            model.addAttribute("offers", visible.toList());
        } catch (RuleViolation error) {
            model.addAttribute("error", error.getMessage());
        }
        return "rooms";
    }

    @GetMapping("/rooms/theme/{code}")
    String theme(@PathVariable String code, Model model) {
        model.addAttribute("theme", rooms.theme(code));
        return "room-theme";
    }

    @GetMapping("/rooms/{id}")
    String details(@PathVariable long id, @RequestParam(required = false) LocalDate checkIn,
                   @RequestParam(required = false) LocalDate checkOut, @RequestParam(defaultValue = "1") int guests,
                   @RequestParam(required = false) RoomType type,
                   @RequestParam(defaultValue = "all") String availability,
                   @RequestParam(defaultValue = "default") String sort,
                   @AuthenticationPrincipal Principal principal, Model model) {
        if (checkIn == null && checkOut == null) {
            checkIn = LocalDate.now(clock).plusDays(1);
            checkOut = checkIn.plusDays(1);
        }
        RoomDetails details = rooms.details(id, new StayDates(checkIn, checkOut), principal, guests);
        model.addAttribute("details", details);
        model.addAttribute("roomTheme", details.room().themeCode() == null ? null : rooms.theme(details.room().themeCode()));
        model.addAttribute("amenities", rooms.amenities(id));
        model.addAttribute("type", type);
        model.addAttribute("availability", availability);
        model.addAttribute("sort", sort);
        model.addAttribute("estimate", details.room().nightlyRate().multiply(java.math.BigDecimal.valueOf(details.dates().nights())));
        model.addAttribute("memberEstimate", details.memberRate() == null ? null : details.room().nightlyRate().multiply(java.math.BigDecimal.valueOf(details.dates().nights())).multiply(new java.math.BigDecimal("0.90")).setScale(2, java.math.RoundingMode.HALF_UP));
        model.addAttribute("guests", guests);
        return "room-details";
    }
}
