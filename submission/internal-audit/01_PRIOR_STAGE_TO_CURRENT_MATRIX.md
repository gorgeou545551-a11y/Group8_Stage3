# Stage 1–3 基线与当前源码对照

状态针对 `4a3e4a6` 的证据。PDF 页码是物理页码。历史测试记录按各自版本解读。

| 旧材料及位置 | 原基线 | 当前观测或材料 | 状态 |
|---|---|---|---|
| RS pp.2–4，FR-01–02 | 日期、房型、人数、整段可订、房间详情与会员价 | 保留这些条件。目录支持主题、价格、设施、排序及可用状态筛选。目录可以显示不可订项；可订统计和预订入口由状态决定。主题概念与可售实体房分离。见 `RoomService`、`CatalogueQuery`、`rooms.html` | 已查源码；本次有浏览器截图。RS 的“只返回可订房”应与当前可选择的状态筛选区分 |
| RS pp.2–3，FR-03–04 | 邮箱注册、认证、付费开通会员 | BCrypt 和角色鉴权。CNY 99 开通及 10% 房费优惠为当前结算规则。银金卡属于页面标明的拟议权益 | 已查源码。会员模拟开通有既往回归记录 |
| RS FR-05–06 与 DS pp.5–7、16–17、20 | 一个预订记录一间房，十分钟 Hold、锁价、状态与个人历史 | 保留单房入口，增加同一个 `StayDates` 下多实体房、每房姓名/人数。`Booking` 仍持有主房及一个总价、Hold 和状态。`booking_extra_room` 与 `booking_room_all` 使历史与员工界面可读全部分配 | 与旧单房图存在版本差异。当前源码、旧/新迁移及历史回归均有证据 |
| RS FR-07–09 与 DS pp.5–7、17、21 | 模拟支付、金额与方式校验、幂等；固定 Q6 模板 | 仍为本地模拟。`Payment` 保留公开兼容签名，内部金额类型和重载较官方模板有差异。`PaymentService` 按订单归属与房间锁复核，新付款提交凭证并确认订单 | 当前源码已核。模板差异必须单独处理 |
| RS FR-10–12 与 DS pp.18、24–27 | 员工房间 CRUD/状态、订单筛选，保留房间历史 | 仍使用软删除与事务冲突保护。增加默认七日范围、主题/设施管理和所有分配房间的订单展示 | 当前查阅截图和源代码可用；本次未执行修改房态 |
| RS FR-13 与 DS pp.5–6、19、23–26 | 提前一天提醒、确认后补扫、失败有限重试、歧义停止自动重发 | 当前 `ReminderService` 使用业务时区计算一天到店提醒，`reminder_log` 按订单保存消息状态。默认 mock。取消、改订及三天提醒是 Q8 设计任务 | 已查源码；SMTP 真实交付未确认 |
| RS FR-14，pp.4、6–12 | 八位同学角色扮演支持新增可选特殊请求及员工反馈 | 请求仍按订单存储，最多 500 Unicode 字符，走 `SpecialRequestRepository` 和 `StaffController`，对单房和多房适用 | 功能已查；需求调研与 Q7 用户体验测试应分别记录 |
| DS pp.2–4、24–26，V1/V2 和部署 | Spring MVC/Thymeleaf、MySQL，原单房 ER 图 | 当前 `pom.xml` 为 Java 17、Boot 3.5.16。数据库保留 V1/V2，V3 多房与幂等，V4 概念主题和设施。详细 DDL 比旧 ER 图更接近当前证据 | 当前源代码已查；旧 ER 图更新待团队确认 |
| DS pp.8–11、13–23、26 | 原有类图、时序图、状态图和 ERD | 可定位历史边界与旧签名；以 `GroupBookingRequest`、`BookingRoom`、当前 `BookingService`、`PaymentService` 和 `StaffService` 替换过时模型描述 | 历史图已查；未找到以当前发布实现为准、包含所有 Q8 修订的完整图组 |
| TR pp.5–7、8–13 | 2026-11-27 共 49/49，独立测试、覆盖率、Chrome/Edge、重启；15.73 GiB/Java 21 编译目标 17 | 当前发布前归档 36 项业务回归，历史 Motion V3 另有 37 项含迁移。当前未重跑 JaCoCo，也没有新用户测试样本 | 历史与本次已分开。查看 [测试证据](03_TEST_EVIDENCE.md) |
| 历史前端阶段说明 | 基础网页、静态 HTML 原型、Motion V2 首屏和连续故事 | 当前根入口是原 11 场景故事，`/home` 为实际搜索入口。会员与相邻卡轮播、六主题和搜索说明见当前融合记录 | 当前源码和实时截图相符；历史导航图 P5 已过时 |

历史来源：[Stage 1](../../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage1.pdf) · [Stage 2](../../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage2.pdf) · [Stage 3](../../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage3.pdf)。

当前索引：[架构](../../docs/MOTION_V3_ARCHITECTURE.md) · [数据库](../../docs/MOTION_V3_DATABASE_DESIGN.md) · [前端融合](../../docs/MOTION_V3_FRONTEND_FUSION_REPORT.md) · [早期 Motion V3 验收](../../docs/MOTION_V3_FINAL_ACCEPTANCE.md)。
