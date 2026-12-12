# 实现与 UI 证据索引

用于查找原件和核对版本。运行样本为隔离演示实例。公开页面中的房间摄影或主题图按页面标注理解，故事中的虚构客评及演示身份不构成访谈或真实入住数据。

## Q1、Q2 源码入口

| 核对范围 | 源码入口 | 核对点 |
|---|---|---|
| 技术栈及层次 | [pom.xml](../../pom.xml) · [应用入口](../../src/main/java/group8/resort/ResortApplication.java) · [模板](../../src/main/resources/templates/) | Java 17，Boot 3.5.16，Spring MVC、Thymeleaf、JDBC/MySQL、Flyway、Maven。浏览器脚本和 CSS 位于 WebJar，无 React 运行链 |
| 房间、房态与检索 | [PortalController](../../src/main/java/group8/resort/web/PortalController.java) · [RoomService](../../src/main/java/group8/resort/service/RoomService.java) · [RoomRepository](../../src/main/java/group8/resort/repository/RoomRepository.java) | `Room` 与 `RoomTheme` 分开，设施关联具体房。半开日期段，以整段是否匹配同一实体房判断连续可订 |
| 订单聚合、锁库存及锁价 | [BookingService](../../src/main/java/group8/resort/service/BookingService.java) · [GroupBookingRequest](../../src/main/java/group8/resort/domain/GroupBookingRequest.java) · [BookingRoom](../../src/main/java/group8/resort/domain/BookingRoom.java) · [BookingRepository](../../src/main/java/group8/resort/repository/BookingRepository.java) | `create`、`createGroup` 和 `details`。同一订单的每间房记录独立的入住人姓名及人数。客户请求令牌检查在客户行锁下。实体房 ID 升序加锁，READ COMMITTED，服务端重查，单一 10 分钟 Hold |
| 支付与会员 | [PaymentService](../../src/main/java/group8/resort/service/PaymentService.java) · [Payment](../../src/main/java/group8/resort/domain/Payment.java) · [支付端口](../../src/main/java/group8/resort/integration/payment/) · [MembershipService](../../src/main/java/group8/resort/service/MembershipService.java) | 模拟器可配置成功/失败。`pay` 先核对归属并加锁，再检查旧成功结果、有效 Hold、逐房条件及锁价。模拟成功后同事务写凭证和确认。实际会员开通费 CNY 99，房费 10% 优惠 |
| 员工与安全 | [StaffService](../../src/main/java/group8/resort/service/StaffService.java) · [StaffController](../../src/main/java/group8/resort/web/StaffController.java) · [SecurityConfig](../../src/main/java/group8/resort/security/SecurityConfig.java) | 默认七日区间，按日显示可用/持有/占用/离线。房态及容量更新与顾客预订使用实体房锁；员工与顾客角色分离，CSRF、BCrypt、订单归属 checks |
| 数据与持久化 | [V1–V4](../../src/main/resources/db/migration/) · [数据库设计说明](../../docs/MOTION_V3_DATABASE_DESIGN.md) | `booking` 主房保留旧行；`booking_extra_room`、`booking_room_all`、客户请求令牌唯一键支持多实体房及兼容读取。V4 为 `room_theme`、`room.theme_code`、`room_amenity` |
| Reminder 与服务边界 | [ReminderService](../../src/main/java/group8/resort/service/ReminderService.java) · [ReminderRepository](../../src/main/java/group8/resort/repository/ReminderRepository.java) · [邮件端口](../../src/main/java/group8/resort/integration/mail/) | 默认 mock，支持配置 Spring Mail SMTP，当前一天提醒与有限重试。技术候选 PDF 的外部支付沙箱、云邮件和云数据库只能作为选项，当前无其运行证据 |
| Motion V2/V3 连续故事 | [story-full.js](../../src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.js) · [加载器](../../src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/motion-v2.js) · [融合说明](../../docs/MOTION_V3_FRONTEND_FUSION_REPORT.md) | 开场由 `/` 进入；GSAP 3.13.0、ScrollTrigger、Flip、SplitText；11 场景、原故事入口和独立实际查房 `/home#availability`。帧时间只采用标明环境的历史测量 |

签名注记：以当前 Java 定义为准，从源文件逐类核验记录字段、方法、访问级别和事务边界。Stage 2 PDF pp.8–11 的类图及 pp.13–26 的行为/ER 图适合查找原始设计基线，需逐项与当前源码核对。[Stage 2](../../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage2.pdf)

## Q3、Q4、Q5 UI 截图和状态

| 路由与用途 | 可核对界面元素 | 证据与时间 |
|---|---|---|
| `/` 与 `/home#availability` | 原 11 场景、Enter resort、Find a room 直达真实日期搜索 | 本次 [开场](evidence/01-opening-desktop.png) · [浏览器记录](evidence/live-browser-observations.json) |
| `/rooms?type=DELUXE` 与 `/rooms/2` | 标签、价格、可订状态、Room overview、Booking information；Room 201 为演示 Deluxe、当前页面 CNY 420.00 每晚 | 本次 [房间目录](evidence/02-deluxe-catalogue-desktop.png) · [Room 201 全页](evidence/03-room-201-detail-desktop.png)。用这张确认过的运行截屏替代资料包中的 Room 201 候选图 |
| `/rooms?minPrice=999999` | 390×844，空结果状态、筛选值、可恢复入口。空集合属于预期界面反馈 | 本次 [移动空结果](evidence/04-empty-price-filter-mobile.png) |
| `/customer/bookings/new`、`/customer/bookings/group` | 单房入口与多房逐间入住人/人数、合计、会员预估折扣；当前源码有服务器验证 | 同版本既往 [多房提交前](evidence/historical-group-desktop.png)；较早的单房 [自动化截图](../../docs/frontend-comparative-evidence/v3-05-booking.jpg) |
| `/customer/bookings/{id}/payment` 与 `/customer/bookings/{id}` | 未付款状态、倒计时、两种模拟方式、确认状态和模拟凭证 | 同版本既往 [付款页](evidence/historical-hold-payment-desktop.png) · [确认页](evidence/historical-confirmation-desktop.png)；较早 [模拟拒付截图](../../docs/audit-evidence/screenshots/chrome-payment-failure.png) |
| `/customer/bookings` | 个人订单历史、日期/金额和查看入口 | 较早 [历史页](../../docs/frontend-comparative-evidence/v3-history.jpg)。当前归属规则与模板存在，发布前脚本有使用证据 |
| `/staff/bookings`、`/staff/rooms` | 演示账号过滤后的已确认记录、房间和人数、日期、金额、默认日历库存 | 本次 [员工订单](evidence/05-staff-booking-management.png) · [库存窗口](evidence/06-staff-inventory.png) · [已登录只读检查](evidence/staff-browser-observations.json) |
| `/customer/membership` | 会员介绍、开通面板、CNY 99、三卡轮播、当前权益与拟议银卡/金卡 | 同版本既往 [未开通手机页](evidence/historical-p4-membership-mobile.png) · [银卡方案](../../docs/frontend-fusion-evidence/story-tiers-revision/membership-silver-desktop.png) · [金卡方案](../../docs/frontend-fusion-evidence/story-tiers-revision/membership-gold-mobile.png) |

原型工具证据为现有 HTML 原型与版本记录。[Motion V2 首页原型](../../docs/motion-v2/phase4a/home-preview.html) · [Phase 6.2.1 预览](../../delivery/Phase621_Preview.html)。未在已检查的材料中找到团队实际使用 Figma、Axure 或类似工具的证据。教师要求的原型工具评价由组员基于实际过程完成。

可访问性使用范围为浏览器抽测。可具体定位的例子包括键盘切会员卡与 `aria-selected`、价格和状态文字、可见控件标签、移动布局、Reduced Motion 下 11 个静态章节。完整键盘流程、屏幕阅读器和真人包容性体验留待核查。[浏览器脚本](../../scripts/motion-v3-browser.cjs) · [当前自动化记录](evidence/live-browser-observations.json)

资料包 P1–P4 是另一项目的设计参考，P5 是旧版导航。本次查看了五张参考图和 Room 201 候选，并核对 ZIP 的 7 个文件与解压副本内容一致。当前事实核实与课程材料引用应选择本项目页面和运行记录。[设计参考说明](../../docs/Group8_Final_Submission_Source_Pack/04_MotionV3_Design_Reference/Frontend_Reference_README.md)
