package group8.resort.domain;

import java.math.BigDecimal;
import java.time.*;
import java.util.List;

public record MembershipDetails(boolean active, LocalDate startDate) {}
