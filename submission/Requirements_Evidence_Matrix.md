# CS1530 Stage 4 要求与证据矩阵

供 Group 8 内部核对。检查日期为 2026-12-12（Asia/Shanghai），代码基线为 `4a3e4a6a3d449b648763bd89ef90ff09d896f22f`。完成情况指证据状态。正式要求以 [课程作业 PDF](../docs/Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf) 为准，页码使用 PDF 物理页码。

| 课程要求 | 对应项目内容 | 证据文件 | 完成情况 |
|---|---|---|---|
| 生成式 AI 禁令，p.1 | 资料包允许内部证据盘点。正式内容需由组员撰写，例外以教师或 TA 书面授权为准 | [课程警示](../docs/Group8_Final_Submission_Source_Pack/05_Codex_Working_Guidance/COURSE_AI_POLICY_WARNING.txt) | 正式成稿待组员完成 |
| Final Report，p.2–5、7–9 | Stage 4 最多 18 页。通用计页说明排除封面、图、截图、代码清单和附录，除非阶段另有规定。按 Appendix 4 原顺序保留 Q1–Q8 和 RS/DS/TR 更新。11 pt；封面用 Appendix 0 | [官方 PDF](../docs/Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf#page=5) | 要求明晰，成稿及分页待组员检查。未发现可编辑官方 Word 模板或指定字体名称 |
| Final Presentation，p.1–3 | Stage 4 最多 12 页幻灯片。所有组员参加线下答辩。按时与报告、源码/solutions 提交 | [答辩证据规划](internal-audit/05_PRESENTATION_EVIDENCE_PLAN.md) | 未发现指定 PPT 模板、画幅或汇报分钟数。实际时长与排期以 TA 通知为准 |
| Blackboard 提交与封面，p.1–2、5–6 | 小组 PDF 文件名 `Group8-Stage4.pdf`。一般说明为报告、PPT、源码/solutions 在答辩前两天提交。首页列 Week 16。核对名单、学号、section 及代表，确保 TA 能打开 | [提交说明](DELIVERY_README.md) | 电子提交包、时间戳与实际提交入口待组员确认 |
| 个人评议，p.2、9–10 | Appendix 5 每人独立填写并签名，组员贡献整数合计 100，打印并在答辩现场密封提交 | [官方表格](../docs/Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf#page=10) | 待组员填写；历史签名和分工占位不能视作已完成 |
| Q1 高层 OOD、属性、方法签名与图，15%，p.3、8 | 当前分层结构、Booking 聚合、房间分配、定时任务、支付/邮件端口与数据库关系 | [架构](../docs/MOTION_V3_ARCHITECTURE.md) · [数据库](../docs/MOTION_V3_DATABASE_DESIGN.md) · [源代码索引](internal-audit/02_SOURCE_AND_UI_EVIDENCE.md) | 源码与旧图可查。Stage 2 单房图需按当前多房模型更新，完整类契约及最终图待小组核对 |
| Q2 设计原则、采用理由、具体例子、取舍及改进，20%，p.3、8 | 分层、支付查价适配、模拟器抽象、事务及库存锁顺序可对应实际类 | [源代码索引](internal-audit/02_SOURCE_AND_UI_EVIDENCE.md) · [Stage 2 §§2、4–5](../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage2.pdf) | 例证存在，选型理由和反思待团队确认 |
| Q3 最终 UI 和实现、详细截图、原型工具及评估，10%，p.3、8 | 查房/预订、付款、员工订单管理、会员开通。已有历史 HTML 原型与当前运行截屏 | [UI 截图清单](internal-audit/02_SOURCE_AND_UI_EVIDENCE.md) · [前端融合报告](../docs/MOTION_V3_FRONTEND_FUSION_REPORT.md) | 四项 UI 均有证据。Room 201 和员工订单有本次截图，持有、付款和会员开通沿用同版本历史截图。原型工具评价待组员撰写 |
| Q4 逐页关联界面原则、具体交互和包容性，10%，p.3、8 | 标签、状态文字、错误反馈、键盘、移动版及 Reduced Motion 有可追踪实现 | [UI 索引](internal-audit/02_SOURCE_AND_UI_EVIDENCE.md) · [本次浏览器记录](internal-audit/evidence/live-browser-observations.json) | 部分。抽样 axe 和交互有证据，完整键盘、屏幕阅读器及实体设备覆盖未确认 |
| Q5 正常、失败与边界测试，截图及处理，10%，p.4、8 | TC01–TC14、NFR、并发库存与组单、模拟支付失败/超时、迁移与历史复测 | [测试索引](internal-audit/03_TEST_EVIDENCE.md) · [移动空结果截图](internal-audit/evidence/04-empty-price-filter-mobile.png) | 有测试覆盖。需为选入正文的每条失败路径配对应日/版本证据及解决办法，区分预期拒绝与发现的缺陷 |
| Q6.1 固定 Payment 模板，只填指定位置；Q6.2 两类异常测试，10%，p.4、8–9 | 当前运行类兼容 `Payment(int,int,double,String)` 和三个公开方法；实现另有 BigDecimal 字段和重载。TC08/TC09 匹配指定异常场景 | [当前 Payment.java](../src/main/java/group8/resort/domain/Payment.java) · [TC08/TC09](../src/test/java/group8/resort/ResortMySqlTest.java) · [测试索引](internal-audit/03_TEST_EVIDENCE.md) | 兼容行为有证据。运行类结构与原样模板存在差异，不能直接贴作 Q6.1。团队需自行完成模板答案和测试整理 |
| Q7 用户测试组织、潜在问题/改进与测试截图，10%，p.4、9 | Stage 1 的八位同学做需求角色扮演。浏览器脚本和当前截图可作为界面测试证据。题面允许将潜在问题列为假设 | [Stage 1 附录](../docs/Group8_Final_Submission_Source_Pack/01_Previous_Stages/Group8-Stage1.pdf#page=6) · [证据清单](internal-audit/02_SOURCE_AND_UI_EVIDENCE.md) | 未找到 Stage 4 真实参与者、会话、观察和反馈记录。不得把角色扮演、自动化或虚构评论算作真实试玩 |
| Q8 CR1 取消、CR2 修改日期/时长/房量/类型、CR3 到店前 3/1 天提醒，15%，p.4–5、9 | 现状有持有/确认/过期/完成与单条一天提醒。任务要求修订高层和详细设计，并核对无不一致 | [设计核对表](internal-audit/04_Q8_CONSISTENCY_CHECKS.md) · [状态枚举](../src/main/java/group8/resort/domain/BookingStatus.java) | 当前基线已核。Stage 4 完整变更设计和一致性签核待组员完成。课程允许仅提交设计 |
| 汇总更新旧 RS、DS、TR，p.3、5、9 | 单房到多实体房，主题/设施、同步库存、原版故事入口、支付和验证版本差异 | [阶段对照矩阵](internal-audit/01_PRIOR_STAGE_TO_CURRENT_MATRIX.md) | 已定位差异。正式汇总由组员写入 Appendix 4 指定位置 |

Stage 4 占课程总评 25%。Q1–Q8 各题共同评估完整性、与其他设计/证据的一致性、整洁及创新。Appendices 1–3 是历史阶段可定制参考，Appendix 4 是 Stage 4 的强制结构。[作业原文](../docs/Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf#page=5)
