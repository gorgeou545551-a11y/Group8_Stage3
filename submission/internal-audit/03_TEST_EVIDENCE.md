# 测试证据与运行范围

## 运行分层与来源

| 执行批次 | 实际证据 | 结果与边界 |
|---|---|---|
| 2026-12-12 本次 JAR 构建 | 从 `git archive` 导出 `4a3e4a6` 的 `src` 和 `pom.xml` 后，在临时目录运行 `mvn -B -o -DskipTests package` | `BUILD SUCCESS`，重新编译并打包。测试由参数跳过；本次构建结果没有 JUnit 通过数。构建记录见 [简要日志](evidence/build-verification.txt) |
| 2026-12-12 本次浏览器实查 | 已有隔离演示进程的 Edge 158.0.4370.61；对四个实际返回的 CSS/JS/HTML 资产逐字节 SHA-256 核对；原 11 场景、Room 201、匿名访问限制、390px 空结果、Reduced Motion，员工会话只读查单和库存 | 所列检查通过。Room 201 这一抽检页的 axe A/AA 违规数为 0。直接 GET 验证及隔离演示会话无业务写入。有 [公共检查](evidence/live-browser-observations.json) · [员工检查](evidence/staff-browser-observations.json) |
| 2026-12-11 发布前业务回归与浏览器 | `Group8FusionQA-1796951780659/story-tiers-build-20261211231935512/verified.log` 和该目录的 `target/surefire-reports/TEST-group8.resort.ResortMySqlTest.xml`。在工作站 `%TEMP%`。目前逐字节比对 `src` 和 `pom.xml` 的 151 个文件均相同 | `mvn -B -o -Dspring.datasource.password= -Dtest=ResortMySqlTest verify`，独立 MySQL 8.4.9、Windows 11、Java 17.0.21.1、Flyway/SQL init 禁用。36 项通过，0 失败/错误/跳过，仅统计该测试类。发布前 Edge 回归及 8 个样本的 axe 结果见融合报告。三张发布截图在 `story-tiers-captures` 目录和仓库副本逐字节相同。此次证据审查仅复核已留存结果。 [发布记录](../../docs/MOTION_V3_FRONTEND_FUSION_REPORT.md) |
| 早期 Motion V3 总验收 | `eef17be6987eb0ca064123b165972bd0d65a12c8`，`mvn -B clean verify`。仓库 `target/surefire-reports` 也存留早期 XML，可单独查日期及环境 | 验收报告记载 37 项，其中业务 36、V2→V4 迁移 1；另有 Windows JAR、本地 Playwright、5 个 axe 抽样页。迁移只在当时隔离库运行，当前审查不执行任何迁移。[早期验收报告](../../docs/MOTION_V3_FINAL_ACCEPTANCE.md) |
| Stage 3 基线，2026-11-27 | [Stage 3 pp.5–7、8–13](../../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage3.pdf) | 报告记载 49/49；JaCoCo domain 98.25%、payment adapter 87.88%、mail adapter 100%。Chrome/Edge、重启独立计。该阶段用 Java 21 运行、目标 17 和 MySQL 8.4.8；这些结果不代表当前提交。已看到测试 PDF 中另列的精确 8 GB 环境、Java 17、第二台电脑、完整键盘和真实 SMTP 待查项 |

本次构建 JAR SHA-256 为 `59a9e47bf8de961adbb1b3cbb4c9dadfb881297a7e0b75a02b8de1060b456790`。发布前工作站 JAR SHA-256 为 `19276d0361b79cc13e6a83d57454e96c05eba835a7402604e03d3d66ee3e9a1f`。每次打包的 JAR 可以有不同字节哈希，应按记录区分产物。早期验收报告又有单独的 JAR 指纹。

## Q5 按功能和失败路径找证据

| 业务范围 | 测试方法或用例组 | 正常与异常证据定位 |
|---|---|---|
| 搜索与详情 | `TC01_searchAndDateBoundaries`、`TC02_detailsAndMemberPrice` | 日期区间、容量、相邻退房边界、已订排除、会员价。当前 [Deluxe 目录](evidence/02-deluxe-catalogue-desktop.png) · [空结果](evidence/04-empty-price-filter-mobile.png) |
| 认证、会员 | `TC03_registrationHashAndAuthentication`、`TC04_membershipSimulationAndSeparation`、`TCNFR02_csrfAuthenticationAndRoleIsolation` | BCrypt、重复或无效输入、角色隔离；正常开通和模拟失败隔离，会员费记录独立。 [开通页](evidence/historical-p4-membership-mobile.png) |
| Hold、多房与库存竞态 | `TC05_twoConcurrentCreatesAndExactExpiry`、`TC06_ownershipAndLifecycle`、`TC10_*` 及多房/令牌回归 | 并发争用同一实体房、时间精确边界、逐房不合格全部拒绝、重试令牌一致性、已有预订与调整容量/状态冲突。 [多房](evidence/historical-group-desktop.png) · [Hold](evidence/historical-hold-payment-desktop.png) |
| 模拟支付 | `TC07_failedPaymentAndConcurrentDuplicateReceipts`、`TC08_*`、`TC09_*`、`TCNFR03_databaseConstraintsAndRollback` | 成功凭证、拒付重试、并发重复付款、锁价差异、精度、方法边界，写入回滚。 [同版确认](evidence/historical-confirmation-desktop.png) · [较早拒付界面](../../docs/audit-evidence/screenshots/chrome-payment-failure.png) |
| 员工订单和请求 | `TC10_*`、`TC11_manualStatusAndDerivedOccupancy`、`TC12_staffFiltersAndAuthorization`、`TC14_requestBoundariesAndStaffUpdates` | 房间 CRUD 和历史快照，状态与角色保护，请求空值及 500/501 Unicode 边界。 [当前员工查单](evidence/05-staff-booking-management.png) |
| 到店提醒 | `TC13_*` | 一天资格、补扫、重试预算、过期租约和不明结果。模拟传输用例通过并未验证真实邮箱交付 |
| 页面与性能 | `TCNFR04_mvcCorePagesAndForms`、`TCNFR01_hundredSearchesAndTenConcurrentUsers` 与 Playwright | 自动化路径与单机工作负载有证据。未在本次测出新的延迟分位数，也未验证课程所指 8 GB 环境 |

完整测试方法和断言见 [业务测试](../../src/test/java/group8/resort/ResortMySqlTest.java) · [迁移测试](../../src/test/java/group8/resort/FlywayMigrationMySqlTest.java) · [浏览器测试](../../scripts/motion-v3-browser.cjs)。

区分预期拒绝与真实缺陷。空结果、超量输入、期限已过或不支持方式是测试设计的预期分支。已有真实修复可查 Phase 11 对付款表单 method 属性冲突和深色摘要对比度的历史记载，引用时需写明当次发现及复测环境。本次只读抽测未覆盖所有写操作。 [Phase 11](../../docs/MOTION_V3_PHASE11_REPORT.md)

## Q6 证据校核

- `TC08_q6AmountMismatchAndPrecision` 断言金额不匹配和非有限 double 时 `IllegalArgumentException`，并核对失败对象的未处理状态、数据库无付款行与未调用模拟器。服务层超两位小数另有校验。
- `TC09_q6ExactMethodAndFlag` 使用 null、空串、大小写/尾随空格差异及 Card；之后验证精确 `Alipay`/`Wechat` 两例和处理标记。两段属于自带真实 MySQL 的回归类，在发布前的 36 项中。
- 课程固定代码写在 Appendix 4，只允许填写 Q6.1 方法体和 Q6.2 测试位置。运行版本虽兼容原构造签名，另有 BigDecimal 字段、分支和重载。组员应分别核对模板合规与运行证据，禁止把整份运行类当作官方模板原样。

## 未验证或仅有早期证据

- Docker：本机 `docker` 当前不在 PATH。早期 Compose 配置验证通过，镜像构建及容器启动/重启未验收。
- Flyway：V2→V4 升级有早期隔离库记录。本次未运行迁移类，临时目录可能保留其他旧批次的 XML，构建与业务测试须以对应日志时间为准。
- 外部服务：当前付款为模拟。真实 SMTP、真实或厂商沙箱交易、实际云部署、本次新依赖全量扫描均未验证。早期依赖审计保留 [EscapedErrors](https://osv.dev/vulnerability/GHSA-549f-4rpc-3rw9) · [服务端事件渲染](https://osv.dev/vulnerability/GHSA-j9f9-w8pj-32f8) · [XsltView](https://osv.dev/vulnerability/GHSA-pc63-qcmh-9cmg)。旧报告记载当时源码未发现相关接口使用，公告不等于已验证利用或已完成修复。
- 人工验证：未找到 Stage 4 真人会话、原始任务反馈、屏幕阅读器、实体手机、完整键盘或规定硬件上的新性能记录。Java 17 发布前本机已核实，第二台电脑仍无对应证据。
