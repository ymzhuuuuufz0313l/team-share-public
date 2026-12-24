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

### 2026-12-24 ch08 功耗图刷新：长短路图 1223 换代 + 1117/1118 双环退引归档

本轮修改 ch08-powerpro.html：§4.7.2 长短路图两对重出为 1223（TOSIGNOFF）Initial Design；§4.5.1/§4.6.1 旧 1117 代 1V11-vs-1V22 双环退引（1223 报告不含 1V22 分层），由 1223 单报告环替代；旧件按旧版内容日归档如下。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261118 | `power_module_compare_long_short_1118r1.svg` | `dadf828a87ee0a9a471f74898ca2201c` | 10197 B | §4.7.2 长短编码模块对比条形图旧静态版（长码 1118 / 短码参照 1117，top 35.22/26.23/24.15 mW），被 1223 TOSIGNOFF Initial Design 版替换 |
| 20261118 | `power_module_compare_long_short_1118r1_anim.svg` | `8e5b0a02ff4db6d63c5ba62bc0aa1a18` | 13618 B | 同上旧动画版（gen_long_short_charts.py kit 注入，1118/1117 数据） |
| 20261118 | `power_module_compare_long_short_1118r1.png` | `c14f8f32aac71bdd4f80290c74ce671a` | 45676 B | 同上旧 PNG（1300×780，1118/1117 数据），被 1223 版替换 |
| 20261118 | `power_composition_donut_long_short_1118r1.svg` | `681426f0592e4c7753269410d588f726` | 2827 B | §4.7.2 长编码@4G 组成环旧静态版（Initial，LONG 18704.72 / SHORT 1232.62 / 其他 15281.55，中心 35218.89 µW，1118 包），被 1223 版替换 |
| 20261118 | `power_composition_donut_long_short_1118r1_anim.svg` | `c4fb15d1d64b747210746b586197974f` | 5442 B | 同上旧动画版（LONG/SHORT/其他三片，中心 35218.89 µW） |
| 20261118 | `power_composition_donut_long_short_1118r1.png` | `462176955ccbbba1a6d3636c8bea927b` | 34590 B | 同上旧 PNG（1300×780），被 1223 版替换 |
| 20261118 | `power_composition_donut_1v11_1v22_1118r2.svg` | `9b3c30407ce7508c8714d2bab88c3fcf` | 17009 B | 双环对比图 @4.46G 旧静态版（1V11=1117 代 / 1V22=1015V1 代，Initial，9 片残差闭合，中心 27044.19 vs 18970 µW）；1223 报告无 1V22 分层，不能再作同代双环，退引并由 1223 单报告环替代 |
| 20261118 | `power_composition_donut_1v11_1v22_1118r2_anim.svg` | `221926f51560b923635b2141830d3b1f` | 23380 B | 同上旧动画版（双环 9 片，1117/1015V1 数据） |
| 20261117 | `power_composition_donut_1v11_1v22_3g_1117r2.svg` | `6b8e1524eef65ad25f8a6fa909c86e1e` | 16105 B | 双环对比图 @3G 旧静态版（1V11=1117 代 / 1V22=1117 代，Initial，全分类闭合）；1223 报告无 1V22 分层，退引并由 1223 单报告环替代 |
| 20261117 | `power_composition_donut_1v11_1v22_3g_1117r2_anim.svg` | `107a46f58f47770354fe56eb8ff66c91` | 22288 B | 同上旧动画版（双环 @3G，1117 数据） |

> 同 md5 去重说明：旧 `images/png/power_composition_donut_1v11_1v22.png` 与已归档 `20261118/power_composition_donut_1v11_1v22_canon2.png` 字节相同（实为 canon2 改前 7 片旧 PNG，与 1118r2 静态 SVG 非同一版），按 archive_snapshot 同 md5 规则复用既有归档；旧 `images/png/power_composition_donut_1v11_1v22_3g.png` 与已归档 `20261130/preview/power_composition_donut_1v11_1v22_3g.png` 字节相同，同理复用。

<!-- ymzhu 2026-12-24 15:20 -->

### 2026-12-24 图片资产线收口：delay_skew 更正换代 / DC 表 PNG 同版重出 / 1118V1·1207·1202 旧代与孤儿移档

日期列为旧版内容日（delay_skew 取站点旧静态/动画内容日 20261117，其旧 PNG mtime 10-26；DC 旧 PNG 取 mtime 20261026；1118V1=20261118；1207=20261207；1202=20261202；孤儿按清理日 20261224/orphan）。本轮只增档案、不改既有件；当前目录退引/替换件已移出，实体全部保留在 archive。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261117 | `delay_skew_14vs12_1117live1015.svg` | `6afd89c0e6893b187476b9bf7c2ff161` | 18857 B | delay_skew_14vs12 旧静态版（标题 LIVE 10-15 GEN / 含已撤回污染读数 7.516915、−3.418153；页脚 2026-10-20 版式，站点 mtime 11-17；被 2026-12-24 机制示意更正版替换） |
| 20261117 | `delay_skew_14vs12_1117live1015_anim.svg` | `90b7adc5bbc53ece153d249d22d75a8e` | 26797 B | 同上旧动画版（make_anim_delay_skew_14vs12.py v4.1 旧源派生；md5 90b7adc5…） |
| 20261117 | `delay_skew_14vs12_1117live1015.png` | `1e6b82af3af75dc067c3dc180023c57e` | 162208 B | 同上旧 PNG（1440×950，旧代污染读数 + LIVE 10-15 GEN；被 2026-12-24 DPR2 更正版 PNG 替换） |
| 20261026 | `dc_area_evolution_table_1026v0.png` | `652197b253ea4336fddc743eeaa20bd5` | 333894 B | dc_area_evolution_table 旧 PNG（2743×1009，mtime 2026-10-26 18:15；旧渲染：底色 (253,252,246)、与当前静态 SVG 不同版；被 2026-12-24 Edge DPR2 从当前 svg 重出的 5486×2018 PNG 替换） |
| 20261026 | `dc_gen_summary_table_1026v0.png` | `b38a8e4004c6a99de3bc42d32c6cc266` | 224076 B | dc_gen_summary_table 旧 PNG（3928×489，mtime 2026-10-26 18:15；旧渲染底色 (253,252,246)，与当前静态 SVG 不同版；被 2026-12-24 Edge DPR2 重出的 7856×978 PNG 替换） |
| 20261118 | `51_signoff_setup_hk11_1118v1.svg` | `7a68e5cc199340dadc0bfb5fdd8989a3` | 55112 B | report_setup.csv（HK1V11 1118V1）站点静态版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `51_signoff_setup_hk11_1118v1_anim.svg` | `b9d7c972915e6185aaf75b9849d43d6b` | 55514 B | report_setup.csv（HK1V11 1118V1）站点动画版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `52_signoff_hold_hk11_1118v1.svg` | `48ca5847647f5023972406cd400b28b8` | 51205 B | report_hold.csv（HK1V11 1118V1）站点静态版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `52_signoff_hold_hk11_1118v1_anim.svg` | `dcd4f09bf73c94307ee425319b65951e` | 51607 B | report_hold.csv（HK1V11 1118V1）站点动画版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `53_signoff_trans_hk11_1118v1.svg` | `669ccbeff58e0b13e5fc8ee0c9703ced` | 8114 B | report_trans.csv（HK1V11 1118V1）站点静态版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `53_signoff_trans_hk11_1118v1_anim.svg` | `dece5ec1585242a1bff1582d1312e69b` | 9110 B | report_trans.csv（HK1V11 1118V1）站点动画版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `54_signoff_physkew_hk11_1118v1.svg` | `c6585207ba1293a7b4d19835dcb223cc` | 19269 B | report_phy_busskew.csv（HK1V11 1118V1）站点静态版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `54_signoff_physkew_hk11_1118v1_anim.svg` | `115bffd161a7a8e54cec3550e218e4af` | 20265 B | report_phy_busskew.csv（HK1V11 1118V1）站点动画版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `55_signoff_sdskew_margin_hk11_1118v1.svg` | `7cee46ec5696eaadac86dcef15429c2b` | 28987 B | report_sd_busskew.csv（HK1V11 1118V1）站点静态版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261118 | `55_signoff_sdskew_margin_hk11_1118v1_anim.svg` | `04bf2b07196b418ae0023bf4b136cc2e` | 29983 B | report_sd_busskew.csv（HK1V11 1118V1）站点动画版（1118V1，零页面引用旧代闲置；2026-12-24 内容日归档移出当前目录。timing-sop 新生成器只产 timing_* 不动用此名） |
| 20261207 | `power_compare_1207_1207v0.svg` | `24789759c6d87fe2ae639a1a556e8970` | 14973 B | power_compare_1207 旧代闲置静态版（标题 HK1V11 1207 代、Area 311772；全站 HTML 零引用；mtime 2026-12-07 20:39；移出当前 svg/） |
| 20261207 | `power_compare_1207_1207v0.png` | `7f110a9ef40e81f72cffe11dfdd372eb` | 200919 B | power_compare_1207 旧代闲置 PNG（3671×753，同上；移出当前 png/） |
| 20261202 | `ptpx_compare_1202_normal_1202v0.svg` | `7bf8e9911d7a946d57be536521d43485` | 10357 B | ptpx_compare_1202_normal 旧代闲置静态版（6 行 NORMAL，Area 297037，mtime 2026-12-02；全站 HTML 零引用；移出当前 svg/） |
| 20261202 | `ptpx_compare_1202_normal_1202v0.png` | `f6a1a233c3552a20db94c08d8b80a2a0` | 132141 B | ptpx_compare_1202_normal 旧代闲置 PNG（6 行 NORMAL，同上；移出当前 png/） |
| 20261202 | `ptpx_compare_1202_3g_pattern_1202v0.svg` | `3354cba5654d344516263afea82fe12d` | 7691 B | ptpx_compare_1202_3g_pattern 旧代闲置静态版（4 行短编码 3G 图案，Area 297037，mtime 2026-12-02；全站 HTML 零引用；移出当前 svg/） |
| 20261202 | `ptpx_compare_1202_3g_pattern_1202v0.png` | `e1d8842240e978e0f958bdbc61481719` | 88798 B | ptpx_compare_1202_3g_pattern 旧代闲置 PNG（4 行短编码 3G 图案，同上；移出当前 png/） |
| 20261202 | `ptpx_compare_1202_3g_420b_pattern_1202v0.svg` | `1a2c083cab79eaad310c38698a856826` | 7693 B | ptpx_compare_1202_3g_420b_pattern 旧代闲置静态版（4 行长编码 3G 图案，Area 297037，mtime 2026-12-02；全站 HTML 零引用；移出当前 svg/） |
| 20261202 | `ptpx_compare_1202_3g_420b_pattern_1202v0.png` | `989fd88de147a8b4a954afaabf0d1685` | 90211 B | ptpx_compare_1202_3g_420b_pattern 旧代闲置 PNG（4 行长编码 3G 图案，同上；移出当前 png/） |
| 20261224 | `power_breakdown_ls1127.png` | `fa1e90ce4835c70f09d66af8fc38234b` | 125220 B | 旧孤儿 PNG（仅 PNG 无 SVG/ANIM，3415×665，mtime 2026-12-01 11:19；全站 HTML 零引用，非当前 1223 在用图；按清理日归档至 orphan/，保留不删） |

**同 md5 去重（未重复复制实体，仅从当前目录移除副本）**：`51~55_signoff_*_hk11.png` 5 件分别等于既有 `20261118/5x_signoff_*_hk11_1118v1.png`；`56_signoff_shift_window_hk11.{svg,anim.svg,png}` 3 件分别等于既有 `20261118/56_signoff_shift_window_hk11_1118v1r2{,_anim,_}.{svg,svg,png}`。均逐件 md5 核对一致（png 4d4e1aeb…/b90db526…/6f8ddd44…/c5bc25d6…/cfc9dac8…；56 三件 9bab3f41…/971dfcac…/4c1986ae…），已登记的归档件原样保留。

**核对记录**：51~56 共 18 件当前主名位副本已移出 `images/{svg,anim,png}/`（10 件新归档 + 8 件同 md5 复用既有归档）；`timing-sop` 新生成器 `images/tools/gen_timing_1223.py` / `render_timing_1223_png.py` 只产 `61~66_timing_*_hk11`，grep 不含 51~56 名称。`power_compare_1207` 2 件、`ptpx_compare_1202_*` 6 件迁前已确认全站 HTML 零引用；新 1223 未接线候选 `power_compare_3way_{3g,4g,45g}` 未动。

**未归档（保留当前目录，证据见报告）**：`power_compare_1127.png`、`power_compare_1v11_1v22_h1line.png` 经 lead 转达 1223 终审 R6 实测与当前 PNG 生成器内存渲染逐字节一致（1127 为 10.69 且标题新口径），mtime 早于 SVG 仅两条管线独立落盘，非滞后；不动 PNG/SVG/生成器。


## 2026-12-24 ch08 旧代/混代内容退引归档（独立审查 F1/F3）

背景：1223 TOSIGNOFF 报告只含 HK1V11、无 1V22 任何 case。为消除同节旧代 hero/表/结论与 1223 图并置的口径矛盾，ch08 将无法同代重出的两张混代模块条形图（1V11=1223 Initial，1V22=1117）退引；原 §4.5–§4.7 旧全文另存归档文本。当前页仅保留 1223 单侧长短码图、已单列的跨代 H1LINE 参考图、跨项目高亮表与 §4.8 的 1223 数据/单报告环。

| 日期 | 文件 | md5 | 大小 | 说明 |
|---|---|---|---|---|
| 20261224 | `power_module_compare_1v11_1v22_mixed1223_1117v22.svg` | `eb78756ca60a1dc747648f5ca05be31a` | 9820 B | power_module_compare_1v11_1v22 @4.46G 混代条形图旧在用版（1V11=1223 Initial，1V22=1117；静态 SVG）；2026-12-24 审查 F1 退引归档，当前页不再引用 |
| 20261224 | `power_module_compare_1v11_1v22_mixed1223_1117v22_anim.svg` | `1167defdc8cf61c489fc97f453a130ca` | 14131 B | power_module_compare_1v11_1v22 @4.46G 混代条形图旧在用版（1V11=1223 Initial，1V22=1117；动画 SVG）；2026-12-24 审查 F1 退引归档，当前页不再引用 |
| 20261224 | `power_module_compare_1v11_1v22_mixed1223_1117v22.png` | `d6876803506e59c6dc93384cd0f0964c` | 218745 B | power_module_compare_1v11_1v22 @4.46G 混代条形图旧在用版（1V11=1223 Initial，1V22=1117；PNG）；2026-12-24 审查 F1 退引归档，当前页不再引用 |
| 20261224 | `power_module_compare_1v11_1v22_3g_mixed1223_1117v22.svg` | `0e213b968f9ba8c447ebbdc3f5885cb7` | 9626 B | power_module_compare_1v11_1v22_3g @3G 混代条形图旧在用版（1V11=1223 Initial，1V22=1117；静态 SVG）；2026-12-24 审查 F1 退引归档，当前页不再引用 |
| 20261224 | `power_module_compare_1v11_1v22_3g_mixed1223_1117v22_anim.svg` | `be12903b58ebae4db7d56b43ee6f7d7e` | 13937 B | power_module_compare_1v11_1v22_3g @3G 混代条形图旧在用版（1V11=1223 Initial，1V22=1117；动画 SVG）；2026-12-24 审查 F1 退引归档，当前页不再引用 |
| 20261224 | `power_module_compare_1v11_1v22_3g_mixed1223_1117v22.png` | `48e5d63d970abf2ce5bd4afae0a614ac` | 214553 B | power_module_compare_1v11_1v22_3g @3G 混代条形图旧在用版（1V11=1223 Initial，1V22=1117；PNG）；2026-12-24 审查 F1 退引归档，当前页不再引用 |
| 20261224 | `retired_ch08_sections_1117.md` | `55162542616b319c168870ac2b2faba3` | 35925 B | ch08 原 §4.5–§4.7 旧代（1117/1118）全文归档：旧 hero/表/结论；审查 F1/F3 后从当前页退引，非当前结论 |
<!-- ymzhu 2026-12-24 16:26 -->
