import group8.resort.integration.payment.PaymentDependencies;
import java.math.BigDecimal;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

final class PaymentProbe {
  private static void check(boolean condition, String message) {
    if (!condition) throw new AssertionError(message);
  }

  private static void rejected(Payment payment, AtomicInteger calls) {
    int before = calls.get();
    try {
      payment.processPayment();
      throw new AssertionError("Expected IllegalArgumentException");
    } catch (IllegalArgumentException expected) {
      check(!payment.isProcessed() && calls.get() == before, "Rejection changed state");
    }
  }

  public static void main(String[] args) {
    AtomicBoolean accepts = new AtomicBoolean(true);
    AtomicInteger calls = new AtomicInteger();
    PaymentDependencies.initialize(id -> {
      check(id == 42, "Lookup must use the booking ID");
      return new BigDecimal("240.00");
    }, method -> {
      calls.incrementAndGet();
      return accepts.get();
    });
    rejected(new Payment(1, 42, 239.99, "Alipay"), calls);
    System.out.println("PASS amount mismatch: exception, flag false, no simulator call");
    for (String method : new String[]{"Card", "alipay", "WeChat", "Wechat ", "", null}) {
      rejected(new Payment(1, 42, 240.00, method), calls);
    }
    System.out.println("PASS invalid method: six variants, exception, flag false, no simulator call");
    rejected(new Payment(1, 42, Double.NaN, "Alipay"), calls);
    System.out.println("PASS non-finite amount: exception and flag false");
    for (String method : new String[]{"Alipay", "Wechat"}) {
      int before = calls.get();
      Payment payment = new Payment(1, 42, 240.00, method);
      check(payment.processPayment() && payment.processPayment() && payment.isProcessed(), "Valid method failed");
      check(calls.get() == before + 1 && payment.getAmount() == 240.00, "Duplicate call or changed amount");
    }
    System.out.println("PASS valid labels: both accepted; a repeated call on each instance reused success");
    accepts.set(false);
    Payment retry = new Payment(1, 42, 240.00, "Alipay");
    check(!retry.processPayment() && !retry.isProcessed(), "Decline set success");
    accepts.set(true);
    check(retry.processPayment() && retry.isProcessed(), "Retry failed");
    System.out.println("PASS decline then retry: flag stays false on decline and true after success");
  }
}
