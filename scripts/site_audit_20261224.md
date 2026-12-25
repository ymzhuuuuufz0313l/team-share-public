# hk1v11-lc-cpuwr-history 站点图文审查 2026-12-24

## 结论

- 站点：`hk1v11-lc-cpuwr-history`
- 当前寄存器图口径：1216v1，数据源为 `images/data/chip_sel0_register_map_1216v1.json` 与 `chip_sel1_register_map_1216v1.json`
- 当前页面：18 页，站内动画 SVG 14 张，静态对应 14 张
- 1216v1 变更图已放入 `timeline.html` 的 5.40，`diagrams.html` 不再把它当作当前图解首节，`reset-spec.html` 不再重复引用
- 1111v1 全景图已归档到 `hk1v11-lc-cpuwr-history/images/archive/20261224/`
- 结论：PASS。当前页面以 1216v1 为主，历史信息默认折叠，图注保留必要口径，页面布局沿用 longcode-420b architecture 页的蓝图工程风

## A0–A9

| 维度 | 结论 | 证据 |
|---|---|---|
| A0 站点清单 | PASS | `check_article.py` 扫描 18 页；站内 `images/anim/` 14 张 SVG 均有静态文件；当前主图引用可解析 |
| A1 双版成对 | PASS | `validate_kit_v4.py` 全量 `14/14 PASS`；动画与静态 `<text>` 多重集逐图一致 |
| A2 图↔数据源 | PASS | `gen_chip_sel_map.py --check` 对 CHIP_SEL=0/1 均 `CHECK OK (byte-identical, no write)`；复位域图由 1216v1 JSON 生成 |
| A3 图↔正文 | PASS | `diagrams.html` 的当前图解、`timeline.html` 5.40、`reset-spec.html` 均采用 1216v1；`VBK_EN_SEL1` 按 `0X28[6]` 展示，并保留工作簿 `0X2C` 冲突说明 |
| A4 组成图自洽 | N/A | 本次页面没有环形组成图或中心值求和图 |
| A5 缓存串 | PASS | 当前 1216v1 图为 `?v=20261224r4` / `?v=20261224r1`；历史 `reset_spec_1106v2.svg` 已同步到 `?v=20261224r1` |
| A6 索引同源 | N/A | 本子站没有独立 `search-index.json/.js`，使用站点共享导航与搜索脚本 |
| A7 归档可追溯 | PASS | 被替换的 1111v1 图与复位域旧版均进入 `images/archive/20261224/`，归档目录只新增未覆盖 |
| A8 文件卫生 | PASS | `check_article.py` PASS；18 个 HTML 尾签名均为唯一一条；`git diff --check` 无空白错误；写入文件使用 UTF-8/LF |
| A9 门质量 | PASS | `gen_chip_sel_map --check` 为真实只读漂移检查；`validate_kit_v4.py` 无参扫描拒绝空跑且 14/14 通过；`check_anim_pairs.py` 非空扫描通过；`check_fx_clip.py` PASS |

## 页面调整

1. `diagrams.html`
   - 当前首段改为 1216v1 两张 CHIP_SEL 全景映射图。
   - 1111v1 说明收进默认折叠的历史窗口。
   - 删除重复的“1216v1 寄存器表更新”首节，避免把时间线内容混入图解页。
   - 保留必要读图说明，删除重复的过程性长注释。
2. `timeline.html`
   - 在 5.40 条目保留 1216v1 变更图，时间线成为版本变更图的唯一入口。
3. `reset-spec.html`
   - 删除重复的 1216v1 变更图引用，改为指向时间线 5.40。
   - 历史复位图缓存串同步更新。
4. `index.html` 与 `regmap.html`
   - 首页卡片和寄存器表说明改为指向现行 1216v1 图解，去掉“1111v1 基线章节”这一过期指引。
5. 生成器与校验器
   - CHIP_SEL 生成器增加真正的 `--check` 只读模式。
   - Motion Kit 校验器支持 `images/svg` 静态源，并识别 1216v1 `arrival/signal/step` 自定义动效契约。
   - 复位域图生成器使用 1216v1 数据源并突出 `VBK_EN @ 0X1F[1]`、`VBK_EN_SEL1 @ 0X28[6]`、`VSYNC_SEL @ 0X06[0]` 的复位口径。

## 已执行命令

```text
python images/tools/gen_chip_sel_map.py --check
python images/anim/validate_kit_v4.py
python scripts/check_anim_pairs.py hk1v11-lc-cpuwr-history
python scripts/check_article.py hk1v11-lc-cpuwr-history
python scripts/check_fx_clip.py hk1v11-lc-cpuwr-history/fx.css
```

## 统一导航 chrome 复核

- 共享 fx.js 已统一生成品牌图标、LC_CPUWR / 1216v1 标识、搜索入口和动效开关。
- 桌面端导航保持单行，移动端导航内容内部滚动且页面无横向溢出。
- 搜索按钮、键盘 / 快捷键、1216 查询均已在本地浏览器实测，返回 3 个匹配章节。
- `node --check fx.js`、`check_article.py`（18 页）、`validate_kit_v4.py`（14/14）、`check_anim_pairs.py`、`check_fx_clip.py` 和 `gen_chip_sel_map.py --check` 均通过。

## 420b 风格迁移复核

- 章节页继续采用 420b 的暖纸色背景、轻网格、悬浮目录和克制边界。
- 章节正文面改为半透明暖纸面、轻边框和较轻阴影，标题改用中文衬线字体，保持寄存器内容不变。
- 本地浏览器复核 register-research.html，目录、正文、表格和导航均正常显示。
- 站点检查继续保持 18 页 PASS、图形 14/14 PASS、动静图配对 PASS。
## 2026-12-25 顶部导航分组统一

- 发现旧版正文页仍由内嵌脚本生成“平铺导航 + 同步与规格”单一下拉，首页与正文页的导航结构不一致。
- `hk1v11-lc-cpuwr-history/fx.js` 现统一生成三组导航：当前基线、寄存器与规格、版本与验证；首页保持直接入口。
- 所有 18 个 HTML 页面同步提升 `fx.css` / `fx.js` 缓存版本，避免发布后继续命中旧导航脚本。
- 浏览器复核 `reset-spec.html` 与 `index.html`，分组展开、当前组高亮、搜索入口、动效开关和首页 420B 首屏均正常。

## 2026-12-25 顶部导航可见分组增强

- 420B 站点原本已有三组下拉逻辑，但桌面端组间边界较弱，容易被看成一排普通链接。
- `hk1v11-longcode-420b-verification/css/style.css` 与 `hk1v11-lc-cpuwr-history/fx.css` 增加可见分组段落、当前组边框、首页入口底色和键盘焦点状态；移动端保持抽屉式菜单，不增加横向溢出。
- 420B 站点 12 个页面同步更新 `style.css?v=20261225-1`，并复核三组导航、搜索入口、动效开关和正文页当前组高亮。
- 最终检查：两个站点 `check_article.py` 均 PASS，动画静态配对 `97/97`，420B 动静图校验 `13/13`，两个 `fx.css` 的 `check_fx_clip.py` 均 PASS，两个 `fx.js` 均通过 `node --check`。
<!-- ymzhu 2026-12-25 02:19 -->

## 2026-12-25 顶部导航问题修复与内容页规范复核

- 根因：`index.html` 的 `.skip` 链接未隐藏，首页专用导航又把首页链接设为整条 66px 高度，造成跳过链接占位、首页贴底、分组按钮居中的错位。
- `hk1v11-lc-cpuwr-history/fx.css` 新增无障碍跳过链接的视觉隐藏/聚焦显示规则，统一首页导航组、首页入口和组内按钮的 30px 对齐高度，并补充 420b 阅读层的正文首段宽度与历史 `<details>` 视觉规范。
- 18 个页面统一提升 `fx.css` 到 `v17`，保留 `fx.js?v=15`，避免静态资源缓存造成线上仍显示旧导航。
- 内容页按新 skill 复核：导航为单行吸顶、三组分组、搜索、动效开关；目录与正文共用暖纸底；历史追溯保持默认折叠；`diagrams.html` 当前图解只保留 1216v1 主内容，1111v1 进入折叠历史标记，1216v1 变更图由时间线入口承载。
- 浏览器本地 HTTP 实测首页与 `reset-spec.html`，确认跳过链接不再占位、导航组垂直对齐、正文目录/文章布局和历史折叠正常。
<!-- ymzhu 2026-12-25 11:20 -->
