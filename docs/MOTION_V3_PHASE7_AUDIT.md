# Motion V3 Phase 7 审计

## 接管与基线

主仓库 `origin/motion-v2-phase621` 为 `f63cc83453aee3dbfcdc0bd8631495da7d73be25`。参考仓库 `origin/main` 为 `df414324b65d52f9638a957a7a4368781c77fe53`。两者均经远程查询及 fetch 核实。主仓库原目录当前本地提交为 `4c24965`，存在大量本地改动和未跟踪文件。新工作树的 `motion-v3-integration` 从远端提交建立，原目录未执行 reset、clean 或 stash。

| Git 跟踪文件 | 数量 |
|---|---:|
| 主仓库 | 660 |
| 参考仓库 | 302 |
| 同路径 | 282 |
| 同路径同 Git blob | 237 |
| 同路径异 Git blob | 45 |
| 主仓库独有 | 378 |
| 参考仓库独有 | 20 |

两边均使用 Java 17、Spring Boot 3.5.8、Spring JDBC、MySQL、Flyway、Thymeleaf、Spring Security 和 Bootstrap。主仓库还随应用提供 GSAP 3.13.0 及其插件、11 场景和现有业务页面动效。参考仓库对展示和库存组进行了扩展。

## 合并判断

| 模块 | 源码发现与处理 |
|---|---|
| PortalController / 模板 | 主仓库根路径进入 story-full.html。保留入口、场景、房态卡片、共享元素、计时器和凭证。吸收设施、价格及房型筛选行为。 |
| SecurityConfig / AccountService | 保留客户与员工角色隔离、CSRF 和 BCrypt。新增写操作放在现有角色路径之下。 |
| Room / RoomOffer | 主库唯一房号与外键代表实体房。参考库 V7 后每个 room_id 表示可换用的库存组，仍沿用原房号。两端 ID 不能互换。主库保留实体房并扩展主题归类。 |
| RoomRepository / BookingRepository | 所有入住项使用同一套半开区间和活动 Hold 判定。现有订单的主房关联继续可读，额外入住项由关联表提供。 |
| BookingService / CustomerController | 保留已验证的旧单房提交，新增逐房姓名、人数、联系方式和多房 Hold。参考 GET 接收 guests，POST 允许 guestCount 缺省为 1，模板没有提交该字段。参考项目同一订单只支持一个库存组。 |
| PaymentService / MembershipService | 保留已有付款幂等、10% 会员折扣和 Hold 时锁价。参考实现具有按付款时会员状态更新报价的分支，会改变锁定报价。 |
| StaffService | 保留实体房的增删改及停用冲突检查，扩展额外房间的校验、入住清单、每日库存和结构化设施。 |

不直接复制参考项目的 PortalController、SecurityConfig、业务模板或 Flyway 脚本。只从已审阅的房型概念、独立展示素材和业务交互提取所需内容。参考 V4 重设既有房间的容量和设施，V5 批量清除并写入设施规则，V6 使用固定房号插入，V7 将活跃实体房数量设为 3。主库仅新增迁移，不编辑 V1/V2。

真实数据库采用逐房重叠判断，选中的每间房必须在整段日期内可用。每日占用的最大值可以用于统计，不能代替固定实体房的连续可用性。Hold 到期根据服务器时间立即停止占用，任务随后更新订单状态。多房间锁按房号 ID 的升序获取。

## 基线测试与安全检查

Windows 11 上单独启动两个临时 MySQL 8.4.9 实例，均使用独立数据目录及测试库。既有 MySQL 服务仅用于识别环境。执行 `mvn -B test` 并设置隔离的 `RESORT_TEST_DB_URL`。

- 主仓库 27 项真实 MySQL 集成测试全部通过，包含 MockMvc 与模拟邮件、模拟支付组件。
- 参考仓库此次执行 31 项，29 项通过。TCNFR04 的房间标题断言失败。TCNFR01 在并发搜索中抛出断言错误。历史 Surefire XML 有 26 项，无法作为当前结果。
- 检查了 Git 历史中数据库配置、SQL、部署脚本与文档的密码相关变更。配置使用环境变量，文档使用占位示例。未确认这些路径存在可用的明文数据库凭据。历史测试证据可能含环境元数据，新的报告不提交原始 Surefire XML。
- Windows 上 Java、Maven、MySQL、Node 与 Chromium 可用。当前没有 Docker CLI 或可用的 WSL 发行版，容器运行验收尚不可做。

实施顺序为实体库存和多房 Hold、主题和设施、支付与员工联动、Motion 界面、端到端与部署验收。
