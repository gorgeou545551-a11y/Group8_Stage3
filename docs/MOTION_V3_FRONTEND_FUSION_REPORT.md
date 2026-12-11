# Group 8 Resort · Motion V3 前端融合交付报告

## 最新修订 · 恢复开场入口与补齐会员等级说明

`/` 和主导航 Home 直接进入原 GSAP 11 场景故事。之前入口直接打开 `/home`，完整动画只能从体验链接进入。`PortalController.java` 恢复入口跳转，原故事模板在桌面和手机均提供 Enter resort 与 Find a room，分别进入新版 `/home` 和 `/home#availability`。原故事时间线、暂停和手动滚动接管沿用原实现。开启减少动态效果时提供静态故事。`/?autoplay=0` 保留手动浏览模式。Facilities 页脚锚点改为 `/home#facilities`。

`membership.html` 将参考站的门槛及权益填入轮播。Silver Elite 方案为累计 10 个已付费房晚、房费 85 折与优先延迟退房。Gold Elite 方案为累计 25 个已付费房晚、房费 8 折、按库存升级及视供应延迟至下午 2 点退房。两张卡均标注为方案，当前实际可开通的普通会员为 CNY 99、房费 9 折。会员计算、数据库和 Flyway 本轮均未改动。[参考会员模板](https://github.com/Utopiste-lab/groupCode/blob/df414324b65d52f9638a957a7a4368781c77fe53/src/main/resources/templates/membership.html)

在隔离 MySQL 库关闭 Flyway 与 SQL 初始化后执行 `mvn -B -o -Dspring.datasource.password= -Dtest=ResortMySqlTest verify`，36 项通过。Edge `npm.cmd run test:browser` 和 `node scripts/verify-phase6-live.cjs msedge` 通过，实测根入口、滚轮接管、进入真实查房、手机 Reduced Motion 和会员轮播。8 个抽检页面无 axe 违规。

- 实拍 [原 GSAP 开场](frontend-fusion-evidence/story-tiers-revision/original-opening-desktop.png) · [银卡权益](frontend-fusion-evidence/story-tiers-revision/membership-silver-desktop.png) · [手机金卡权益](frontend-fusion-evidence/story-tiers-revision/membership-gold-mobile.png)

## 上一轮修订 · 按参考会员页重做轮播与开通区

核对了朋友仓库 `main` 的提交 `df414324b65d52f9638a957a7a4368781c77fe53` 中的会员模板、样式和轮播，按其页面顺序实现沉浸首屏、深色图文介绍、右侧状态或开通表单、会员卡轮播和随卡切换的说明区。Group 8 使用现有图片、字体、深绿基底和品牌标记。[参考会员页源码](https://github.com/Utopiste-lab/groupCode/blob/df414324b65d52f9638a957a7a4368781c77fe53/src/main/resources/templates/membership.html)

`membership.html` 将现有开通表单和已激活状态移到介绍右栏。`motion-v3.css` 与 `motion-v3.js` 实现居中放大、左右露出相邻卡、循环切换、箭头与圆点、键盘和触控横滑。减少动态效果模式可直接切卡。关闭 JavaScript 时可使用卡片锚点阅读全部说明。Silver Elite 和 Gold Elite 是视觉预览，真实开通仍使用现有 CNY 99 和 10% 房费折扣。

在隔离 MySQL 环境关闭 Flyway 和 SQL 初始化，执行 `mvn -B -o -Dspring.datasource.password= -Dtest=ResortMySqlTest verify`，36 项通过。Edge 执行 `npm.cmd run test:browser` 通过，8 个抽检页面无 axe 违规。补充验证 390px 触摸横滑与卡片居中、320px 无 JavaScript 布局，以及从新账户发起模拟会员付款并回到已激活状态。

- 实拍 [桌面整页](frontend-fusion-evidence/membership-carousel-revision/p4-membership-desktop.png) · [未开通手机页](frontend-fusion-evidence/membership-carousel-revision/p4-membership-mobile.png) · [桌面轮播](frontend-fusion-evidence/membership-carousel-revision/membership-cards-desktop.png) · [手机银卡](frontend-fusion-evidence/membership-carousel-revision/membership-carousel-silver-mobile.png)

## 上一轮修订 · 首页开场与会员页

首页在现有 Hero 和查房表单之间加入原故事开场的滚动表现。向下滚动时背景图逐渐推进，两行标题依次滑出遮罩，页面自然进入可用的日期和人数表单。反向滚动恢复开场。`Scroll to discover` 可直接定位表单，Reduced Motion 下保留静态标题和链接。原 GSAP 11 章故事仍使用完整独立入口。相关文件为 `home.html`、`motion.js` 和 `motion-v3.css`。

会员页采用参考站的沉浸式首屏、图文介绍、卡片展示和权益说明结构。三张 Motion V3 品牌卡可通过鼠标、键盘或触屏切换，选中时有轻微抬升和掠光，桌面指针沿用原倾斜交互。会员状态、开通表单和房价示例位于后续独立区域。现有 CNY 99 一次性开通及 10% 房费折扣继续生效。Silver 和 Gold 明确标为设计预览。相关文件为 `membership.html`、`motion-v3.js` 和 `motion-v3.css`。

隔离 MySQL 环境中，`mvn -B -o -Dspring.datasource.password= -Dtest=ResortMySqlTest verify` 通过 36 项。Edge `npm.cmd run test:browser` 和 `node scripts/verify-phase6-live.cjs msedge` 通过，验证首屏滚动与回正、会员卡键盘和触控切换、Reduced Motion 和原故事。7 个抽检页面无 axe 违规。补充验证 320×640 下关闭 JavaScript 后可定位查房表单并阅读全部会员档案。数据库、Flyway、认证、会员开通和价格逻辑本轮均未改动。

- 首页 [首屏](frontend-fusion-evidence/home-membership-revision/home-opening-desktop.png) · [滚动中](frontend-fusion-evidence/home-membership-revision/home-scroll-desktop.png) · [手机](frontend-fusion-evidence/home-membership-revision/home-opening-mobile.png)
- 会员页 [桌面](frontend-fusion-evidence/home-membership-revision/p4-membership-desktop.png) · [卡片](frontend-fusion-evidence/home-membership-revision/membership-cards-desktop.png) · [手机](frontend-fusion-evidence/home-membership-revision/p4-membership-mobile.png)

## 本轮修订 · 房间详情与主导航

当前预览运行于 [本机 Motion V3](http://127.0.0.1:48786/)。本节记录最新版，后续各节保留上一轮 P1–P5 实施和截图记录。

| 参考 | 文件 | 本轮结果 |
|---|---|---|
| P3 房间详情 | `room-details.html`、`motion-v3.css` | 按参考页顺序展开 Capacity、Meal service、In-room amenities、Room layout、Floor area、Bed details 和 Description。下方新增 Booking information，包括入住与退房日期、人数上限、10 分钟 Hold 及入住前的四项准备。主图、实时报价、状态、改日期和单房及多房预订入口继续使用原模板数据和链接。 |
| P4 会员 | `layout.html` | 主导航直达现有沉浸式 Membership 页面。访客登录后返回会员页。会员权益、折扣和付款继续使用现有流程。 |
| P5 导航 | `layout.html`、`phase4.js`、`rooms.html` | 主导航为 Home、Room、Membership，保留注册和登录。`/` 和 `/home` 高亮 Home，目录和详情高亮 Room，登录后访问会员页高亮 Membership。员工角色沿用独立后台导航，会员链接只对访客和客户显示。Facilities 仍可从页脚和首页访问。 |

详情中的容量取自 `Room.capacity()`，房型、房号和主题取自 `Room` 与 `RoomTheme`，室内设施和布局展示该房的 `Amenity` 标签及 `Room.facilities()`。床型只显示该房已登记的标签。餐饮、实际面积、完整平面图及未登记的床型以待确认提示呈现。入住与退房日期取自 `RoomDetails.dates()`，每晚价格、会员价、预估总额和可订状态沿用原模板绑定。预订提示依据现有入住日期、1–30 晚和 Hold 规则。数据库、Flyway、预订、支付与会员业务逻辑本轮均未改动。

Home 首屏和 Room 目录仍可进入原 GSAP 11 章故事。本轮修改了详情文字与分组、主导航、目录标题和浏览器断言，同时保留原故事、自动播放打断、共享图片转场、Hold 倒计时和付款确认动画。

| 实际执行 | 结果 |
|---|---|
| 隔离 MySQL 测试库，关闭 Flyway 与 SQL 初始化后运行 `mvn -B -o -Dspring.datasource.password= -Dtest=ResortMySqlTest verify` | 构建成功，36 项通过，0 失败、0 错误、0 跳过。 |
| `npm.cmd run test:browser`，Edge 本机预览 | 主套件通过。桌面 1440×900、平板 834×1112、手机 390×844。覆盖导航、详情和房价、会员、11 章故事、Reduced Motion、Hold 和模拟支付。7 个抽检页面均无 axe 违规。 |
| `node scripts/verify-phase6-live.cjs msedge` 及补充 Edge 检查 | 故事入口及自动播放打断通过。额外核对 320×640 下六种主题房的详情、目录房价一致性和横向适配，验证访客从主导航访问会员页时登录后可回到原页面。 |

- 详情实拍 [桌面](frontend-fusion-evidence/room-detail-revision/p3-room-detail-desktop.png) · [平板](frontend-fusion-evidence/room-detail-revision/p3-room-detail-tablet.png) · [手机](frontend-fusion-evidence/room-detail-revision/p3-room-detail-mobile.png)
- 主导航与会员 [桌面导航](frontend-fusion-evidence/room-detail-revision/p5-navigation-desktop.png) · [手机菜单](frontend-fusion-evidence/room-detail-revision/p5-navigation-mobile.png) · [桌面会员](frontend-fusion-evidence/room-detail-revision/p4-membership-desktop.png) · [手机会员](frontend-fusion-evidence/room-detail-revision/p4-membership-mobile.png)
- 原故事动画 [实际页面截图](frontend-fusion-evidence/room-detail-revision/collection-desktop.png)

本轮在本地隔离环境验收，Docker 和实体手机验收仍待执行。代码保留在当前工作区，未提交或推送。

## 上一轮融合记录

预览使用当前 Motion V3 的 Spring Boot、Thymeleaf 和绿色视觉系统。在本机可打开 [Explore](http://127.0.0.1:48686/rooms)。开发目录为 `C:/Users/pc/Downloads/Group8_Stage3_Motion_V3`，分支为 `motion-v3-frontend-integration`，HEAD 为 `7577a6fdf6b9c60b9cbd90e6b48f166e786f81af`。本次基于原有未提交工作增量修改。参考站源码可在 `Downloads/Group8_MotionV3_Reference` 找到，版本为 `df414324`，本次视觉依据为 P1–P5 原图。

## 截图依据与实施

| 参考 | 页面与文件 | 实现与对照截图 |
|---|---|---|
| P1 找房与筛选 | `/rooms` · `rooms.html`、`motion-v3.css`、`motion-v3.js` | 日期、晚数和人数独立成行。Price、Features、Room type 使用对齐的分组，Theme 和 Availability 保留。Available rooms 同时给出可订数和显示数，深绿排序栏保留已应用的查询条件。价格使用 V3 原有的最低、最高输入。 [P1 原图](reference/frontend-integration/images/P1_reference_booking_search_and_room_listing.webp) · [桌面](frontend-fusion-evidence/p1-rooms-desktop.png) · [平板](frontend-fusion-evidence/p1-rooms-tablet.png) · [手机](frontend-fusion-evidence/p1-rooms-mobile.png) |
| P2 房卡尺寸 | `/rooms` 房卡 · `motion-v3.css` | 桌面大图、信息、价格与选择仍为三列，图文按参考尺寸重配。1440×900 实测卡宽 1312 px、高约 273 px，图片约 329×228 px，边距约 22 px，卡距约 19 px。房卡模板片段的内容校验与改造前相同。手机保留图文两列，520px 及以下价格和操作换到下一行。 [P2 原图](reference/frontend-integration/images/P2_reference_room_card_size_and_proportions.webp) · [桌面](frontend-fusion-evidence/p2-card-list-desktop.png) · [平板](frontend-fusion-evidence/p2-card-list-tablet.png) · [手机](frontend-fusion-evidence/p2-card-list-mobile.png) |
| P3 详情和规格 | `/rooms/{id}` · `room-details.html`、`motion-v3.css` | 名称下方并排主图和报价摘要，日期、房态、预订和改期都在右侧。下方 Room overview 横跨两栏，按已记录数据分组并用线稿图标辅助扫描。手机端按同一阅读顺序堆叠。 [P3 原图](reference/frontend-integration/images/P3_reference_room_detail_and_information.webp) · [桌面](frontend-fusion-evidence/p3-room-detail-desktop.png) · [平板](frontend-fusion-evidence/p3-room-detail-tablet.png) · [手机](frontend-fusion-evidence/p3-room-detail-mobile.png) |
| P4 会员 | `/customer/membership` · `membership.html`、`motion-v3.css` | 用 V3 的 `facilities.webp` 和 `deluxe.webp` 组织首屏与后续权益段。绿色遮罩搭配居中标题、权益锚点和会员卡。已激活账户显示状态与查房入口，未激活账户显示原付款表单。 [P4 原图](reference/frontend-integration/images/P4_reference_membership_page.webp) · [桌面已激活](frontend-fusion-evidence/p4-membership-desktop.png) · [手机未激活](frontend-fusion-evidence/p4-membership-mobile.png) |
| P5 导航 | `layout.html`、`phase4.js`、`rooms.html` | Explore 指向 `/rooms`，页面内串起查房、度假体验和主题房概念，并可继续进入完整 11 章故事。主导航保留 Book your stay、Register、Sign in 及已登录账户操作，设施仍可从原首页和页脚进入。 [P5 原图](reference/frontend-integration/images/P5_current_motion_v3_navigation.webp) · [桌面导航](frontend-fusion-evidence/p5-navigation-desktop.png) · [手机导航](frontend-fusion-evidence/p5-navigation-mobile.png) · [Explore 体验段](frontend-fusion-evidence/explore-experience.png) |

## 详情字段与数据边界

| 展示 | Motion V3 数据来源 |
|---|---|
| 房号、房型、主题、图片 | `Room.number()`、`Room.type()` 和 `Room.themeCode()`。对应 `RoomTheme` 提供主题名、介绍与示意图，普通房使用既有房型图片，明确标注图片性质 |
| 价格、入住和状态 | `Room.nightlyRate()`、`RoomDetails.dates()`、`RoomDetails.availability()`、`RoomDetails.memberRate()` 与原控制器提供的入住估算。单房和多房继续使用原预订入口 |
| Capacity | `Room.capacity()`。员工为该实体房设置双床、特大床、两卧室、独立浴室或阳台时，从 `room_amenity` 显示对应标签 |
| In-room amenities | 同一实体房的 `WIFI` 与 `KITCHENETTE` 标签。仅显示已有记录 |
| Room features | `Room.facilities()` 中员工填写的公开说明。逗号分隔项逐项展示，其他文本作为原说明展示 |
| 未具备专用字段 | 餐食服务、面积、完整房间布局、床的尺寸，以及空调、电视、热水等设备清单没有独立可验证字段。已有设施说明照常显示，缺失项无占位值 |

当前会员业务提供激活状态、生效日期、一次性 CNY 99 会费及 10% 房费折扣。页面沿用原接口、支付方式和折扣文案。当前模型无会员等级或积分字段，页面未引入新的权益。

## 本次文件与动效

| 文件 | 改动 |
|---|---|
| `src/main/resources/templates/rooms.html`、`room-details.html`、`membership.html`、`layout.html` | P1–P5 的页面布局、语义分组、导航以及原有表单绑定 |
| `src/main/resources/META-INF/resources/webjars/group8-resort/motion-v3.css`、`motion-v3.js` | 房卡几何、筛选和详情样式、会员首屏、实时晚数显示 |
| 同目录 `phase4.js`、`phase62.css` | 导航活动状态和会员标题局部入场，保留原会员卡互动与确认动画 |
| `scripts/motion-v3-browser.cjs`、`src/test/java/group8/resort/ResortMySqlTest.java` | 扩展页面与截图回归，更新目录标题断言 |

先调整模板和布局，再调动效。目录房卡在滚动进入时保留轻微位移，文字、图片和操作控件在过渡期间可读。详情入场只作用于主图，价格与状态即时可用。会员页重用现有视差和滚动揭示。跨页面继续使用当前原生导航。完整故事沿用现有 GSAP、11 个场景、横向画廊、自动播放打断和共享图片转场。本次也复验了服务器时间驱动的 Hold 倒计时、模拟支付成功与失败和确认反馈。 [故事](frontend-fusion-evidence/collection-desktop.png) · [Hold](frontend-fusion-evidence/hold-payment-desktop.png) · [支付确认](frontend-fusion-evidence/confirmation-desktop.png)

## 验证结果

| 实际执行 | 结果 |
|---|---|
| 隔离构建目录执行 `mvn -B -o -Dspring.datasource.password= -Dtest=ResortMySqlTest verify`，指定已准备的 MySQL 8.4.9 测试库，设置 `SPRING_FLYWAY_ENABLED=false` 与 `SPRING_SQL_INIT_MODE=never` | Maven 构建成功，36 项业务测试通过，0 失败、0 错误、0 跳过。覆盖库存与并发、价格锁定、会员、支付幂等和订单等原有逻辑。迁移测试类未调度 |
| 临时目录执行 `npm ci --no-audit --no-fund` 和 `npm run test:browser`，以本地成功及失败应用地址配置 `RESORT_BROWSER_URL`、`RESORT_BROWSER_FAILURE_URL`，并设置 `RESORT_BROWSER_CHANNEL=msedge` | 1 套 Edge 浏览器流程通过。桌面 1440×900、平板 834×1112、手机 390×844。验证导航、日期与筛选、排序、目录与详情价格一致、原预订和会员状态。7 个抽样页面 axe 未检出违规 |
| `node scripts/verify-phase6-live.cjs msedge` | 1 套故事入口冒烟通过。主套件另外验证 11 章、滚轮打断、共享图片尺寸变化、Hold 实际倒计时和 Reduced Motion |
| 补充浏览器检查 | Firefox 151.0、WebKit 26.5 各 1 套 390×844 冒烟通过。Edge 320×640 关闭 JavaScript 后仍可筛选、排序并保留查询条件。维护状态详情无预订按钮 |
| `git diff --check`、`node --check` | 检查通过。房卡模板片段统一换行格式后的 SHA-256 前后均为 `5f3aafa4c48f7e580859529f269c8dce4d4f251c98e8fcc7994550fe170602bc` |

项目静态前端随 Maven JAR 打包，前端自动化依赖由 npm 安装。截图均为实际应用的浏览器输出，保存在 `docs/frontend-fusion-evidence/`。浏览器订单与会员使用隔离测试数据。

## 剩余范围

- 当前房间数据决定详情能展示的规格深度。床型、布局和设施的进一步补齐依赖房源资料确认。
- 真实手机、Safari 应用、完整跨浏览器支付和 Docker 未验收。WebKit 是 Playwright 引擎测试。
- **数据库结构、Flyway 迁移、库存锁定、价格计算、预订、支付、认证、订单和会员业务规则本次均无修改。** 预览和回归使用独立演示库，Flyway 关闭。代码留在当前工作区，未提交或推送。
