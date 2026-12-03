package group8.resort.domain;

public record RoomOffer(Room room, String availability) {
    public boolean available() { return "AVAILABLE".equals(availability); }
}
