# images/tools/ — 图生成脚本

> 依「图版生命周期与归档标准」（blueprint-ui-style，2026-11-04）：静态图生成脚本统一归本目录；
> 主名位 = 当前采纳版；换版必快照进 `images/archive/<采纳日期>/`（永不删除）；PNG/位图素材只进日期夹。
> 动画版生成器 `make_anim_*.py` 属 v4 双版契约，留在 `images/anim/`（生成 `anim/<name>.svg`），不在本目录。

| 脚本 | 生成目标（主名位） | 复跑法 |
|------|-------------------|--------|
| `gen_reset_domain_1216v1.py` | `reset_domain_address_map.svg`（1216v1 复位域分类，数据源=`images/data/chip_sel0_register_map_1216v1.json`） | `python images/tools/gen_reset_domain_1216v1.py` |
| `gen_chip_sel_map.py` | `chip_sel0/1_register_map.svg`（静态事实源，1216v1）——寄存器默认字节映射双图；数据源=`images/data/chip_sel{0,1}_register_map_1216v1.json`（由 20261216 工作簿派生） | `python images/tools/gen_chip_sel_map.py [--out DIR]`（行 Σ片==8bit 断言；幂等 SKIPPED）或 `--check`（只读漂移检查） |
| `gen_reg_table_1111v1.py` | `reg_table_1111v1.svg`（静态）+ `anim/` 动画版——20261111 表变更图；数据源=`images/data/reg_table_1111v1.json` | `python images/tools/gen_reg_table_1111v1.py`（内置 XML/漂移/重叠自检，`ALL PASS` 即成功） |
| `gen_reg_1104v1.py` | `1104v1_reg_changes.svg`（静态事实源）+ `anim/` 动画版——1104v1 迭代变更表（**r1，含第 7 行输出口归属修正 b49e5741**）；被替换 r0 快照在 `../archive/20261104/` | `python images/tools/gen_reg_1104v1.py`（内置自检：XML 合法 / 静态无动画 / 动画有 / `<text>` 零漂移，`ALL PASS` 即成功） |
| `gen_reg_sync_1104.py` | `1104_reg_sync_changes.svg`（静态）+ `anim/` 动画版——1104 服务器同步五处差异表（内容稳定，重跑输出字节一致） | `python images/tools/gen_reg_sync_1104.py`（同款自检） |
| `gen_beat_regroup_svg.py` | `config_data_beat_regroup_0721.svg`——0721v1 配置拍重组对照（历史图，绝对路径输出） | `python images/tools/gen_beat_regroup_svg.py`（尾部 `XML valid` 即成功；动画版由 `anim/make_anim_beat.py` 维护） |
| `regen_lsi_map.py` | `lsi_unprotected_address_map.svg`——LSI 保护地址图（0827v1；字段源 = `chip_sel0_register_address_map.md`，保护真值 = LC_CPUWR.v RTL） | `python images/tools/regen_lsi_map.py`（绝对路径，位置无关） |
| `make_sync1104_html.py` | ⚠ **历史脚手架，勿重跑**——首次生成 `sync-1104.html`（仅 §1-5）；现行页面已手工扩展 §6（1104v1），重跑会整页覆盖丢 §6 | 仅留档复现首次建页 |



## NG Unlock 专题 PNG（2026-12-21 入站，无 SVG 源）

- 来源：`内部分享/20261218/08.NG解锁旧方案_设计思路图解/{old_flow,old_timing}.png`（现行 RTL 1216v1 旧 one-shot，逻辑示意非仿真）与 `09.NG解锁新方案_设计思路图解/{new_flow,new_timing}.png`（2026-12-18 提案，未上线；reset owner 为建议示意，时序为逻辑示意非仿真）。四张均为 Visio 原生 `.vsdx` + Pillow 2x 预览，无 SVG 源、无动画版 → 按豁免原字节放 `images/png/`，不进 `images/anim/`。
- 清单：`images/data/ng_unlock_figures.json`（来源/口径/尺寸/字节/md5/sha256）；页面：`ngunlock.html`（`?v=20261218`）。
- 入站/校验：`python images/tools/ingest_ng_unlock_figs.py`（默认幂等，字节未变 `SKIPPED`）；`--check` 只核对站点字节与清单（不写）；`--out DIR` 预演；`--src DIR` 换上游根；站点当前 PNG 与清单不符时 DRIFT 拒写 exit 2，确需替换加 `--allow-drift`（先把漂移件归档再写）。上游图换版时加 `--content-date YYYY-MM-DD [--status S]`：旧版按自己的内容日快照到 `images/archive/<旧版内容日>/`（带版本标签，不覆盖不删除），新版回主名位并更新清单。
- 首次入站无归档（四张都是当前展示内容，不是被替换旧件）。上游重跑：旧方案在 `08…/gen/` 下 `python gen_flow.py`、`python gen_timing.py`；新方案在 `09…/` 下 `python gen/build_flow.py`、`python gen/build_timing.py`；`gen/verify.py` 是作图自检，不是站点审查。

<!-- ymzhu 2026-12-24 19:35 -->
