# Snow 2 主界面与数据页 · LVGL 交付

交付日期为 2026-11-14。屏幕基准为 720 × 720，4 英寸方形触摸屏。LVGL API 以 9.4.x 为参考，实际硬件与固件版本由项目确定。

先打开 index.html 查看切图目录，再阅读 docs/01-设计规范.md、02-交互与数据.md、03-LVGL实现说明.md、04-资源清单与复现.md、05-验收清单.md。导出的布局坐标、字体大小和色值以 layouts/ 中对应页面的数据为准。

交付包含室内／室外主参数全部状态、室内历史与室外温湿度与 AQI 预报各两种周期、典型选中状态、设置首页导航入口，共 63 张整屏参考图。包括透明素材、LVGL C 图像数据、C 字体、设计常量、数据结构和小组件示例。

这是开发交付资料与资源，不包含完整的可烧录 LVGL 应用。C 资源已生成，当前未完成实际项目编译与目标板性能验证。Chrome 原型保存在 prototype/，供功能和布局复核，环境数值及图表数据为样例。

正文截图使用 PingFang SC / Arial，固件字体提供开源 Noto Sans SC 替代；数字字体保持 Roboto Condensed Medium。中文与单位的字宽、基线及抗锯齿需在目标板复核。正式固件中的评级计算和传感器／天气数据由数据层提供。

tools/ 导出脚本按原项目工作目录组织。重新导出时将该包放在 Snow 2 UI 项目的 ui-guide/lvgl-home 下，原项目根目录启动 4173 HTTP 服务。离线查看不需要运行脚本，原型快照可在包根目录启动 HTTP 服务后访问 prototype/index.html。

室内传感器配置可在原型中预览。默认同时显示 VOC 指数和甲醛，PM2.5 与 PM10 合并。使用 [仅 VOC 指数](prototype/index.html?sensors=etvoc) 或 [仅甲醛](prototype/index.html?sensors=hcho) 可查看 PM2.5 和 PM10 分开显示的七项布局。整屏参考图使用默认配置。

## 环境评级资源

[六语言 LVGL 资源包](environment-copy-lvgl.zip)来自[青萍环境评级指南](https://github.com/tapeterjiang-gif/environment_rating/tree/71b8c59b434f1bf58ee47873f06a33672fb7db72)。北京示例使用 aqi_hj。aqi_epa 与其共用 AQI 图标，接入时须匹配数据源的评级体系。图标按上游授权范围使用，详见资源包内 LICENSE-SCOPE.md。

室外气温与相对湿度的分档、状态色及图示色见 `reference-data.json` 中的 `outdoorClimate`。对应 LVGL 接口为 `outdoor_temperature_rate` 和 `outdoor_humidity_rate`，详见[环境评级标准第 4.7、4.8 节](https://github.com/tapeterjiang-gif/environment_rating/blob/71b8c59b434f1bf58ee47873f06a33672fb7db72/docs/rating.md#47-室外气温)。

室外 PM2.5 和 PM10 使用 outdoor_pm25 和 outdoor_pm10 文案，共用所选 PM 六档边界。实时评级用当前浓度，时段评级只使用该项室外分钟历史。EEA 和 HJ 取上一完整小时，EPA 取 NowCast。昨日按自然日计算，EEA 日均仅供参考。数据不足时显示“数据积累中”。室外颗粒物不参与室内综合评级，也不替代当地 AQI。

室外指标图标取自[环境评级图标包 3490b54](https://github.com/tapeterjiang-gif/environment_rating/blob/3490b547b3725707dfb952e48ec00a6181a4c315/site/dist/downloads/icons.zip)，见 `prototype/assets/icons/environment-rating/`。AQI、CO、NO₂、O₃、SO₂ 和紫外线指数使用新版矢量图，保留原始画布和留白，按实时评级着色。
