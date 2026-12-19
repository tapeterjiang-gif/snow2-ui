# Snow 2 设备字库使用指南

本包只面向 720 × 720 的 Snow 2 设备与 LVGL 固件，不包含网站字体规范。现有设备视觉与原始字体文件保持不变。

## 1. 字体分工

| 字体 | 字重 | 用途 | 许可 |
| --- | --- | --- | --- |
| Roboto Condensed Medium | 500 | 室内外读数、历史及预报数据、设置数字、时钟环境读数 | 当前文件为 Apache 2.0 |
| Oswald Medium | 500 | 翻页时钟的时分数字 | OFL 1.1 |
| Rajdhani Medium | 500 | 环境星系读数 | OFL 1.1 |
| Noto Sans SC | 400 | 中文标题、评级、单位、设置条目及说明 | OFL 1.1；μ、₂、₃、≤ 及当前俄文语言名中缺少的字符使用 Roboto Condensed Regular 补字 |

源文件元数据中 Noto Sans SC 的 family 名包含 Thin，但 OS/2 的字重为 400；本包按当前文件生成，不替换或加粗字形。网页参考图采用系统中文字体，设备中文字宽与基线必须在真机校核。

## 2. 统一字库与字号

本包共有 **42 个 4bpp、不压缩的 LVGL C 字库**。中文字符集合并现有主界面、设置及两种屏保的字符表，共 899 个唯一字符。相同字号统一使用同一字库，避免旧交付包中同名 `snow_ui_*` 字库重复定义。

| C 名称前缀 | 字号 / px |
| --- | --- |
| `snow_device_digits_` | 22、27、32、34、35、39、53、60、65、66、72、85、88、96、108、130、152、188 |
| `snow_device_flip_` | 257 |
| `snow_device_orbit_` | 35 |
| `snow_device_ui_` | 9、10、11、12、13、14、15、16、18、19、20、21、22、24、25、26、27、28、30、32、36、37 |

典型映射：主读数 188px；室内四位及以上主读数高度不变，宽度为常规的 81.1%；室外四位及以上主读数 152px；卡片读数以对应布局 JSON 为准；翻页时钟数字 257px；环境星系数字 35px。字号表示转换器的 size 参数，并不等于可见字形高度。数字与单位应采用独立 label，依据布局设置位置与基线，不使用固件伪粗体或运行时拉伸代替指定字号。

## 3. LVGL 接入

1. 按实际页面需要，将 `c/` 中的字体 `.c` 加入编译，并添加该目录到头文件路径。头文件声明不会自动编译字体。
2. 包含 `snow_device_fonts.h`，在对应 label 的 `LV_PART_MAIN` 上设置字体。
3. 使用本包替代原来的字库引用。不要把旧包的 `snow_ui_*` 与同名版本一起编译；本包使用新的统一前缀。
4. 不要将全部字号无条件编译进固件。按页面需要选用，并核对链接映射与 Flash/RAM 占用。

```c
#include "snow_device_fonts.h"

/* 以下 label 由调用方创建。 */
void snow_apply_reading_fonts(lv_obj_t *value_label,
                              lv_obj_t *unit_label,
                              lv_obj_t *title_label)
{
    lv_obj_set_style_text_font(value_label, &snow_device_digits_188, LV_PART_MAIN);
    lv_label_set_text(value_label, "856");

    lv_obj_set_style_text_font(unit_label, &snow_device_ui_24, LV_PART_MAIN);
    lv_label_set_text(unit_label, "ppm");

    lv_obj_set_style_text_font(title_label, &snow_device_ui_26, LV_PART_MAIN);
    lv_label_set_text(title_label, "CO₂");
}
```

代码以 LVGL 9.x 字体接口为基准；尚未在目标板上编译验证。实际字号、字距与控件尺寸以对应页面布局 JSON 为准。

## 4. 字符覆盖与多语言

当前字库是**现有界面字符子集**，并非完整中文或六语言字库。已保留小数点、负号、斜杠及当前字符表中的 °、%、μ、₂、₃、³ 等单位符号；数字 label 只包含数字与少量标点，完整单位请交给 UI 字库。

量产前应合并简体中文、繁体中文、英文、日文、德文、俄文的最终翻译，以及城市名、SSID 等动态文本。若当前源字体缺少目标字符，必须引入相应语言的合法源字体；仅扩大字符列表不会生成不存在的字形。验证每种语言的缺字、回退、截断与布局。

## 5. 重新生成

在开发环境安装 `lv_font_conv`，修改 `build-plan.json` 中的 symbols / sizes，并同步维护 `characters-ui.txt` 与 `font-plan.json`，然后执行：

```sh
node build-fonts.cjs
```

脚本在 `c/` 中生成字体与统一声明，同时保留许可头注释。新增字号或语言后，重新核对生成结果和目标板效果。

## 6. 字体许可

- 当前 Roboto Condensed TTF 内部指向 Apache 2.0，随包提供 `source/RobotoCondensed-LICENSE.txt`，保留原始版权与许可；不能以新版 Roboto 的 OFL 文件替代当前版本许可。
- Noto Sans SC：`(c) 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'.` 随包保留 OFL 1.1。
- Oswald Medium 由 Oswald 可变字体固定至 500 字重，保留 source/Oswald-OFL.txt。
- Rajdhani：`Copyright (c) 2014 Indian Type Foundry (info@indiantypefoundry.com)`，随包保留 OFL 1.1。
- C 字库是源字体的字符裁剪及位图转换。中文混合字库同时包含 OFL 字体和 Apache 2.0 补字，随分发保留两套许可及版权信息；衍生字体使用 Snow 2 专用名称，不以保留名称发布。
- 不包含苹方、Arial、San Francisco 的设备字库。不能将网页调用这些系统字体的方式视为固件内置授权。
- 开源字体许可不要求整套设备固件开源；字体及其衍生部分须按相应许可分发。

官方依据：

- https://github.com/googlefonts/roboto-2/blob/main/LICENSE
- https://github.com/notofonts/noto-cjk/blob/main/Sans/LICENSE
- https://openfontlicense.org/ofl-faq/
- https://docs.lvgl.io/9.4/details/main-modules/font.html
