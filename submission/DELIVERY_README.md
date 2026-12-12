# Group 8 · Stage 4 最终交付

成稿依据用户转达的教师更新规则制作。报告沿用课程材料的英文，遵循 Appendix 4 的 Q1–Q8、RS/DS/TR 更新及 11 pt 字号，使用官方 PDF 文件名。前一轮内部审查及原始资料继续保存在原位置。[课程作业 PDF](../docs/Group8_Final_Submission_Source_Pack/00_Course_Requirements/CS1530_Group_Project_Assignment_2026-2027.pdf)

## 正式成稿和所附文件

| 文件 | 页数与用途 |
|---|---|
| [Group8-Stage4.pdf](Group8-Stage4.pdf) | 18 页，含封面和证据附录。供小组正式提交 |
| [Final_Project_Report.docx](Final_Project_Report.docx) | 18 页，PDF 的可编辑源文件 |
| [Final_Presentation.pptx](Final_Presentation.pptx) | 12 页，含每页演讲者备注。统一森林绿、象牙白、香槟金 |
| [Presentation_Notes.docx](Presentation_Notes.docx) | 3 页，建议排练时长 9 分 29 秒。课程资料未指定时长 |
| [Appendix 5 空白表](appendices/Appendix_5_Peer_Review_Blank.pdf) | 1 页，从官方 PDF 原页提取，供每位成员独立填写签署 |
| [Q6 源码与探针](appendices/Q6/README.md) | 固定模板的 `Payment.java`、独立 `PaymentProbe.java` 和复现说明 |

## 已完成的内部材料

| 文件 | 用途 |
|---|---|
| [Requirements_Evidence_Matrix.md](Requirements_Evidence_Matrix.md) | 逐项核对课程格式、提交条件、Q1–Q8 和证据状态 |
| [01_PRIOR_STAGE_TO_CURRENT_MATRIX.md](internal-audit/01_PRIOR_STAGE_TO_CURRENT_MATRIX.md) | Stage 1–3 基线及当前实现差异 |
| [02_SOURCE_AND_UI_EVIDENCE.md](internal-audit/02_SOURCE_AND_UI_EVIDENCE.md) | 类、事务、数据库和各页截图的来源清单 |
| [03_TEST_EVIDENCE.md](internal-audit/03_TEST_EVIDENCE.md) | 测试批次、Q5/Q6 用例、日志和未验证项 |
| [04_Q8_CONSISTENCY_CHECKS.md](internal-audit/04_Q8_CONSISTENCY_CHECKS.md) | 变更请求的设计核对问题和现状约束 |
| [05_PRESENTATION_EVIDENCE_PLAN.md](internal-audit/05_PRESENTATION_EVIDENCE_PLAN.md) | 审查阶段的证据安排，正式页序见讲稿 |
| [evidence/](internal-audit/evidence/) | 六张本次演示截图、四张同版本历史截图、浏览器记录、打包及 Q6 探针结果 |

## 已读取的资料与核验边界

- 课程 PDF pp.1–10，含 Appendix 0、4、5。核对了 Stage 1–3 PDF 的正文、附录和历史图，Appendix 1–3 模板 PDF，外部服务候选 PDF，P1–P5 和 Room 201 候选图、ZIP 解压副本和工作指导。资料包中未找到独立 Stage 4 Word/PPT 模板或正式答辩时长。 [资料包索引](../docs/Group8_Final_Submission_Source_Pack/README_START_HERE.md)
- 审查仓库 `C:/Users/pc/Downloads/Group8_Stage3_Motion_V3`，分支 `motion-v3-frontend-integration`，HEAD `4a3e4a6a3d449b648763bd89ef90ff09d896f22f`。已有未跟踪项是 `docs/Group8_Final_Submission_Source_Pack/`，本次增加 `submission/`。仓库原源码、已有证据、原数据库和 Git 历史保持原样。新构建使用 Git 归档在临时目录打包。
- 本次离线 Maven 打包通过并显式跳过测试。Edge 只读页面检查通过，核对了实际 Room 201、动画、移动空结果和员工视图。36 项是同版本发布前业务回归。37 项和 49 项属于不同历史范围。Docker 镜像及容器、真实 SMTP 和真实用户测试仍未验证。 [测试证据](internal-audit/03_TEST_EVIDENCE.md)
- 成稿中的 Q6 使用独立 Java 探针验证了五组输入及状态，未连接数据库。报告导出并逐页检查，幻灯片由本机 PowerPoint 打开和渲染。 [Q6 探针输出](internal-audit/evidence/q6-probe.txt) · [文件验收记录](internal-audit/evidence/deliverable-verification.txt)

## 提交前由小组处理

1. 核对封面信息和小组提交代表。姓名、学号及 Section 2 沿用 Stage 2 已提交封面。答辩角色及实际时长由组员按 TA 安排确认。
2. 检查 Q7 的观察边界。成稿使用真实程序截屏说明拟议任务，并明确没有 Stage 4 真人会话结果。Q8 的 CR1–CR3 为设计方案，团队确认提出的业务假设后根据需要修订。
3. 向 TA 核对 Blackboard 截止时间及源码上传形式。提交 `Group8-Stage4.pdf`、PPT 及课程要求的源码。把讲稿用作排练材料。每人独立打印、填写并签署 Appendix 5，按课程要求现场密封提交，贡献整数合计 100。
