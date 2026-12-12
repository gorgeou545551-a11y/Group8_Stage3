# Q6 · Course-template payment example

[Payment.java](Payment.java) preserves the provided fields and signatures and supplies the Q6.1 method body printed in the report. [PaymentProbe.java](PaymentProbe.java) runs the Q6.2 case groups using a fixed booking-amount lookup and a counting simulator. This separate appendix does not replace the application's `group8.resort.domain.Payment` class.

Compile in a scratch folder with Java 17+ and point the classpath at the release project's Maven `target/classes` directory (the classes can be built with `mvn -B -DskipTests package`). On Windows, set `GROUP8_CLASSES` to that directory. From the appendix folder:

```powershell
$qaOut = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ('Group8-Q6-' + (Get-Date -Format yyyyMMddHHmmssfff)))
javac -encoding UTF-8 -cp $env:GROUP8_CLASSES -d $qaOut.FullName Payment.java PaymentProbe.java
java -cp "$($qaOut.FullName);$env:GROUP8_CLASSES" PaymentProbe
```

The probe uses no database, Flyway, external credentials or real payment. [Recorded result](../../internal-audit/evidence/q6-probe.txt)
