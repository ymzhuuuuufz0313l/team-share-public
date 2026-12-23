# images/archive/ — 图版快照与重复对账

> 规则（2026-11-30 ymzhu 拍板改版）：图**永不删除**；当前生效版全集分三目录 `images/svg/` `images/anim/` `images/png/`（不论图是哪天做的）；被替换的旧版整套进 `archive/<旧版内容日>/`——日期是**被替换那一版自己的内容日**，不是归档动作日；新图永远在主名位不进 archive；零引用的孤儿件进 `archive/<清理日>/orphan/`；本目录只增不改不删（要当前版就复制走，不搬原件）。
> 本文件由 `images/tools/archive_snapshot.py` 在生成器收尾时自动维护「快照登记」表；
> 「同 md5 快照对账」由 2026-11-17 审计 A6-2 补入（人工核对，结论见下）。

## 一、同 md5 快照对账（A6-2，2026-11-17 全树扫描）

扫描范围 `images/archive/` 全树 119 个文件，命中 **11 组 md5 重复**，逐组给「保留的规范件」与重复关系。
**本次未删除、未移动任何一个文件**：重复件本来就全部已经位于 `images/archive/` 内（不存在"主名位置也有重复件"的情况），再搬一次不会带来任何收益，且与"图永不删除"规则冲突；根治手段是让生成器收尾自动快照并做 md5 去重（`images/tools/archive_snapshot.py`，同 md5 台账已存在则跳过拷贝）。

| # | md5 | 规范件（保留） | 重复件 | 关系说明 |
|---|---|---|---|---|
| 1 | `b1894312…` | `20261117/1117v1/power_composition_donut_1v11_1v22_1117v1.svg` | `20261117/v22label1/power_composition_donut_1v11_1v22_v22label1.svg` | F1 只改 1V22 环末组标签文案（静态 SVG），几何/数据未变 → 与 1117v1 **字节相同** |
| 2 | `39aebe3b…` | `20261117/1117v1/…_1117v1_anim.svg` | `20261117/v22label1/…_v22label1_anim.svg` | 同上（动画版） |
| 3 | `096370f3…` | `20261117/1117v1/…_1117v1.png` | `20261117/v22label1/…_v22label1.png` | 同上（PNG 快照） |
| 4 | `a57a524e…` | `20261117/3gv1/power_composition_donut_1v11_1v22_3g_3gv1.svg` | `20261117/v22label1/…_3g_v22label1.svg` | F1 只改 4.46G 环末组标签，3G 环未触及 → v22label1 的 3G 件与 **3gv1** 字节相同 |
| 5 | `836300c0…` | `20261117/3gv1/…_3g_3gv1_anim.svg` | `20261117/v22label1/…_3g_v22label1_anim.svg` | 同上（动画版） |
| 6 | `0c334c82…` | `20261117/3gv1/…_3g_3gv1.png` | `20261117/v22label1/…_3g_v22label1.png` | 同上（PNG 快照） |
| 7 | `98f9b6c1…` | `20261117/1117v1/power_compare_hk11_1117v1.svg` | `20261117/1117v2/power_compare_hk11_1117v1.svg` | `1117v2/` 夹内文件**连版本标签都写着 v1**，内容与 1117v1 字节相同 → 该夹无独有内容 |
| 8 | `38f8942f…` | `20261117/1117v1/…_1117v1_anim.svg` | `20261117/1117v2/…_1117v1_anim.svg` | 同上（动画版） |
| 9 | `06c28d6a…` | `20261117/1117v1/…_1117v1.png` | `20261117/1117v2/…_1117v1.png` | 同上（PNG 快照） |
| 10 | `089b6641…` | `20261028/power_compare_hk11.png` | `20261027/power_compare_hk11_1027v0.png` | 1027v0 快照与次日归档的 1028 主件字节相同（同一份 1027 代交付图，隔日重复留档） |
| 11 | `7f8d82f0…` | `qa/20261104/_ch09_full.png` | `qa/20261104/_ch09_live.png` | QA 截图 `full`/`live` 两态同图（`qa/` 为质检产物夹，非正式图版） |

补充说明：
* 第 1–6 组共 **6 件** 就是审计 A6-2 报告的 `v22label1` 冗余（3 件对 1117v1、3 件对 3gv1）；第 7–9 组（`1117v2` 夹装 v1 内容）与第 10、11 组为 2026-11-17 交叉复核（N3）补报的漏项。
* 各组「规范件」的选法：同内容取**更早采纳 / 语义更好的那个标签**（1117v1 与 3gv1 是当时的采纳版；1028 主件是采纳日）。
* 后续如需清理重复件，**只能**在用户明确同意后做"移动进 `_dup/` 子夹 + 保 md5 台账"，不得删除。

## 二、快照登记（自动追加）

> 位图（PNG）当前版 = 该主名下**最新的指纹后缀件**（同 md5 时与主名位文件一致）；裸名件为更早版本，按「只追加、图永不删除」规则保留作追溯。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261102 | `skew_probe_audit_1028_static.svg` | `41239d5c418cc0afef3b3ca28685af09` | 30763 B | skew_probe_audit_1028 静态版（A9-1 自动化归档） |
| 20261102 | `skew_probe_audit_1028_anim.svg` | `c12c933d3c1604bfcae67847d2acd452` | 34715 B | skew_probe_audit_1028 动画版（A9-1 自动化归档） |

| 20261118 | `power_compare_hk11_canon1.svg` | `0e6203b0f90ee39ea27fabeba4cc100c` | 26912 B | 改前静态源（21 行，条形宽 30px 例外 / y 整数格式 / 3 处显示串硬编码）；N-4+N-6+标签例外收口前快照 |
| 20261118 | `power_compare_hk11_canon1_anim.svg` | `90001e1bfe4110fc32d0f539933b3948` | 34416 B | 改前动画产物（由改前静态源派生，21 行）；N-4+N-6+标签例外收口前快照 |
| 20261118 | `power_composition_donut_1v11_1v22_canon2.svg` | `7ad2cfd443fde919ed78623db82c16d7` | 16118 B | 改前静态源（7 片环形、中心 18970、片和 18069 缺口 901 µW 未成片、百分比按 18069 分母）；N-5+A0-7 残差成片 + 分母改中心前快照 |
| 20261118 | `power_composition_donut_1v11_1v22_canon2_anim.svg` | `d879486d13b1a9b96d134b452862c112` | 22301 B | 改前动画产物（由改前静态源派生，7 片）；同上快照 |
| 20261118 | `power_composition_donut_1v11_1v22_canon2.png` | `b2c97face80d0741b6bf75d645355afa` | 291478 B | 改前 PNG 预览（7 片）；同上快照 |
<!-- ymzhu 2026-11-18 09:56 -->
| 20261104 | `51_signoff_setup_hk11_1104v2.svg` | `82ac123013352aa19b3ed25f16de2399` | 55395 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `51_signoff_setup_hk11_1104v2_anim.svg` | `2411d9da232f879ef1133f7766d86722` | 55797 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `52_signoff_hold_hk11_1104v2.svg` | `8f7c96bb72f1d8ebb4eb2fff1f37724d` | 52367 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `52_signoff_hold_hk11_1104v2_anim.svg` | `b17f304fc965187ab2feeea2cf87f953` | 52769 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `53_signoff_trans_hk11_1104v2.svg` | `88f8c432872008e8a826be945f48a0dd` | 9790 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `53_signoff_trans_hk11_1104v2_anim.svg` | `278a353c25068f679b937aa4b40beef9` | 10786 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `54_signoff_physkew_hk11_1104v2.svg` | `80308fef3f1b283ead5f205b18d1fb81` | 19269 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `54_signoff_physkew_hk11_1104v2_anim.svg` | `4dd74a004db527606ae44d8f39374271` | 20265 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `55_signoff_sdskew_margin_hk11_1104v2.svg` | `31f2ee121be0b61f9b888acccf32c2d8` | 29054 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `55_signoff_sdskew_margin_hk11_1104v2_anim.svg` | `833fbe5b33a8619eab44bdd1782409bc` | 30050 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `56_signoff_shift_window_hk11_1104v2.svg` | `2d6185a55704e1aa88a70e1477374f15` | 10607 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261104 | `56_signoff_shift_window_hk11_1104v2_anim.svg` | `6ea50adf643f7046c6791dc5280bcec3` | 11538 B | 被 1118V1 换版替换（1104V2 代主名快照） |
| 20261118 | `51_signoff_setup_hk11_1118v1.png` | `4d4e1aebd63014661bd1c2aaa2805186` | 646781 B | 1118V1 新代 DPR2 PNG 快照（render_png_1118v1.py，verify 全过） |
| 20261118 | `52_signoff_hold_hk11_1118v1.png` | `b90db526a8f0e0719582251de6afe41e` | 592137 B | 1118V1 新代 DPR2 PNG 快照（render_png_1118v1.py，verify 全过） |
| 20261118 | `53_signoff_trans_hk11_1118v1.png` | `6f8ddd4412306c790a987b2c31d95ae9` | 95446 B | 1118V1 新代 DPR2 PNG 快照（render_png_1118v1.py，verify 全过） |
| 20261118 | `54_signoff_physkew_hk11_1118v1.png` | `c5bc25d609c564fe58778b323f79d993` | 202074 B | 1118V1 新代 DPR2 PNG 快照（render_png_1118v1.py，verify 全过） |
| 20261118 | `55_signoff_sdskew_margin_hk11_1118v1.png` | `cfc9dac88efc594a94a00dda15677840` | 311494 B | 1118V1 新代 DPR2 PNG 快照（render_png_1118v1.py，verify 全过） |
| 20261118 | `56_signoff_shift_window_hk11_1118v1.png` | `9bbb8efcd35f01a23fc674345dd9ed51` | 219114 B | 1118V1 新代 DPR2 PNG 快照（render_png_1118v1.py，verify 全过） |
| 20261118 | `ch09-to-signoff_1104v2.html` | `7392aa53ba4d3a961cab73b4e12a8764` | 21382 B | 被 1118V1 页面换版替换（1104V2 canonical 整页快照：含 1029V0/1008V3/0918V2 对比卡、V0↔V2 对比段与逐角换算表——历史段落可追溯入口） |
| 20261118 | `56_signoff_shift_window_hk11_1118v1r0.svg` | `da5a8b48c76b2c07058de1ad5be3b348` | 10607 B | 1118V1 首版 56（面板②柱高溢出到面板①，已废弃重做） |
| 20261118 | `56_signoff_shift_window_hk11_1118v1r0_anim.svg` | `d58f280c9de344db10bf1c971545f255` | 11538 B | 1118V1 首版 56（面板②柱高溢出到面板①，已废弃重做） |
| 20261118 | `56_signoff_shift_window_hk11_1118v1r2.png` | `4c1986ae7748e161c2d14962c65ca4e6` | 232375 B | 1118V1 r2 修正版 56（BMAX 由数据推出=3.0，柱不进面板①） |
| 20261118 | `56_signoff_shift_window_hk11_1118v1r2.svg` | `9bab3f417cc701c525f2605566e40067` | 12380 B | 1118V1 r2 修正版 56 静态（主名同内容） |
| 20261118 | `56_signoff_shift_window_hk11_1118v1r2_anim.svg` | `971dfcadd576f8f6e7e6ea0143811df0` | 13311 B | 1118V1 r2 修正版 56 动画（主名同内容） |
| 20261127 | `power_compare_1v11_1v22_h1line.png` | `0663862ae4152a04caa875934defaffb` | 120456 B | 图② 1V11 vs 1V22 H1LINE 站点 PNG（1127 代，paper fork） |
| 20261127 | `power_compare_1v11_1v22_h1line_v2.png` | `13144026eeb6c2028ef16c933c48750a` | 115776 B | 图② 1V11 vs 1V22 H1LINE 站点 PNG（标题精简版） |
| 20261127 | `power_compare_1v11_1v22_h1line_v3.png` | `6f30c6e29fb88c6d659ac94a59f16dfe` | 70883 B | 图② 站点 PNG（标题精简 + 去图底注脚） |
| 20261127 | `power_compare_hk11_1118g.svg` | `a91c9f92b991138f6f8d9bbf99898ca6` | 31580 B | 图① 1118 代旧静态版（补 1127 六行换版前的主名基线快照，主名现为 images/power_compare_hk11.svg） |
| 20261127 | `power_compare_hk11_1118g_62df7d0e.svg` | `62df7d0eb3c81c1d8a351174a44b4396` | 39914 B | 图① 1118 代旧静态版指纹后缀副本（同日二次快照，内容与上件同源不同版本） |
| 20261127 | `power_compare_hk11_1127g.png` | `2ae30c8d5b44a0e5e74965d2ec2213b2` | 388596 B | 图① 1127 补六行后站点 PNG 快照（对应主名 images/power_compare_hk11.svg / GITHUB back_ppt 同名 PNG） |
| 20261127 | `power_compare_1127.png` | `138676045437ef3928850bb1eb60f7d7` | 350647 B | 图③ 1127 长短编码×图案 18 行站点 PNG 快照，重出图前旧版（保留仅作追溯；对应主名 images/power_compare_1127.svg） |
| 20261127 | `power_compare_1127_178285cc.png` | `178285cc9f4a9957bbafe564eacee428` | 353191 B | 图③ 站点 PNG 指纹后缀副本，重出图后当前版（与 GITHUB/PPT/back_ppt/power_compare_1127.png 同 md5；列头改 Total Power (mW)、PNG 配色对齐 token）2026-11-30 |
| 20261127 | `power_compare_1v11_1v22_h1line_77c4c1ff.png` | `77c4c1ff96366992c7d79f81e83103f8` | 71970 B | 图② 站点 PNG 指纹后缀副本（对应主名 images/power_compare_1v11_1v22_h1line.svg；2026-11-30 归档的指纹快照） |
| 20261127 | `power_compare_hk11__1127r1.svg` | `918754929612198605ccb25660a63155` | 37222 B | 2026-11-30 换 1130 数据前快照（1127 代版） |
| 20261127 | `power_compare_hk11__1127r1_anim.svg` | `bc21408a3af4314b5d31ff65862ab108` | 47872 B | 2026-11-30 换 1130 数据前快照（1127 代版） |
| 20261127 | `power_compare_1127__1127r1.svg` | `27b60580d04ed93dc4da35ff31585bbd` | 22905 B | 2026-11-30 换 1130 数据前快照（1127 代版） |
| 20261127 | `power_compare_1127__1127r1_anim.svg` | `73a024e22c917345acf7aae9c708ddb3` | 29759 B | 2026-11-30 换 1130 数据前快照（1127 代版） |

## 三、orphan 归档登记（2026-11-30 目录迁移：`images/` 顶层清空，零引用件保留不删）

| 日期 | 文件 | md5 | 字节数 | 说明 |
|---|---|---|---|---|
| 20261130 | `orphan/power_1117_3tier.png` | `308b1ad9fb7971b266935a53cf8ea9e3` | 66574 B | 原在 `images/` 顶层，全站 html 零引用，迁移时归档保留 |
| 20261130 | `orphan/power_1117_3tier.svg` | `49332e83da7adc378bf351d8468287a3` | 5232 B | 原在 `images/` 顶层，全站 html 零引用，迁移时归档保留 |
| 20261130 | `orphan/power_compare_hk11_slim.png` | `44228801e7ddd88e1b43aae3314f075a` | 210250 B | 原在 `images/` 顶层，全站 html 零引用，迁移时归档保留 |
| 20261130 | `orphan/power_compare_hk11_slim.svg` | `f5daf5f7e5d53254c6b624cc75c3cb31` | 19584 B | 原在 `images/` 顶层，全站 html 零引用，迁移时归档保留 |

<!-- ymzhu 2026-11-30 18:00 -->

## 四、`png_preview/` 旧预览归档登记（2026-11-30 目录迁移：该目录违反"PNG 只进 png/ 或 archive/"，整体归档，目录删除）

| 日期 | 文件 | md5 | 字节数 | 说明 |
|---|---|---|---|---|
| 20261130 | `preview/power_1117_3tier.png` | `44a11b97c8b306b372fb7d11bb27e71b` | 66693 B | 与 orphan/ 同图异 md5 的旧版 |
| 20261130 | `preview/power_compare_hk11.png` | `acc07e1022c8f1b90a787730592f299c` | 301489 B | 29 行旧版全表 |
| 20261130 | `preview/power_composition_donut_1v11_1v22.png` | `b5f1c774b91898e4de972a04ff30a417` | 302109 B | canon2 旧版 |
| 20261130 | `preview/power_composition_donut_1v11_1v22_3g.png` | `60bb7b4805d2b22c6c5852233fe98303` | 291512 B | 11-17 旧版预览 |
| 20261130 | `preview/power_module_compare_1v11_1v22.png` | `1d769422cb19f2b546476c76ab245859` | 210306 B | 11-17 旧版预览 |
| 20261130 | `preview/power_module_compare_1v11_1v22_3g.png` | `48259d5a4942128f09323e3e561090f4` | 210953 B | 11-17 旧版预览 |

| 20261130 | `power_compare_hk11__1130r1.svg` | `72e8e4c71e4a40f250a32735c9df4f0e` | 38487 B | 2026-12-01 换 1201 数据前快照（1130 代 30 行版：V22 1027 组三行 + 1127 六行） |
| 20261130 | `power_compare_hk11__1130r1_anim.svg` | `c7ce38fbf56fe38e97c6078048316daa` | 49353 B | 同上，动画版 |
| 20261130 | `power_compare_hk11__1130r1.png` | `c0b4e0de044496d0ffc85861a89e903f` | 402354 B | 同上，PIL 版 PNG |
| 20261207 | `power_compare_hk11_1207r1.svg` | `bf1b7f82b808bf49310af20637126971` | 38484 B | 2026-12-17 换 1217 数据前快照（1207 代 30 行版：末六行为 1207 当代紫/青绿高亮，Area 311772）；被 36 行 1217 版替换 |
| 20261207 | `power_compare_hk11_1207r1_anim.svg` | `8143a6f10a88d4961a16189a5d570f94` | 49020 B | 同上，动画版（make_anim v5 由 1207 版静态源派生） |
| 20261207 | `power_compare_hk11_1207r1.png` | `65c61dac8a5677fef28bcc8493713a72` | 397568 B | 同上，PIL 版 PNG（gen_power_compare_hk11_site.py，2489×2865，S=4） |
| 20261130 | `power_compare_1127__1130r1.svg` | `4d135cfdefcdf58089d5554d17303768` | 22905 B | 2026-12-17 换 1217 数据前快照（图③ 1127 代 18 行版：Run 代 1127 / Area 297037，2026-11-30 采纳）。被替换的是工作区版：4.46G 两行 NORMAL 已是 1130 run 值 24.79/37.46、其余 NORMAL 四行仍为 1126 run 值，与 HEAD 84037ec 及 20261127/…__1127r1 均不同；被 24 行 1217 版替换 |
| 20261130 | `power_compare_1127__1130r1_anim.svg` | `53010fb1258126a64f6763ddab8393c8` | 29759 B | 同上，动画版（由上述工作区静态源派生，make_anim v4） |
| 20261130 | `power_compare_1127__1130r1.png` | `52cc02a240c6e0171739d04bcd56a0fd` | 354117 B | 同上，PIL 版 PNG（gen_power_compare_1127_site.py，2217×1897，S=4；与 GITHUB/PPT/back_ppt/power_compare_1127.png 同 md5） |
| 20261130 | `power_compare_1v11_1v22_h1line__1130r1.svg` | `2db3ca97aa822eb8679138d2d458e900` | 6256 B | 2026-12-17 换 1217 数据前快照（图② 1127 代版 4 行：HK1V11 H1LINE Run 1127 / Area 297037 / 11.78 / 17.76，HV1V22 两行 8.69 / 12.55）；被 1217 版替换（HK1V11 两行 10.70 / 16.13，Area 311772，HV1V22 两行不变） |
| 20261130 | `power_compare_1v11_1v22_h1line__1130r1_anim.svg` | `d16f7525bc28a60586309c936f8f1c17` | 9684 B | 同上，动画版（由上述静态源派生，make_anim v4） |
| 20261130 | `power_compare_1v11_1v22_h1line_77c4c1ff.png`（位于 `20261127/`，同 md5 复用） | `77c4c1ff96366992c7d79f81e83103f8` | 71970 B | 图② 1127 代版 PNG（被 1217 版替换；原主名 images/png/power_compare_1v11_1v22_h1line.png）。与 20261127/ 既有指纹快照同 md5，archive_snapshot 去重复用、未重复拷贝——20261130/ 夹内本图无独立 PNG 件，即指此复用件 |
| 20261217 | `power_compare_hk11_1217r1.svg` | `45929f39b08e984edf4a21de4e69af9a` | 45250 B | 2026-12-18 换 Area 325881 前快照（Area 标 311772；36 行 1217 代版：末六行为 1217 当代高亮，1217 六行 Area 沿用 1207 的 311772） |
| 20261217 | `power_compare_hk11_1217r1_anim.svg` | `45419f3f751f7239d7bbfece4aba6519` | 56762 B | 同上，动画版（make_anim 由上述静态源派生） |
| 20261217 | `power_compare_hk11_1217r1.png` | `d6135bc44cd8ea69e15ed7290fa1a21b` | 465605 B | 同上，PIL 版 PNG（gen_power_compare_hk11_site.py，2489×3393，S=4） |
| 20261217 | `power_compare_1127_1217r1.svg` | `2460c11a009cd4511ea5e7f42c61eff8` | 29764 B | 2026-12-18 换 Area 325881 前快照（Area 标 311772；图③ 1217 代 24 行版：Run 代 1217，Area 沿用 1207 的 311772） |
| 20261217 | `power_compare_1127_1217r1_anim.svg` | `44d9d6562bb6f2a203d7b7253919ad53` | 37916 B | 同上，动画版（make_anim 由上述静态源派生） |
| 20261217 | `power_compare_1127_1217r1.png` | `447ee96de1a4472962b7d4b961ba3d85` | 406955 B | 同上，PIL 版 PNG（gen_power_compare_1127_site.py，2217×2425，S=4） |
| 20261217 | `power_compare_1v11_1v22_h1line_1217r1.svg` | `4b0099da486f6dc1ff79454ffae919d5` | 6255 B | 2026-12-18 换 Area 325881 前快照（Area 标 311772；图② 1217 代版 4 行：HK1V11 H1LINE 两行 Run 1217 / Area 311772，HV1V22 两行不变） |
| 20261217 | `power_compare_1v11_1v22_h1line_1217r1_anim.svg` | `1cf2c5ce71d337312acb9fc6f002c213` | 9683 B | 同上，动画版（make_anim 由上述静态源派生） |
| 20261217 | `power_compare_1v11_1v22_h1line_1217r1.png` | `1eafa76ad6d1ccbba29d359ff502b787` | 68890 B | 同上，PIL 版 PNG（gen_power_compare_h1line_site.py，2005×577，S=4） |

## 五、20261223 换代归档登记（1223 接替 1217）

2026-12-23 功耗数据轨由 1217 换代到 1223（站点三图 HK1V11 行换为 1223 值、Run 代 1223；1223 代 Area 327916 经 ymzhu 2026-12-23 确认，修正初值 325881；下列旧快照仍为 1217r2 的 325881），下列 9 件为换代前 1217r2 旧图快照：三图 × svg/png/anim。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261223 | `power_compare_hk11_1217r2.svg` | `27dbf2e468ae68a1ba06cd33c1af7db8` | 45250 B | 图① 36 行全表 1217r2 旧静态版（Area 325881；末六行 1217 当代高亮），被 1223 版替换 |
| 20261223 | `power_compare_hk11_1217r2_anim.svg` | `07957670f35f392df49ec9157eebf3f9` | 56762 B | 图① 1217r2 旧动画版（make_anim v5 由上述静态源派生），被 1223 版替换 |
| 20261223 | `power_compare_hk11_1217r2.png` | `b1b1a7536e98917dfad092bf85d70c8e` | 470965 B | 图① 1217r2 旧 PNG（gen_power_compare_hk11_site.py，2489×3393，S=4），被 1223 版替换 |
| 20261223 | `power_compare_1127_1217r2.svg` | `f59be629e69142acb2f63559e5d6d386` | 29764 B | 图③ 1217 代 24 行旧静态版（Run 代 1217 / Area 325881 / HK1V11 H1LINE 16.13），被 1223 版替换 |
| 20261223 | `power_compare_1127_1217r2_anim.svg` | `47139bb0dcaa61db4966855727d5a322` | 37916 B | 图③ 1217r2 旧动画版（make_anim 由上述静态源派生），被 1223 版替换 |
| 20261223 | `power_compare_1127_1217r2.png` | `fe027343bc3801283d07d412349cef50` | 427049 B | 图③ 1217r2 旧 PNG（gen_power_compare_1127_site.py，2217×2425，S=4），被 1223 版替换 |
| 20261223 | `power_compare_1v11_1v22_h1line_1217r2.svg` | `ff07c57eecba97f5cce7781f3a063573` | 6255 B | 图② 1217 代版 4 行旧静态版（HK1V11 H1LINE 两行 Run 1217 / Area 325881 / 10.70 / 16.13；HV1V22 两行不变），被 1223 版替换 |
| 20261223 | `power_compare_1v11_1v22_h1line_1217r2_anim.svg` | `2b3fc2d82fa69477e96bcded2c6a6af7` | 9683 B | 图② 1217r2 旧动画版（make_anim 由上述静态源派生），被 1223 版替换 |
| 20261223 | `power_compare_1v11_1v22_h1line_1217r2.png` | `759db783e9a9e80a7775b6ce1415a069` | 70660 B | 图② 1217r2 旧 PNG（gen_power_compare_h1line_site.py，2005×577，S=4），被 1223 版替换 |

<!-- ymzhu 2026-12-23 10:48 -->

### 2026-12-23 单报告构成饼图三张（零引用孤儿）换代：1201 → 1223（TOSIGNOFF）Initial Design

旧版 1201 代三张单报告环图（`images/svg/` 静态 + `images/png/` 位图）已归档为下列 `*_1201r1` 件；`images/anim/` 在主名位本就没有这三张的旧动画件，故无 `*_1201r1_anim.svg` 可归档。三张主名已换代：数据取 `rep_dir_1222_1lane_3g_{short_black,420b_normal,short_normal}/hier_pwr_detail.csv` 的 Initial Design（优化前 CSV 顶层）口径，新图为 **1223（TOSIGNOFF）Initial Design**；三张均为零引用孤儿，**暂无页面引用**（不涉及 `?v=`）。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261223 | `power_composition_donut_black_3g_1201r1.svg` | `a07ae9b9c9e0364f424ccfb0fd6380b8` | 7545 B | 单报告构成环 black 旧静态版（1201 代，短编码 · BLACK @3G，中心 10842.44 µW），被 1223 版替换 |
| 20261223 | `power_composition_donut_black_3g_1201r1.png` | `cae85045a278e02714a6cd1755b4a09b` | 237624 B | 同上旧 PNG（2680×2568，DPR2），被 1223 版替换 |
| 20261223 | `power_composition_donut_long_3g_1201r1.svg` | `138ac8547d31380f8c99cb327baac34c` | 7442 B | 单报告构成环 long 旧静态版（1201 代，长编码（420b）· NORMAL @3G，中心 24823.32 µW），被 1223 版替换 |
| 20261223 | `power_composition_donut_long_3g_1201r1.png` | `6e056434fd8b95a2bee7b1d09784f41b` | 247091 B | 同上旧 PNG（2680×2568，DPR2），被 1223 版替换 |
| 20261223 | `power_composition_donut_short_3g_1201r1.svg` | `c86f9123987f41d89f6550f4d00a1529` | 7551 B | 单报告构成环 short 旧静态版（1201 代，短编码 · NORMAL @3G，中心 16422.00 µW），被 1223 版替换 |
| 20261223 | `power_composition_donut_short_3g_1201r1.png` | `a4260f59224a1644ab58600b8ae945d3` | 246202 B | 同上旧 PNG（2680×2568，DPR2），被 1223 版替换 |

### module_compare / 3way 旧版归档（2026-12-23 补登，终审 C5 发现漏登 12 件）

以下 12 件为本轮 1223 换代时归档的 module_compare（1117r1，含动版）与 3way（1201r1）旧版；md5/大小由 lead 直接对归档实件计算生成：

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261223 | `power_compare_3way_3g_1201r1.png` | `3ec84b920efa4466f85f934e007003f0` | 94797 B | module/3way 旧版归档：旧 PNG；3way @3G 旧版（1V11=1201 代分解） |
| 20261223 | `power_compare_3way_3g_1201r1.svg` | `2c16b4d3c2fb3c873d1be5430321410e` | 4364 B | module/3way 旧版归档：旧静态版（SVG）；3way @3G 旧版（1V11=1201 代分解） |
| 20261223 | `power_compare_3way_45g_1201r1.png` | `71474769802cf4af8dcf8b2876d6bf77` | 92158 B | module/3way 旧版归档：旧 PNG；3way @4.46G 旧版（1V11=1201 代分解） |
| 20261223 | `power_compare_3way_45g_1201r1.svg` | `3c378bc1213c4398a56eee92a008875d` | 4372 B | module/3way 旧版归档：旧静态版（SVG）；3way @4.46G 旧版（1V11=1201 代分解） |
| 20261223 | `power_compare_3way_4g_1201r1.png` | `e3858cace8affd23da65f000c32c8d37` | 92113 B | module/3way 旧版归档：旧 PNG；3way @4G 旧版（1V11=1201 代分解） |
| 20261223 | `power_compare_3way_4g_1201r1.svg` | `0e6de1eb20f4f06723d57f2bc4cabb4a` | 4366 B | module/3way 旧版归档：旧静态版（SVG）；3way @4G 旧版（1V11=1201 代分解） |
| 20261223 | `power_module_compare_1v11_1v22_1117r1.png` | `1d769422cb19f2b546476c76ab245859` | 210306 B | module/3way 旧版归档：旧 PNG；module_compare @4.46G 旧版（1V11=1117 代 4g5 27.04 mW） |
| 20261223 | `power_module_compare_1v11_1v22_1117r1.svg` | `8028f96de748284e6aee9583bba4b368` | 9739 B | module/3way 旧版归档：旧静态版（SVG）；module_compare @4.46G 旧版（1V11=1117 代 4g5 27.04 mW） |
| 20261223 | `power_module_compare_1v11_1v22_1117r1_anim.svg` | `2ef6c1ba8c45019d7a92cc885af6b32e` | 14050 B | module/3way 旧版归档：旧动版；module_compare @4.46G 旧版（1V11=1117 代 4g5 27.04 mW） |
| 20261223 | `power_module_compare_1v11_1v22_3g_1117r1.png` | `48259d5a4942128f09323e3e561090f4` | 210953 B | module/3way 旧版归档：旧 PNG；module_compare @3G 旧版（1V11=1117 代 3g 18.47 mW） |
| 20261223 | `power_module_compare_1v11_1v22_3g_1117r1.svg` | `07060a688dc25b2cb69420d9e865c525` | 9688 B | module/3way 旧版归档：旧静态版（SVG）；module_compare @3G 旧版（1V11=1117 代 3g 18.47 mW） |
| 20261223 | `power_module_compare_1v11_1v22_3g_1117r1_anim.svg` | `a1d19359cd705b193b20b94c4b5a18d4` | 14052 B | module/3way 旧版归档：旧动版；module_compare @3G 旧版（1V11=1117 代 3g 18.47 mW） |

### 2026-12-23 标签口径修正前版本（1223r1）：power_compare_1127 / power_compare_1v11_1v22_h1line

2026-12-23 下午终审确认：1223 代截图/汇总的功耗值是 **PowerPro 优化后最终值**，不是 Initial Design（优化前）。下列 6 件为**标签口径修正前版本**（当日上午产出的 1223 错标版：图题/图注口径写错或未写明，数值本身即最终值、未改动）归档留痕；主名已换为标题写明「1223（TOSIGNOFF，优化后最终值）」的重出版（静态/动版/PNG 三件套），本次只改标题文字，数值与几何不动。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261223 | `power_compare_1127_1223r1.svg` | `22c5c9720949cf282fc8bf9374393de4` | 29763 B | 图③ 标签口径修正前版本（静态版）：24 行 1223 最终值，旧标题未标明口径，被 r1 修正版替换 |
| 20261223 | `power_compare_1127_1223r1_anim.svg` | `452e58bfe84291970b6b22b8371e9a21` | 37915 B | 图③ 标签口径修正前版本（动版，make_anim 由上述静态源派生） |
| 20261223 | `power_compare_1127_1223r1.png` | `3612b7b87952d951d839b288e3d288d8` | 437428 B | 图③ 标签口径修正前版本（PNG，原管线 2217×2425，S=4） |
| 20261223 | `power_compare_1v11_1v22_h1line_1223r1.svg` | `1e0deda38ac320c219d9b85b5aa5aa0a` | 6255 B | 图② 标签口径修正前版本（静态版）：1V11 1223 最终值 10.7 / 16.12，旧标题未标明口径，被 r1 修正版替换 |
| 20261223 | `power_compare_1v11_1v22_h1line_1223r1_anim.svg` | `8ca9913a27b4a24c8cbda2565482b960` | 9683 B | 图② 标签口径修正前版本（动版，make_anim 由上述静态源派生） |
| 20261223 | `power_compare_1v11_1v22_h1line_1223r1.png` | `5e3c7ee90d4324e3b2cc8fb5d6ad059a` | 71175 B | 图② 标签口径修正前版本（PNG，原管线 2005×577，S=4） |

<!-- ymzhu 2026-12-23 15:43 -->
