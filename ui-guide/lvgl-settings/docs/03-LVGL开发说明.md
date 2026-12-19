# LVGL 开发说明

本包沿用主界面交付的 LVGL 9.4.x API 基线。项目实际 LVGL 版本、芯片和显示驱动尚未指定。生成资源没有经过实际项目编译或目标板测试。

## 控件映射

| 设置组件 | LVGL 实现建议 |
|---|---|
| 页面、卡片、列表行 | lv_obj／lv_button，显式 padding、颜色、圆角与事件 |
| 标题、副标题、说明、单位 | lv_label，不使用整图文字 |
| 单选列表 | lv_button + 行尾对勾 lv_image，当前选中项由模型决定 |
| 开关 | lv_switch，保持滑块和底轨尺寸统一 |
| 亮度／音量／阈值／补偿量 | lv_slider + 数值与单位 label |
| 高于／低于、加／减 | 两个按钮构成分段控件 |
| 时间 | 两个 lv_roller，24 小时和 60 分钟 |
| 日期 | 年／月／日三个 lv_roller，月年变化后调整日列 |
| 确认对话框 | 顶层遮罩 + 面板，或配置样式的 lv_msgbox |
| MQTT、网络名称与密码 | lv_textarea + 按需显示的 lv_keyboard，密码启用密码模式 |
| 青萍码 | 四个数字 label，与真实配对服务绑定 |
| Matter 二维码 | lv_qrcode（若工程启用）或由真实 payload 生成的 lv_image |
| 校准倒计时 | lv_timer 驱动显示，结果由传感器状态机决定 |

相关 API 参见 [Slider](https://docs.lvgl.io/9.4/details/widgets/slider.html)、[Roller](https://docs.lvgl.io/9.4/details/widgets/roller.html)、[Switch](https://docs.lvgl.io/9.4/details/widgets/switch.html)、[Message box](https://docs.lvgl.io/9.4/details/widgets/msgbox.html)。

## 滑条的整数映射

LVGL 滑条输入使用整数，物理量用缩放系数转换。阈值和补偿量不允许手动输入。滑动事件实时更新预览值与数值标签，保存事件才提交配置。

例如甲醛补偿步长 0.001 mg/m³，滑条位置 25 对应 0.025 mg/m³。温度补偿步长 0.1°C，位置 25 对应 2.5°C。避免用浮点字符串多次转换产生误差。

### 当前阈值原型配置

| 指标 | 最小 | 最大 | 步长 |
|---|---:|---:|---:|
| 温度 | -10°C | 50°C | 0.5°C |
| 湿度 | 0%RH | 100%RH | 1%RH |
| CO₂ | 400 ppm | 5000 ppm | 50 ppm |
| PM2.5／PM10 | 0 μg/m³ | 500 μg/m³ | 1 μg/m³ |
| 噪音 | 20 dB(A) | 120 dB(A) | 1 dB(A) |

### 当前补偿原型配置

| 指标 | 补偿量上限 | 步长 |
|---|---:|---:|
| 温度 | 10°C | 0.1°C |
| 湿度 | 30%RH | 1%RH |
| CO₂ | 1000 ppm | 10 ppm |
| PM2.5／PM10 | 100 μg/m³ | 1 μg/m³ |
| 甲醛 | 0.1 mg/m³ | 0.001 mg/m³ |
| 噪音 | 30 dB(A) | 1 dB(A) |

这些范围是 UI 原型参数，正式范围应匹配传感器协议与产品量程。更换单位时同时换算显示值、滑条范围、步长和已保存阈值，避免仅替换单位文案。

## 状态与持久化

建立配置模型、编辑草稿、运行服务三层。闹钟、规则使用稳定 ID；读数补偿以 metric_id 为唯一键。页面栈只持有编辑对象 ID，不把列表下标作为长期标识。

保存成功后更新列表，失败时保留草稿并反馈原因。确认弹框弹出时冻结后方操作，取消返回原焦点。危险操作仅在确认回调执行一次，防止重复触摸多次发送删除或重置。

Wi-Fi、Matter、MQTT、更新服务及 CO₂ 校准均为异步服务。UI 通过任务消息接收状态，不在网络任务直接操作 LVGL 对象。离开页面时解除页面对象绑定，服务任务可以继续运行。

滑条和滚轮必须优先消费手势。不要把它们的拖动事件传给主界面翻页识别器。这是原型已修复过的问题，固件需要保留该事件边界。

## 日期时间

滚轮使用中央选中条和上下透明渐隐。需要处理 1 月 31 日切换至 2 月的回落，以及闰年 2 月 29 日变更年份后的回落。年度选择当前原型为 1900–2100。闹钟时间为本地时分，系统时间使用 UTC + 时区；夏令时重复／跳过时段由系统时间服务处理。

编辑结束和取消均明确导航目标。所有时间段编辑页采用右上角保存，不在滚轮下方重复放按钮。

## 字体与资源

assets/png 是透明图标，assets/c 为 26 × 26 ARGB8888 的 lv_image_dsc_t。小端目标按 B,G,R,A 排列，图标放在约 44 px 的圆角图标底中。返回、标题栏等较大的图标可使用 SVG 重新生成目标像素大小，避免低分辨率放大模糊。

fonts/c 包含 18 档 4 bpp 字体。正文由 Noto Sans SC 提供，μ、₂、₃ 由 Roboto Condensed 补入同一字体，数字采用 Roboto Condensed Medium。配对码使用 130 px、倒计时 108 px、时间滚轮 39 px、日期滚轮 35 px。

字体子集按本包实际文字生成，尚不覆盖六种语言全部字符以及所有城市名。正式多语言界面需要独立翻译表与完整目标字库。中文替代字体与截图的 PingFang 字宽不同，需要在目标板复核。来源与对应许可证见 fonts/source。Matter 标识来自现有项目，保留对应品牌来源信息。

## 工程交付边界

此包提供布局、资源及开发契约，不包含可直接烧录的完整 LVGL 设置应用。prototype/ 保存当前 Web 原型快照，供检查交互；网络、配对、OTA、校准和 MQTT 的提示与结果均属于演示。


## 环境指标图标（2026-12-02 同步）

设置中的温度、湿度、CO₂、PM2.5 / PM10、甲醛和噪音图标按 [环境评级设计规范](https://tapeterjiang-gif.github.io/environment_rating/design.html) 使用官方 SVG。温度、湿度和噪音为自定义 36×36 图形；CO₂、颗粒物和甲醛为 Material Symbols Rounded，viewBox 为 `0 -960 960 960`。不要将负坐标路径直接套进 24×24 画布，也不要添加描边。使用原始 viewBox 缩放，单色 `currentColor` 填充。

`metric-icons.json` 是这些图标的完整 SVG 清单，优先于 `icons.json` 中的通用线条路径。`assets/environment-rating/` 包含原始 SVG、来源提交与 Material 图标 Apache 2.0 许可；`assets/svg`、`assets/png`、`assets/c` 为设备交付版本。通用功能图标、青萍 Q 标志与 Matter 标识保持各自用途。
