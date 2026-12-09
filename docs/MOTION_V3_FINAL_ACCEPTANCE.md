# Group 8 Holiday Resort Booking System — Motion V3

## 交付状态

已交付本地集成分支 motion-v3-integration。主仓库基线为 f63cc83453aee3dbfcdc0bd8631495da7d73be25，参考仓库为 df414324b65d52f9638a957a7a4368781c77fe53。验收对应实现提交 eef17be6987eb0ca064123b165972bd0d65a12c8。原检出目录、既有 MySQL 服务与远程分支保留原样。

集成代码通过 Windows、真实 MySQL、Flyway、Maven、Edge Chromium 和所列无障碍检查。**Docker 容器构建和运行验收仍受阻**。因此全部 Phase 12 标准尚未达到。

## 实际验收结果

| 验收类别 | 命令与结果 |
|---|---|
| Maven / 真实 MySQL | 为两个独立测试库设置环境变量后执行 \`mvn -B clean verify\`。37 项通过，0 失败、0 错误、0 跳过。 |
| MySQL 业务集成 | ResortMySqlTest 36 项。覆盖账号与权限、Hold、分房名单、容量、重叠与退房边界、不同日期、并发最后一间房、并发同令牌、逐房复核、折扣、付款幂等、历史和员工同步。 |
| Mock 测试 | 上述业务集成套件包含 Spring MockMvc 和 Clock、PaymentSimulator、MailSender 的测试替代件，数据库使用 MySQL 8.4.9。未另行计数独立的纯单元测试。 |
| Flyway 迁移 | FlywayMigrationMySqlTest 1 项。独立库从 V2 含数据升级至 V4，完整对比旧字段和 V1/V2 校验和，第二次 migrate 为 0 项。 |
| 独立应用部署 | 在 Windows 11 用 Java 17 启动同一个 JAR 的两个进程，分别配置模拟支付成功及失败，两者的应用 HTTP 端点可访问。JAR SHA-256 为 \`721baa33066cd8369215b559cbf349435f10ca80f304a34482cb6f1fd1e0b8cd\`。 |
| 浏览器 | \`npm run test:browser\` 和 \`node scripts/verify-phase6-live.cjs msedge\` 均通过。真实浏览器访问上线形态的 Windows 测试进程及隔离数据库。验证 11 场景、自动播放打断、六个主题、筛选、注册、单房与多房的 guestCount、改动表单后的容量校验、模拟支付成功与失败、员工同步。 |
| 移动端与无障碍 | 1440×900 桌面与 390×844 移动视口通过，涵盖 Reduced Motion、页面宽度以及主题概念页。axe WCAG A/AA 扫描 5 个采样页面，均无违规。 |
| 动效性能 | Edge Chromium 无头模式对横向画廊采样 59 个帧间隔，p95 约 18.1 ms。截图核对了桌面画廊、多房报价与手机主题详情。没有跨设备性能基准。 |
| Docker | Docker Compose v2.40.3 的 \`config --quiet\` 退出码 0。\`up -d --build\` 退出码 1，Windows Docker Engine 命名管道不存在。镜像构建、容器启动及持久化重启仍待实际验证。 |
| 依赖安全 | \`npm audit --audit-level=high\` 返回 0 项。生成 Maven 运行时依赖树并调用 OSV 批量查询，54 个依赖坐标及版本全部返回。 |

## 库存与迁移核对

V3 新增订单联系电话、客户级重复提交令牌、额外实体房关联和统一入住项视图。V4 新增主题目录和员工可编辑的设施。主题概念不会自动增加可卖房间。部署步骤和可选演示数据见 [部署说明](MOTION_V3_DEPLOYMENT.md)。

| 对象 | V2 | V4 |
|---|---:|---:|
| 旧 Flyway 记录 | 2 | 2 |
| 客户 / 员工 | 1 / 1 | 1 / 1 |
| 实体房 | 3 | 3 |
| 订单 | 2 | 2 |
| 付款 / 会员 / 会员付款 | 1 / 1 / 1 | 1 / 1 / 1 |
| 特殊请求 / 提醒 | 1 / 1 | 1 / 1 |
| 额外实体房关联 / 设施关联 | — | 0 / 0 |
| 概念目录 | — | 6 |

原房号 501、容量 7、员工备注、维保状态、软删除、既有订单人数、价格和付款均经测试核对。Flyway 自带的 MySQL 8.4 版本提示仍会打印。迁移、校验和应用启动均在 MySQL 8.4.9 实测通过。

## 安全审计与剩余事项

保留客户与员工角色隔离、CSRF、BCrypt 和订单所有权检查。付款端校验服务端锁价、Hold 与每间实体房，成功重复提交读取原凭证。数据库输入使用参数绑定。抽查主仓库可见历史中的配置、部署脚本与文档，未确认存在有效的明文数据库密码，也未将测试凭据、原始数据库或测试报告加入 Git。

依赖修复保持 Spring Boot 3.5 分支，由 3.5.8 升至 3.5.16，并使用 Tomcat 10.1.59、Jackson 2.21.7、Log4j 2.25.5。OSV 的不同公告数从 66 降至 3。剩余的 Spring 6.2.19 公告涉及 EscapedErrors、服务端事件流渲染和 XsltView。源码检查未发现这些接口或配置。依赖本身仍受公告标记，目前公开列出的修复版本在 Spring 7 线上。
[EscapedErrors](https://osv.dev/vulnerability/GHSA-549f-4rpc-3rw9) · [服务端事件渲染](https://osv.dev/vulnerability/GHSA-j9f9-w8pj-32f8) · [XsltView](https://osv.dev/vulnerability/GHSA-pc63-qcmh-9cmg)

生产房间的主题与设施需要员工按实体房核实和录入。支付、主题演示客房和图片的展示标明模拟或概念属性。浏览器仅使用本机 Edge Chromium，未覆盖 Firefox、Safari 或真实手机。更新 Spring 主要版本、容器运行或生产数据库迁移属于后续上线验收。

## Git 文件清单

### 修改（33）

- \`.gitignore\`
- \`README.md\`
- \`pom.xml\`
- \`src/main/java/group8/resort/domain/Booking.java\`
- \`src/main/java/group8/resort/domain/BookingDetails.java\`
- \`src/main/java/group8/resort/domain/Payment.java\`
- \`src/main/java/group8/resort/domain/Room.java\`
- \`src/main/java/group8/resort/domain/RoomCommand.java\`
- \`src/main/java/group8/resort/repository/BookingRepository.java\`
- \`src/main/java/group8/resort/repository/RoomRepository.java\`
- \`src/main/java/group8/resort/security/SecurityConfig.java\`
- \`src/main/java/group8/resort/service/BookingService.java\`
- \`src/main/java/group8/resort/service/PaymentService.java\`
- \`src/main/java/group8/resort/service/RoomService.java\`
- \`src/main/java/group8/resort/service/StaffService.java\`
- \`src/main/java/group8/resort/web/CustomerController.java\`
- \`src/main/java/group8/resort/web/PortalController.java\`
- \`src/main/java/group8/resort/web/StaffController.java\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.css\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.html\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.js\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/phase62.js\`
- \`src/main/resources/templates/book.html\`
- \`src/main/resources/templates/booking-details.html\`
- \`src/main/resources/templates/history.html\`
- \`src/main/resources/templates/layout.html\`
- \`src/main/resources/templates/payment.html\`
- \`src/main/resources/templates/room-details.html\`
- \`src/main/resources/templates/rooms.html\`
- \`src/main/resources/templates/staff-bookings.html\`
- \`src/main/resources/templates/staff-room-form.html\`
- \`src/main/resources/templates/staff-rooms.html\`
- \`src/test/java/group8/resort/ResortMySqlTest.java\`

### 新增（34）

- \`.dockerignore\`
- \`Dockerfile\`
- \`compose.yaml\`
- \`db/motion-v3-demo-themes.sql\`
- \`docs/MOTION_V3_ARCHITECTURE.md\`
- \`docs/MOTION_V3_DATABASE_DESIGN.md\`
- \`docs/MOTION_V3_DEPLOYMENT.md\`
- \`docs/MOTION_V3_FINAL_ACCEPTANCE.md\`
- \`docs/MOTION_V3_PHASE10_REPORT.md\`
- \`docs/MOTION_V3_PHASE11_REPORT.md\`
- \`docs/MOTION_V3_PHASE7_AUDIT.md\`
- \`docs/MOTION_V3_PHASE8_REPORT.md\`
- \`docs/MOTION_V3_PHASE9_REPORT.md\`
- \`package-lock.json\`
- \`package.json\`
- \`scripts/motion-v3-browser.cjs\`
- \`src/main/java/group8/resort/domain/Amenity.java\`
- \`src/main/java/group8/resort/domain/BookingRoom.java\`
- \`src/main/java/group8/resort/domain/GroupBookingRequest.java\`
- \`src/main/java/group8/resort/domain/RoomFilter.java\`
- \`src/main/java/group8/resort/domain/RoomTheme.java\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/motion-v3.css\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/motion-v3.js\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/theme-coral.webp\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/theme-explorers.webp\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/theme-moonlit.webp\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/theme-starlight.webp\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/theme-summer.webp\`
- \`src/main/resources/META-INF/resources/webjars/group8-resort/theme-woodland.webp\`
- \`src/main/resources/db/migration/V3__physical_room_reservations.sql\`
- \`src/main/resources/db/migration/V4__room_themes_and_amenities.sql\`
- \`src/main/resources/templates/group-book.html\`
- \`src/main/resources/templates/room-theme.html\`
- \`src/test/java/group8/resort/FlywayMigrationMySqlTest.java\`

### 删除（0）

无。
