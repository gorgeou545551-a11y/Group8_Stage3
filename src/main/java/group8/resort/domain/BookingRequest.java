package group8.resort.domain;

import java.math.BigDecimal;
import java.time.*;
import java.util.List;

public record BookingRequest(long roomId, StayDates dates, String guestName, int guestCount, String contactEmail, String specialRequest) {}
