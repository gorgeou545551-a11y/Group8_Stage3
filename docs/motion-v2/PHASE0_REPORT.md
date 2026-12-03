# Group 8 Motion V2 — Phase 0 基线审计与交付报告

日期：2026-11-27  
阶段状态：**PHASE 0 COMPLETE / READY FOR PHASE 1**（设计和静态源码基线已建立，独立预览复测通过；完整 Java/MySQL 回归暂未执行，不代表 V2 已开发或正式网站已验收）。

## 1. 基线选择与版本保护

| 文件 | 用途 | SHA-256 |
|---|---|---|
| Group8_Stage3-main.zip | 用户提供的已美化 Stage 3 GitHub 源码归档 | `367d588a6ef06af0fd9c92fe7b876952953cfaa47d97696c25a22004d82e0c3d` |
| Group8_Stage3_Motion_V1.zip | 用户已经实际浏览过的 V1；本次工作的唯一直接代码基线 | `c03072bf3293b09c5ecb679946b2a3028dea111e87f1a2e38fb6151302749fc8` |
| Group8_Stage1 原始 RS v2.0 PDF（本地归档文件 02_Group8_Stage1_from_source_package.pdf） | 业务及验收约束，核对 §3.2 与 §5 | 见 `baseline/source-archives.sha256` |

实际操作：将 V1 的 287 个文件解压到独立 `Group8_Stage3_Motion_V2/` 目录。原始 ZIP 保留且不改动。Phase 0 仅新增 `docs/motion-v2/` 中的设计、审计、指纹、复测日志与基线截图；不修改原始 287 个文件。不在本轮加入 GSAP，也不提前修改前端、后端、数据库或测试。原始压缩包不含 `.git`，因此本轮建立的是独立文件工作副本，不是实际 Git 分支；后续用户可以将改动应用到本地独立分支。

### 1.1 Stage3-main → V1 的实际逐文件比较

按 ZIP 内相对路径和 SHA-256 比较：main 282 个文件，V1 287 个文件；新增 5、修改 7、删除 0、275 个共同文件未变化。新增 2 份说明/浏览器检查文档、motion.css、motion.js、experience.html；修改 README、SecurityConfig.java、PortalController.java、booking-details.html、home.html、layout.html、ResortMySqlTest.java。原有业务服务、领域模型、仓储、数据库迁移和 SQL 均保持一致。完整清单见 `baseline/main-to-v1-diff.json`。

注意：未获得用户电脑最新 Docker 副本；两份 ZIP 均没有 Dockerfile / compose 配置。不得声称当前已合并本地未提交的 Docker 或其他源码改动。V2 后续只在现有源文件基础上升级；部署时必须保留用户原有 `.env`、数据库卷与 Docker 文件。

## 2. 页面与公共模板静态审计（18 + 1）

每行均检查对应 V1 Thymeleaf 模板及相关控制器/安全配置，完整的表单字段、action、链接/绑定、控制器注解映射由 `baseline/template-contracts.json` 与 `baseline/controller-routes.txt` 保留。此处为静态核对，不等于实际业务浏览器验收。

| # | 页面 | 当前行为及结构 | V2 重构目标 | 保护点/必须验证 |
|---:|---|---|---|---|
| 1 | home.html / | 大图 hero、原生日期/房型/人数搜索、三张房型卡、设施及 Experience CTA | 非对称构图、透明导航、连续场景入口 | GET /rooms；checkIn、checkOut、type、guests；site.js 默认日期/房型快捷选择 |
| 2 | experience.html /experience | 8 章节、2 个 sticky track、房型与预订分别切换，DEMO 示意面板 | 11 场景、连续共享元素与单一故事数据源 | 公共 GET；演示零业务写入，所有真实 CTA 指向现有路由 |
| 3 | rooms.html /rooms | 真实数据筛选、房间卡片、空结果 | 紧凑筛选、主次层次、结果与空状态反馈 | 保留日期/容量/房型及实际结果，查询 GET |
| 4 | room-details.html /rooms/{id} | 大幅类别图、真实设施及价格、可用性与会员价、条件性预订入口 | 摄影及信息区层次、订单摘要视觉桥接 | room.id、日期、guests、viewer 角色；只有 AVAILABLE 且顾客/游客显示 Book this room |
| 5 | login.html /login | 认证表单、错误/注册提示 | 双栏品牌构图 | POST /login，email/password，Spring Security、原重定向、必填及错误 |
| 6 | register.html /register | 姓名/邮箱/密码表单及验证 | 与登录共享布局、注册反馈 | POST /register，name/email/password，重复邮箱及密码规则 |
| 7 | customer.html /customer | 订单、会员、继续搜索 | 视觉层级与业务入口 | CUSTOMER；真实会员状态，不造统计 |
| 8 | history.html /customer/bookings | 用户自己的订单历史 | 凭证及状态层次 | 仅本人记录，所有状态/价格真实，不新增取消 |
| 9 | book.html /customer/bookings/new | 客人信息、日期、人数、备注与房间摘要 | 统一预订进度、双栏与共享摘要 | POST /customer/bookings，7 个真实字段，日期/人数约束及原错误 |
| 10 | booking-details.html /customer/bookings/{id} | 订单、请求、报价、待支付期限、支付链接、真实 receipt；V1 增加设备计时估计 | Hold 场景及凭证化详情，明确真实状态 | details.payable()、receipt 条件、UTC deadline、本人所有权；不得仅凭客户端倒计时变更状态 |
| 11 | payment.html /customer/bookings/{id}/payment | 选择支付方式、服务器报价隐藏字段、明确模拟支付 | 统一布局、处理状态及成功/失败反馈 | POST 原路由，amount、method；精确字符串 Alipay/Wechat，CSRF；成功以服务器返回为准 |
| 12 | membership.html /customer/membership | 当前会员状态、10% 优惠、CNY 99 独立支付 | 数字会员卡/权益与状态 | POST 原路由 amount、method；激活以服务器结果为准，不能混入订单 |
| 13 | staff.html /staff | 员工工作台、3 个功能入口 | 紧凑管理首页 | STAFF；不假造实时指标 |
| 14 | staff-rooms.html /staff/rooms | 房态日期筛选、增改删、编辑/删除 dialog | 表格与对话框可用性 | date、status、roomId、删除确认；保留 site.js 动态加载与回退；冲突拒绝 |
| 15 | staff-room-form.html /staff/rooms/new 或 /staff/rooms/{id} | 新增/修改表单，可被 dialog 提取 | 输入层次和验证反馈 | POST /staff/rooms/{id}；number/type/nightlyRate/capacity/facilities/status，data-room-editor 钩子 |
| 16 | staff-bookings.html /staff/bookings | ID、customer、date、status 查询 | 筛选和状态信息紧凑布局 | 原查询字段；不显示支付秘密 |
| 17 | staff-requests.html /staff/requests | 请求文本、订单链接、状态处理 | 表格及真实反馈 | POST /staff/requests/{id}，status；PENDING/ACKNOWLEDGED/UNABLE_TO_ACCOMMODATE |
| 18 | problem.html | 异常响应模板 | 明确错误及恢复入口 | 原异常语义、状态码和返回方式 |
| shared | layout.html | head、siteHeader、siteFooter、staffNav、error、methods | 公共 tokens、局部动画、导航/弹窗规范 | 角色可见性、logout POST、CSRF 由 Spring Security/Thymeleaf 处理，method 选项保持原值 |

### 2.1 JS 与 CSS 当前结构

- `static/style.css` 为原有全站 CSS（372 行）；`META-INF/resources/webjars/group8-resort/site.js` 100 行，含首页日期逻辑、房型快捷填充、员工动态表单加载与删除确认。
- `motion.css`（22 行压缩排版）与 `motion.js`（81 行）为 V1 动画层。后者利用 requestAnimationFrame、IntersectionObserver、matchMedia 与 class 切换计算 active scene；主要叙事状态由 `Math.floor(p * scenes.length)` 决定。各 track 独立，不具备贯穿全部章节的角色、房间及订单状态，也没有跨 track 的共享元素连续变形。
- 新的 GSAP 实现必须避免与 V1 的滚动处理、transform、CSS sticky 规则重复绑定。V2 初始可保留 site.js，不整体改写现有业务交互。
- V1 的 route 测试写死 `Every escape`、motion.css/js；V2 改文案或资源名后应更新该新增视觉路由测试的相关断言，保留公共可访问与资源加载目的。原 26 项业务测试不得删除或降低断言。

## 3. RS/业务契约冻结（19 项）

以原始 RS v2.0 §3.2、§5 和当前源码为基线，并参考历史 `docs/requirements.md`、`docs/FINAL_REQUIREMENTS_AUDIT.md`、`docs/KNOWN_ISSUES.md`。Phase 0 仅锁定视觉重构不得改变的契约，不重新认定每项需求已通过实际测试。

| RS | 保持内容 | 关联现有测试 |
|---|---|---|
| FR-01 | 日期、可选房型、人数、全程可用、无结果及非法日期反馈 | TC-01 |
| FR-02 | 真实房号/房型/价格/容量/设施/日期可用性，会员价标识 | TC-02 |
| FR-03 | 唯一邮箱、姓名、≥8 字符且含字母数字的密码；员工预建账户，登录角色正确 | TC-03 |
| FR-04 | 会员费 CNY 99，独立支付；成功后生效，无到期续费 | TC-04 |
| FR-05 | 登录顾客、一房一单、1–30 晚、锁房事务、服务器创建报价，PENDING_PAYMENT、10 分钟 Hold | TC-05 |
| FR-06 | 仅本人历史及详情；PENDING_PAYMENT/CONFIRMED/EXPIRED/COMPLETED；取消不在范围 | TC-06 |
| FR-07 | 模拟成功/失败；失败可在有效期重试；重复成功返回已有凭证；不真实结算 | TC-07 |
| FR-08 | Q6 固定契约、服务器报价、两位小数；会员金额独立校验 | TC-08 |
| FR-09 | 精确 Alipay/Wechat；其他输入拒绝 | TC-09 |
| FR-10 | 员工 CRUD、唯一房号、活跃 Hold/未来确认订单保护，软删除及历史快照、容量冲突守卫 | TC-10-A/B/C/D |
| FR-11 | AVAILABLE/UNAVAILABLE/UNDER_MAINTENANCE；OCCUPIED 为日期派生；冲突房态拒绝 | TC-11 |
| FR-12 | 员工过滤订单、角色权限、不显示敏感支付数据 | TC-12 |
| FR-13 | 入住前一日提醒、延迟确认补偿、唯一日志；明确失败 10 分钟间隔最多三次重试；SMTP 模糊结果限制如实保留 | TC-13-A/B/C/D/E/F/G/H |
| FR-14 | 可选备注 ≤500 字符，三种处理状态，用户可见，不保证满足、不影响价格 | TC-14 |
| NFR-01 | 8 GB 指定设备，100 房间/10 并发，100 个有效请求 ≥95% 在 2 秒内；不与前端 FPS 混淆 | PERF-LOCAL / PERF-8GB |
| NFR-02 | BCrypt、CSRF、角色隔离、订单所有权、外部凭据 | TC-NFR-02 |
| NFR-03 | 事务、并发重查、支付失败不假成功、持久化 | TC-NFR-03 / DEP-04 |
| NFR-04 | 必填/价格/错误标签、键盘操作，Chrome/Edge 1366×768 | TC-NFR-04 / WEB-01–04 |
| NFR-05 | 分层、Maven、外部环境变量、第二台电脑、CNY 两位/ISO 日期 | DEP-01/02/04/05 |

实际源码抽查：`BookingService.create` 在锁房和可用性检查后按当前有效会员资格计算报价，创建 10 分钟 Hold。`PaymentService.pay` 先按所有权获取房间、锁房、锁定订单，检查已有成功收据，再检查 Hold、容量/可用性、校验金额/方式并模拟支付，保存成功收据、确认订单，发布确认事件。因此介绍页会员价格变化只发生在 Hold 之前或独立对比图层。不要在实际支付页前端动态修改 hidden amount 或确认状态。

邮件：当前代码和历史审计定义的 `DELIVERY_UNKNOWN` 不自动重发。RS 要求防重复和有界重试，与普通 SMTP 模糊状态之间仍存在证据边界。真实 SMTP 未验证；不在本轮改动。取消/改签、三日提醒、真实支付及订单确认邮件属于未实现或范围外，介绍页不添加这些承诺。

## 4. 素材审计及艺术方向

| 文件 | 尺寸 px | 文件大小 B | V2 用途 |
|---|---|---:|---|
| hero.webp | 1860×846 | 401590 | 开场、共享背景，优先加载 |
| standard.webp | 1160×773 | 201390 | 房型画廊/真实类别示意 |
| deluxe.webp | 1160×773 | 239434 | 核心共享元素，画廊→详情→摘要→凭证 |
| family.webp | 1160×773 | 261658 | 房型画廊 |
| facilities.webp | 1160×653 | 293430 | 度假设施、结尾过渡（后续可另做统一黄昏画面） |

5 张图片合计 1,397,502 B（约 1.33 MiB）。`FRONTEND_CHANGELOG.md` 记录为之前生成的类别示意图片，并保留各自生成描述。当前没有清晨/黄昏两个视角的匹配素材；不要假设已具备电影级镜头序列。无需在 Phase 0 生成新图。三份 WOFF2 字体：DM Sans、Instrument Serif 正体及斜体，现有 OFL 文本随源保留。实际哈希、大小、图片尺寸见 `baseline/assets.json`。全站设计 tokens 及视觉方向见 DESIGN.md。后续 GSAP 版本及许可必须在 Phase 1 核实，不以当前设计作为安装证据。

## 5. 实际复测结果与测试基线

### 5.1 Phase 0 当前实际执行

| 项目 | 结果 | 证据与范围 |
|---|---|---|
| 两份 ZIP CRC/完整性 | PASS | Python zipfile.testzip() 无坏文件 |
| JavaScript 语法 | PASS | Node v22.16.0，`node --check` 对 site.js/motion.js |
| V1 Home/Experience 桌面 1440×900 | PASS（预览） | Chromium 144，截图与 JSON |
| V1 Home/Experience 1366×768 | PASS（预览） | 同上，补充 RS 指定尺寸的预览基线 |
| V1 Home/Experience 移动 390×844 | PASS（预览） | 同上，无横向溢出，移动不固定场景 |
| 反向及正向滚动 | PASS（预览） | 3 房型、4 预订步骤依序出现，各自回到第一帧 |
| 减少动画 | PASS（预览） | sticky 0，7 个场景可见 |
| JS 错误/已加载图片损坏 | 未观察到（6 次页面渲染） | 当前只对离线预览检查；未延伸到全站真实业务 |
| 原项目文件指纹 | PASS | 原 287 个文件逐一与 V1 ZIP 内容比较，无变化 |

`baseline/browser-baseline.json` 为本轮新执行数据；6 张截图均为本轮新渲染，非历史截图转存。执行方式使用 Chromium/Playwright `page.set_content()` 载入之前生成的 V1 独立预览 HTML；其字体/Bootstrap 等与真实 Thymeleaf 页面并不完全等价。只对首页和介绍页复测，其他页面静态检查，原美化版历史截图仍保留于 docs/frontend-evidence。当前没有真实 Spring Boot 服务、真实账户会话或数据库交互的测试结果。

### 5.2 历史与当前的区别

- `docs/audit-evidence/surefire-final/TEST-group8.resort.ResortMySqlTest.xml` 与 `docs/frontend-evidence/surefire/TEST-group8.resort.ResortMySqlTest.xml` 各记录历史 26 测试、0 错误/失败/跳过。不可将两个文件累加为 52 个测试，也不可当作 V1 或 V2 的新结果。
- V1 当前源码含 27 个 @Test：原 26 + `motionV1_publicExperienceAndAssets`。后者检查 GET /experience、首页链接及两个动画资源。27 项均需后续复测。
- 此运行环境 Java 21，未发现 Maven、MySQL、Docker 命令，未配置真实测试数据库，不执行 mvn/MySQL/部署；不使用替代数据库冒充 MySQL。实际 FPS、LCP、CLS、INP、8 GB benchmark、移动 Safari、完整回归均为 NOT TESTED。历史 FR-13 PARTIAL、NFR-01 NOT TESTED（8GB）、NFR-05 PARTIAL 等限制不因视觉升级消失。

## 6. V1 的具体设计问题与 V2 解决顺序

| ID | 问题 | 严重性（体验规划） | 处理阶段 |
|---|---|---|---|
| D01 | 介绍页开场画面本身已有质感，但直接进入常规功能分区，缺少连续镜头转场 | P0 | Phase 2 / M05 |
| D02 | 缺少独立注册/登录演示，无法构成完整游客旅程 | P0 | Phase 2 / M06–10 |
| D03 | 搜索演示以固定字段示意为主，无日期、人数、筛选到结果的连续变化 | P0 | Phase 2 / M11–18 |
| D04 | 两组 sticky track 各自独立，整数 active index 切换，没有共享元素状态、横向运动或跨场景连续性 | P0 | Phase 1–3 / M19–35 |
| D05 | V1 的会员章节在预订演示后，不足以说明报价何时锁定 | P0 | Phase 3；S06 提前说明、S08 并列回顾 |
| D06 | 当前 Hold 与确认展示分散，缺少计时器→支付→凭证的连续高潮；真实支付不能由演示驱动 | P0 | Phase 3 / M33–44 |
| D07 | 顾客提醒和员工介绍分开，缺少同一订单与备注的视觉联动 | P1 | Phase 3 / M45–48 |
| D08 | 现有布局和色彩需保留品牌识别，但登录/注册、列表、业务表单及员工工作台还需分层重构 | P1 | Phase 4 |
| D09 | 当前素材足够验证构图，但缺少首尾同一酒店的匹配场景及足量叙事细节图 | P1 | Phase 2–3，必要时制作新素材 |
| D10 | V1 滚动逻辑在每次 refresh 中读取尺寸及切换状态，尚未量化实际帧时间；不能宣称性能缺陷已测得 | P1 | Phase 1、5、6；统一动画生命周期并测量 |
| D11 | 当前真实 Hold 计时只在 booking-details 中显示设备估计，payment 页面未提供同一计时控件；增设时要传递服务器 deadline，不能重新开始 10 分钟 | P1 | Phase 4；确认是否需最小模型绑定变更 |
| D12 | 用户希望视觉新鲜感，继续增加 glow/hover 数量无法解决故事结构问题；重点投入 7 个 signature 动效 | P0 | Phase 2–5 |

以上 P0 是 V2 设计优先级，不意味着现有 V1 后端业务 P0 故障。Phase 0 不改变任何功能或宣称已经解决这些问题。

## 7. Phase 0 退出条件

- [x] 原始 V1 保留，独立 V2 工作副本与可复查 SHA-256 manifest。
- [x] 完整 18 个页面和公共模板静态审计、路由/表单契约清单。
- [x] 19 项 RS 与业务约束锁定，特别是会员资格、Hold、支付/提醒语义。
- [x] 图片、字体、现有 CSS/JS、设计系统和素材缺口记录。
- [x] 独立预览在 3 种尺寸完成重新渲染，6 张基线截图、滚动及减少动画记录。
- [x] 历史 26 与现有 27 项测试区分，说明环境限制和后续回归要求。
- [x] V2 完整设计文档保存（11 scenes、50 M IDs、22 G IDs、重构、性能目标、Phase 1–6）。

**下一阶段：Phase 1 GSAP 基础架构。** 首先核实官方依赖和许可证、固定可复现版本并本地存放，然后建立统一初始化/清理、媒体查询及共享元素转场模块。优先完成一个短小可复现的跨场景转场试验，不进入整站全量动画。Phase 1 必须单独提交结果供用户审查。
