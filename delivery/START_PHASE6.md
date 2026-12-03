# Phase 6 新版安装（保留原来的本地数据库和启动脚本）

1. 如只看效果，双击 `Phase6_Preview.html`。打开后默认自动播放；滚轮打断，Play journey 可继续，Skip the story 可直接到结尾。评论是标明的虚构示例，不是真实评价。
2. 原 Phase 4/5 项目不用删除。先在原项目 PowerShell 执行原有 `stop-resort.ps1`（若存在）。不要停止或清理 MySQL。
3. 在**本次新解压的项目根目录**打开 PowerShell，执行以下命令（若你的原项目路径改变，请替换）：

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\delivery\phase6-runtime-patch\apply-phase6.ps1 -ProjectRoot "C:\Users\pc\Downloads\Group8_Stage3_Motion_V2_Phase4\Group8_Stage3_Motion_V2"
```

补丁支持正式交付的 Phase 4、5A、5B、5 源码。复制前校验全部 13 个源码/测试文件，备份原文件，复制失败时尝试回滚。如果发现 Codex 本地改动，停止并保留现场，勿强制覆盖。脚本尚未在真实 Windows 环境运行。

4. 回到原项目重新打包并启动：

```powershell
cd "C:\Users\pc\Downloads\Group8_Stage3_Motion_V2_Phase4\Group8_Stage3_Motion_V2"
mvn -DskipTests package
# 确认 BUILD SUCCESS 后，再执行原来的启动脚本
powershell.exe -ExecutionPolicy Bypass -File .\start-resort.ps1
Start-Process 'http://127.0.0.1:8080/'
```

默认入口为 Experience，`http://127.0.0.1:8080/home` 为原首页，`/rooms` 是订房入口。旧浏览器缓存可以 Ctrl+F5 刷新。

5. 完整真实验收尚需本机完成。按原 README 配置数据库环境变量，`mvn verify` 必须使用独立 `group8_resort_test` 数据库。已有 Playwright 的情况下，可在原项目安装依赖后，使用 `NODE_PATH` 指向原项目的 `target/browser-tools/node_modules`，运行**新解压项目**内的 `scripts/verify-phase6-live.cjs msedge`，检查真实入口、自动播放、中断和订房链接。也可在新项目目录直接安装 Playwright 并执行。业务烟测用原 `scripts/browser-smoke.cjs`，会创建测试记录。

详细报告见 `PHASE6_REPORT.md`，实拍截图和测试记录见 `../docs/motion-v2/phase6/`。
