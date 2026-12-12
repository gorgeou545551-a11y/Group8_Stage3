# Group 8 Motion V3 前端融合参考资料

本目录用于交给 Codex，作为 Motion V3 前端融合任务的截图依据。

## 文件对应关系

| 文件 | 含义 | 用途 |
|---|---|---|
| `images/P1_reference_booking_search_and_room_listing.webp` | 参考站完整找房/筛选/房间列表页面 | 参考页面整体结构、筛选组织、排序栏和列表信息层级 |
| `images/P2_reference_room_card_size_and_proportions.webp` | 参考站房间卡片列表 | **只参考卡片尺寸、图片大小、间距和区域比例** |
| `images/P3_reference_room_detail_and_information.webp` | 参考站房间详情页 | 参考房间主图、预订摘要和房间内部信息分类 |
| `images/P4_reference_membership_page.webp` | 参考站 Membership 页面 | 参考会员页面 Hero、标题、CTA 和后续内容组织 |
| `images/P5_current_motion_v3_navigation.webp` | 我们自己的 Motion V3 导航栏 | 当前品牌与导航基线；Rooms、Experience、Facilities 等现状 |

## 使用方法

1. 将压缩包解压到 Motion V3 仓库根目录。
2. 解压后应得到 `docs/reference/frontend-integration/`。
3. 在 Codex 中打开同一个 Motion V3 项目目录。
4. 将 `CODEX_FRONTEND_INTEGRATION_PROMPT.md` 的内容发送给 Codex。
5. 要求 Codex 先读取本目录图片和项目现有审查/路线图文档，再按提示词实施。

## 重要原则

- P1–P4 是参考站截图，P5 是我们自己的 Motion V3 截图。
- 页面风格以 Motion V3 为准：保留绿色系品牌，不照搬参考站棕金色主题。
- P2 的要求严格限定为房间卡片尺寸和比例，不顺带改文案、颜色、字段或功能。
- P3 的信息结构可以借鉴，但实际价格、日期、库存、房型和设施必须使用 Motion V3 真实数据，不得硬编码截图示例。
- 不要用截图直接替代真实网页组件。
