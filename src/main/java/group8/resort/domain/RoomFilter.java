package group8.resort.domain;

import java.math.BigDecimal;
import java.util.Set;

public record RoomFilter(String theme, BigDecimal minPrice, BigDecimal maxPrice, Set<Amenity> amenities,
                         String sort) {}
