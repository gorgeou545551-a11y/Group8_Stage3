# Motion V3 部署与复测

## Windows 本机

使用 Java 17、Maven 和 MySQL 8.4。创建专用应用数据库和用户。升级已有数据库前做备份，在独立副本核对 Flyway 记录、房间、订单和付款，再于维护窗口部署。Flyway 需要创建表、视图与变更表结构的权限。已有 Flyway 版本为 V1、V2 的库会自动应用 V3 和 V4。关于回退边界见 [数据库设计](MOTION_V3_DATABASE_DESIGN.md)。

~~~powershell
$env:RESORT_DB_URL = 'jdbc:mysql://127.0.0.1:3306/group8_resort?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true'
$env:RESORT_DB_USER = 'group8_app'
$env:RESORT_DB_PASSWORD = [Net.NetworkCredential]::new('', (Read-Host 'Application database password' -AsSecureString)).Password
$env:RESORT_MAIL_MODE = 'mock'
mvn -B -DskipTests package
java -jar target/resort-1.0.0.jar --server.address=127.0.0.1
~~~

访问 http://127.0.0.1:8080/。默认付款为本地模拟，界面中的方式仅为模拟选项。第二个测试实例可将 \`RESORT_PAYMENT_SUCCESS\` 设为 \`false\`，在另一端口验证失败处理。

可在仅用于演示的空库应用 Flyway 后，依次导入 [基础示例](../db/sample-data.sql) 和 [主题房示例](../db/motion-v3-demo-themes.sql)。其中预置账号和房号都属于测试数据。实际房间可通过员工页面新增，然后为实体房设置主题和核实过的设施。

## Docker Compose

在已运行 Docker Engine 的主机上运行命令。沿用应用密码环境变量，另设置 MySQL root 密码。Compose 仅在本机回环地址发布应用端口。MySQL 数据保存在项目卷中。

~~~powershell
$env:MYSQL_ROOT_PASSWORD = [Net.NetworkCredential]::new('', (Read-Host 'MySQL root password' -AsSecureString)).Password
docker compose config --quiet
docker compose up -d --build
docker compose ps
Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:8080/home'
~~~

## 验收命令

正常回归库必须使用 \`group8_resort_test\`，其测试会清空测试表。升级测试使用专门的空库 \`motion_v3_upgrade\` 或名为 \`motion_v3_upgrade_<后缀>\` 的空库，启动前会拒绝已有表的数据库。环境变量缺失时，测试被跳过。

~~~powershell
$env:RESORT_TEST_DB_URL = 'jdbc:mysql://127.0.0.1:3306/group8_resort_test?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true'
$env:RESORT_UPGRADE_DB_URL = 'jdbc:mysql://127.0.0.1:3306/motion_v3_upgrade?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true'
mvn -B clean verify
~~~

为浏览器测试启动两个使用独立演示库的 Java 进程。一个配置模拟支付成功，另一个配置模拟支付失败。安装 Playwright Chromium 或通过 \`RESORT_BROWSER_CHANNEL\` 选择本机 Edge。

~~~powershell
npm ci
npx playwright install chromium
$env:RESORT_BROWSER_URL = 'http://127.0.0.1:48086'
$env:RESORT_BROWSER_FAILURE_URL = 'http://127.0.0.1:48087'
npm run test:browser
~~~

截图保存在 \`target/motion-v3-browser/\`。浏览器测试会创建客户、预订和付款测试记录。
