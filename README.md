# Snow 2 UI

Snow 2 室内环境监测设备的 UI 设计、交互 Demo 与 LVGL 开发交付资料。

设备使用 4 英寸正方形触摸屏，分辨率为 **720 × 720**。

## 设计网站

**在线访问：[Snow 2 UI 设计网站](https://tapeterjiang-gif.github.io/snow2-ui/)**

- [主界面 · 在线 Demo](https://tapeterjiang-gif.github.io/snow2-ui/ui-guide/home.html)
- [设置界面 · 在线 Demo](https://tapeterjiang-gif.github.io/snow2-ui/ui-guide/settings.html)
- [屏幕保护 · 在线 Demo](https://tapeterjiang-gif.github.io/snow2-ui/ui-guide/savers.html)
- [关机界面 · 在线 Demo](https://tapeterjiang-gif.github.io/snow2-ui/ui-guide/power.html)

设计网站分为四个页面，设计与 Demo 在上，开发交付在下：

- [主界面](ui-guide/home.html)：室内与室外环境、读数解读、历史及预报数据。
- [设置界面](ui-guide/settings.html)：快捷设置、下级页面、校准与编辑流程、通用控件。
- [屏幕保护](ui-guide/savers.html)：指针时钟与翻页时钟的动态预览、切图、字体、颜色及动效说明。
- [关机界面](ui-guide/power.html)：交互预览、按钮布局和图标下载。

设备交互原型位于 [device.html](device.html)。屏幕保护提供指针时钟和翻页时钟，默认使用指针时钟。环境星系暂时停用，源码与素材保留。

## 本地预览

在项目目录运行：

```sh
python3 -m http.server 4173
```

然后打开 <http://localhost:4173/>。

项目使用静态 HTML、CSS 与 JavaScript，无需构建。

## 设备字库

[设备字体使用指南](https://tapeterjiang-gif.github.io/snow2-ui/ui-guide/home.html#device-fonts) · [统一 LVGL 设备字库下载](https://tapeterjiang-gif.github.io/snow2-ui/ui-guide/snow2-device-fonts.zip)

统一字库包括读数的 Roboto Condensed、翻页时钟的 Oswald、环境星系的 Rajdhani，以及界面中文 Noto Sans SC。用途、字号、接入方法、字符覆盖与对应许可均在主页面中说明。

## 开发资料

| 路径 | 内容 |
| --- | --- |
| `ui-guide/lvgl-home/` | 主界面与下级页面的切图、布局、图标、字库及说明 |
| `ui-guide/lvgl-settings/` | 设置页面与状态、图标、字库及开发说明 |
| `ui-guide/orbit-handoff/` | 环境星系切图、字体、颜色、布局及动效规格 |
| `ui-guide/flip-handoff/` | 指针时钟和翻页时钟素材、数字半片、字库与动效规格 |
| `ui-guide/tools/` | 资源导出、打包与网页验证工具 |
| `assets/` | 品牌、字体、天气等共用资源 |

页面中的开发包可以直接下载。完整画面用于视觉校对；读数、评级和交互状态应由设备实时生成。LVGL 字库与资源已提供，目标板编译及硬件效果仍需验证。

## 第三方资源

字体、天气图标等第三方资源的授权说明随对应资源提供。青萍品牌素材及产品设计不因公开仓库而自动授予额外使用许可。
