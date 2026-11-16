# Snow 2 · 翻页时钟开发交付

从《开发指南.md》开始，网页已将内容直接放在屏幕保护页下方。

39 张 PNG：当前新版 257.04px 数字、0–9 整页与半页、透明组件、昼夜校对图；2 份天气 SVG 与 MIT 许可；8 个 LVGL C 字库及源字体许可（Roboto Condensed 为 Apache 2.0，Noto Sans SC 为 OFL 1.1）。

layout.json / colors.json / motion.json 为布局、颜色、动效参数。prototype-code 是依赖现有项目数据层的对照代码，不能单独运行。导出工具须从完整项目根目录运行，依赖 Playwright、pngjs、lv_font_conv，可通过 NODE_PATH 指定；默认预览 127.0.0.1:4173，CHROME_PATH 可指定浏览器。

生产中选择字体绘制或预制半页，避免完整数字和半页重复占用内存。字库尚未在目标板编译。
