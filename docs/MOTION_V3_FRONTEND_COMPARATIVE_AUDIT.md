# Group 8 Motion V3 前端比较审查与融合方案

**参考站略胜整体前端评审，78.5 对 77.5。** Möbius Resort 的强项是让旅客更快找到、比较和理解房间。Group 8 的强项是品牌首屏、电影式故事、混合房型结账，以及从 Hold 到凭证的反馈。最终网站应在 Group 8 的 Motion V3 分支上实现，采用参考站的找房和房间资料组织方式，并重新设计两边都欠缺的统一选房流程。

## 审查版本与方法

| 项目 | 2026-12-10 实测源码 | 远端核对 |
|---|---|---|
| Group 8 · Motion V3 | 本地 `motion-v3-integration` · `7577a6fdf6b9c60b9cbd90e6b48f166e786f81af` · Spring Boot **3.5.16** | 远端未返回同名分支。实际远端最新 Motion 分支为 `motion-v2-phase621`，SHA `f63cc83453aee3dbfcdc0bd8631495da7d73be25`。默认 `main` 为 `4c24965cc450e35c8885d9f22a470cd32cef9eed` |
| Möbius Resort · 参考站 | 本地 `main` · `df414324b65d52f9638a957a7a4368781c77fe53` · Spring Boot **3.5.8** | 远端默认分支 `main` 与本地 SHA 一致 |

评分对象是上表实际运行的两个站。Motion V2 一列指 V3 当前继承的设计，并在必要处标出 V3 新增能力。另以 `f63cc83` 做源码差异核对，未将 Motion V2 当作第三个浏览器样本重复评分。源代码依据为固定版本。 [Group 8 本地 pom.xml](../pom.xml) · [Group 8 远端 Motion V2](https://github.com/gorgeou545551-a11y/Group8_Stage3/tree/f63cc83453aee3dbfcdc0bd8631495da7d73be25) · [Möbius 源码](https://github.com/Utopiste-lab/groupCode/tree/df414324b65d52f9638a957a7a4368781c77fe53)

两份固定提交分别从 Git 归档到临时目录并构建，在 Windows、Java 17、MySQL 8.4.9、Edge 158.0.4370.61 和 Playwright 中运行。MySQL 使用两份已关闭的旧 QA 数据目录的独立副本。两应用显式关闭 Flyway、SQL 初始化和定时任务，使用本地模拟支付。参考库补入演示房资料与设施行，普通房与主题房对齐测试价格和容量，各站继续使用自己的库存模型与设施字典。迁移记录前后为 V3 侧 4 条、参考侧 7 条。只有临时副本写入了演示数据和审查订单。

两站以快速找房、按条件缩小结果、打开主题详情、提交单房、预订两间、确认支付、查看账户和找员工订单为同一组任务。主预订样本为 2027-01-17 至 19 日。V3 混合房成功确认后，单房视口补测改用 2027-01-27 至 29 日的空档，仍是 Standard、每晚 CNY 280、两晚、请求入住 2 人。两站多房测试的组合不同，金额只用来核对各自交互。截图中的账号、订单及入住人均为演示数据。 [浏览器观测、视口与资产哈希](frontend-comparative-evidence/browser-observations.json)

## 两站前端架构

| 层 | Group 8 · Motion V3 | Möbius · 参考站 |
|---|---|---|
| 入口 | `PortalController` 将 `/` 重定向到独立的 `story-full.html`。`/home` 是实际查房入口之一，`/experience` 仍保留旧体验模板。故事自带外壳，与业务模板的导航状态分离 | `/` 渲染 Thymeleaf 的 `home.html`。品牌、日期表单、目录、会员和账户共享站点导航，页面级跳转直接 |
| 公共组件 | `layout.html` 提供 head、公共及员工导航、页脚、错误提示与支付字段。Bootstrap 5.3.3 上叠加 `style.css`、`motion.css`、`phase4.css`、`phase62.css`、`motion-v3.css` | `layout.html` 提供同类 fragment。Bootstrap 5.3.3、单一 `style.css` 和 `site.js`。整体易定位，后期样式覆盖、日历、员工弹层与会员交互都集中在同一文件 |
| 动画与脚本 | 故事分页使用 GSAP 3.13.0、ScrollTrigger、Flip、SplitText。业务页有原生表单、View Transition、倒计时和确认动效。新增 `motion-v3.js` 专管多房表单和估算 | 无对应 GSAP 故事。CSS 首屏动效、原生 `dialog` 日历和员工编辑、可键盘操作的会员卡片、价格与库存异步反馈由 `site.js` 提供 |
| 素材 | 本地 Instrument Serif / DM Sans、WebP 与 SVG，主题概念和预订房图片存在明确的文案区分 | 同样的本地字体和主要 WebP，六主题真实展示使用相同图像。另有会员主图、休息区图以及详情线稿图标。主题详情页使用通用示意图 alt，未提供与 V3 等量的概念说明 |
| UI 数据结构 | 实体房 ID、`RoomOffer` 房态、主题概念和结构化设施分开，由 Thymeleaf 渲染。单房、多房各自提交，混合房订单可以列出逐房信息 | `RoomProfile` 提供床型、面积、设备、布局等展示资料。一个房型库存组按数量预订，`/customer/bookings/availability` 是同类库存数量查询，不能直接映射为 V3 的混合实体房选择 |

主要源码入口。 [V3 公共模板](../src/main/resources/templates/layout.html) · [V3 故事脚本](../src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.js) · [V3 多房脚本](../src/main/resources/META-INF/resources/webjars/group8-resort/motion-v3.js) · [参考站公共模板](https://github.com/Utopiste-lab/groupCode/blob/df414324b65d52f9638a957a7a4368781c77fe53/src/main/resources/templates/layout.html) · [参考站 site.js](https://github.com/Utopiste-lab/groupCode/blob/df414324b65d52f9638a957a7a4368781c77fe53/src/main/resources/META-INF/resources/webjars/group8-resort/site.js)

## 页面清单

| 功能 | Group 8 路由与模板 | Möbius 路由与模板 |
|---|---|---|
| 首页、故事、设施 | `/` → `story-full.html`。另有 `/home` → `home.html`、`/home#facilities`、旧 `/experience` → `experience.html` | `/` → `home.html`，站内锚点引向日期搜索与房型，主题入口指向筛选结果 |
| 目录与筛选 | `/rooms` → `rooms.html`。房态、顺序、区间价格、主题、设施在同一 GET 表单 | `/rooms` → `rooms.html`。日期、价带、设施、房型和独立排序条 |
| 单房详情 | `/rooms/{id}` → `room-details.html`。有可编辑入住条件、房态与总估算 | `/rooms/{id}` → `room-details.html`。有房间概况、规格及入住规则 |
| 主题详情 | `/rooms/theme/{code}` → `room-theme.html`。六个概念可单独打开 | 六种主题复用 `/rooms/{id}`。主题列表为 `/rooms?type=THEMED` |
| 注册、登录、账户 | `/register`、`/login`、`/customer` → `register.html`、`login.html`、`customer.html`，登录后回原请求或 `/home` | 同路径与模板角色，登录后回原请求或 `/` |
| 单房、多房预订 | `/customer/bookings/new` → `book.html`。独立 `/customer/bookings/group` → `group-book.html` | `/customer/bookings/new` → `book.html`，用数量选择同组多房。附可用数量 JSON 接口 |
| 摘要、支付、确认与历史 | `/customer/bookings/{id}` → `booking-details.html`，支付后同页显示凭证。下级 `/payment` → `payment.html`，`/customer/bookings` → `history.html` | 相同路由和渲染分工。摘要用房型、数量、名单说明订单，付款后用状态和收据反馈 |
| 会员 | `/customer/membership` → `membership.html`，沿用 V3 的会员价 | 同路径与模板，另有 `/customer/membership/join`。展示会员等级、已住晚数与权益 |
| 员工 | `/staff`、`/staff/rooms`、房间新增或编辑、`/staff/bookings`、`/staff/requests`。依次由 `staff.html`、`staff-rooms.html`、`staff-room-form.html`、`staff-bookings.html`、`staff-requests.html` 提供 | 同类路由与模板，库存组区间统计及房间编辑弹层是可感知差别 |
| 异常与移动端 | 独立 403/404 模板和 `problem.html`。业务页响应式复用同 URL，故事窄屏用线性章节，详情有底部预订条 | `problem.html` 与表单内提示。响应式沿用相同 URL，侧边栏、卡片、筛选与会员模块调整布局 |

路由入口及模板源。 [V3 Controller](../src/main/java/group8/resort/web) · [V3 模板](../src/main/resources/templates) · [参考 Controller](https://github.com/Utopiste-lab/groupCode/tree/df414324b65d52f9638a957a7a4368781c77fe53/src/main/java/group8/resort/web) · [参考模板](https://github.com/Utopiste-lab/groupCode/tree/df414324b65d52f9638a957a7a4368781c77fe53/src/main/resources/templates)

## 关键页面与实测差异

### 首页、导航及动效

- V3 全屏泳池首图、较大的衬线标题、局部金色斜体和章节进度建立了明确的品牌节奏。桌面章节按钮能进入第 4 章，实测 GSAP 3.13.0 运行，滚轮能把 `Pause autoplay` 切换回 `Play journey`。Reduced Motion 停止自动播放，保留 11 个可读章节。参考站以相同首图搭配紧凑导航和首屏日期搜索，主操作更早出现。V3 的 `/home` 也有可用搜索，当前根入口仍把来客先送进长约 21,488 CSS px 的桌面故事页面。 [V3 首页](frontend-comparative-evidence/v3-01-home.jpg) · [V3 门户](frontend-comparative-evidence/v3-portal-home.jpg) · [参考首页](frontend-comparative-evidence/ref-01-home.jpg)
- 参考站的 Home、Book a Stay、Membership 与商标属于同一公共入口。V3 事务模板里 Rooms 与 Book your stay 都落到 `/rooms`，商标回 `/home`，Experience 返回独立故事。故事主页直接找房的动作弱于 “Skip the story”，并列显示示例身份与章节控件。第 4 章当前主打观赏，源码里的六主题展示卡没有逐卡通往主题详情的锚点。 [V3 画廊](frontend-comparative-evidence/v3-story-gallery.jpg) · [V3 story-full.html](../src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2/story-full.html)
- 在 V3 的首轮、动画尚未稳定时，确实截到事务页的大标题和房价面板处在低不透明度阶段。第二轮等待有限入场动画完成后重拍和复扫。约 0.55 s 的标题、0.65 s 的图片揭示可从 CSS 追溯。保留故事和确认动画的收益明确，目录、筛选结果及结账关键金额应立即读到。参考站的日期对话框保留实质交互收益，实测 Enter 打开、右箭头从 17 日移到 18 日、Escape 关闭并归还焦点。 [V3 动效样式](../src/main/resources/META-INF/resources/webjars/group8-resort/phase62.css) · [参考日历](frontend-comparative-evidence/ref-calendar.jpg)

### 六个主题的真实展示

两站六张主题 WebP 的 SHA-256 **逐张相同**，实际浏览器均解码成功。海景、花园、森林、星空、儿童房、庭院浴的辨识度来自各自构图与物件。参考站把同一张图与可比较的面积、床型、容量、设备、房价相邻展示，V3 的概念详情只有概念描述、设计容量、示意图说明和找房入口，实体房详情另有真实房态与两晚总价。以下参考规格来自它的演示预置资料，作为界面结构的证据。 [资产与渲染观测](frontend-comparative-evidence/browser-observations.json)

| 主题 | 实际图像特点 | 参考站详情的可比较信息 | 每晚示例价 | 截图 |
|---|---|---|---:|---|
| Coral Sunrise | 珊瑚色布艺，床与日出海景露台同框 | 42 m²、2 人、特大床，海景露台 | CNY 780 | [V3 概念](frontend-comparative-evidence/v3-theme-coral-sunrise.jpg) · [参考详情](frontend-comparative-evidence/ref-theme-coral-sunrise.jpg) |
| Summer in Bloom | 暖杏色拱门、花架和开向海面的露台 | 46 m²、2 人、特大床，休闲角和咖啡机 | CNY 680 | [V3 概念](frontend-comparative-evidence/v3-theme-summer-in-bloom.jpg) · [参考详情](frontend-comparative-evidence/ref-theme-summer-in-bloom.jpg) |
| Woodland Hideaway | 木屋、全景绿植、玻璃转角 | 40 m²、2 人、特大床，森林阳台与阅读椅 | CNY 720 | [V3 概念](frontend-comparative-evidence/v3-theme-woodland-hideaway.jpg) · [参考详情](frontend-comparative-evidence/ref-theme-woodland-hideaway.jpg) |
| Starlight Retreat | 星空天窗、石墙、望远镜 | 44 m²、2 人、特大床，观星设备与天气条件说明 | CNY 860 | [V3 概念](frontend-comparative-evidence/v3-theme-starlight-retreat.jpg) · [参考详情](frontend-comparative-evidence/ref-theme-starlight-retreat.jpg) |
| Little Explorers | 双层床、探险壁画和游戏帐篷 | 56 m²、4 人、特大床＋双层床，厨房与儿童使用说明 | CNY 920 | [V3 概念](frontend-comparative-evidence/v3-theme-little-explorers.jpg) · [参考详情](frontend-comparative-evidence/ref-theme-little-explorers.jpg) |
| Moonlit Soak | 低床、暖木格栅、临竹庭的泡浴 | 58 m²、2 人、特大床、私人庭院浴与茶具 | CNY 1,080 | [V3 概念](frontend-comparative-evidence/v3-theme-moonlit-soak.jpg) · [参考详情](frontend-comparative-evidence/ref-theme-moonlit-soak.jpg) |

### 目录、筛选及房间详情

- **参考站更适合逐项比较。** 左图、中间的名称与容量床型标签、右侧价格和独立详情按钮在一行形成稳定扫描节奏。桌面 1440×900 可看到首条结果，V3 把相同的泳池风景再次放在大横幅里，先出现入口、表单和留白。V3 网格更适合同时看图，参考站横排更容易同时读价格、容量和房型差别。 [V3 目录](frontend-comparative-evidence/v3-02-catalogue.jpg) · [参考目录](frontend-comparative-evidence/ref-02-catalogue.jpg)
- **参考站筛选更外显，V3 查询表达更细。** 参考站的价格档、设施、房型可见，并在排序 GET 表单回填已选条件。实测主题＋早餐＋CNY 200 以上返回六条并按价升序。V3 的主题＋Wi-Fi＋CNY 700–900 返回一条可售 Coral Sunrise，结果下方仍展示六张概念卡。两站点开详情再返回，均会丢失部分筛选，V3 实测保留日期、人数、排序与部分类型状态，丢主题、价格、设施，参考站回链只带日期和人数。两站提交倒序住宿日期均显示说明。 [V3 筛选](frontend-comparative-evidence/v3-04-filter.jpg) · [参考筛选](frontend-comparative-evidence/ref-04-filter.jpg) · [V3 搜索与详情模板](../src/main/resources/templates/rooms.html)
- **参考详情在规格和布局上明显领先。** 图片与价格并排，规格、早餐、设施、面积、床型和入住政策各自成组。V3 有真实报价、两晚总价、日期修改、直接单房和加入多房入口，并保留概念标识，但首屏已出现重复容量，设施碎片化，床型、面积和政策无可比较组。参考页写有 CNY 300 超员费用，源码预订仍有容量校验，该条不应照搬。 [V3 Coral Sunrise 实体房](frontend-comparative-evidence/v3-03-detail.jpg) · [参考 Coral Sunrise](frontend-comparative-evidence/ref-03-detail.jpg)

### 预订、订单、账户及员工

- **预订表单分胜负。** 参考站把日期与晚数、旅客姓名、区号与电话、同类房数量、库存与价格放在同一流程，动态数量和价格可理解。在示例中两间 Standard、两晚从预估到收据均为 CNY 1,120。它没有混合房选择，且实际以相同两人请求提交单房时，表单没有 `guestCount`，隔离库落为 1 人。V3 同一测试落为 2 人，Standard 与 Family 混合选择逐房填 2 人、3 人，估算及锁价均为 CNY 1,840。V3 的代价是独立多房入口和纵向实体房清单，选中的房间、联系信息与提交按钮被未选库存隔开。 [V3 多房预订](frontend-comparative-evidence/v3-mixed-rooms.jpg) · [参考同类双房](frontend-comparative-evidence/ref-two-rooms.jpg) · [复测记录](frontend-comparative-evidence/browser-observations.json)
- **订单摘要、支付和确认由 V3 胜出。** 参考摘要展示房型、数量、姓名、付款状态和绝对 UTC 时限。V3 进一步显示每间房和实际人数、相对倒计时与锁价，支付页有步骤提示、模拟说明和快捷方式。两站均成功完成模拟 Alipay，核对已付款状态与收据。V3 有成功确认组件及打印入口。审查仅通过成功支付，本次没有重跑失败支付、重复支付或 Hold 到期。 [V3 摘要](frontend-comparative-evidence/v3-06-summary.jpg) · [参考摘要](frontend-comparative-evidence/ref-06-summary.jpg) · [V3 支付](frontend-comparative-evidence/v3-payment.jpg) · [参考支付](frontend-comparative-evidence/ref-payment.jpg)
- **账户入口接近，参考站会员说明更强。** 两站都通过注册与登录并打开历史、收据和账户。两边的账户页都优先呈现较大的预订宣传卡，缺少将正在 Hold 的订单前置的直接任务区。参考会员页用权益卡、阶梯和说明建立更完整的信息架构。Group 8 当前 10% 折扣与参考站的 10–20% 分级不同，展示结构可借鉴，权益数值继续以 V3 政策为准。 [V3 账户](frontend-comparative-evidence/v3-account.jpg) · [参考账户](frontend-comparative-evidence/ref-account.jpg) · [参考会员](frontend-comparative-evidence/ref-membership-account.jpg)
- **员工工作区各有优势。** 两边都有概览、房间、订单和特殊请求。参考房间页的日期范围、库存总计和快速编辑弹层更适合连续作业，实测打开后 Escape 可关闭。V3 的七日逐日库存、实体房设施、逐房订单与人数更适合实际管理。窄屏表格需要保留结构并优先显示关键状态与动作。 [V3 库存](frontend-comparative-evidence/v3-staff-rooms.jpg) · [参考库存](frontend-comparative-evidence/ref-staff-rooms.jpg) · [参考编辑弹层](frontend-comparative-evidence/ref-staff-dialog.jpg)

### 响应式与无障碍

| 视口 | Group 8 · Motion V3 | Möbius · 参考站 |
|---|---|---|
| 1920×1080 | 故事取景和图片获得更多空间，目录顶部仍占较多视觉高度 | 日期和筛选与房间结果保持相邻，横排卡保留水平对齐 |
| 1440×900 | 故事层次明显，详情报价双栏，目录首屏以横幅和表单为主 | 首页日期 CTA 与目录首条结果较易找到，详情可在宽视口横向组织规格 |
| 1366×768 | 较短屏幕压缩首屏空间，首屏重复横幅与折叠控件同时出现 | 先露出筛选和结果标题，列表阅读路径相对短 |
| 1024×768、768×1024 | 故事在 1024 仍用桌面版，768 进入窄屏分支。业务页正常重排，独立门户和故事导航仍不一致 | 日期、筛选与房型列表维持单一浏览路径，控件换行后占比上升 |
| 390×844 | 故事显示线性章节，公共业务页菜单触控可用且 Escape 能关。实价详情有移动底栏。触控视口目录首房约在 y=953 | 首页同屏可找房。目录首房约在 y=1007，全部展开的筛选同样需要向下滚动。详情报价在内容流中 |
| 320×640 | 图文、日期和人数控件重排，目录首房约在 y=1065。多房表单长、摘要不在当前首屏 | 目录首房约在 y=1041，筛选和两行导航占较多空间。参考站单房/同类房摘要排在入住信息上方 |

在这七个视口抽查首页、目录、详情、筛选、单房和订单页，V3 另查多房。两边的文档宽度均与抽查视口相符。390 与 320 另启用 Playwright 触控模拟。首条房卡位置为当前演示数据与页面初始滚动位置下的观测，随内容和字体可变。真实 iOS、Android、Safari、Firefox、屏幕阅读器和辅助输入环境未测。 [视口与触控记录](frontend-comparative-evidence/browser-observations.json)

在 390×844 对首页、目录、详情、单房表单和员工房间页做五页 WCAG A/AA axe 抽样。入场完成后，V3 五页均未报告违规，但目录横幅的说明文字叠在照片上，截图中仍较难读，需要人工复核图上文字。参考站目录排序条 2 个普通文字节点为 **4.4:1**，低于 4.5:1，其余抽样页未报告违规。V3 的业务模板有跳转主内容链接与语义表单，故事桌面 Tab 先经过品牌、播放、跳过和章节键。参考站日历键盘行为较完整。自动化结果只覆盖已抽取页面和状态。 [axe 节点及键盘记录](frontend-comparative-evidence/browser-observations.json) · [V3 手机目录](frontend-comparative-evidence/v3-08-mobile-catalogue.jpg)

## 加权评分与胜负

每项按该维度满分计。达到约 90% 表示关键任务完成且无明显摩擦，约 75% 表示流程成立、仍有可观察成本，约 60% 表示关键步骤较难发现或存在重要断点。分数是审查者基于固定权重的判断，小分差表示整体接近。

| 维度 | 满分 | V3 | 参考站 | 依据 |
|---|---:|---:|---:|---|
| A 视觉设计与审美 | 20 | **17.5** | 16.5 | V3 电影式首屏、动效构图和品牌记忆略胜。参考站首页与目录更一致，详情规格视觉层级更清楚。相同图片和字体未重复加分 |
| B 信息架构与导航 | 10 | 6.5 | **8.5** | 参考站入口统一、找房早出现。V3 的根故事、门户和旧体验分流，两个交易菜单指向同地址。双方回链有筛选丢失 |
| C 房间展示体验 | 15 | 10.5 | **13.5** | 参考站列表可比较、六个主题逐一提供完整规格。V3 的画廊与图像提示较强，目录和实体房详情的规格结构较弱 |
| D 预订交互体验 | 20 | **15.5** | 15.0 | 参考站同类多房与库存数量控件更自然。V3 保住实际人数、能混合选房，且 Hold、锁价和按房凭证更完整。V3 长表单与入口分裂扣分 |
| E 动画与交互 | 15 | **13.5** | 10.0 | V3 的章节、镜头、Hold 反馈和确认承担明确功能，事务入场部分影响读数。参考站以可操作日历、库存反馈和弹层见长，跨页缺少品牌连续体验 |
| F 响应式设计 | 10 | 7.0 | **8.0** | 两者无抽查页级横溢。参考手机首页找房、同类预订摘要更直接。V3 菜单与详情底栏更好，但故事入口和多房长表单摩擦更明显 |
| G 无障碍与可用性 | 5 | **4.0** | 3.5 | V3 有完整静态故事回退，稳定后五页 axe 未检出违规。参考日历键盘好，目录排序条两处低对比。两站均有人工及辅助技术覆盖缺口 |
| H 前端代码质量 | 5 | 3.0 | **3.5** | 参考站通用 fragment 和集中入口更好追踪，仍有大 CSS/JS 单体。V3 的动效生命周期较成熟，新多房 JS 有针对性，叠加样式与两个导航实现提高回归成本 |
| **合计** | **100** | **77.5** | **78.5** | 参考站整体微弱领先，差异主要集中在房间内容和任务型导航 |

**八项结论**。整体参考站微胜。视觉 V3 略胜，房间展示参考站胜，完整预订 V3 略胜而同类多房表单参考站胜，导航参考站胜，移动整体参考站略胜，动画 V3 胜，最终实施基础选 V3。参考站的房间信息结构值得成为后续房间产品面的基准。

## 页面级融合决策

**A** 采用 Motion V2/V3 现有设计，补明确入口或一致性。**B** 借鉴参考站页面结构与交互，按 Group 8 的内容和行为重做。**C** 对两边的现有方案都作结构性重设计。每行选一种主策略。

| 页面或模块 | Motion V2 基础 / 当前 V3 | 朋友项目 | 哪个更好 | 最终采用方案 |
|---|---|---|---|---|
| 首页 | 全屏故事品牌冲击强，实际搜索在门户或故事后续 | 统一普通首页，日期、房型与人数进入首屏 | 叙事 V3，找房参考 | **B** 借首屏搜索的结构，以 V3 首图、标题与滚动节奏建立品牌。首屏并列显示日期入口与 Explore the experience，随后展示代表房型、主题、设施 |
| 导航 | 故事与业务各有外壳，目录和预订落同一入口 | 首页、预订、会员清晰，已登录入口稳定 | 参考 | **B** 公共外壳统一为 Rooms、Experience、Facilities 与账户，Book a stay 直接聚焦日期组件。首页商标统一，故事页保留章节导航并加入直接找房 |
| 房间画廊 | 11 章的第 4 章有独立镜头与横移，V3 已加入六主题 | 首页图卡和主题结果可进入实用详情，缺乏可媲美的叙事画廊 | V3 | **A** 保留桌面横移、相邻卡露边和触控线性展示。给六卡增加主题详情链接、键盘上一张/下一张与可读位置提示，始终提供「查看全部房间」 |
| 房间目录 | 大横幅、网格房卡、实体房报价与六概念长列表 | 横排高可比列表，价格和床型标签同屏，独立结果数 | 参考 | **B** 取消重复的大横幅，采用结果数＋排序＋筛选状态条。桌面行卡，窄屏紧凑图卡。首要信息为主题/房型、容量床型、每晚价和日期状态，房号后置到选择或摘要 |
| 房间详情 | 白底大图、重复容量、高亮总价和可变日期，概念页另设 | 图与预订框并排，结构化规格和入住规则清晰 | 参考 | **B** 用「主图＋已核实规格条 → 设施分组 → 入住政策 → 同类房」结构。旁栏与移动底栏沿用 V3 的日期、总价、可售状态与加入清单，概念页用查看日期 CTA |
| 搜索筛选 | 原生日期，精细区间、独立主题、设施与房态，次级选项折叠 | 价档与设施组外显，日期可键盘操作，初始表单长 | 参考的组织，V3 的参数能力 | **B** 从日期/人数短条与快速主题筛选开始，桌面展开分组，手机用单一筛选面板。已选条件可逐一取消，显示结果数，URL 往返保存完整条件 |
| 单房与多房预订 | 单房与混合多房分开，多房长列表与表单同行 | 同房型数量与库存即时反馈，缺混合和人数传递 | 窄任务参考，完整流程 V3 | **C** 合为「选房 → 入住人 → 核对」。在目录按房型加减或混选，用同一清单选出的房卡填写每房人数和姓名，再集中填联系人。保留 V3 的服务端分房、并发校验和 Hold |
| 订单摘要 | 逐房数据、状态和总价清晰，时间格式仍偏技术 | 数量加人名清单，缺实时剩余时长 | V3 | **A** 沿用逐房明细和已锁定金额，明确估算与锁价。在状态区同时给本地时间和剩余时长，摘要在付款和确认复用 |
| 支付 | 环形倒计时、金额锁定、步骤与状态均可见 | 简单表单和金额栏，缺剩余时长提示 | V3 | **A** 保留步骤、明确模拟支付及锁价。失效后保留日期和筛选回退，失败在原处解释重试，测试键盘、聚焦和重复提交 |
| 订单确认 | 确认图形、凭证、逐房信息、打印 | 按状态和收据给出确认 | V3 | **A** 保留一次性确认动效，将凭证编号、入住日期、房间名单、金额与打印放进同一摘要，减少再次进入时的重复动画 |
| 用户账户与会员 | 预订、会员和再次找房；历史单独呈现 | 账户首页类似，会员权益与进度更清楚 | 账户近似，参考会员更好 | **C** 重做任务区，首页顶端按正在 Hold、即将入住、历史分层。账户内保留收据和特殊请求直达，借参考会员信息分组呈现 V3 的实际权益 |
| 员工后台 | 七日逐房库存与逐房订单，编辑走独立页 | 区间库存、固定工具导航、快速编辑弹层 | 数据 V3，操作参考 | **B** 使用参考站的日期范围、统计条和快速编辑行为，保留实体房行、逐日库存、设施与订单字段。长表单保留独立地址，编辑后恢复筛选、滚动和焦点 |

## 最终设计方向

1. **首页**沿用 V3 的泳池主图、绿与象牙白、Instrument Serif 标题、DM Sans 界面字与克制金色强调。首屏显示「日期、人数、找房」和「探索故事」两个选择。往下依次是常规房型、六主题精选、设施与入住信息。公共页面统一商标、导航和页脚位置。
2. **11 个场景**全部保留。01–02 保留品牌与身份，03–04 加入真实查房与主题跳转，05–06 将示例房间和入住资料明确标为演示，07–09 保留 Hold、支付、确认的故事演示与独立真实业务入口，10–11 保留到店、评论与结束 CTA。完整体验默认由访客主动进入，故事内可暂停或退出。低动效和移动版用相同内容顺序。
3. **主题与画廊**用现有图像、名称、可区分的 1–2 条特征和概念标识。房间目录同时显示主题、实际可售报价与实体房样式，比较维度统一用容量、床型、面积、每晚价。只有经过核实的真实房间展示确切床型、设施与运营规则，缺值使用明确的待确认状态。
4. **目录与多房**在同一住宿上下文中完成浏览、筛选和选择。加入房时只更新所选清单，用户可继续筛选并跨房型选择。日期变动后复核各房库存和价格，失效项可移除或替换。登录回到原预订步骤。手机底部摘要展示「已选 2 间 · 2 晚 · 预计 CNY …」，展开后可编辑，正式 Hold 前再逐房输入入住人。
5. **业务页与后台**优先重做目录、详情、单/多房结账与账户首页。登录注册保留清楚的表单和回跳提示。支付和订单凭证共用同一摘要结构。员工使用浅底高对比的紧凑工作台，深绿作为导航与主要操作，状态配文字。桌面支持可扫描表格和批次范围，窄屏保留关键字段与独立行操作。
6. **一致性**由组件和状态来源实现。标题、价格、容量、库存徽标、表单错误、日期入口、卡片与 CTA 对应相同的信息层级和词汇。用同一组件表现「已选、可售、无房、估算、已锁价、已付款」，故事动效与业务反馈分别加载，业务状态与金额即时可读。

## 推荐优先级与风险

| 优先级 | 页面级变更 | 风险与兼容要求 |
|---|---|---|
| P0 | 公共导航、首页查房入口、完整搜索状态回链 | 保留旧故事 URL、深链接、保存请求和角色权限。验证筛选和登录往返，避免循环重定向 |
| P0 | 目录重排、真实可售与概念区分、详情规格分组 | 保护实体房库存语义。参考的 `inventory_total`、会员层级、超员收费和入住说明不可直接导入 |
| P0 | 统一单/多房结账、容量与价格状态 | 保留客户端估算与服务端锁价的区分。测试人数、房间失效、日期更改、会员、CSRF、请求令牌和支付幂等 |
| P1 | Hold、付款与确认共用摘要，加入可恢复错误及明确时间 | 以服务器时钟和现有截止时间为准。倒计时不应反复打断屏幕阅读器，软键盘不能遮挡关键错误 |
| P1 | 账户首页、会员说明、员工日期筛选和快速编辑 | 员工弹层支持焦点归还、未保存状态和独立页回退。已付款数据、角色权限及日期状态跨页一致 |
| P2 | 故事链接、动画加载边界、逐场景签收和跨浏览器 | 验证 GSAP 生命周期、Reduced Motion、键盘、Safari/Firefox 降级及真实手机。Docker 运行验收作为独立发布条件 |

具体实施顺序及每阶段的合入条件见[前端融合路线图](MOTION_V3_FRONTEND_INTEGRATION_ROADMAP.md)。

## 截图索引

桌面主比较为 1440×900。详情、表单和摘要保留整页以展示首屏以下内容。移动首页与目录使用同为访客、开启触控模拟的 390×844。截图是实际浏览器输出，故事首页为固定起始帧，目录和事务页等待入场完成后取样。

| 场景 | Group 8 · V3 | Möbius · 参考站 |
|---|---|---|
| 01 首页 | [首页故事](frontend-comparative-evidence/v3-01-home.jpg) | [首页与搜索](frontend-comparative-evidence/ref-01-home.jpg) |
| 02 房间目录 | [目录](frontend-comparative-evidence/v3-02-catalogue.jpg) | [目录](frontend-comparative-evidence/ref-02-catalogue.jpg) |
| 03 房间详情 | [Coral Sunrise 实体房](frontend-comparative-evidence/v3-03-detail.jpg) | [Coral Sunrise](frontend-comparative-evidence/ref-03-detail.jpg) |
| 04 房间筛选 | [主题＋价区＋Wi-Fi](frontend-comparative-evidence/v3-04-filter.jpg) | [主题房＋价档＋早餐](frontend-comparative-evidence/ref-04-filter.jpg) |
| 05 预订页 | [Standard 单房](frontend-comparative-evidence/v3-05-booking.jpg) · [混合两房](frontend-comparative-evidence/v3-mixed-rooms.jpg) | [Standard 预订](frontend-comparative-evidence/ref-05-booking.jpg) · [同类两房](frontend-comparative-evidence/ref-two-rooms.jpg) |
| 06 Hold 订单摘要 | [逐房清单](frontend-comparative-evidence/v3-06-summary.jpg) | [数量和姓名](frontend-comparative-evidence/ref-06-summary.jpg) |
| 07 移动首页 | [线性故事](frontend-comparative-evidence/v3-07-mobile-home.jpg) | [移动找房](frontend-comparative-evidence/ref-07-mobile-home.jpg) |
| 08 移动房间展示 | [目录](frontend-comparative-evidence/v3-08-mobile-catalogue.jpg) · [详情](frontend-comparative-evidence/v3-mobile-detail.jpg) | [目录](frontend-comparative-evidence/ref-08-mobile-catalogue.jpg) · [详情](frontend-comparative-evidence/ref-mobile-detail.jpg) |
| 模拟支付与确认 | [支付](frontend-comparative-evidence/v3-payment.jpg) · [凭证](frontend-comparative-evidence/v3-confirmation.jpg) | [支付](frontend-comparative-evidence/ref-payment.jpg) · [凭证](frontend-comparative-evidence/ref-confirmation.jpg) |
| 账户与员工 | [账户](frontend-comparative-evidence/v3-account.jpg) · [历史](frontend-comparative-evidence/v3-history.jpg) · [会员](frontend-comparative-evidence/v3-membership-account.jpg) · [订单管理](frontend-comparative-evidence/v3-staff-bookings.jpg) | [账户](frontend-comparative-evidence/ref-account.jpg) · [历史](frontend-comparative-evidence/ref-history.jpg) · [会员](frontend-comparative-evidence/ref-membership-account.jpg) · [订单管理](frontend-comparative-evidence/ref-staff-bookings.jpg) |
| 移动预订与员工 | [单房](frontend-comparative-evidence/v3-mobile-booking.jpg) · [多房](frontend-comparative-evidence/v3-mobile-group.jpg) · [员工](frontend-comparative-evidence/v3-mobile-staff.jpg) | [预订](frontend-comparative-evidence/ref-mobile-booking.jpg) · [员工](frontend-comparative-evidence/ref-mobile-staff.jpg) |
| 320px 首页与预订 | [首页](frontend-comparative-evidence/v3-320-01-home.jpg) · [预订](frontend-comparative-evidence/v3-320-05-booking.jpg) | [首页](frontend-comparative-evidence/ref-320-01-home.jpg) · [预订](frontend-comparative-evidence/ref-320-05-booking.jpg) |
| 边界视口样本 | [1920](frontend-comparative-evidence/v3-1920-catalogue.jpg) · [1366](frontend-comparative-evidence/v3-1366-catalogue.jpg) · [1024](frontend-comparative-evidence/v3-1024-catalogue.jpg) · [768](frontend-comparative-evidence/v3-768-catalogue.jpg) · [320](frontend-comparative-evidence/v3-320-02-catalogue.jpg) | [1920](frontend-comparative-evidence/ref-1920-catalogue.jpg) · [1366](frontend-comparative-evidence/ref-1366-catalogue.jpg) · [1024](frontend-comparative-evidence/ref-1024-catalogue.jpg) · [768](frontend-comparative-evidence/ref-768-catalogue.jpg) · [320](frontend-comparative-evidence/ref-320-02-catalogue.jpg) |

本阶段停在审查与方案。现有业务文件、分支提交、动画与数据库结构均未改动。
