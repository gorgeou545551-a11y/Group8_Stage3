package group8.resort.domain;

public enum Amenity {
    WIFI("Wi-Fi"), BALCONY("Balcony"), KITCHENETTE("Kitchenette"), PRIVATE_BATHROOM("Private bathroom"),
    TWIN_BEDS("Twin beds"), KING_BED("King bed"), TWO_BEDROOMS("Two bedrooms");

    private final String label;

    Amenity(String label) { this.label = label; }

    public String label() { return label; }
}
