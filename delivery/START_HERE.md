# Group 8 Resort — Motion V2 Phase 5 集成版

本压缩包包含 Phase 0–5 的完整项目源码、原有文档、Phase 5A/B/C 的预览、审查记录和测试脚本。Phase 6 的真实部署与系统验收尚未完成。你本地已通过检查的 Phase 4 仍然是实际部署基线。

## 1. 先看效果（无需启动后端）

双击本目录的 `Phase5_Preview.html`，使用 Chrome 或 Edge 打开。它包含完整 11 场景、GSAP、摄影素材与本地字体。预订、会员、支付及员工操作均为独立叙事示例，不连接数据库；真实业务请使用完整 Spring Boot 网站。`Phase5B_Benchmark_Baseline.html` 仅用于性能对照。

## 2. 更新已有 Phase 4 / 5A / 5B 网站（推荐）

不要删除或覆盖原先由 Codex 配置好的项目目录，不需要重新安装 Java、Maven 或 MySQL，不需要重新初始化数据库。

1. 在旧项目目录中运行原来的 `stop-resort.ps1`（若存在），仅停止网站，不停止 MySQL。
2. 在**本次新解压的项目**根目录中打开 PowerShell，然后执行：

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\delivery\runtime-patch\apply-phase5.ps1 -ProjectRoot "C:\Users\pc\Downloads\Group8_Stage3_Motion_V2_Phase4\Group8_Stage3_Motion_V2"
```

补丁会验证所有原始文件及新文件的 SHA-256，确认适配已发布的 Phase 4、5A 或 5B 源码后才复制，备份被覆盖的前端文件，并在复制或哈希验证失败时尝试恢复。如果 Codex 修改过相同文件，补丁会在复制前停止，请保留现场并进行人工合并。Windows 脚本未在真实 Windows 环境执行。

3. 回到原有项目目录，重新编译和启动：

```powershell
cd "C:\Users\pc\Downloads\Group8_Stage3_Motion_V2_Phase4\Group8_Stage3_Motion_V2"
mvn -DskipTests package
# 确认 BUILD SUCCESS 后，使用原来的启动脚本（若存在）
powershell.exe -ExecutionPolicy Bypass -File .\start-resort.ps1
```

访问 http://127.0.0.1:8080/ ，进入 Experience。如果看到旧版本，按 Ctrl+F5 刷新。若原有启动脚本不存在，遵循项目根目录 README.md 的环境变量及 JAR 启动步骤。

## 3. 从完整源码重新部署（可选）

根目录 `pom.xml`、`src/`、`db/` 和 `README.md` 是完整 Maven 项目。完整包基于已交付的 Phase 5B 压缩包，不包含 Codex 在你的电脑上新增的本地凭据、配置及启动脚本。不能直接替换本地部署目录。全新部署时按根目录 README.md 的说明配置，已有数据库不需要重复导入示例数据。

## 4. 文件索引

- `Phase5_Preview.html`：本次最终独立预览。
- `Phase5_Motion_Audit.csv`：全部 72 项原始动效的实现审查；I=源码已有对应实现，P=部分实现或替代方案，O=未实现。
- `PHASE5_REPORT.md`：Phase 5 集成开发及验收记录、限制和 Phase 6 待办。
- `runtime-patch/`：累积更新脚本、校验清单及七个前端文件。
- `integrity.json`：源码差异及补丁校验结果。
- `../docs/motion-v2/phase5c/`：实际 Chromium 截图、性能原始数据及回归记录。
- `../scripts/`：原有与新增可复现测试脚本。

请不要将离线浏览器测试结果当作真实 Spring Boot / MySQL 业务验收通过。Phase 5 是阶段性开发集成版，仍需 Phase 6 的真实验收。
