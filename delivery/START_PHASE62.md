# Phase 6.2 更新说明

推荐保留原本部署成功的 Phase 4 目录（其中运行的是 Phase 6/6.1）。数据库、启动脚本和本地测试不需要迁移。不要同时运行两个版本。

1. 原项目 PowerShell 执行 `powershell.exe -ExecutionPolicy Bypass -File .\stop-resort.ps1`。确认旧 Java 网站退出。
2. 解压完整包，在新解压的 Group8_Stage3_Motion_V2 根目录执行：

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\delivery\phase62-runtime-patch\apply-phase62.ps1 -ProjectRoot "C:\Users\pc\Downloads\Group8_Stage3_Motion_V2_Phase4\Group8_Stage3_Motion_V2"
```

独立补丁解压后直接运行其中的 apply-phase62.ps1，ProjectRoot 参数相同。
如果提示本地修改，停止，不能强制覆盖。此补丁不涉及原本发生冲突的 ResortMySqlTest.java。

3. 回到原项目 PowerShell：

```powershell
cd "C:\Users\pc\Downloads\Group8_Stage3_Motion_V2_Phase4\Group8_Stage3_Motion_V2"
mvn clean -DskipTests package
```

仅在 BUILD SUCCESS 后运行：

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\start-resort.ps1
Start-Process "http://127.0.0.1:8080/"
```

浏览器 Ctrl+F5。验证搜索房态、详情页、预订和支付、个人账户、员工后台。真实业务测试仍需本地运行。
