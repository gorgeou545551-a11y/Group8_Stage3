# Q8 内部一致性核对表

Stage 4 Q8 要求展示三项变更的高层和详细设计，并验证设计之间一致。下表记录当前代码边界和团队审阅时需核查的问题。它不构成变更设计或验收结果。[课程 PDF pp.4–5、9](../../docs/Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf)

| 变更 | 现有实现与约束 | 需要核对团队设计的项目 | 待检查场景 |
|---|---|---|---|
| CR1 取消预订 | 订单状态现有 `PENDING_PAYMENT`、`CONFIRMED`、`EXPIRED`、`COMPLETED`；角色和所有权检查；一个订单可含多房；可能已有凭证或提醒 | 谁能取消及哪些状态允许。需求、类/签名、状态/时序、订单历史、数据、库存、提醒、权限和界面须使用同一规则。是否涉及模拟退款、并发付款和通知需由团队明确 | 非拥有者；重复请求；确认与取消同发；已过期、已完成订单；取消对同单全部房间、金额审计和提醒记录的影响 |
| CR2 改预订 | 订单共享同一入住日期段；`booking_room_all` 汇总全部分配；`BookingService` 和 `PaymentService` 固定排序锁实体房；每间房有独立入住信息，订单有一个锁定价格 | 核对日期、晚数、数量、类型四项都在变更范围。检查类契约、库存事务边界、多房聚合、报价、状态、历史、权限、提示和提醒日期闭合。保留原订单与失败处理的含义须一致 | last room 并发；不满足容量；部分替换失败；相邻退房；以更高/更低价格更改已付款预订；失败是否保留原房源和预约 |
| CR3 三天/一天提醒 | 当前 `ReminderService` 仅用一天规则；每订单一条 `reminder_log`；mock 默认、可选 SMTP、有限重试、租约和 `DELIVERY_UNKNOWN` | 核对两个发送窗口能独立记录与查重，时区和晚确认/更改后的补扫策略一致。检查数据唯一性、调度及重试、邮件内容、取消/改期联动和运维可见性 | 正常两个间隔；预订晚于第一个窗口；改期；取消；租约过期；任务重复执行；SMTP 明确失败及结果不明 |

当前源码与历史图的原件：[BookingStatus](../../src/main/java/group8/resort/domain/BookingStatus.java) · [BookingService](../../src/main/java/group8/resort/service/BookingService.java) · [PaymentService](../../src/main/java/group8/resort/service/PaymentService.java) · [ReminderService](../../src/main/java/group8/resort/service/ReminderService.java) · [V1–V4 DDL](../../src/main/resources/db/migration/) · [Stage 2 pp.16–26](../../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage2.pdf)。

完成状态：当前边界已核。未找到已签核的 CR1/CR2/CR3 修订图与验证记录。由组员逐项对照 RS、设计类契约、时序图、状态图、ERD、界面和测试场景，保留版本和审查签核依据。
