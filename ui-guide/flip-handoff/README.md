# Snow 2 · 双时钟 LVGL 交付包

先读[开发指南](开发指南.md)。原生画布 720 × 720，默认指针时钟。两种屏保共用同一套室内指标顺序和评级来源。

| 任务 | 文件 |
|---|---|
| 建立图层、定位、配置动效 | [layout.json](layout.json)、[colors.json](colors.json)、[motion.json](motion.json) |
| 查六语短标题、星期和日期格式 | [locales.json](locales.json)，星期从周日开始 |
| 接入天气状态 | [weather.json](weather.json)，标签按 localeOrder 排列，详见[图标清单](天气图标.md) |
| 查找 PNG 和 SVG | [assets.json](assets.json) 索引 PNG，配套矢量图位于 assets/svg |
| 链接字库 | [字库规格](fonts/font-plan.json)、[字体声明](fonts/c/snow_flip_fonts.h)、[固定字符](fonts/characters-ui.txt) |
| 测试与核对 | [网页场景](clock-checks.json)、[切图检查](verification.json)、[清单](manifest.json) |

fonts/source 和 assets 目录含许可文件。固定字表未覆盖任意城市名。校对图示例为北京晴天，天气服务、12 小时制及故障处理按指南中的固件建议接入。尚未在目标板编译或验证。

## 在项目中复核

prototype-code 是依赖设备页面和数据的参考片段。下列工具在完整 Snow 2 项目根目录运行，所用模块为 Playwright、pngjs 和 lv_font_conv。预览服务运行在 127.0.0.1 的 4173 端口，可用 CHROME_PATH 指定 Chrome。

1. 运行 `node ui-guide/flip-handoff/tools/check-clocks.cjs` 复核两款屏保并提取六语短词。
2. 运行 `node ui-guide/flip-handoff/tools/export-fonts.cjs` 重建字库并核对字符。
3. 运行 `node ui-guide/flip-handoff/tools/export.cjs` 导出图层、布局和天气资源。
4. 修改 Markdown 后，用 `node ui-guide/tools/build-clock-guide.cjs` 将指南编入静态页面，此步依赖 marked。
5. 执行 `python3 ui-guide/tools/package-current-assets.py` 重建交付包，再执行 `node ui-guide/tools/verify-savers-showcase.cjs` 检查页面交互和下载链接。
