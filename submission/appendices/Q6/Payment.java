public class Payment {
  private int paymentID;
  private int bookingID;
  private double amount;
  private String paymentMethod; // Example: "Alipay", "Wechat"
  private boolean isProcessed;

  public Payment(int paymentID, int bookingID, double amount, String paymentMethod) {
    this.paymentID = paymentID;
    this.bookingID = bookingID;
    this.amount = amount;
    this.paymentMethod = paymentMethod;
    this.isProcessed = false;
  }

  public boolean processPayment() throws IllegalArgumentException {
    // Q6.1 - Fill in the Code
    java.math.BigDecimal expected = group8.resort.integration.payment
        .PaymentDependencies.bookingAmountLookup().findAmount(bookingID);
    if (!Double.isFinite(amount) || expected.compareTo(
        java.math.BigDecimal.valueOf(amount).setScale(2,
            java.math.RoundingMode.HALF_UP)) != 0) {
      throw new IllegalArgumentException("Amount must match booking total.");
    }
    if (!"Alipay".equals(paymentMethod) && !"Wechat".equals(paymentMethod)) {
      throw new IllegalArgumentException("Select Alipay or Wechat.");
    }
    if (!isProcessed) {
      isProcessed = group8.resort.integration.payment
          .PaymentDependencies.simulator().process(paymentMethod);
    }
    return isProcessed;
  }

  public boolean isProcessed() {
    return isProcessed;
  }

  public double getAmount() {
    return amount;
  }
}