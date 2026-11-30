window.SEARCH_INDEX = [
 {
  "page": "cases.html",
  "pageTitle": "实战与复盘",
  "sections": []
 },
 {
  "page": "ch01-env.html",
  "pageTitle": "一、环境与配置",
  "sections": [
   {
    "id": "1-环境准备",
    "level": 2,
    "title": "1. 环境准备",
    "text": ""
   },
   {
    "id": "11-目录结构",
    "level": 3,
    "title": "1.1 目录结构",
    "text": "1V11 的综合环境位于 SYNTHESIS/ip/syn_HK1V11_digital_top/，主要子目录： | 目录 | 用途 | 1V11 现状 | |------|------|----------| | ckf/ | RTL 连接性检查 | 报告在 rep_dir/ | | nlint/ | Lint 检查 | waive 清单在 common/tcl_dir/nlint/ | | dc/ | Design Compiler 综合 | 网表 A/B 两版实测（见 十、排障实录 案例 7） | | lec/ | 形式验证 | 报告在 rep_dir/ | | pt/ + top/sta/{pre,post}/pt/ | 时序分析 | pre/post 各一套 design.set | | powerpro/ | PowerPro 功耗评估 | 目录已建（WORK/、calypto/），实测已完成（t_8b1lane + 4K180，数据见 八、PowerPro §4） | | power/ | PTPX 功耗仿真 | 待跑 |"
   },
   {
    "id": "12-工具版本与环境-source",
    "level": 3,
    "title": "1.2 工具版本与环境 source",
    "text": "- PT 版本 M-2017.06-SP3-3（pt1706 环境）。 - DC / PT 与 Verdi / VCS 的版本冲突纪律与指南站一致：source cshrc 前先注释掉仿真工具行，遇到莫名报错先查 source 的工具版本。"
   },
   {
    "id": "2-designset-核心配置",
    "level": 2,
    "title": "2. design.set 核心配置",
    "text": "1V11 有三份 design.set 需要保持口径一致（pre-PT / post-PT / DC），这是本章最重要的纪律： | 份 | 路径（相对 SYNTHESIS/） | 关键字段 | |---|---|---| | pre-PT | top/sta/pre/pt/design.set | TOP_NAME / SDC_NAME / SDC_PATH / PR_PATH / POSTPT_EN | | post-PT | top/sta/post/pt/design.set | 同上；POSTPT_EN=1 走签核分支 | | 综合 | ip/syn_HK1V11_digital_top/design.set | SYN_TOOL / CORNER / DERATE_VAL / LVT_EN / SVT_EN | 1V11 的两条关键路径（post-PT 侧实测）： | 变量 | 路径 | 内容 | |---|---|---| | SDC_PATH | /XXW_PRJ01/HK1V11/DataBase/Digital/Release/Netlist/Prescan/HK1V11_digital_top_to_APR/latest | HK1V11_digital_top_postcts.sdc | | PR_PATH | /project/HK1V11/designer/AD/yzhao/release/HK1V11_digital_top/timing/latest | 网表 .v.gz + spef .spef.gz | WARNING: 必须 三处 design.set 口径一致——pre-PT 的 POSTPT_EN 会改变 kv proc 是否注入 ideal_network，进而改变 write_sdc 的内容（十、排障实录 案例 1 的连锁证据）。网表与 spef 必须同源同版，异源 = 签核失真。"
   },
   {
    "id": "3-库配置common_db",
    "level": 2,
    "title": "3. 库配置（common_db）",
    "text": "- 标准单元库 nexchip_145_9t，common_db.tcl 集中定义 link_library / target_library。 - VT 开关在 design.set（LVT_EN / SVT_EN），生效逻辑在 dont_use_all.tcl——与指南站 HV2M23 的机制完全相同，细节见 指南站 §3。 - corner 开关：top/sta/post/pt//corner_set.tcl（CONS_CHECK / SI_CHECK / CORNER）；SI_CHECK=1 全 corner 常开（保守口径，见指南站 POSTPT 页 §1.3）。"
   },
   {
    "id": "4-clk_periodtcl时钟周期源1V11-特有口径",
    "level": 2,
    "title": "4. clk_period.tcl：时钟周期源（1V11 特有口径）",
    "text": "common/tcl_dir/common/clk_period.tcl 保持原始五行，零修改（终版定稿）： set MARGIN 0.80/1.00 ;# DC ×0.8（对 DC 加严）/ PT ×1.0 set OSC_CLKP 20.00 set I2C_CLKP 500.00 ;# I2C_CLK = 2M set RX_CLKP 3.81 ;# 5G*1.05/20 = 262.5M set DPLC_CLKP 6.35 ;# 3G*1.05/20 = 157.5M KEY: 1V11 的设计是两档速率共存——RX_CLKP 3.81 管大部分 5G 路径、DPLC_CLKP 6.35 管 DPLC（3G）路径，同一次 run 各查各的。不要加 case/开关/if-else：演进中试过 DPLC_CASE 速率开关与 case_analysis 双开关，最终全部推翻（演进全程见 十、排障实录 案例 10~12）。速率-周期换算通式：T = 20/(rate_G×1.05) ns（5G→3.810 / 4.5G→4.233 / 4G→4.762 / 3G→6.350）。"
   },
   {
    "id": "5-Filelist-管理",
    "level": 2,
    "title": "5. Filelist 管理",
    "text": "与指南站规则一致：filelist 必须与 HDL 侧 .f 完全一致、支持嵌套、空文件也要占位。1V11 补充一条实证教训——filelist/网表/RTL 版本错位的表现形式是\"约束静默失效\"而不是报错（SDC 引用领先网表的 cell 名时 create_generated_clock 直接消失，见 六、POSTPT §7），所以每次换网表先核对时间戳与版本再开跑。"
   },
   {
    "id": "6-交叉引用",
    "level": 2,
    "title": "6. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · 环境与配置（gensyn / design.set 全字段 / VT 库换库史 / filelist 八条建议） - 下一环：二、RTL 检查"
   }
  ]
 },
 {
  "page": "ch02-rtl-check.html",
  "pageTitle": "二、RTL 质量检查",
  "sections": [
   {
    "id": "1-CKF连接性检查",
    "level": 2,
    "title": "1. CKF（连接性检查）",
    "text": "cd ckf run_ckf # bsub 提交必须带参数：bsub -Ip run_ckf 1（batch 模式约定） 1V11 产物路径：SYNTHESIS/ip/syn_HK1V11_digital_top/ckf/（报告在 rep_dir/）。 检查项（与指南站一致）： - ckf.rpt 无 Error，Floating 清零 - black box 逐一确认为真实的 analog / memory / digital macro - Latch 只允许来自统一库或配合 analog 的调用，其余查 RTL 结果处理：Error 全部清零；Warning 逐条人工确认后才放行。"
   },
   {
    "id": "2-nLint",
    "level": 2,
    "title": "2. nLint",
    "text": "cd nlint run_nlint 1V11 的豁免清单（与指南站同机制、项目内维护）： | 文件 | 用途 | |---|---| | SYNTHESIS/common/tcl_dir/nlint/nlint_waive.list | 公共 waive list（确认无风险的条目） | | SYNTHESIS/common/tcl_dir/nlint/cat_nlint_waive.list | 分类 waive 清单 | 规则： - 加 waive 前必须逐条确认确实无风险；两工具重复报的已知非风险问题才可加入 - nLint 报的 Error 很多是缺标准单元库（Compilation & Elaboration 阶段）导致，与功能无关，确认后可 waive - 必须 waive 清单随 RTL 迭代维护，不做无记录的堆砌——每条 waive 要能说出理由"
   },
   {
    "id": "3-1V11-流程位置与检查点",
    "level": 2,
    "title": "3. 1V11 流程位置与检查点",
    "text": "- CKF / nLint 是综合前的 RTL 质量门：CKF 无悬空连接 / 位宽失配、nLint error 清零后才能进 DC。 - 正确顺序：CKF + nLint 一起跑 → 确认无语法错误 → 才能跑综合（与指南站一致）。 - 1V11 最新一轮 CKF / nLint 的具体报告结论与 waive 条数：随每轮 run 归档在各 run 目录，交接时以 rep_dir/ 最新一份为准（本章不复制数字，避免双源失同步）。"
   },
   {
    "id": "4-交叉引用",
    "level": 2,
    "title": "4. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · RTL 质量检查（bsub 参数约定 / waive 纪律全文） - 下一环：三、综合"
   }
  ]
 },
 {
  "page": "ch03-synthesis.html",
  "pageTitle": "三、综合",
  "sections": [
   {
    "id": "1-UPF当前项目不做",
    "level": 2,
    "title": "1. UPF（当前项目不做）",
    "text": "与指南站口径一致：1V11 是 Driver 类项目，不做 UPF / lec_upf / genus_upf；本节内容需要时看指南站 §1。"
   },
   {
    "id": "2-DC-综合",
    "level": 2,
    "title": "2. DC 综合",
    "text": "cd dc run_dc 前置条件：CKF / nLint 问题已清理。"
   },
   {
    "id": "21-约束文件结构1V11-实际",
    "level": 3,
    "title": "2.1 约束文件结构（1V11 实际）",
    "text": "约束主文件：SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl（dc_shell / pt_shell 共享资产）；库与优化配置在 common/tcl_dir/dc/（dont_use_all.tcl、design_rule.tcl）；周期源 common/tcl_dir/common/clk_period.tcl 保持原始零修改。 内容构成（与指南站 §2.1 的清单对应）： - kv_clock / kv_reset / kv_inout / kv_2clklist_group_path：时钟定义、复位、InOut、时钟组（clock 点全部落在 macro / standard cell pin 上） - G1~G8 系列多周期（配置位 → 各时钟域，mc 2/1）+ round5 / G9 / G11 - G10：DPLC 静态配置位 set_max_delay [expr $DPLC_CLKP*2]（例外优先级陷阱的解法，见 十、排障实录 案例 8） - SD 输出接口 14 行（set_max_delay 14 ×4 口 + MPW 2/0.73 分时钟族 14 行） - G13：DATA_POINT_LAT 扇出的 mc 2/1（TEMPORARY，RTL 打拍后删除；0929-30 两分支打一拍已落地并服务器实证，删除条件 = 下次 DC run 验 56 条清零） - set_dont_touch [get_cells -hier u_gate]：保护手搭时钟单元 KEY: 下约束前必须非常了解 clock gen 的设计意图——1V11 的时钟树（RX_CLK → DCLK_DATA → NORMAL_CLK ÷2 → SD_CLK → INV → CLKA/CLKB）全部由 CLKGEN 的 u_gate_* 单元手搭，约束只有下对地方路径才能被全部 consume。"
   },
   {
    "id": "22-dc_shell--pt_shell-双分支纪律1V11-实战教训",
    "level": 3,
    "title": "2.2 dc_shell / pt_shell 双分支纪律（1V11 实战教训）",
    "text": "约束文件被两个工具共享，按综合后命名写的约束必须待在 pt_shell 分支： if {$synopsys_program_name == \"pt_shell\"} { # PT 分支：网表名 + get_cells / get_pins（如 DATA_POINT_LAT_reg_* / ...reg/D） } else { # DC 分支：RTL 族通配（elaborate 阶段没有位拆分名和 /D* 引脚） } 逐条网表名约束写在公共区 → DC 侧 get_cells 失配 → 约束静默丢失（ch10 案例 4）。族通配合并后 100+ 行收敛为约 30 行，DC 不再误读。"
   },
   {
    "id": "23-dont-touch-使用纪律",
    "level": 3,
    "title": "2.3 don't touch 使用纪律",
    "text": "set_dont_touch [get_cells -hier u_gate] 只保护手搭时钟单元（CLKGEN 的 u_gate_* 软 wrapper 在 post-route 网表实证存活，read_cons.log 零 SEL）——与指南站\"只对需要保留的时钟生成单元加、范围过大会吃掉优化空间\"的纪律一致。"
   },
   {
    "id": "3-检查项",
    "level": 2,
    "title": "3. 检查项",
    "text": "- dc.log：无 Error、无 unresolved - area / timing slack 符合预期（signoff 版本必须 slack ≥ 0） - constraint coverage：unconstrained paths 必须清零——1V11 在 prePT 的 unconstrained_endpoints.rpt 中查（交付 = 重大 bug，详见 五、APR SIGNOFF §1.3） - 改名残留自检：时钟/模块改名后，clock list / pin 通配 / 报告脚本 / skew 探针所有引用点过一遍 SEL 计数——read_tcl.log / read_cons.log 的 SEL-004/005 总数是回归指标，非零即回归（ch10 案例 5：18 条 SEL 三类成因） WARNING: DC 修不下去时会自动放弃，此时面积数据是假的——交付前必须清零 violation（与指南站同）。 margin 口径：1V11 沿用 MARGIN 0.80（DC）/ 1.00（PT），\"对自己紧一点、对后端松一点\"。"
   },
   {
    "id": "4-1V11-网表质量实证",
    "level": 2,
    "title": "4. 1V11 网表质量实证",
    "text": "本轮实战中后端交付两版网表做了纯净 A/B 对比（约束 diff=0，唯一变量是网表）：按\"签核 corner 加权 + 违例率 + 真违例净值 + 约束兼容性\"四判据选 A（gating 违例率 31.9% vs 55.6%）——判网表质量的方法论全记录见 十、排障实录 案例 7。"
   },
   {
    "id": "5-综合-QoR-跨代对比0922--1003",
    "level": 2,
    "title": "5. 综合 QoR 跨代对比（0922 → 1003）",
    "text": "← 返回总览 本页头部\"对比 · 综合 QoR 跨代\"卡的完整数据。基线 = 0922 收窄后新 DC（rep_dir_0922_1456）；对照 = 10-03 DC run（rep_dir_1003，run 时间 2026-10-02 23:17，约束 0930 终版）： | 指标 | 0922 | 1003 | Δ | 来源 | |---|---:|---:|---|---| | setup 违例 | 452 | 11 | −97.6% | max.rpt / 共识 | | worst slack | −1.45 | −0.01 | — | max.rpt | | 负 slack 组 | 5 | 1（仅 RX_CLK_DATA） | — | 共识 | | cell 面积 (µm²) | 294907 | 314707 | +6.7%（+19800） | .rpt L20484/L20083 | | 时序单元 (Sequential) | 2668 | 3001 | +333 | .rpt L20468/L20067 | | FF (Total registers) | 2526 | 2839 | +313 | .rpt L6471/L7461 | | 端口 (Number of ports) | 6105 | 6772 | +667（意图待确认） | .rpt L188/L430 | > 口径：面积 / 时序单元 / FF / 端口 均从两版 .rpt 实读核实（本地 SYNTHESIS/ip/syn_HK1V11_digital_top/dc/）；setup / worst / 负 slack 组 = 四模型交叉共识（script/dc_1004_review/CONSENSUS_1004_DC_REVIEW.md，max.rpt 全量 4338/4899 路径块逐块解析）。面积增长 +6.7% = v4.2 打拍 + 工艺/约束变化的合并代价（待拆分）。完整分析见 十六、1004 DC 复核 与 十七、RTL 1006 同步。"
   },
   {
    "id": "6-交叉引用",
    "level": 2,
    "title": "6. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · 综合（UPF 参考 / DC QoR 判读 / Genus） - 相关排障：十、排障实录 案例 4（双分支）/ 案例 5（改名残留）/ 案例 7（网表 A/B）/ 案例 8（max_delay 优先级） - 下一环：四、LEC 验证"
   }
  ]
 },
 {
  "page": "ch04-lec.html",
  "pageTitle": "四、LEC 验证",
  "sections": [
   {
    "id": "1-LEC-基本流程",
    "level": 2,
    "title": "1. LEC 基本流程",
    "text": "cd lec run_lec 1V11 运行产物：SYNTHESIS/ip/syn_HK1V11_digital_top/lec/rep_dir/。run_lec / rtl_gate.do 一般无需修改（ECO 场景才调整）。 KEY: 不能以\"没弹窗\"作为 LEC 通过的依据——没弹窗可能只是 LEC 根本没跑起来。必须逐个打开 log，确认最后一行是真的 pass。 通过标准（与指南站一致）： - lec.log 无 Error - abort.rpt = 0 个 abort point - non_eq.rpt = 0 个 non-equivalent point - unmapped.rpt = 0 个 unmapped point；出现不一定代表不过，但必须追查原因（指南站曾因此发现真实 bug）"
   },
   {
    "id": "2-必须做-LEC-的三个节点",
    "level": 2,
    "title": "2. 必须做 LEC 的三个节点",
    "text": "| 节点 | 说明 | |------|------| | 综合完成后（交付 APR 前） | 此阶段常规通过率接近 100% | | APR 布局布线返回后 | APR 阶段的摆弄有时会把 LEC 搞不过，总体通过率较高 | | ECO 修改完成后 | 第一版基本都会不过；不过代表有地方没改对，需逐一定位 | 1V11 当前进度：综合后节点已完成；APR 返回节点的 LEC 随每轮网表（A/B 版）执行；ECO 节点尚未进入。"
   },
   {
    "id": "3-1V11-的-LEC-与约束链的配合",
    "level": 2,
    "title": "3. 1V11 的 LEC 与约束链的配合",
    "text": "LEC 只保证逻辑一致，不保证时序与约束正确——两者是互补的验收： | 验收 | 工具 | 通过标准 | 1V11 现状 | |---|---|---|---| | 逻辑一致 | LEC | abort / non-EQ / unmapped 全 0 | 综合后节点通过 | | 约束覆盖 | prePT | unconstrained 清零、SEL=0 | 每轮 run 检查（read_cons.log） | | 时序收敛 | postPT | 全 corner 总账 | 进行中（见 九、TO SIGNOFF） | KEY: 网表换版（如 A→B）时 LEC 要重做，约束兼容性也要重查——1V11 的 A/B 两版在 SEL / mc 落地 / ignored 三项完全相同，才敢说\"差异纯粹是网表质量\"（十、排障实录 案例 7）。"
   },
   {
    "id": "4-交叉引用",
    "level": 2,
    "title": "4. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · 形式验证（LEC）（通过标准全文 / Genus 加速选项 EC_R2V_EN） - 下一环：五、APR SIGNOFF"
   }
  ]
 },
 {
  "page": "ch05-apr-signoff.html",
  "pageTitle": "五、APR SIGNOFF（Signoff、时序与流程依赖）",
  "sections": [
   {
    "id": "1-Signoff-检查与交付",
    "level": 2,
    "title": "1. Signoff 检查与交付",
    "text": ""
   },
   {
    "id": "11-Signoff-检查",
    "level": 3,
    "title": "1.1 Signoff 检查",
    "text": "1V11 的 signoff 检查链与指南站一致：收集 CKF / nLint / DC / LEC 各环节 log 与 report，做版本一致性检查（确保所有步骤基于同一 RTL 版本），输出 signoff.rpt，逐项报错都要求修掉，全部通过后自动 release 并指向 latest。 1V11 实际执行时序侧的 signoff 动作（本章重点）按固定四步循环： PREPT → DATABASE → POSTPT → run_summary | 步骤 | 做什么 | 产出 | |---|---|---| | PREPT | pre-PT：读约束（clk_period.tcl + ip_cons），跑 DC 网表时序，write_sdc 物化约束 | sdc_pr/HK1V11_digital_top.tcl、read_cons.log、unconstrained_endpoints.rpt | | DATABASE | 换用 APR 返回的网表 + spef（latest 指向） | 链接就绪的 post-route 数据库 | | POSTPT | post-PT：10 个 corner 全跑（setup/hold/MPW/skew） | pt//latest/rpt/ 全套报表 | | run_summary | 汇总各 corner setup/hold 总账 | summary/latest/report_setup.csv 等 | KEY: PREPT 的 read_cons.log 是约束生效的唯一裁判。每轮更新约束后必查三个数：SEL-004/005 警告数（应为 0）、新约束行是否出现在 SDC 清单里、unconstrained_endpoints 是否清零。本轮实战教训：create_generated_clock 引用了 RTL 新增但网表尚未更新的 cell 名时，pre-PT 静默失败、write_sdc 不物化——表面上看不出问题，POSTPT 却没有这个时钟（详见 十、排障实录）。 WARNING: 严禁 在没查 read_cons.log 的情况下直接看 POSTPT 结果——约束没生效的 run 的所有时序数字都是错的。"
   },
   {
    "id": "12-交付物示例",
    "level": 3,
    "title": "1.2 交付物示例",
    "text": "POSTPT 读取的两个关键路径定义在 top/sta/post/pt/design.set： | 变量 | 路径 | 内容 | |---|---|---| | SDC_PATH | /XXW_PRJ01/HK1V11/DataBase/Digital/Release/Netlist/Prescan/HK1V11_digital_top_to_APR/latest | HK1V11_digital_top_postcts.sdc | | PR_PATH | /project/HK1V11/designer/AD/yzhao/release/HK1V11_digital_top/timing/latest | 网表 .v.gz + spef .spef.gz | 交付 APR 的内容与指南站一致：netlist、SDC（*_postcts.sdc，APR 返回版本）、dont_touch 列表。本轮实践补充两条纪律： - 约束文件单点维护：ip_cons/HK1V11_digital_top.tcl 是唯一约束源，clk_period.tcl 保持原始（只放 MARGIN/OSC/I2C/RX_CLKP/DPLC_CLKP 五个周期变量）。任何约束变更只改 ip_cons，替换到服务器后必须整链重跑（PREPT → DATABASE → POSTPT），不能只跑 POSTPT。 - 网表与 spef 同源同版：异源 = 签核失真。每轮 package 回来先核对网表/spef 的时间戳与版本再开跑。"
   },
   {
    "id": "13-交付前检查要点",
    "level": 3,
    "title": "1.3 交付前检查要点",
    "text": "与指南站同源：跨部门交付 APR 前 pre-delivery check 必须做足，APR 开工后发现问题会直接找回来。 KEY: unconstrained（未约束）路径交付 = 重大 bug。1V11 在 prePT 的 unconstrained_endpoints.rpt 中查，要求清零。 1V11 本轮实操中沉淀的交付前检查清单（每轮 run 后逐项过）： - [ ] read_cons.log：SEL-004/005 = 0，新约束行全部在 SDC 清单中 - [ ] MPW 报表 0 违例（trans/report_constraint_pulse_width.rpt，-all_violators 为空） - [ ] setup 总账与上一轮可比（总违例数、worst slack 不劣化；已知违例逐条归类：true path / 待 mc / 待 RTL） - [ ] hold 总账与上一轮逐条相同（hold 是既有 P0：~1742 条/corner、worst -5.1，独立专项跟进，交付说明中注明） - [ ] skew 报表全部有数：clk 报表无 \"(Path is unconstrained)\"、slack (MET)、sd_busskew.csv 无全空行 - [ ] DC 和 PT 均无 violation 才能交付"
   },
   {
    "id": "14-交付落盘DataBase-目录与-update_latest",
    "level": 3,
    "title": "1.4 交付落盘：DataBase 目录与 update_latest",
    "text": "与指南站流程一致，1V11 的实际路径： ① 开通目录权限：DataBase 目录默认无写权限，联系 DataBase 管理员开通后 newgrp 提权： newgrp HK1V11_adm ② 交付目录（每项目一个 _to_APR 目录）： cd /XXW_PRJ01/HK1V11/DataBase/Digital/Release/Netlist/Prescan/HK1V11_digital_top_to_APR ③ 运行 update_latest 刷新 latest 指向。跑完后 latest/ 下应看到 HK1V11_digital_top_postcts.sdc 等完整交付清单，缺任何一样说明 release 流程没走完。 ④ 本地留档（1V11 特有）：每轮 run 结束打包 PACK_TAR_V.tar.gz 下载回本地，解压到 script/_syn_/（已 gitignore），与本工作区做 diff 后整包覆盖 SYNTHESIS/ 并 commit——保证工作区永远是\"服务器超集\"。"
   },
   {
    "id": "2-时序分析PrimeTime",
    "level": 2,
    "title": "2. 时序分析（PrimeTime）",
    "text": "> prePT / postPT 的运行配置（corner 矩阵、约束链、report 解读）与 postPT 方法论（MPW/skew/例外优先级）集中在 六、POSTPT 章，此处只列与 APR 交付强相关的纪律。 1V11 的 corner 矩阵（POSTPT 每轮全跑）：wc_cbest_125 / wc_cworst_125 / wc_typical_125 / lt_cbest_m40 / lt_cworst_m40 / lt_typical_m40 / ml_cbest_125 / tt_cbest_25 / tt_cworst_25 / tt_typical_25 共 10 个 corner。setup 看点：wc_cworst_125 / wc_cbest_125（本轮实测 wc_cworst 更紧，29 条；wc_cbest 受 SI 影响大）；hold 全 corner 同量级（~1500-1800 条，P0）。 交付纪律（保留备查）： - 交付 APR 前确认 unconstrained 清零（见 §1.3） - DC 和 PT 均无 violation 才能交付；已知 true-path 违例需逐条给出处置结论（APR 修线 / mc 豁免 / RTL 排期），不得留\"待分析\""
   },
   {
    "id": "3-流程依赖关系",
    "level": 2,
    "title": "3. 流程依赖关系",
    "text": "各步骤的并行与串行关系（1V11 实测口径）： - CKF、nLint、LEC、DC 原则上可并行；DC 需在 CKF / nLint 之后（版本一致性检查要求） - PREPT 与 LEC 可并行 - 时序约束迭代与 POSTPT 验证强耦合：改约束必须整链重跑，不能只跑 POSTPT 整体执行顺序：CKF + nLint → DC → LEC + PREPT → 逐个 report 确认无 error → signoff → 交付 APR（DATABASE + update_latest）→ APR → postPT。 flowchart TD CKF[\"CKF 连接检查\"] -->|\"需先通过\"| SYN[\"DC/Genus 综合\"] LINT[\"nLint 语法检查\"] -->|\"需先通过\"| SYN SYN --> LEC[\"LEC\"] SYN --> PRE[\"PREPT（pre-PT + write_sdc）\"] LEC --> RPT[\"逐个看 report：SEL=0 / unconstrained=0\"] PRE --> RPT RPT --> SO[\"signoff\"] SO --> DB[\"DATABASE + update_latest 交付 APR\"] DB --> APR[\"APR 布局布线\"] APR --> POST[\"POSTPT 10 corner 全跑\"] POST --> SUM[\"run_summary 总账对账\"]"
   },
   {
    "id": "4-交叉引用",
    "level": 2,
    "title": "4. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · APR SIGNOFF（通用流程与 2M23 经验） - 时序方法细节：六、POSTPT - 本轮实战排障：十、排障实录（约束链断裂 / write_sdc 静默失败 / 网表-RTL 名字错位三连）"
   }
  ]
 },
 {
  "page": "ch06-postpt.html",
  "pageTitle": "六、POSTPT：PrimeTime 时序分析方法论（1V11 实跑版）",
  "sections": [
   {
    "id": "1-prePT--postPT-在流程中的位置",
    "level": 2,
    "title": "1. prePT / postPT 在流程中的位置",
    "text": ""
   },
   {
    "id": "11-prePTDC-之后交付-APR-之前的第一次全量-STA",
    "level": 3,
    "title": "1.1 prePT：DC 之后、交付 APR 之前的第一次全量 STA",
    "text": "与 LEC 可并行（都只吃综合网表）。1V11 的 prePT 还承担一个特有职责：write_sdc 物化约束——ip_cons 里的 Tcl 条件在这里执行、产物 sdc_pr/HK1V11_digital_top.tcl 交给 APR 做 CTS。"
   },
   {
    "id": "12-postPTAPR-返回之后的-signoff-级时序验收",
    "level": 3,
    "title": "1.2 postPT：APR 返回之后的 signoff 级时序验收",
    "text": "cd sta/post/pt/ run_pt"
   },
   {
    "id": "13-prePT-vs-postPT-对比1V11-口径",
    "level": 3,
    "title": "1.3 prePT vs postPT 对比（1V11 口径）",
    "text": "| 维度 | prePT | postPT | |------|-------|--------| | 输入 | DC 网表 + clk_period.tcl + ip_cons | APR 网表 + spef + postcts.sdc | | 关键产物 | sdc_pr/、unconstrained_endpoints.rpt、coverage | 10 corner 全套 setup/hold/MPW/skew 报表 | | 工具 | M-2017.06-SP3-3（pt1706） | 同左 |"
   },
   {
    "id": "2-约束链本章最重要的一张表",
    "level": 2,
    "title": "2. 约束链（本章最重要的一张表）",
    "text": "pt_setup.tcl:284-290 只 source 三份约束： | # | 文件 | 作用 | |---|---|---| | 1 | common/tcl_dir/common/clk_period.tcl | 周期变量（MARGIN 机制；1V11 保持原始零修改） | | 2 | common/tcl_dir/common/kv_clkio_postpt.tcl | post 版 kv_* proc（无 ideal_network） | | 3 | ${SDC_PATH}/${SDC_NAME}_postcts.sdc | 设计约束本体（APR 发布） | ip_cons 不直达 POSTPT：ip_cons → pre-PT write_sdc → sdc_pr → APR → postcts.sdc → POSTPT。只改 ip_cons 直接重跑 POSTPT = 跳过前两级，postcts.sdc 还是旧的（ch10 案例 1）。 KEY: PREPT 的 read_cons.log 是约束生效的唯一裁判。每轮更新约束后必查三个数：SEL-004/005 警告数（应为 0）、新约束行是否出现在 SDC 清单里、unconstrained_endpoints 是否清零。"
   },
   {
    "id": "3-运行结构与-corner",
    "level": 2,
    "title": "3. 运行结构与 corner",
    "text": "- run_pt：RUN_ID=YYYYMMDD_N → history//{log,rpt,whole_session} → latest 软链（与指南站 §9.1 的 history/latest 改造一致）。 - 10 corner 全量跑（无 wcl / 无 bc）：wc_cworst_125 / wc_cbest_125 / wc_typical_125 / lt_cworst_m40 / lt_cbest_m40 / lt_typical_m40 / ml_cbest_125 / tt_cworst_25 / tt_cbest_25 / tt_typical_25。 - corner 定义与 PVT 含义、DUMP_SDF 互斥分支的坑（忘改回 0 → latest 指向只产 SDF 的空 run）→ 见指南站 §4~§5，1V11 机制相同。"
   },
   {
    "id": "4-1V11-约束体系终版",
    "level": 2,
    "title": "4. 1V11 约束体系（终版）",
    "text": ""
   },
   {
    "id": "41-无-case两档速率共存",
    "level": 3,
    "title": "4.1 无 case，两档速率共存",
    "text": "clk_period.tcl 原始设计即正确：RX_CLKP 3.81 管大部分 5G 路径 + DPLC_CLKP 6.35 管 DPLC（3G）路径，同一次 run 各查各的。无 case_analysis、无开关、无 if/else、无 false_path（演进全程：port 级 MPW → case 双开关 → 终版纯 per-clock，见 ch10 案例 10~12）。"
   },
   {
    "id": "42-活动约束清单18-行--G-系列--G13",
    "level": 3,
    "title": "4.2 活动约束清单（18 行 + G 系列 + G13）",
    "text": "| 块 | 内容 | 值 | |---|---|---| | clock-to-out | set_max_delay 14 ×4 口（CLKA/CLKB × L/R） | =2M23 原值 | | MPW 正常腿 | NORMAL_CLK / SD_CLK / SD_CLK_INV × SHORT/LONG 共 6 对象 | 2（pulse 3.81/5.715） | | MPW 数据/DPLC 腿 | DCLK_DATA / MUX / SD_CLK_DPLC / INV_DPLC × SHORT/LONG 共 8 对象 | 0.73（=1.905−1.175，与 3G 等余量） | | MPW DPLC_CLK 链 | DPLC_CLK_1P5_SHORT / DPLC_CLK_SHORT_DIV / DPLC_CLK | 0.73 | | G1~G8 / round5 / G9 / G11 | 配置位 mc 2/1（dc_shell / pt_shell 双分支） | — | | G10 | DPLC 静态配置位 set_max_delay 2×DPLC_CLKP=12.7 | 例外优先级解法（案例 8） | | G13 | DATA_POINT_LAT 扇出 mc 2/1（TEMPORARY，v4.2 打拍后删；待下次 DC run 清零验收，演进全档见 ch15） | 覆盖 24 条 worst −0.496 | KEY: MPW 值跟速率轴（2 vs 0.73），不跟编码轴（SHORT/LONG 同值）——SHORT 链低相 = T/3 = 1.905 与 LONG 的 T/2 数字恰好相同、来历不同。pulse = 半周期只对 50% 占空比成立（edges {1 3 4} 非对称链低相是 T/3）；MPW 查的是较短相。"
   },
   {
    "id": "43-俊杰口径分层设计",
    "level": 3,
    "title": "4.3 俊杰口径（分层设计）",
    "text": "\"中间的路径都是 setup/hold 去卡；只有输出的这几个 CLKA/CLKB 相关的用 MPW 去卡\"——两层互不干扰：MPW 查时钟引脚脉冲宽度（DRC），不改变 setup/hold 的 required/arrival；mc 终点是寄存器不是端口。全面 review 三方面（MPW 是否过度 / 联动修改 / skew 脚本）全部干净，详见 ch10 案例 13。"
   },
   {
    "id": "5-Skew-方法论1V11-实战",
    "level": 2,
    "title": "5. Skew 方法论（1V11 实战）",
    "text": ""
   },
   {
    "id": "51-探针三原则与--900-定案",
    "level": 3,
    "title": "5.1 探针三原则与 -900 定案",
    "text": "① 从 CLKGEN buffer/mux 输出脚（时钟分叉点）起量；② 数据从 DTCTL 真实数据寄存器起量；③ 不拿寄存器当时钟探针。 skew -900 的完整因果链：探针层级错 → 1 份空报表 + 3 份非法起点回退 → perl 0/1000 哨兵 → 假 margin 进签核表（ch10 案例 3/9）。"
   },
   {
    "id": "52-DPLC_CLK-生成时钟0918-修复",
    "level": 3,
    "title": "5.2 DPLC_CLK 生成时钟（0918 修复）",
    "text": "dplc skew 行全空的根因：SDC 引用了 0917V1 RTL 的 cell 名，但当前网表是 0916 版——pin 不存在 → create_generated_clock 静默失败 → write_sdc 不物化。修正为当前网表名（mux= MUX2X2/O、SHORT 腿反相器= u_gate_INV_DPLC_CLK_1P5_SHORT_INV、LONG 腿直连 PIX_CLK_LONG 无反相器）；0917V1 网表进来后换回新名。"
   },
   {
    "id": "53-skew-margin-规格待模拟确认",
    "level": 3,
    "title": "5.3 skew margin 规格（待模拟确认）",
    "text": "1V11 推导（用户口径）：数据/时钟边沿已对齐 → 挪到数据眼中心 = 移 T/6（normal）；DPLC 口时钟多一级 1.5 分频 → 换算为 T/4。 | 速率 | 周期 T | normal (T/6) | DPLC (T/4) | |---|---|---|---| | 5G | 3.810 | ±0.635 | — | | 4.5G | 4.233 | ±0.706 | — | | 4G | 4.762 | ±0.794 | — | | 3G/DPLC | 6.350 | — | ±1.588 | 对照：perl 脚本硬编码标签 1p [-2.5:+2.5]（比推导宽 ~4 倍）、dplc [-1:4]（不对称窗）。2M23 的 [-1:6] 出自其 §4.1 推导（15ns 周期 − 4 − 4 = 7ns 窗 → ±3.5，clock 带 +2.5 偏移 → [-1:+6]），是经验+结构值。1V11 的合格窗待模拟侧最终确认。"
   },
   {
    "id": "54-报告脚本参数",
    "level": 3,
    "title": "5.4 报告脚本参数",
    "text": "report_timing_skew_sd.tcl：时钟组 -max_path 2000 -nworst 1000 -slack_lesser_than 50（端口已有 max_delay 14，slack ≈ 8.7 新建、其余 >> 追加。-slack_lesser_than` 阈值按分析目的定，不是抄参数（指南站 §4.5 的迭代纪律全文适用）。"
   },
   {
    "id": "55-55-1029V0-实测现状2026-10-30-最新基线",
    "level": 3,
    "title": "5.5 5.5 1029V0 实测现状（2026-10-30 最新基线）",
    "text": "> skew 探针 P1 修复（dplc clk_b 补 CLKMUX2X2/ 叶层，见 ch21 审计后首个 run，10 corner 全量。全套 signoff 表图（2M23 体系+违例红显）在 ch09 §6。 - setup：11 违例格 / 4 域，worst −0.36838（gating @wc_cbest_125）； - hold：11 格 / 3 域，worst −0.04865（RX_CLK @lt_typical_m40）——即 rx0_00_min port→FF hold 族（phy 表 lt×3+ml 共 4 角负，≤50ps）； - skew：dplc clk_b 报告 224KB 污染 → 12KB 纯净时钟报告；margin_b 20/20 在窗（l 全正 0.26~0.85，r 最差 −0.038）；新发现 P11：sd_r_dplc_margin_b_max @wc_cworst = 4.25906 出上界 +4.1（超 0.159，待 PR/规格确认）；margin_a_min 两角红格 = P5 口径悬置延续； - trans：10 格 / 2 域，worst −0.99170（transition @wc_cworst）。"
   },
   {
    "id": "6-报告解读与实测现状",
    "level": 2,
    "title": "6. 报告解读与实测现状",
    "text": "- read_cons.log：SEL=0 才继续（唯一裁判） - rpt/summary/HK1V11_digital_top_cons.rpt：违例分组 - run_summary → summary/latest/report_setup.csv 等 merge 总表（行 = clock 组，列 = corner × {violation number, biggest violation}） - skew：report_sd_busskew.csv（警惕哨兵值与\"假得合理\"的回退值，ch10 案例 9） 1V11 实测（0918V0/V2 run）： | 指标 | 数值 | 说明 | |---|---|---| | MPW | 0 违例 | 终版约束首次验证通过 | | setup wc_cbest | 129 条 / worst −0.632 | RX_CLK 族 50 条已逐族判定（ch10 案例 14） | | setup wc_cworst | 29 / −0.255 | 签核主 corner | | hold | ~1742 / −5.078（全 corner 同量级） | 既有 P0，独立专项 | | skew clk 报表 | slack (MET) 8.729 = 14 − 5.271 | 全部受约束 | 1V11 实测（1008 代 V3 run，Oct 8 15:19，三笔约束修复后）： | 指标 | V1（10:51） | V3（15:19） | 说明 | |---|---|---|---| | setup（9 角） | 119 | 87 | A/D 簇 20 路 mc 清零；余 RX_CLK+gating（wc_cbest 49 / wc_cworst 5） | | hold（9 角） | 7563 | 242 | WCLK1_A_I2C 489/角→0 + async 178–306→0–4 + gating 61→0–3 | | hold worst | −2.32 | −0.2667 | wc_cworst · RX_CLK hold | 来源：HK1V11_postpt_1008_对比评估.md（V1）+ script/_syn_1008v3_评估报告.md（V3）"
   },
   {
    "id": "7-1V11-实测坑清单write_sdc--对象匹配三连",
    "level": 2,
    "title": "7. 1V11 实测坑清单（write_sdc / 对象匹配三连）",
    "text": "| 坑 | 症状 | 解法 | |---|---|---| | write_sdc 静默失败 | ip_cons 里有、sdc_pr 里没有、POSTPT 无此时钟/约束 | RTL 领先网表时（cell 名网表里不存在）create_generated_clock 直接消失；先对当前网表核对 pin 名 | | -to 模块通配 | UITE-216 \"not a valid endpoint\" → mc 静默失效 | 必须精确到寄存器 /D 引脚（G1~G8 模式），模块 /* 会罩住 DCLK/PIX_CLK/RSTN 等输入端口 | | SDC pin 名 vs 网表版本 | 同上 | SDC 的 pin 引用必须对当前网表验证（不是对最新 RTL） |"
   },
   {
    "id": "8-约束迭代闭环",
    "level": 2,
    "title": "8. 约束迭代闭环",
    "text": "flowchart LR A[\"违例定性(APR 修得掉?)\"] -->|\"修不掉\"| B[\"改 ip_cons(pt_shell 分支)\"] B --> C[\"PREPTwrite_sdc 物化\"] C --> D[\"查 read_cons.logSEL=0 / 新行在清单\"] D --> E[\"DATABASE + POSTPT10 corner\"] E --> F[\"run_summary 总表\"] F -->|\"清零且无误伤\"| G[\"✅ 收敛\"] F -->|\"仍有\"| A 每轮重跑后确认两件事：目标违例已清；没有误伤真实路径。例外约束叠加式维护（不删旧条目，cell 流水号变更使旧条目自然失效）。"
   },
   {
    "id": "9-时钟树与-balance读-setup-报表的背景知识",
    "level": 2,
    "title": "9. 时钟树与 balance（读 setup 报表的背景知识）",
    "text": "> 出处：0922 CDR_CRC_DET 525M what-if——报表里那条 13~20 级 CLKINVX2AL9 链引出的概念补课。550M 需求虽已 cut，概念常青。 时钟树从哪来：一个时钟要喂上千个触发器 CK，源到各触发器物理距离不同。布局后由 CTS（时钟树综合，1V11 用 Cadence CCOpt）插时钟缓冲/反相器组织成一棵树——报表里 ccopt_inst__ccl_inv_xxx / cfo_inv / cdb_inv 那串 CLKINVX 就是树本身。 Balance（平衡）= 两个指标： | 指标 | 定义 | 影响 | |---|---|---| | Skew（偏斜） | 同一时钟沿到达不同触发器 CK 的时间差 | setup：捕获树晚到 = 白送预算；hold：同沿检查纯由 skew 决定，与频率无关 | | Insertion Delay（插入延迟） | 时钟源到 CK 的绝对延迟 | 跨域检查窗口、亚稳态恢复窗都被它吃掉 | Balance 的实质：离源近的树枝多绕几级缓冲、离源远的少绕，让所有分支延迟互相抵平。 实例（0922 what-if 实测）：CDR_CRC_DET 路径发射 CK 树 2.60ns / 捕获 CK 树 3.06ns → 捕获晚 0.46 = setup 白送 0.46 预算；两侧各拖 13~20 级 CLKINVX，插入延迟 2.6/3.1ns ≈ 当前周期的 70~80%。 为什么换频率必须重新 balance（重新 CTS）： | 量 | 262M（3.81ns）下 | 525M（1.905ns）下 | |---|---|---| | 同样 0.46ns skew | 占周期 12%，可控 | 占周期 24%，setup/hold 双双被挤 | | 插入延迟 ~3ns | ~80% 周期 | 远超一个周期，跨域窗全部变形 | 树是在旧周期目标下优化的——周期减半后同样的绝对 skew 占比翻倍，所以\"改周期\"必然伴随\"重新 CTS\"，报表数字（如 −0.879）只是当前网表的答案。 三种时钟关系的处理分工（本项目实际机制）： | 关系 | 例子 | 处理 | |---|---|---| | 真异步（不同源） | OSC_CLK ↔ RX_CLK 系 | RTL 同步器（*_SYNC 两拍/DATA_SYNC_TIM 事件采样）+ 约束 false_path/异步组声明（新造的钟记得加进豁免清单，CDR_2X hold 假违例即此坑） | | 同源整数相关 | RX_CLK ↔ WCLK1_A ↔ DCLK_DATA ↔ 2× 派生 | 同步跨域，按半周期窗收敛；准静态数据才可用 mc2 | | 同域 | — | 普通单周期 | 真 path 跨时钟的修法优先级：RTL 打拍/流水线（结构性超差）→ mc（仅准静态数据合法）→ APR 修线/换驱动（<0.2ns 小差量）——APR 是最后一级，修不了结构性超差。 \"传快分慢\"：多速率共存的正确时钟架构 = 树直接跑最快速率、慢域本地 ÷N 分频——全设计共享一棵按最快速率 balance 的树，各域边沿天然对齐、零 CDC 器件需求；不要用本地倍频器（其抖动 STA 建不了模）。"
   },
   {
    "id": "10-交叉引用",
    "level": 2,
    "title": "10. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · POSTPT（uncertainty 纪律 / notimingcheck / SDF 全流程 / coverage 判读 / live PT 工作流） - 本章排障案例：十、排障实录 案例 1 / 2 / 3 / 5 / 8 / 9 / 13 / 14 - 交付纪律：五、APR SIGNOFF；签核判读：九、TO SIGNOFF"
   }
  ]
 },
 {
  "page": "ch07-memory-power.html",
  "pageTitle": "七、Memory 与功耗",
  "sections": [
   {
    "id": "1-Memory-与-memlist",
    "level": 2,
    "title": "1. Memory 与 memlist",
    "text": "1V11 的脚本入口（相对 SYNTHESIS/common/script/）： | 脚本 | 用途 | |---|---| | gen_memlist.pl | memory 列表生成（memlist 交付） | | mbist_gen.pl | MBIST 逻辑生成 | 关键检查点： - memlist 与网表中 memory 实例一致（换网表后核对一遍） - 有 memory 的项目需把 memory 库加进 common_db（MEM_EN / MEM_SNPS_EN / MEM_FARA_EN 开关，见 一、环境与配置 §2） memory compiler 生成 / lib-DB 整理 / mem_wrap 生成的完整步骤（word/bit/byte 填写、ring layer、gen_tcl.pl → cp_lib → merge、wrapper config 字段）见 指南站同章 §1——1V11 未使用 memory，届时直接复用该成熟流程。"
   },
   {
    "id": "2-功耗仿真PTPX",
    "level": 2,
    "title": "2. 功耗仿真（PTPX）",
    "text": "运行位置 SYNTHESIS/top/power/0.px_template/，入口 run_ptpx。配置要点（px_cfg.tcl）： | 字段 | 指向 | |---|---| | verilog_file | PR release 的网表路径 | | sdc_file | post-PT release 的 SDC（sdc_version 需为 2.0） | | spef_dir / ip0_inst / ip0_strip | PR release timing 目录与顶层实例 | | ip0_vcd | 后仿截取的 VCD（fsdb2vcd ... -bt -et -o），power_mode=time_based | 结果判读：看 *_power.rpt 的 Hierarchy 表顶层行的 Total Power（Int / Switch / Leak 为拆分项），配套 *_toggle_rate_detail.rpt 看 toggle rate。 前置依赖：VCD 生成前需在 post-PT 对应 corner 开 DUMP_SDF 生成 SDF、后仿 case 读 SDF——DUMP_SDF 的互斥分支坑（忘改回 0 → latest 指向空 run）见 六、POSTPT §3 与指南站 §5。"
   },
   {
    "id": "3-1V11-现状与回填计划",
    "level": 2,
    "title": "3. 1V11 现状与回填计划",
    "text": "- 1V11 的 PTPX 场景（lane 数 × 速率 × normal/dplc/drdod 模式矩阵）尚未定义，活动文件（VCD）尚未截取。 - 实测数据产生后，按指南站的呈现规格回填本章：六组模式 Total 功耗表（数据源 rep_dir_*/hier_pwr_detail.csv total 块）+ 功耗构成占比（寄存器 internal / 时钟网络 / 组合逻辑 / leakage）+ 造图脚本。 - 功耗横向对比（PowerPro RTL/Gate + PTPX，跨项目）的方法论与表格模板见指南站 memory-power §2.4 与 powerpro §3~§4。"
   },
   {
    "id": "4-交叉引用",
    "level": 2,
    "title": "4. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · Memory 与功耗仿真（memory compiler 全流程 / PTPX 实例与六组实测） - 功耗评估工具对比：八、PowerPro 功耗评估"
   }
  ]
 },
 {
  "page": "ch08-powerpro.html",
  "pageTitle": "八、PowerPro 功耗评估",
  "sections": [
   {
    "id": "1-功耗基础与评估工具",
    "level": 2,
    "title": "1. 功耗基础与评估工具",
    "text": ""
   },
   {
    "id": "11-功耗构成",
    "level": 3,
    "title": "1.1 功耗构成",
    "text": "- 静态功耗（leakage）：与工艺库、电压、温度相关；漏电关系 LVT > SVT > HVT，与温度成指数关系。 - 动态功耗：switching power（P = C·Vdd²·Fclock）+ internal power（P = tsc·Vdd·Ipeak·Fclock）。"
   },
   {
    "id": "12-评估工具对比",
    "level": 3,
    "title": "1.2 评估工具对比",
    "text": "| 工具 | 评估阶段 | 级别 | 读取文件 | 目标 | |------|----------|------|----------|------| | RedHawk | 设计后端 | whole chip（APR 同事） | post-netlist + 带 SDF 后仿 VCD | IR drop 影响，值偏大 | | PTPX | 设计后端 | whole chip（综合同事） | 同 RedHawk | whole-chip 功耗，与回片对比 | | PowerPro（RTL level） | IP RTL 阶段 | IP owner | RTL code、sdc、前仿波形 | 初步评估 + 低功耗优化 | | PowerPro（Gate level） | 设计后端 | 专人 | 同 PTPX | 与 RTL level 及回片对比 | 评估条件：1 个 idle mode + N 个 function mode；TT corner、typical 电压、85°C（lib 无 85 用 125）。 KEY: 务必确保实测功耗时的条件与评估功耗时的条件一致，否则对比无意义。"
   },
   {
    "id": "2-环境搭建与运行",
    "level": 2,
    "title": "2. 环境搭建与运行",
    "text": "PowerPro 已集成到 IP 综合环境，gensyn 自动创建 powerpro/ 目录（fsdb/、sdc/、WORK/、script/、run_power_opt）。1V11 的实例目录：SYNTHESIS/ip/syn_HK1V11_digital_top/powerpro/（WORK/、calypto/ 已在 package 中出现，证明环境可生成）。 搭建四步（详见 指南站同章 §2）： 1. RTL filelist：维护 syn_/filelist/ 下 .f 与 .sv.f 2. link 波形到 fsdb/，design.set 指定 FSDB_FILE / FSDB_HIER（可 fsdbextract 截取时间窗） 3. design.set 指定约束：CLOCK_MCP_CASE_SDC（IP 约束）+ CORNER（tt_typical_85） 4. 时钟约束与 gray box：sdc/.sdc 中 create_clock / create_generated_clock；不优化 module 用 set_gray_box –module ... 运行与 report 检查： source /eda/env/NEXT/powerpro2024.2.1.cshrc bsub -Ip run_power_opt python3 powerpro_script.py # 生成 report_info（逐项 check） python3 powerpro_chk.py report_info report_info2 show_analyzer report 检查三件事：powerpro.log 反标率 100%；sa.log 未反标信号清理；sa.log X 态信号清理。之后看 IP Efficiency（Memory Gating / CG Efficiency / Power Summary）与 Dashboard。"
   },
   {
    "id": "3-1V11-现状",
    "level": 2,
    "title": "3. 1V11 现状",
    "text": "| 项 | 状态 | |---|---| | 环境目录 | ✅ ip/syn_HK1V11_digital_top/powerpro/ 已生成（WORK/ calypto/ 实证） | | 前仿波形（fsdb） | ✅ Power_4kfps180.fsdb 已 link（tt_typ）| | RTL level 评估 | ✅ 已跑（t_8b1lane + 4K180，见 §4）| | Gate level 评估 | ⏳ 依赖 netlist + SDF + 后仿 VCD | > ⚠️ HK1V11 无 DRDOD 功能，6 组模式中的 drdod 不适用（表中 DRDOD 列填 -）；Normal 两 case + DPLC 一 case（1008 包）均已出。造图脚本化（gen_powerpro_hk11_image.py / gen_power_compare_hk11.py），不手改 PNG。 WARNING: PowerPro 读取的 RTL 必须是可综合代码，无法综合会 internal ERROR 退出——常见坑（VHDL 分读、build_design 出错、数组 dump、hier 功耗导出 Excel）的解法清单见指南站 §2.4。"
   },
   {
    "id": "4-实测结果RTL-levelfront-simno-corner",
    "level": 2,
    "title": "4. 实测结果（RTL level，front-sim，no corner）",
    "text": "> 口径：Initial Design（hier_pwr_detail.csv Top_Node total，优化前）；Area = 同代 DC 报告 Total cell area（1003 代 = dc/rep_dir_1003/HK1V11_digital_top.rpt 314706.88 µm²；0922 代 = dc/rep_dir_0922_1456 294906.50 µm²）；Clk Freq = RX_CLK × 20 / 1000（20bit = HK1V11 RX 数据通路位宽，LINK_LOGIC.v INDATA[19:0]，vs 2M23 doutx[17:0]=18bit）；不乘 1.05（那是 2M23 clk_period.tcl STA 时钟周期的 5% margin，非数据率↔时钟物理因子）。数据源为 1008 服务器包（script/_syn_1008v2/.../powerpro/rep_dir_{1lane,4k180,dplc}_1003/hier_pwr_detail.csv）。"
   },
   {
    "id": "41-功耗表",
    "level": 3,
    "title": "4.1 功耗表",
    "text": "| Case | Clk Freq | Process | Area | Lane | Normal (mW) | Run 代 | |------|----------|---------|------|------|-------------|--------| | t_8b1lane | 2.97G | 145 | 314707 | 1L | 16.30 | 1003 | | t_8b1lane | 4.46G | 145 | 314707 | 1L | 25.65 | 1015 | | 4K180 | 4.47G | 145 | 314707 | 1L | 29.47 | 1003 | | DPLC | 2.97G | 145 | 314707 | 1L | 16.30 | 1003 | > 1015 新增：t_8b1lane@4.46G = 25.65 mW（PACK_TAR_1015V3 rep_dir，1015-10/15 服务器跑，与 §4.5 的 1V22@4.46G 同日同流程——用于跨项目同频对比）。旧 1003 代（1008 包）保持备查。"
   },
   {
    "id": "42-跨项目对比HK1V11-vs-HV2M23--HV3310B1--HV1V21--HV1V22双组带-run-代",
    "level": 3,
    "title": "4.2 跨项目对比（HK1V11 vs HV2M23 / HV3310B1 / HV1V21 / HV1V22，双组带 run 代）",
    "text": "> 表格口径（2026-11-27 更新）：run 代不再以行名括号后缀标注，改为第二列独立「Run 代」列（有 run 代的行填 0922/1003/1015/1027/1117/1118/1127，无日期填 /）；行名与既有数值零改动，仅列拆分 + 追加新代。1118 代长编码（行名「HK1V11 长编码」，PACK_TAR_1118V0 rep_dir_1lane_{4g,3g}_420b_1118，Area = 310144，同设计 netlist 沿用 1117 代 DC 报告）：@3G = 26.23 mW（26225.24 µW）、@4G = 35.22 mW（35218.89 µW），数据保留备查；长短编码模块级对比见 §4.7。1127 代六行为当前高亮行（短编码紫 / 长编码青绿）：短编码（Area = 297037）3G 16.60 / 4G 22.23 / 4.46G 25.14 mW；长编码（Area = 297037）3G 24.39 / 4G 32.15 / 4.46G 36.66 mW；1117/1118 退为普通行。速率档统一按实际时钟标注，4.46G 档统一标 4.46G（不写 4.5G）。数据源：HV2M23/3310B1/1V21 = back_ppt（PowerPro LVT）；HV1V22 = Nexchip 145nm 实测（Normal=4G 不开 DPLC 15.8，DPLC=3G 开 14.8）；HV1V31 数据暂缺已移除。HK1V11 双组带 run 代：0922 = 21.08 / DPLC 21.36 / 4K180 37.9（Area 294907）；1003（1008 包 rep_dir_*_1003 Initial Design）= 16.30 / DPLC 16.30 / 4K180 29.47（Area 314707，1003 DC 报告）；1027 代（1V11 4G 24.42，Area=299276；1V22 3G 8.39、4G 17.00，Area=162475）；1117 代（1V11，Area=310144）三档：3G 18.47 / 4G 24.15 / 4.46G 27.04 mW（1015 / 1027 各代数据保留备查）；对比图上 1015 代琥珀、1027 代蓝，1127 代六行为紫（短编码）/青绿（长编码）高亮。2026-11-18 修正：原 4K180 峰值行（0922 代 37.9）右侧的琥珀色悬浮高亮徽章已删除——它落在 - 之后、DPLC 数值列之前的空白里，没有承托文字，判读时会被误看成高亮串到了下一列；该行的峰值三角保留，脉动动效自 2026-11-27 起移到 1127 代六行（短编码紫 / 长编码青绿辉光脉冲），1127 短/长编码两组各带行进扫光带。DPLC 列口径 = 该 run 开启 DPLC 时的功耗（mW），1117 代 3G 档 DPLC = 18.087 mW。 > ⚠️ HK1V11 功耗绝对值偏高主因速率更高（2.97G/4.47G vs 其他 1.8G/0.9G），非同速率对比，直接比 mW 会偏（HV1V22 为 4G/3G，对比注意口径）。HV1V22 的双边同流程 PowerPro 对账（同工具同库同 Initial 口径）见 §4.5。"
   },
   {
    "id": "43-4K180-lane--1L-判定从-case-配置",
    "level": 3,
    "title": "4.3 4K180 lane = 1L 判定（从 case 配置）",
    "text": "t_H3840_V16_FPS180_power/user_def.sv 与 t_8b1lane/user_def.sv 的 PORT_NUM=12 / PAIR_NUM=1 / TBK / HACT / VACT 全同，唯一差异 FPS 120→180；实测 RX_CLK 148.386×(180/120)=222.6≈223.364 MHz ✓ → 同 lane 架构（1-lane）。"
   },
   {
    "id": "44-功耗与场景的关系为什么-4K180-是-181-而不是-15完整版",
    "level": 3,
    "title": "4.4 功耗与场景的关系——为什么 4K180 是 1.81× 而不是 1.5×（完整版）",
    "text": "> 归因源文档：script/_syn_1008_powerpro_4k180_归因.md（HK1V11 库）；复算脚本说明见 §4.4.3。 对比 · 为什么 4K180 是 1.81× 而不是 1.5× t_8b1lane @2.97G → 4K180 @4.47G（同 1L · 同 RTL 1006 · Initial Design） 16.30 → 29.47 mW 实测总倍数 1.807 = 1.5053 频率 × 1.2008 活动率非纯频率比 频率因子 1.5053 RX_CLK 148.4→223.4 MHz（FPS 120→180） 活动率因子 1.2008 每周期数据翻转率 ↑~20% · 本对激励实测 锚点 ×1.500 clock_network 恰 = 频率比 · 口径可信 新激活硬件 0 同模块集合 · 无\"睡→醒\"硬件 29469.66 = 16303.43 × 1.5053（频率） × 1.2008（活动率） 增量 +13.17 mW 四桶构成（新激活桶 = 0，见上方 mini 卡）： 频率 8.01 mW（60.9%）活动率 4.94 mW（37.6%）固定 0.21 mW（1.6%） #### 4.4.1 为什么：完整论证链 第一步·总账分项（铁证表）——1008 包 rep_dir_{1lane,4k180}_1003/hier_pwr_detail.csv，Initial Design Top_Node，µW： | 分项 | 1lane (2.97G) | 4K180 (4.47G) | 倍数 | 判定 | |---|---:|---:|---:|---| | register | 11008.1 | 20217.5 | 1.837 | 超线性 | | combinational | 2329.99 | 4800.49 | 2.060 | 超线性最重 | | clock_network | 2965.34 | 4451.68 | 1.500 | 恰=频率比（锚点） | | leakage | 12.96 | 12.96 | 1.000 | 固定 | | total | 16303.43 | 29469.66 | 1.807 | | 读法：clock_network ×1.500 是锚点（时钟每周期 toggle 一次，证明口径可信）；超线性全部集中在数据通路，即每周期数据翻转更多。 第二步·分解式： 29469.66 = 16303.43 × 1.5053(频率) × 1.2008(每周期数据活动率) - 频率因子 1.5053：RX_CLK 148.386→223.364 MHz（FPS 120→180）。若每周期翻转不变，功耗应为 24.54 mW； - 活动率因子 1.2008：4K180 实测 29.47 mW，多出的部分是每周期数据翻转率上升 ~20%——本质是激励差异：4K180 是全分辨率真实视频流（3840×16 逐拍有效数据），t_8b1lane 是单 lane 测试图样（消隐/重复数据占比高）；数据通路的 internal+switching 随真实数据随机度上升，combinational（纯数据逻辑）增幅最大（×2.06）与此机理自洽； - lane 因子 = 1（排除）：两 case 同 1-lane、同 1006 RTL，模块集合完全一致、无\"睡→醒\"硬件（配置证据见 §4.3）。 第三步·逐模块 top 增量（全层级 diff，µW）： | 模块 | 1lane | 4K180 | Δ | 倍数 | |---|---:|---:|---:|---:| | SHORT_ENCODING_OUTPUT | 2815.9 | 5125.7 | +2309.8 | 1.82 | | SHORT_ENCODING_ALIGN | 2196.4 | 4273.9 | +2077.6 | 1.95 | | CENTER1.DTCTL | 3122.6 | 5417.0 | +2294.4 | 1.73 | | BUFFER_I | 1658.4 | 3534.9 | +1876.4 | 2.13 | | SHORT_ENCODING_DECODE | 1194.8 | 2318.7 | +1123.9 | 1.94 | | LC_CPUWR | 924.4 | 1759.8 | +835.4 | 1.90 | | U_DPLC_DATA_GEN | 897.3 | 1723.5 | +826.2 | 1.92 | | CHPI_SD_CTRL | 1442.3 | 2179.2 | +736.8 | 1.51 | | LONG_ENCODING_ALIGN | 224.2 | 636.9 | +412.7 | 2.84 ⚑ | | LC_CLK_RST_GEN.CLKGEN | 350.9 | 527.4 | +176.5 | 1.50（纯频率锚点） | 第四步·四桶分解（+13.166 mW 增量对账）： | level-1 模块 | ΔµW | 频率份额(×0.5053) | 活动率超额 | |---|---:|---:|---:| | LINK_LOGIC | +8412.8 | +5228.1 | +3184.7 | | CENTER1 | +2491.1 | +1769.6 | +721.4 | | BUFFER_I | +1876.4 | +838.0 | +1038.4 | | LC_CLK_RST_GEN | +176.5 | +177.9 | −1.4（纯频率） | | I2C_CTL（固定） | 0.0 | — | 16.2µW 两边不变 | | 未列明细余项 | +209.4 | — | —（报表层级深度截断） | | 合计 | +13166.2 | +8013.6 | +4943.2 | | 桶 | mW | 占比 | |---|---:|---:| | (a) 频率抬升（同模块 ~f 线性） | 8.01 | 60.9% | | (b) 新激活硬件 | 0 | 0% | | (c) 活动率差异（toggle/周期↑） | 4.94 | 37.6% | | (d) 固定（I2C/OSC/watchdog/leakage/余项） | 0.21 | 1.6% | Red flag：① LONG_ENCODING_ALIGN ×2.84——LONG 通路两 case 都近休眠（总功耗 0.58/1.17 mW，大头 OUTPUT 仅 1.50×线性），唯独 ALIGN 子块 2.84×，其位对齐状态机在 4K 帧率下对齐事件密度不成比例地高；绝对量小（+0.41 mW）不碍总账，若 LONG 模式成为主 case 建议单独复核激励；② BUFFER_I ×2.13 / CDR_CRC_DET ×2.19：均为纯数据翻转敏感块（输入 pad 缓冲/CRC），与活动率因子方向一致，非异常。 #### 4.4.2 怎么解决：对策四条（带可行性分档与优先级） | # | 对策 | 可行性分档 | 说明 | |---|---|---|---| | 1 | 对外口径注明\"活动率因子 1.2 为激励相关\" | 设计侧可做（零成本，立刻） | 引用 1.81× 时写明\"频率 1.5053 是物理量、活动率 1.2008 是本对激励实测值\"——被追问\"为何不是 1.5×\"时此句即答案 | | 2 | LONG_ENCODING_ALIGN ×2.84 复核 | 需服务器 run（fsdb/toggle 分析）+ designer 确认（激励意图） | 方法：report_module_toggle.csv 按 case 对比 ALIGN 子块对齐事件密度；LONG 成主 case 前完成 | | 3 | 频率-功耗曲线补 ~3.5G 中间点 | 需服务器 run（新一档前仿+powerpro，如 FPS150） | 现只有 2.97G/4.47G 两点；补一点若三点共线，则 1.2008 对同族激励稳定、外推可信 | | 4 | leakage 占比监控 | 设计侧可做（表格加列） | 当前 12.96µW（<0.1%）可忽略，换库/温度场景后会上升；每代 run 记一行 leakage/total，超 1% 触发复查（gen_powerpro_hk11_image.py 可加列） | 优先级：1 > 4 > 3 > 2。 #### 4.4.3 自行验证（复算脚本） script/_pp_diff.py（全层级 diff 表）与 _pp_bucket.py（level-1 四桶分解）python3 直跑无依赖，输出与 §4.4.1 各表逐行一致；数据源路径在脚本头部，换包改两行即可复用。"
   },
   {
    "id": "45-跨项目对比1V11-vs-1V22HV1V22同频-446G-模块级功耗",
    "level": 3,
    "title": "4.5 跨项目对比：1V11 vs 1V22（HV1V22）同频 4.46G 模块级功耗",
    "text": "> 数据源：1V11 = 1117 包实测（rep_dir_1lane_4g5_1117，11-17，Initial 27044 µW）；1V22 = 1lane@4.46G（1015V1 rep_1lane_4p5g_dir，Initial 18970 µW）。两侧同工具（PowerPro 2024.2_1）同库（ENEXCHIP M31HSSC900EL150）同 Initial 口径、同 4.46G 频率档。总差距 = 8074 µW（按 1V22 中心值 18970 µW 计）。 对比 · 1V11 vs 1V22 @4.46G 净差对账 1V11 vs 1V22（同工具 · 同库 · 同 Initial 口径 · 同频 4.46G） 27.04 vs 18.97 mW 净差 8074 µW×1.43 对账 = 4.01 纯新增 + 7.24 实现差 + 2.51 迁移 − 4.78 抵消 − 0.90 未分类 ≈ 8.07 ✓ 纯新增（1V22 无对应功能） +4.01 mW 面板SD时序族 3128 + 长编码 886 等价功能实现差 +7.24 mW 短编码 2173 + DTCTL 1580 + 其他 1053 + ANCTL 1043 + 配置 873 + 时钟 519 位置迁移 +2.51 mW BUFFER_I / K 码对齐沉入 1V22 rx_phy · 双边同计 1V22 独有抵消 −4.78 mW rx_phy EQ/LEQ 4196 + MON_DISP 588 1V22 未分类残差 −0.90 mW（BAR 口径 11 组和 18068 vs 中心 18970，缺口 902 µW）；DONUT 口径七片实测和 18069 + 残差片 901 = 中心 18970 µW（片和恒等中心，见 §4.5.1 图注） #### 4.5.1 功耗组成可视化 > 图注（A0-7）：1V22 环七片实测和 18069 + 未分类残差片 901 = 中心 18970 µW（片和恒等中心）；百分比分母 = 中心 18970 µW（不再用实测片之和 18069），逐片一位小数舍入后合计 99.9%~100.1% 属正常舍入。 #### 4.5.2 模块级功耗对比（按功能块对齐，组级口径） .pwr45 th:nth-child(2), .pwr45 td:nth-child(2) { width: 10%; } .pwr45 th:nth-child(4), .pwr45 td:nth-child(4) { width: 11%; min-width: 80px; } | 功能块（模块名） | 1V11 (µW) | 1V22 (µW) | 差 (µW) | 说明 | |---|---:|---:|---:|---| | 面板 SD 时序族（LINK_PANEL_CTRL） | 3127.70 | 内嵌 LC_CSPIF_L0（6389 内不可拆） | +3127.70 | 功能等价·融合（t16 裁决：TPD_CLIP/TPW_CLIP/TP_ACT_SET_OK 信号名逐字继承 + 半速率化 + 1V22 实装 ICG；1V11 特有 LD/FAKE/STB_IO 不可拆）；1117 报告为组级值 | | 面板特有子功能（SMT_CS+FREQ_JUDGE+LENB+AEQ+BCC） | —（含于上行，子块不可拆） | — | —（并入上行） | SMT_CS/FREQ_JUDGE 主体 1V22 无活跃功能（同源 SMT_CS.v 未例化；测频改静态寄存器，lock 打拍共有 CLKGEN_U0）；LENB 部分等价（TBK→tbk_flag 保留，判决改 LENB_MASK_NUM 分档）；AEQ 判决功能等价（rx_phy blank 窗）；BCC 协议删除 | | BUFFER_I（输入同步）| 2505.31 | —（在 rx_phy 内） | +2505.31 | 84f 三拍同步，0% 门控 | | 短编码解码（SHORT_ENCODING ↔ CSPIF_L0+CMD_ALIGN） | 10763.34 | 8590 | +2173.34 | 同功能：K 码 40b 滑窗 vs 9b 命令码 | | DTCTL 时序本体（组级，含 DPLC） | 4874.10 | 3294−981 = 2313 | +1580.10（整组） | 同功能：1V11 全速域双相 ICG vs 1V22 半速率 1P 域 + L1 静默；1117 报告无 DPLC 子块拆分 | | DPLC 数据生成（U_DPLC_DATA_GEN↔u_DPLC） | —（含于上行） | 981 | —（并入上行） | 算法内核同源（multiply 1-7 逐字继承）；1V11 独有：RGBW 4 通道 + Group 分组重排（占文件 47%）；1V22 独有：GRAY/XOR 编码 + MASK_Black + 域内时序级；末位复制 AVE_LAST 共有（1V11 在 DTCTL L509）——t19 裁决（script/_dplc_final.md） | | 长编码解码（LONG_ENCODING） | 885.54 | — | +885.54 | 1V11 独有（UHE 420b→413b + LFSR 解扰） | | 寄存器配置（CONFIG_CTRL ↔ CPUWR） | 1600.46 | 727 | +873.46 | 1V11 更宽（双 bank + 24 分区） | | ANCTL | 1260.73 | 218 | +1042.73 | | | 时钟生成 CLKGEN | 526.81 | 8 | +518.81 | 三协议 mux + 9 ICG vs 单协议 | | 其他小模块 | 1500.20 | 447 | +1053.20 | MONBLOCK/FAULT/IO/WD/RSTN/I2C 等未单列层级之和；1V11 为组级残差（1V22 侧原表 ~225 为估值，数据层 V22_BAR_UW.others = 447） | | 1V11 多出小计 | | | +13760.19 | | | rx_phy（EQ/LEQ 硬件）| — | 4196 | −4196 | 1V22 独有 | | MON_DISP（校准屏显）| — | 588 | −588 | 1V22 独有 | | I2C | —（含于「其他小模块」） | 4 | —（含于「其他小模块」） | 两侧均不单列 | | 1V22 多出小计 | | | −4784 | | | 1V22 未分类残差 | — | — | −902 | 1V22 11 组之和 18068 vs 中心 18970 µW 的缺口（11 组口径，= 902 µW；donut 七片口径见 §4.5.1 图注） | | 净差距 | 27044.19 | 18970 | = 8074.19 ✓ | 按 1V22 中心值 18970 µW 计（27044.19 − 18970）；1V22 列同为中心值（N-5 收口，不再有 18969 显示口径） | > 口径说明：原表把 1V11 独有拆到长编码 / SMT_CS / 测频 / BCC / 故障域 / CONFIG 等子块；1117 报告层级命名不同、1V22 侧无对应子块数据，故本表改为组级口径（子块级不可复现，宁可不写也不编）。可复核路径：script/_power1117/parse_hier.py + back_ppt/_power_data.py。 #### 4.5.3 结论 1V11 多出 13.76 mW，1V22 独有功能抵扣 4.78 mW，另有 1V22 侧 0.90 mW 未分类残差，净差 8.07 mW（×1.43）。 差距 Top 3：面板 SD 时序族（3.13）> BUFFER_I（2.51）> 短编码差（2.17）。其中（组级口径，可复核 script/_power1117/parse_hier.py + back_ppt/_power_data.py）： - 1V11 明确纯新增（1V22 活跃层级无对应功能）：面板 SD 时序族 3128 + 长编码 886 ≈ 4.01 mW - 共有/等价功能实现差：短编码 2173 + DTCTL 1580 + 其他 1053 + ANCTL 1043 + 配置 873 + 时钟 519 ≈ 7.24 mW——同功能但 1V11 独立模块 + 零细门控 + 全速域实现功耗更高（根因：双引擎并行 + 引擎内零细粒度 ICG + 集中时钟 mux + 全速域） - 位置迁移（BUFFER_I/K 码对齐在 1V22 沉入 rx_phy）：双边同计净差 +2.51 mW - 1V22 未分类残差：−0.90 mW（11 组和 18068 vs 中心 18970 µW，BAR 口径；donut 七片 + 残差片 901 闭合中心见 §4.5.1） > RTL 根因与优化建议详见 script/_1v11_vs_1v22_hdl_crossvalidate.md（三模型交叉验证权威版）；面板族逐子功能 1V22 对应物排查见 script/_panel_ctrl_final.md（t16 交叉验证最终版，K3 t14 × GLM t15）。关键优化着手点：CHPI_SD_CTRL L270/271 有 2 个被注释的 ICG 可直接启用（1V22 已在 LC_CSPIF_L0 实装同款）。 #### 4.5.4 Pattern: H1LINE @3G / @4.46G（1127 代） > 图注：1V11 vs 1V22 同 Pattern（H1LINE）同档位功耗对比，1127 代 Initial Design。@3G：1V22 8.69 mW / 1V11 11.78 mW，+3.09 mW（约 35.6%）；@4.46G：1V22 12.55 mW / 1V11 17.76 mW，+5.20 mW（约 41.4%）。两档位均无 DPLC/DRDOD 列；Area 参考：1V22 162475 / 1V11 297037（同 Pattern 下 1V11 面积约 1.83×，功耗差距小于面积差距，说明单位面积功耗 1V11 反而更低）。"
   },
   {
    "id": "46-跨项目对比1V11-vs-1V22HV1V22同频-3G-模块级功耗",
    "level": 3,
    "title": "4.6 跨项目对比：1V11 vs 1V22（HV1V22）同频 3G 模块级功耗",
    "text": "> 数据源：口径统一为 Initial Design（PowerPro 报告 Top_Node / top total 行）；1V11 = 11-17 交付的 1117 包（top total 18474.64 µW = 18.47 mW）；1V22 = 11-17 用户新交的 3G 报告（top total 8392.10 µW = 8.39 mW）。两侧同工具（PowerPro 2024.2_1）、同库（M31HSSC900EL150SL_125CSS1P62_cmax_ccs）、同 Initial 口径；档位归属按用户交付说明标注。总差距 = 10082.54 µW。 对比 · 1V11 vs 1V22 @3G 净差对账 1V11 vs 1V22（同工具 · 同库 · 同 Initial 口径 · 3G） 18.47 vs 8.39 mW 净差 10082.54 µW×2.20 对账 = 1V11 多出 10123.29 − 1V22 独有 40.76 = 10082.54 ✓ 1V11 多出（九类） +10.12 mW 短编码 2127 + 面板 SD 时序 2124 + 输入同步 1711 + DTCTL 1327 + ANCTL 721 + 配置 660 + 长编码 617 + 其他 485 + 时钟 352 1V22 独有 +0.04 mW rx_phy(EQ/LEQ) 38.07 + MON_DISP 2.69 残差闭合 两侧各 = total 1V11 其他 1037.10 / 1V22 其他 552.36；1V22 侧未单列的层级块份额落在「其他」，11 类逐项相加各自等于 top total #### 4.6.1 功耗组成可视化 #### 4.6.2 模块级功耗对比（按功能块对齐，按 1V11−1V22 降序） .pwr46 th:nth-child(1), .pwr46 td:nth-child(1) { width: 30%; } .pwr46 th:nth-child(2), .pwr46 td:nth-child(2) { width: 10%; } .pwr46 th:nth-child(3), .pwr46 td:nth-child(3) { width: 10%; } .pwr46 th:nth-child(4), .pwr46 td:nth-child(4) { width: 11%; min-width: 88px; } .pwr46 td.num, .pwr46 th.num { white-space: nowrap; } | 功能块（模块名） | 1V11 (µW) | 1V22 (µW) | 差 (µW) | 说明 | |---|---:|---:|---:|---| | 短编码解码（SHORT_ENCODING ↔ LC_CSPIF_L0 + CSPI_CMD_ALIGN） | 7346.01 | 5219.33 | +2126.68 | 1V22 侧 = LC_CSPIF_L0 3861.65 + CSPI_CMD_ALIGN 1357.68，面板 SD 时序核融合其中、不可单拆 | | 面板 SD 时序（CHPI_SD_CTRL ↔ 融合进 LC_CSPIF_L0） | 2123.67 | 0 | +2123.67 | 1V22 独立项为 0，已并入上一行；同功能不同实现形态 | | 输入同步（BUFFER_I ↔ 沉入 rx_phy） | 1711.31 | 0 | +1711.31 | 1V22 侧不单列，份额落进 rx_phy 层级 | | 显示时序（DTCTL ↔ TOTAL_DTCTL，含 DPLC） | 3321.65 | 1994.99 | +1326.66 | 同功能：两侧均含 DPLC 数据生成 | | ANCTL | 856.03 | 134.78 | +721.25 | 同名功能块 | | 寄存器配置（CONFIG_CTRL ↔ LC_CPUWR） | 1104.74 | 444.56 | +660.18 | 同功能，两侧配置通路宽度不同 | | 长编码（LONG_ENCODING） | 617.19 | 0 | +617.19 | 1V22 无该通路 | | 其他小模块 | 1037.10 | 552.36 | +484.74 | 两侧均为残差项（MONBLOCK/FAULT/IO/WD/RSTN 等未单列层级之和） | | 时钟生成（CLKGEN ↔ CLKGEN_U0） | 356.93 | 5.32 | +351.61 | 同功能，1V11 多协议 mux + 多级 ICG | | rx_phy（EQ/LEQ） | 0 | 38.07 | −38.07 | 1V11 无独立 rx_phy 层级 | | MON_DISP（校准屏显） | 0 | 2.69 | −2.69 | 1V11 无该功能 | | 1V11 多出小计 | | | +10123.29 | | | 1V22 独有小计 | | | −40.76 | | | 净差距 | 18474.64 | 8392.10 | = 10082.54 ✓ | | > 可比性边界：① 两侧均为 Initial Design 的 top total 与层级子树口径，11 类逐项相加各自等于 top total（1V11 18474.64 / 1V22 8392.10），差额可逐项对账；② 工具（PowerPro 2024.2_1）与库（M31HSSC900EL150SL_125CSS1P62_cmax_ccs）相同，口径一致；③ 两侧层级集合不完全相同——1V22 报告缺 LC_MONBLOCK 层级块，该份额落进「其他小模块」，故「其他」一行不可当作同功能对比；④ 模块级差额是两侧结构差异的投影，本节不对差额做机理归因，也不由档位标注反推时钟频率与周期数值；⑤ 两侧为不同设计规模，绝对值不跨规模解读。 #### 4.6.3 结论 1V11@3G 为 18.47 mW，1V22@3G 为 8.39 mW，1V11 高出 10082.54 µW（×2.20）。 差距几乎全部来自 1V11 的独立功能块与实现形态：面板 SD 时序 2124 + 短编码实现差 2127 + 输入同步 1711 + DTCTL 1327 + ANCTL 721 + 配置 660 + 长编码 617 + 其他 485 + 时钟 352 ≈ 10123.29 µW；1V22 侧独有的 rx_phy 38.07 + MON_DISP 2.69 仅 40.76 µW 抵扣。组成占比上，1V11 前三大项为短编码解码 39.8%、显示时序 18.0%、面板 SD 时序 11.5%；1V22 侧为 LC_CSPIF_L0（含融合的 SD 时序核）46.0%、TOTAL_DTCTL 23.8%、CSPI_CMD_ALIGN 16.2%。全部结论以两侧 top total 为锚，模块级明细供逐项复核。"
   },
   {
    "id": "47-长短编码模式对比1V11-长编码420bvs-短编码4G--3G-双档",
    "level": 3,
    "title": "4.7 长短编码模式对比：1V11 长编码（420b）vs 短编码（4G / 3G 双档）",
    "text": "> 口径：仅 1V11 自家长短编码模块——LC_CHPI_DECODE 层级下 LONG_ENCODING > 与 SHORT_ENCODING 的全子块（ALIGN / DECODE / DESCRAMBLE / ERROR_CTRL / OUTPUT）。 > 数据源（PowerPro hier_pwr_detail.csv，Initial Design top total 口径，Top = 各文件 L11 u_LOGIC_CENTER;total）： > * 长码 4G = PACK_TAR_1118V0/.../powerpro/rep_dir_1lane_4g_420b_1118/，Top 35218.89 µW > * 长码 3G = PACK_TAR_1118V0/.../powerpro/rep_dir_1lane_3g_420b_1118/，Top 26225.24 µW > * 短码 4G = rep_dir_1lane_4g_1117/，Top 24153.53 µW > * 短码 3G = rep_dir_1lane_3g_1117/，Top 18474.64 µW（csv 原值 18474.63x） > 解析入口 script/_power1117/parse_longcode.py（--json 落盘 longcode_{4g,3g}_data.json）。 #### 4.7.1 功耗矩阵（µW，csv ;total; 行原值两位） | 子块 | 短码@4G | 短码@3G | 长码@4G | 长码@3G | |---|---:|---:|---:|---:| | LONG_ENCODING（组级） | 790.50 | 617.19 | 18704.72 | 13913.32 | | ├ LONG_ENCODING_ALIGN | 319.85 | 259.73 | 6136.41 | 4609.82 | | ├ LONG_ENCODING_DECODE | 0.52 | 0.52 | 4668.24 | 3454.84 | | ├ LONG_ENCODING_DESCRAMBLE | 0.23 | 0.23 | 1046.55 | 775.38 | | ├ LONG_ENCODING_ERROR_CTRL | 0.16 | 0.16 | 381.86 | 282.53 | | └ LONG_ENCODING_OUTPUT | 469.74 | 356.55 | 6146.87 | 4548.89 | | SHORT_ENCODING（组级） | 9621.91 | 7346.01 | 1232.62 | 920.44 | | ├ SHORT_ENCODING_ALIGN | 2917.23 | 2220.49 | 282.99 | 211.77 | | ├ SHORT_ENCODING_DECODE | 1688.30 | 1287.89 | 0.44 | 0.44 | | ├ SHORT_ENCODING_ERROR_CTRL | 137.80 | 104.71 | 0.08 | 0.08 | | └ SHORT_ENCODING_OUTPUT | 4562.69 | 3493.37 | 949.11 | 708.15 | > 口径溯源：四个 csv 同布局，取 powerpro/rep_dir_1lane_{4g,3g}_{420b_1118,1117}/hier_pwr_detail.csv 的固定行位—— > ERROR_CTRL L20 / OUTPUT L29 / DESCRAMBLE L38 / DECODE L47 / ALIGN L56 / LONG 组级 L65 / SHORT 组级 L110； > 组级行 = 该子树 total（含子块），与子块行同 csv 不同 total 行，未做加减。 > 口径注（组级 ≠ 子块和）：组级 total 略大于子块之和，差额 = 组级共享时钟树 > （clock_network）分配，出现在该模式下活跃的组：长码报告 LONG 组（csv L65） > 4G 324.79 / 3G 241.86 µW；短码报告 SHORT 组（csv L1117 侧 L110）4G 315.89 / > 3G 239.55 µW；对方（静默）组差额仅 0.006–0.008 µW（数值按 csv 全精度重算， > 与评审 F5 所引 324.80/241.84/315.88/239.58 差 ≤0.03，以 csv 为准）。 > 读法：对角外的「小值列」即残留——长码模式下 SHORT 组 1232.62（4G）/920.44（3G）， > 短码模式下 LONG 组 790.50（4G）/617.19（3G）；DECODE/DESCRAMBLE/ERROR_CTRL 残留 > 均在 1 µW 量级以下（漏电水平）。 #### 4.7.2 可视化 > 双图口径与 §4.5.1/§4.6.1 一致（组级对齐、按差额降序、蓝图风），数据取自 4.7.1 矩阵； > 条形图第三系列参照统一为短码@4G（rep_dir_1lane_4g_1117，与 4.7.1 矩阵同源， > json 已补 short_ref_4g 全 11 子块）。如后续需保留 4.46G（rep_dir_1lane_4g5_1117） > 参照，须另列说明，默认不保留。 #### 4.7.3 未门控清单（残留模块 → 根因 → 方案 → 预期回收） 残留功耗（对方模式，按占比降序）：长码下 SHORT 组级 1232.62/920.44 µW（占自身满负荷 12.8%/12.5%，其中 OUTPUT 20.8%/20.3%、ALIGN 9.7%/9.5%）；短码下 LONG 组级 790.50/617.19 µW（4.2%/4.4%，OUTPUT 7.6%/7.8%、ALIGN 5.2%/5.6%）。 | # | 模块（残留档） | 残留 µW（csv 行号） | RTL 根因 | 方案 | 预期回收 | |---|---|---|---|---|---| | 1 | SHORT_ENCODING_OUTPUT（长码@4G/@3G） | 949.11 / 708.15（L83） | OUTPUT 内部共享 DCLK_DATA/DCLK_CONFIG 域，时钟经 CLKGEN mux 常开（SHORT_ENCODING_OUTPUT.v:240-283；LONG 侧同构 LONG_ENCODING_OUTPUT.v:443-461） | CG_CELLX4 模式级门控：按编码模式关断对方域时钟（参照既有工程注释 ICG 写法，见 4.7.4 勘误注） | 残留全额为上限：@4G ≤949.11、@3G ≤708.15 µW | | 2 | SHORT_ENCODING_ALIGN（长码@4G/@3G） | 282.99 / 211.77（L101） | DCLK 已被上游 ICG 关断，组合输入无使能掩蔽——残留来自输入引脚活动直接穿透组合网络翻转（SHORT_ENCODING_ALIGN.v:105-146；LONG_ENCODING_ALIGN.v:266-330） | ALIGN 输入掩蔽：对方模式下将输入钳到常量，消除组合翻转 | 残留全额为上限：@4G ≤282.99、@3G ≤211.77 µW | | 3 | SHORT_ENCODING_DECODE / ERROR_CTRL（长码模式） | 0.44 / 0.08（L92/L74） | 整链 ICG 已生效，仅剩漏电 | 无需动作 | —（已达标） | | 4 | LONG_ENCODING 各子块（短码模式） | 组级 790.50 / 617.19（L65） | 同 #1/#2 两类根因（OUTPUT 469.74 + ALIGN 319.85 为主）；另 LC_CHPI_DECODE.v:38 已有 SP（sleep/模式控制）但未下传到编码子块（:116-220 实例化区） | SP 下传 + 同 #1/#2 | 残留全额为上限：@4G ≤790.50、@3G ≤617.19 µW | > 判据：对方模式功耗 > 自身同档满负荷 10% 判「未门控候选」——过阈者仅 > SHORT_ENCODING_OUTPUT（20.8%/20.3%）；SHORT_ENCODING_ALIGN 9.5–9.7% 为边界项随 #1 一并处理。 > 两类根因归纳（t5 RTL 根因分析）：①OUTPUT 类 = 共享时钟域常开；②ALIGN 类 = 时钟已被上游 ICG 关断、但组合输入无使能掩蔽，引脚活动穿透组合网络。 > DECODE/DESCRAMBLE/ERROR_CTRL 残留只剩漏电，证明整链 ICG 在对方模式下生效。 > 方案合计理论回收上限：长码模式 1232.62 µW（SHORT 残留全额，t5 口径 ≈6.1%）、 > 短码模式 790.50 µW（LONG 残留全额，t5 口径 ≈7.4%）。 #### 4.7.4 解决建议（含优先级） > 本节为只读分析 + 改动草稿（2026-11-18 现场核对行号），未改任何 RTL。 > 「收益上限」= 4.7.3 的对方模式残留全额（理论值，非实测回收量）。 | 优先级 | 建议（可实施化） | 具体改动点（文件:行） | 收益上限 µW（4G/3G） | 变更级别 | 主要风险 | |---|---|---|---|---|---| | P1 | SP 下传：两个编码 wrapper 加 input SP，LC_CHPI_DECODE 实例补 .SP(SP) | SHORT_ENCODING.v:1-6 端口 + LC_CHPI_DECODE.v:116-119；LONG_ENCODING.v:1-10 端口 + :167-172 | 0（本身无收益，解锁 P2/P3） | L2（纯端口/连线） | 端口新增需核对 file_list（无新增文件）；SP 已在 LC_CHPI_DECODE.v:38，不跨层 | | P2 | CG_CELLX4 模式级门控 OUTPUT 侧共享时钟：在两个 wrapper 内对送 OUTPUT 的 DCLK_DATA/DCLK_CONFIG 插 ICG（SHORT ENA=SP，LONG ENA=N_SP） | SHORT_ENCODING.v:4-5,101-104；LONG_ENCODING.v:8-9,169-172 | 长码 ≤949.11 / 708.15；短码 ≤469.74 / 356.55 | L3（时钟路径结构变更） | ①ICG 成为该块 flop 时钟根，CTS/STA 需重跑；②SCAN_EN 沿既有惯例接 1'b0，DFT 需确认扫描可测性；③正确性依赖 SP 为静态 strap（4.7.4.2） | | P3 | ALIGN 输入掩蔽：只改实例端连接（不动 ALIGN 文件），送 ALIGN 的三条输入总线按模式钳位 | LC_CHPI_DECODE.v:122-124（SHORT）、:177-179（LONG） | 长码 ≤282.99 / 211.77；短码 ≤319.85 / 259.73 | L3（原估 L2 上调：落点在 G13 敏感 ALIGN 输入锥，活跃模式多一级 AND2） | ①活跃模式 ALIGN 输入锥 +1 级门延时，需复跑该路径时序；②掩蔽常量取 0 需确认不与 K 码比较常量冲突 [待确认] | | P4 | DECODE / DESCRAMBLE / ERROR_CTRL 无动作 | — | — | — | 残留为漏电水平，整链 ICG 已生效 | ##### 4.7.4.1 P2 落地：ICG 插入点与代码形态 事实链（为什么是「两个 wrapper 内」而不是 CLKGEN 内）：ASIC 分支里 CLKGEN.v:252-264 的两个 CLKMUX2X2（u_gate_MUX_DCLK_DATA/CONFIG）把 PIX_CLK_LONG 与 DCLK_DIV1P5_SHORT（CONFIG 同构）合成单一 DCLK_DATA/DCLK_CONFIG 网，再由 LC_CHPI_DECODE.v:118-119（SHORT）与 :173-174（LONG）同时接到两个编码块。非选中模式的 OUTPUT 因此仍被有效时钟打拍 —— 这就是残留根因；一条网无法按模式分别关断，必须在分支之后拆成两条按模式门控的时钟。 | 方案 | 改动面 | 文件数 | 结论 | |---|---|---|---| | A：CLKGEN 内新增 4 个 ICG + 4 个新时钟输出 | 需穿过 CLKGEN → LC_CLK_RST_GEN → LOGIC_CENTER → LINK_LOGIC → LC_CHPI_DECODE 四层端口 | ≥5 | 放弃：diff 过大且动顶层时钟端口 | | B：wrapper 内插 ICG（推荐） | 两个 wrapper 各 2 个 ICG + LC_CHPI_DECODE 两处 .SP(SP) | 3 | 采纳：端口不动，ICG 写法与 CLKGEN.v:100-111 的 u_gate_ICG_DCLK_SE/LE 同构 | 代码草稿（仅草稿，未落盘）： // ---- SHORT_ENCODING.v ---- module SHORT_ENCODING( input DCLK ,input DCLK_DATA ,input DCLK_CONFIG ,input SP // P1 新增：与 CLKGEN.v:4 / LC_CHPI_DECODE.v:38 同一静态 strap ... ); wire DCLK_DATA_SE, DCLK_CONFIG_SE; CG_CELLX4 u_gate_ICG_SE_DATA( // 长码模式（SP=0）关断短码 OUTPUT 数据时钟 .ENA (SP) ,.CLKIN (DCLK_DATA) ,.SCAN_EN (1'b0) ,.CG_CLK (DCLK_DATA_SE) ); CG_CELLX4 u_gate_ICG_SE_CONFIG( .ENA (SP) ,.CLKIN (DCLK_CONFIG) ,.SCAN_EN (1'b0) ,.CG_CLK (DCLK_CONFIG_SE) ); SHORT_ENCODING_OUTPUT SHORT_ENCODING_OUTPUT( .DCLK (DCLK) ,.DCLK_DATA (DCLK_DATA_SE) // 原 :103 .DCLK_DATA(DCLK_DATA) ,.DCLK_CONFIG (DCLK_CONFIG_SE) // 原 :104 .DCLK_CONFIG(DCLK_CONFIG) ... ); // ---- LONG_ENCODING.v（同构，ENA 取非）---- wire N_SP = ~SP; // 与 CLKGEN.v:68 同写法 CG_CELLX4 u_gate_ICG_LE_DATA( .ENA(N_SP), .CLKIN(DCLK_DATA), .SCAN_EN(1'b0), .CG_CLK(DCLK_DATA_LE) ); CG_CELLX4 u_gate_ICG_LE_CONFIG( .ENA(N_SP), .CLKIN(DCLK_CONFIG), .SCAN_EN(1'b0), .CG_CLK(DCLK_CONFIG_LE) ); // LONG_ENCODING_OUTPUT 实例（:169-172）改接 DCLK_DATA_LE / DCLK_CONFIG_LE // ---- LC_CHPI_DECODE.v（两处实例补 SP）---- SHORT_ENCODING SHORT_ENCODING( ... ,.SP(SP) ); // :116 块内 LONG_ENCODING LONG_ENCODING ( ... ,.SP(SP) ); // :167 块内 正确性论证（反馈环不会断）：三条模式相关反馈都只在本模式内被消费，冻结非选中侧不会自锁。 ① SHORT_ENCODING_PHASE_DATA → CLKGEN.v:69-70 生成 DCLK_DIV1P5_SHORT_pre（1P5/DPLC 两相 pre），CLKGEN.v:252-256 mux（.S=SP）选为 DCLK_DATA；短码模式下 SHORT 侧 ENA=SP=1 导通，环闭合。 ② PIX_CLK_EN_LONG/CONFIG_CLK_EN_LONG → CLKGEN.v:238-245 的 ICG，仅 SP=0（长码）经 mux 被选中；长码模式下 LONG 侧 ENA=N_SP=1 导通。 ③ 两 wrapper 输出在 LC_CHPI_DECODE.v:227-243 由 SP mux 二选一，SP 静态 ⇒ 同时只有一侧在动。 DFT 注意：现存 15 处 CG_CELLX4 实例（CLKGEN.v/DTCTL.v/PAT_DET.v 等）全部 .SCAN_EN(1'b0)，本方案沿用；但新增 ICG 使非选中模式 flop 在扫描态仍无时钟，需 DFT 侧确认是否接全局 scan enable（该层当前无此信号，故接 0 并标注待 DFT 评审）。 ##### 4.7.4.2 SP 扇出与打拍评估 - SP 现状：芯片输入脚静态 strap——ASIC 侧 SP_I 是 TOP/HK1V11_digital_top.v:561 顶层输入端口（BUFFER_I.v:140 缓冲为 SP_buf 分发）；TOP/HK1V11.v:412 只是 wire 声明、:51 是 kiwi 注释，唯一 assign 在 :876 ifdef VU440_FPGA 内（FPGA-only）；CLKGEN.v:209 明确注释「SP is a static protocol selection during normal operation」。当前扇出：LC_CHPI_DECODE 内 19 处（:108-109 2 处 + :227-243 17 处）、CLKGEN 内 8 处，另分发至 CHPI_SD_CTRL/LC_CHPIF_L0/LC_CLK_RST_GEN/LC_MONBLOCK/LENB_CTRL/LINK_IO_CTRL/LINK_PANEL_CTRL` 等 14 个以上子模块。 - 新增负载：4 个 ICG ENA + 120 个掩蔽 AND 输入（20 bit × 6 总线），相对既有扇出 <1%；层次边界由综合/CTS 插 buffer。不需要为 SP 打拍。 - G13 重定时敏感区：本方案不新增寄存器、不打拍，不触发 AGENTS §3.1 的「重定时消费者审计」；G13 两处敏感区（SHORT_ENCODING_ALIGN.v 的 _TYP*_M 掩蔽比较器组、SHORT_ENCODING_DECODE.v:78-101 的 KEY_CODE_C[0..23] 钥旋转）本次 0 改动。 - 前提条件（须确认为真）：若 SP 存在运行中改写路径，裸 ICG 的 ENA 可能在时钟高电平期变化而截断脉冲，此时应改用 2FF 同步门控（HDL/clk_rst/cell/kv_sync_clkgated.v：2FF + kv_gclk，端口 in_clk/clk_en/test_en/out_clk）。本设计 SP 为封装 strap，按静态处理，故沿用 CG_CELLX4。 ##### 4.7.4.3 P3 落地：ALIGN 输入掩蔽方案对比 关键事实（决定最优插入点）：I_INDATA/I_INDATA_D1/I_INDATA_D2 在 SHORT_ENCODING.v 内只送 SHORT_ENCODING_ALIGN（:59-61，全文件无其他消费者），LONG_ENCODING.v:92-94 同构；SHORT_ENCODING_DECODE/SHORT_ENCODING_OUTPUT 均无该端口。⇒ 在实例端钳位与在 ALIGN 内部钳位逻辑等价，但实例端方案完全不触碰 G13 敏感文件，也不给 DECODE/OUTPUT 活跃路径加延时。 | 方案 | 改动 | 文件·行数 | 触碰 G13 文件 | 活跃模式附加延时 | 结论 | |---|---|---|---|---|---| | M1：LC_CHPI_DECODE 实例端掩蔽（推荐） | 两处实例的 .I_INDATA* 换成掩蔽后网 | 1 文件 · ≈8 行 | 否 | +1 级 AND2（仅 ALIGN 锥） | 采纳 | | M2：wrapper 内掩蔽（新增 3 条 masked wire 再送 ALIGN） | 两个 wrapper 各 3 条 assign | 2 文件 · ≈8 行 | 否 | 同 M1 | 备选（等价，文件更多） | | M3：ALIGN 内部在三级比较器组前掩蔽 | 改 _TYP*_M 掩蔽 bank 上游 | 2 文件 · 多处 | 是（G13 v3 反重触发几何 SHORT_ENCODING_ALIGN.v:105-146,196-237） | 同 M1，风险面最大 | 否决 | 代码草稿（M1，仅草稿）： // ---- LC_CHPI_DECODE.v ---- wire [19:0] I_INDATA_SE = {20{ SP }} & I_INDATA; // 长码模式（SP=0）钳零 wire [19:0] I_INDATA_D1_SE = {20{ SP }} & I_INDATA_D1; wire [19:0] I_INDATA_D2_SE = {20{ SP }} & I_INDATA_D2; wire [19:0] I_INDATA_LE = {20{~SP }} & I_INDATA; // 短码模式（SP=1）钳零 wire [19:0] I_INDATA_D1_LE = {20{~SP }} & I_INDATA_D1; wire [19:0] I_INDATA_D2_LE = {20{~SP }} & I_INDATA_D2; SHORT_ENCODING SHORT_ENCODING( ... ,.I_INDATA (I_INDATA_SE) // 原 :122 .I_INDATA(I_INDATA) ,.I_INDATA_D1 (I_INDATA_D1_SE) // 原 :123 ,.I_INDATA_D2 (I_INDATA_D2_SE) // 原 :124 ); LONG_ENCODING LONG_ENCODING( ... ,.I_INDATA (I_INDATA_LE) // 原 :173 ,.I_INDATA_D1 (I_INDATA_D1_LE) // 原 :174 ,.I_INDATA_D2 (I_INDATA_D2_LE) // 原 :175 ); 为什么掩蔽有效且不与 P2 重复：ALIGN 残留是组合逻辑裸翻（输入总线自身在翻转，与时钟无关；DCLK_SE 早已被 CLKGEN.v:100-111 的 ASIC 分支 ICG（u_gate_ICG_DCLK_SE/LE）门控（:91-92 的 assign DCLK_SE=DCLK&SP 属 FPGA else 分支）），P2 关时钟对它无效；掩蔽把输入钳成常量、比较器树静态，才是它唯一的消除手段。 掩蔽常量取 0 的确认项 [待确认]：需核对 _TYP*_M 比较常量是否含全 0 图样；即使命中，非选中侧 K*_FIND/DATA_ALIGN/DATA_POINT_LAT 也只被 :227-243 模式 mux 丢弃，且该侧时钟已被 P2 关断，不改变有效状态机 —— 但按 G13 双事故教训，须以最小对拍 TB 实测事件序列，不接受静态推演结论。 G13 探针不受影响：script/gates/probes.json 的 _TYP1_M>0（SHORT ALIGN）与 DATA_POINT_LAT_D>0（SHORT DECODE）两文件均不改，overlay_check.py post 可自证未被旧版覆盖。 ##### 4.7.4.4 实施顺序与闸门 - 变更包：P1 单独落（SHORT_ENCODING.v/LONG_ENCODING.v/LC_CHPI_DECODE.v 三文件纯端口连线，L2）；P2+P3 合并为一个 L3 变更包（同三文件，时钟结构 + ALIGN 输入锥变更，建议一次过最小对拍 TB，避免两轮 L3 证据）。 - 闸门：python script/gates/preflight.py --level L3 --files ；需具备 rtl-code-review（critical==0 && high≤1）、最小对拍 TB 证据、rtl-signal-trace Workflow C 三份机器输入。 - TB 观测点：SP=0/1 两态下 K1..K4_FIND、KCODE_TOG、DATA_ALIGN、DATA_POINT_LAT、PIX_DATA、CONFIG_DATA 事件序列（新旧 RTL 差分），并确认非选中侧 SHORT_ENCODING_PHASE_DATA 冻结后短码模式仍能正常相位生成。 - 明确不做：不改 SHORT_ENCODING_ALIGN.v / SHORT_ENCODING_DECODE.v（G13 敏感）、不改 CLKGEN 端口、不新增寄存器、不为 SP 打拍。 > 勘误注：工程内旧注释引用的 ICG（CG_CELL）实例位置行号已移位——现行 > HDL/HK1V11_digital_top/seperated_code/CHPI_SD_CTRL.v:323-324 为注释态 CG_CELL 写法参照 > （旧文档 270/271 行号作废）；本节 RTL 行号均为 2026-11-18 现场核对值。 #### 4.7.5 结论 长码@4G Top 35218.89 µW vs 短码@4G Top 24153.53 µW，长码高 11065.36 µW（×1.46）。逐块对账（同 csv total 行差值）： | 对账项 | Δ（长码@4G − 短码@4G）µW | |---|---:| | LONG_ENCODING（组级，L65） | +17914.22 | | SHORT_ENCODING（组级，L110） | −8389.29 | | LC_CHPI_DECODE 两组之外（Top 差 − 两组差） | +1540.43 | | 合计 = Top 差（L11） | +11065.36 ✓ | 长码@3G Top 26225.24 µW vs 短码@3G Top 18474.64 µW，高 7750.60 µW（×1.42）： LONG_ENCODING +13296.13，SHORT_ENCODING −6425.57，两组之外 +880.04，合计 ✓。 （3G 组外精确值 = 26225.24 − 18474.635…，两位呈现为 880.04；早稿 880.05 系舍入误差，F9 已修。） （口径一致化 F10：短码 3G Top 统一写 18474.64（csv 原值 18474.63x 四舍五入）；§4.6 正文原 18474.63/18474.635 同数异写已于集成时统一为 18474.64。） **「两组之外」模块级归属闭环（2026-11-18 补，全层级 diff；四个 csv 行号布局完全相同： Top=L11、LC_CHPI_DECODE=L119、SMT_CS=L173、LINK_PANEL_CTRL=L182、CHPI_SD_CTRL=L191、 LINK_CONFIG_CTRL=L245、LINK_LOGIC=L290、DTCTL=L326、ANCTL=L344、CENTER1=L353、 LC_CLK_RST_GEN=L371、BUFFER_I=L380）——4G 组外 +1540.43 µW：** | 组外模块（行号） | Δ@4G µW | Δ@3G µW | 机理判读（推断，待确认） | |---|---:|---:|---| | BUFFER_I（L380） | +1260.04 | +896.58 | 输入缓冲侧：长码真实 payload 数据率/翻转率高于短码测试图样 | | CENTER1（L353，其中 DTCTL L326 / ANCTL L344） | +1156.51（DTCTL +1133.84、ANCTL +22.65） | +748.51（+745.75 / +2.75） | DTCTL 显示时序数据通路随解码后数据活动率上升；ANCTL 基本不变 | | LINK_PANEL_CTRL（L182，其中 SMT_CS L173 +147.72 / CHPI_SD_CTRL L191 +67.91） | +229.63 | +126.03（+90.47 / +29.43） | 面板 SD 时序与 SMT 采样随输出负荷增加 | | LINK_FAULT_CTRL（L281）/ LINK_IO_CTRL（L200） | +34.35 / +25.56 | +22.66 / +16.07 | 随数据活动小幅上升 | | LINK_CONFIG_CTRL（L245） | −1193.64 | −929.45 | 长码 run 下配置通路安静得多（配置写活动差），为主要负项 | | LC_CLK_RST_GEN（L371） | −103.74 | −83.39 | 时钟生成侧净降 [待确认：与 CONFIG 项关联] | | 各级裸单元（CHPI 两组外 +40.31 / LINK_LOGIC +66.80 / u_LOGIC_CENTER +24.61） | +131.72 | +83.03 | 层级直属单元随邻接数据活动上升 | | 合计 = Top 差 − 两组差 | +1540.43 ✓ | +880.04 ✓ | 逐模块全精度闭环，Σ分项=组外总额（脚本核对） | > 组外主结构：BUFFER_I + CENTER1（DTCTL 为主）+ PANEL 三项正贡献 ≈ +2646（4G）， > 被 LINK_CONFIG_CTRL −1194 部分抵消，净 +1540.43。机理判读为活动率差推断 > （长码真实 payload vs 短码测试图样），未经波形核对处标 [待确认]。 要点：① 主因是长编码引擎本体——同为满负荷时 LONG 组 18704.72 vs SHORT 组 9621.91 µW（4G，1.95×），DECODE（0.52→4668.24 µW）为最大激活项，ALIGN/OUTPUT 次之；② 未门控残留只占次要地位：长码@4G SHORT 残留 1232.62 µW ≈ Top 差的 11%；③ 短码模式下 LONG 残留 4.2–4.4%，门控状态相对更好；④ 修复路径按 P1→P4（SP 下传 → OUTPUT 门控 → ALIGN 掩蔽），理论回收上限长码 1232.62 / 短码 790.50 µW；⑤ 「两组之外」+1540.43（4G）/+880.04（3G）µW 已闭环到模块级（BUFFER_I +1260.04 / CENTER1·DTCTL +1133.84 / LINK_CONFIG_CTRL −1193.64 等，见上表）。全部结论以两侧 top total 为锚，子块明细供逐项复核。 #### 4.7.6 1127 代 长短编码 × 测试图案（18 行全档） > 图注：1127 代 Initial Design（Run 代统一标 1127）长短编码 × 测试图案全档对比，18 行 = 短编码 9 + 长编码 9（行名 HK1V11 × 四种 pattern，长/短编码走「编码」列；Area = 297037 全表一致；4G 档只有 NORMAL）。NORMAL = 原测试模式（图末脚注）。配色按编码 × 速率四色：短编码 3G 深青 / 短编码 4G·4.46G 蓝 / 长编码 3G 青绿 / 长编码 4G·4.46G 紫。读数：① 同编码同档下 NORMAL（原测试模式）比三个测试图案高 31.6%～51.4%——对 WHITE +31.6%～+37.5%、对 BLACK +36.7%～+51.4%、对 H1LINE +32.6%～+41.6%，原测试模式翻转率明显更高，三个测试图案中以 BLACK 最低；② 代际（NORMAL 口径）1117/1118 → 1127 整体降约 7%～10%：短编码 3G/4G/4.46G 各降 10.1% / 8.0% / 7.0%（18.47→16.60、24.15→22.23、27.04→25.14 mW），长编码 3G/4G 各降 7.0% / 8.7%（26.23→24.39、35.22→32.15 mW）。"
   },
   {
    "id": "5-交叉引用",
    "level": 2,
    "title": "5. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · PowerPro 功耗评估（培训课件全记录 / HV2M23 六组实测 / 常见问题 9 条） - PTPX 侧：七、Memory 与功耗"
   }
  ]
 },
 {
  "page": "ch09-to-signoff.html",
  "pageTitle": "九、TO SIGNOFF",
  "sections": [
   {
    "id": "1-最终确认流程",
    "level": 2,
    "title": "1. 最终确认流程",
    "text": "flowchart LR A[\"APR 修改全部完成(修调 / ECO)\"] --> B[\"重跑 postPT10 个 corner\"] B --> C[\"run_summary\"] C --> D[\"逐个看 merge csv\"] D --> E{\"全部 ready?\"} E -->|\"是\"| F[\"✅ TO SIGNOFF进入最终签核\"] E -->|\"否\"| G[\"回到约束迭代闭环或继续修调\"] 与指南站的差异：2M23 按模式拆 latest_1p / latest_2p 两套报告；1V11 无 case、单套 latest（两档速率共存于同一次 run，见 六、POSTPT §4.1）。"
   },
   {
    "id": "2-merge-csv-各看什么1V11-的-summarylatest",
    "level": 2,
    "title": "2. merge csv 各看什么（1V11 的 summary/latest/）",
    "text": "| 文件 | 看什么 | ready 标准 | |------|--------|-----------| | report_setup.csv | 每 clock 组 × 每 corner violation number / biggest violation | 全 0，或仅剩已逐条定性并给出处置结论的项 | | report_hold.csv | hold（min）路径 | 同上 | | report_sd_busskew.csv | SD skew margin | margin 落在规格窗（⚠️ 1V11 合格窗待模拟确认，警惕哨兵值） | | report_phy_busskew.csv | PHY bus skew | 各组在规格内 | | HK1V11_digital_top_cons.rpt / unconstrained_endpoints.rpt | 违例分组 / 未约束终点 | unconstrained 清零 | 残留违例必须逐条能说清来历：已豁免的要能对上 ip_cons 里的 mc / max_delay 条目，说不清的不能放行。"
   },
   {
    "id": "3-1V11-当前基线与违例分级判读",
    "level": 2,
    "title": "3. 1V11 当前基线与违例分级判读",
    "text": "1118V1 run（2026-11-18 重跑，PT 代 20261118_0；违例处置追踪见 ch14 §5）： | 指标 | wc_cworst_125 | wc_cbest_125 | wc_typical_125 | |---|---|---|---| | setup | 10 / −0.087954 | 10 / −0.067471 | 10 / −0.059758 | | hold | 0 违例 | 0 违例 | 0 违例 | hold 全 10 角零违例，全表全局最小 +0.001875 @lt_cbest_m40（余量薄，见 §6.1）。0918V2 历史基线（setup 29/129/39 · hold 1752/1742/1750，worst −5.141）等更早代际数字已折叠进整页快照归档：ch09-to-signoff_1104v2.html。 违例分级判读（三类，处置不同）： 1. 真时序违例：同域单周期数据路径 → 交 APR 修线或设计打拍。实例：RX_CLK 组 50 条逐族判定（ch10 案例 14）——A1 族 24 条（已由 G13 打一拍解决）、B 族 16 条 negedge 半周期（设计评审可改 posedge）、A2 族 6 条（G13 侧已解决）、A3/A0 轻微随 APR。 2. 准静态配置跨域：R_REG*_L_* / R_REG*_F_reg* 配置写 → mc / 更具体的 max_delay 已收敛（G 系列 + G10，ch10 案例 2/8）。 3. 报告假值：哨兵值 / 探针失配 / 非法起点回退（ch10 案例 3/9）→ 修脚本，不是修时序。 KEY: 0918V2 时代的 hold 大亏空 P0（~1742 条/corner、worst −5.078，曾是每轮 run 逐条相同的零回归基线）已随多轮约束迭代收敛——1104V2 剩 22 条，1118V1 全角清零；当前 hold 侧关注点转为「零违例但余量薄」（全局最小 +0.001875 @lt_cbest_m40），签核说明须注明。"
   },
   {
    "id": "4-IO-buf-type-确认",
    "level": 2,
    "title": "4. IO buf type 确认",
    "text": "5 个 csv 全部 ready 之后，还要确认 IO 末级 buffer type 是否符合预期——APR 修调 / ECO 后末级 buf 可能被换型，时序过不代表 buf 用对。 1V11 脚本（SYNTHESIS/top/sta/post/common/）：report_input_last_buf.tcl / report_output_last_buf.tcl。判读方法（含 NO_LOAD_CELL / NO_DRIVER_CELL 例外端口的成因分析）见 指南站同章 §3——2M23 的实例教训（set_case_analysis 固化导致扇出被吸收）在 1V11 无 case 的设计下预期不出现，但判读方法相同。"
   },
   {
    "id": "5-交付前的最后清单",
    "level": 2,
    "title": "5. 交付前的最后清单",
    "text": "- [ ] 10 corner 全跑、run_summary 总表无新冒违例 - [ ] setup：仅剩已定性项（真路径交 APR/设计、mc 豁免对得上 ip_cons 条目） - [ ] hold：零违例或仅剩已定性项（余量薄处已注明） - [ ] skew：margin 全部有数且在确认后的规格窗内（dplc 行已出数） - [ ] unconstrained 清零、SEL=0 - [ ] IO buf type 核对完成"
   },
   {
    "id": "6-1118V1-全量-signoff-报表2026-11-18-表图--PT-代-20261118_0--canonical-记录版",
    "level": 2,
    "title": "6. 1118V1 全量 signoff 报表（2026-11-18 表图 · PT 代 20261118_0 · canonical 记录版）",
    "text": "> 五张表逐项沿用 2M23 signoff 表图体系（结构/配色/动画照抄 synthesis-integration-flow-guide），唯一改动：违例红显（负 slack / 出窗 → 红 #7f1d1d）。零手工录入：生成脚本归档于 images/tools/（gen_signoff_1118v1.py，模板谱系 = gen_signoff_1104v2.py，仅改数据源/标题代际/输出路径/换版自动归档/hold 副标题五处），直读本地库 SYNTHESIS/top/sta/post/pt/summary/latest csv（PACK_TAR_1118V1 overlay 后，PT 代 20261118_0，HK1V11 commit 82db2cfea），XML / 无 script / 转录逐值 / 成对完整 / 幂等校验每次生成自动跑。本版为网站记录的 canonical signoff 图（1104V2 → 1118V1 换正于 2026-11-18，前代套图与整页快照见 §6.5「图版归档」）。 > > 口径注意（R1）：lt_cbest_m40 / tt_typical_25 / wc_cbest_125 三颗包内未带 latest/rpt/，本章数字与图仅 summary csv 口径，不声称 rpt 明细支撑；§6.3 换算的「input port 即头名」行语义沿用 1104V2 代 rpt 核验结论。 > > 较前代 1104V2（hold 修复迭代后的新 P&R 重跑）：setup 196 → 30（worst −0.43070 → −0.087954；违例角从 wc 系 3 颗 + lt_cworst 15 条收窄为 wc 系 3 颗各 10 条，其余 7 颗零违例）；hold 22 → 0（worst −0.03583 → 零违例，全局最小 +0.001875 @lt_cbest_m40，余量薄）；trans 147 → 33、capacitance 10 → 0（worst transition −1.997428 → −0.155971）；sdskew 由「b 组 20/20 在窗 + a 侧 1 红格」→ 160 格全在窗；时钟偏移容限 左 0.646 → 1.038 / 右 0.449 → 0.485。"
   },
   {
    "id": "61-setup--hold-总表",
    "level": 3,
    "title": "6.1 setup / hold 总表",
    "text": "- setup 30 违例 / 9 红格 / 3 域（RX_CLK + DCLK_DATA_MUX_SHORT + gating），worst −0.087954（RX_CLK @wc_cworst_125，8 条）。总违例 30 全部集中在 wc 系三颗（wc_cworst 10 / wc_cbest 10 / wc_typical 10，setup.rpt 总行口径），其余 7 颗零违例（lt_cworst 自 1104V2 的 15 条清零）；红格分布：RX_CLK 3 格（wc_cbest 7 / wc_cworst 8 / wc_typical 9 条）、DCLK_DATA_MUX_SHORT 3 格（2/3/2）、gating 3 格（2/1/1）——分域行按各自 report 文件计条，与总行（merge 总数）为 csv 内两套并行口径，图内并排呈现，签核计数以 setup.rpt 总行为准。 - hold 全表（34 分域行 + 总行）零违例，无一处红格；图副标题提示「全 0 违例·全局最小 +0.001875 @lt_cbest_m40（余量薄）」——全局最小 = 全表最小正 slack（0 值格为无检查行不参与），csv 直算。1104V2 的 7 格 / 2 域（RX_CLK + OSC_CLK）全数清零。 - 读法照抄 2M23：绿 0 = 零违例；深色正数 = 有 margin 的最差路径余量；深红 = 违例（浅红底格），括号内为该角该域违例条数（呼吸常驻）；全表统一 5 位小数；sdskew 表窗口同步写在每行行首。"
   },
   {
    "id": "62-trans--cap-总表",
    "level": 3,
    "title": "6.2 trans / cap 总表",
    "text": "- 33 条 / 4 红格，全部为 transition 行：ml_cbest_125 24 条（worst −0.083512）+ wc_cbest 3（−0.155971，全表 worst）+ wc_cworst 3（−0.154928）+ wc_typical 3（−0.121504）；capacitance / pulse_width / clock_period 全角清零（1104V2：trans 147 + cap 每角 1 条 → 本代 33 + 0）。"
   },
   {
    "id": "63-PHY-bus-skew",
    "level": 3,
    "title": "6.3 PHY bus skew",
    "text": "- rx0_00_max（setup 侧）与 rx0_00_min（hold 侧）全角为正：最紧分别 +0.33822 @lt_cworst / +0.03453 @lt_cbest（浅蓝高亮格）——1104V2 的两处微负（max @lt_cworst −0.054 / min @lt_typical −0.0005）本代转正；按 2M23 原样负值不红显（本代无负值）。sd_l/r_* 8 行全正（7.76–12.61 ns），真探针持续产出（1118 代际延续，无回归）。 > 时钟偏移容限换算（2M23 同款口径，从 1118V1 现有报告还原，未改任何脚本/约束） > > 1V11 的采样窗预算已写进约束：set_input_delay 0.3/-0.3（±0.3 = 外部数据眼窗）+ RX_CLK uncertainty setup 0.4 / hold 0.15——PT 出的 slack 是扣除预算后的净余量，要得到 2M23 风格的\"时钟可左移/右移 X ns\"裸口径，把扣掉的预算加回去： > > - 左移容限（setup 方向）= port→FF setup slack + 0.3 + 0.4 > - 右移容限（hold 方向）= port→FF hold slack + 0.3 + 0.15 （把 min input delay −0.3 与 hold uncertainty 0.15 还原） > > port→FF setup / hold 即 phy csv rx0_00_max / rx0_00_min 行（本代 csv 直读，逐角值见上图 54）： > > | 角 | port→FF setup | 左移容限 (+0.7) | port→FF hold | 右移容限 (+0.45) | > |---|---|---|---|---| > | wc_cworst_125 | +1.99210 | 2.69210 | +0.39513 | 0.84513 | > | wc_cbest_125 | +2.00851 | 2.70851 | +0.35832 | 0.80832 | > | wc_typical_125 | +1.98111 | 2.68111 | +0.39504 | 0.84504 | > | lt_cworst_m40 | +0.33822 | 1.03822 ←全角最小 | +0.03506 | 0.48506 | > | lt_cbest_m40 | +0.38719 | 1.08718 | +0.03453 | 0.48453 ←全角最小 | > | lt_typical_m40 | +0.35138 | 1.05138 | +0.03497 | 0.48497 | > | ml_cbest_125 | +0.71687 | 1.41687 | +0.08370 | 0.53370 | > | tt_cworst_25 | +0.80837 | 1.50837 | +0.15173 | 0.60173 | > | tt_cbest_25 | +0.85286 | 1.55286 | +0.14904 | 0.59904 | > | tt_typical_25 | +0.81552 | 1.51552 | +0.15058 | 0.60058 | > > 结论（1118V1，裸口径）：采样时钟相对数据最多左移 1.038 ns（lt_cworst，setup 侧先碰界）、最多右移 0.485 ns（lt_cbest，hold 侧先碰界）。较 1104V2（左 0.646 / 右 0.449）左移 +0.392 / 右移 +0.036 ns——先碰界角仍落 lt 系，port→FF 两行由「lt 系微负」转全角为正，采样窗两侧同代放宽。 > > 注：① 本代换算全部由 phy csv rx0_00_max/min 行直算（无手录）；「input port 即头名」的行语义沿用 1104V2 代 rpt 核验（本代 rpt 仅 7/10 颗在库，见 §6 口径注意）；② 2M23 的 2.375 修正项是其 set_input_delay 0 裸口径下的人工精装修，1V11 预算已在约束内，不可再叠加同类修正。 上图：① 全景轴——0 为名义采样沿，数据有效窗居中，蓝箭头到红线即左/右可偏移量；② 逐角双条——蓝=左移（setup 侧）、青=右移（hold 侧），红虚线为全角最小（左 1.03822 @lt_cworst / 右 0.48453 @lt_cbest）；① 的「数据有效窗」宽度为示意量级（非 csv 直算），判读以 ②的逐角容限为准。"
   },
   {
    "id": "64-SD-skew-marginP1-生效实证延续",
    "level": 3,
    "title": "6.4 SD skew margin（P1 生效实证延续）",
    "text": "- 全 160 格 0 出窗（16 行 margin × 10 角）：1p 8 行 80/80 在窗 [−3.5,+3.5]（a_min 行最差 r 侧 −0.79996 / l 侧 −0.25810）；dplc 8 行 80/80 在窗 [−0.9,+4.1]——b 组 20/20 在窗延续（l dplc margin_b 0.32–1.11 全正 · r dplc margin_b 0.014–0.327），前代 P11 红格（1029V0 = 4.25906 出上界 +4.1）自 1104V2 收回后本代延续在窗（该行本代最差 3.25191 @wc_cworst_125）。160 格全局最贴界的两个上/下界点：sd_l_dplc_margin_b_max 3.865812 @wc_cbest_125（距上界 +4.1 剩 0.234188）、sd_r_dplc_margin_a_min −0.799960 @wc_cbest_125（距下界 −0.9 剩 0.10004，即全表最近界一格）。 - 前代 P5 悬置的「dplc 窗套 a 侧」红格（1104V2：sd_r_dplc_margin_a_min −1.02462 @wc_cbest 出下界 −0.9）本代收回窗内（该行最差 −0.79996，距下界 0.10）；口径问题（CLKA 两模式恒 SD_CLK_INV，窗口适用性）仍待规格收口，非新违例。"
   },
   {
    "id": "65-图版归档2026-11-04-起执行的图版标准",
    "level": 3,
    "title": "6.5 图版归档（2026-11-04 起执行的图版标准）",
    "text": "- 主名 = 当前采纳版：images/NN_*.svg（静态）/ images/anim/NN_*.svg（动画）永远是网站记录的 canonical 图（现 = 1118V1）；换版只覆盖主名，引用路径不变、?v= 递增。 - 被替换套图快照进 images/archive//，文件名带版本标签：1104V2 主名 12 张（静态+动画各 6）快照于 20261104/_1104v2(_anim)；1118V1 新代 PNG ×6 快照于 20261118/_1118v1；本页 1104V2 canonical 整页快照（含 1029V0 / 1008V3 / 0918V2 对比卡、V0↔V2 对比段与旧逐角换算表）= 20261118/ch09-to-signoff_1104v2.html——被裁剪历史段落的可追溯入口。56 换正当日修正（面板②柱高溢出，BMAX 由数据推出 3.0 后重做）另留 20261118/_1118v1r0（废弃首版静态+动画）与 _1118v1r2（修正版静态+动画+PNG）两组快照，?v= 递增至 20261118r2。PNG 快照只进日期夹，不占主名；生成脚本统一归拢 images/tools/（标注每个脚本生成哪组图）；图/页永不删除、归档只增不改。 - 当前 images/archive/ 清单：20261118/（1118V1 换正当日：signoff PNG ×6 + ch09 页快照 + 功耗线快照）、20261104/（1104V2 换正当日 _1029v0/_1104v0/_1104v2 三代快照 + ch09_1029v0 页快照）、20261027/、qa/（历次 QA 截图）等，全量以 images/archive/README.md 快照登记表为准。"
   },
   {
    "id": "7-交叉引用",
    "level": 2,
    "title": "7. 交叉引用",
    "text": "- 指南站同章：SYN_FLOW_GUIDE · TO SIGNOFF（五个 csv 报告实例 / IO buf type 判读全文） - 违例定性方法：六、POSTPT；逐族判定实例：十、排障实录 案例 14"
   }
  ]
 },
 {
  "page": "ch10-warstories.html",
  "pageTitle": "十、问题解决心路历程（排障实录）",
  "sections": [
   {
    "id": "0-收敛仪表盘",
    "level": 2,
    "title": "0. 收敛仪表盘",
    "text": "| 轮次 | 动作 | 结果 | |---|---|---| | round1 | G1（25 条）+ G3（17 条）逐条 mc 进 ip_cons，走 PREPT→DATABASE→POSTPT 正流程 | ✅ 42 条违例全消、ignored_exceptions 为零、mc 未被折叠 | | round2 | 补 G2~G8 共 30 对 | G2/G4/G5/G6/G7 全清；POL 组浮出 3 条新起点路径（打地鼠） | | round3 | POL 扇入矩阵补全 3 对 | 矩阵完备，宣告无 round4 打地鼠 | | round4 | 族通配合并 + dc_shell/pt_shell 双分支 | 100+ 行 → 约 30 行；DC 不再误读 | | round5 | K1_FIND → CPUWR 族 mc（G1~G8 之外的新家族） | K1 家族违例 96 → 3（同一约束下） | | round6 | G9 TRAINING_RESULT / G11 SMT_CS 的 mc + G10 DPLC 静态配置位 max_delay 2× | 已入 pending bundle，待评审 + POSTPT 验证（案例 7/8） |"
   },
   {
    "id": "1-案例-1约束链认知坑改了-ip_cons-怎么没生效",
    "level": 2,
    "title": "1. 案例 1：约束链认知坑——\"改了 ip_cons 怎么没生效\"",
    "text": ""
   },
   {
    "id": "11-现象",
    "level": 3,
    "title": "1.1 现象",
    "text": "在 ip_cons/HK1V11_digital_top.tcl 里加了 set_multicycle_path，重跑 POSTPT（wc_cbest_125），报告数值纹丝不动。"
   },
   {
    "id": "12-定位思路",
    "level": 3,
    "title": "1.2 定位思路",
    "text": "不要猜\"工具没吃\"，去看它到底读了什么。POSTPT 的约束加载在 top/sta/post/common/pt_setup.tcl:284-290，只有三行 source： source ${TCL_DIR}/common/clk_period.tcl -verbose -echo > ${log_dir}/read_cons.log source ${TCL_DIR}/common/kv_clkio_postpt.tcl -verbose -echo >> ${log_dir}/read_cons.log source ${SDC_PATH}/${SDC_NAME}_postcts.sdc -verbose -echo >> ${log_dir}/read_cons.log pt.log:1260-1266 里能看到这三行的实际执行。ip_cons 只在 pre-PT 被读——post 流程从不 source 它。"
   },
   {
    "id": "13-证据链",
    "level": 3,
    "title": "1.3 证据链",
    "text": "- 约束生效链：ip_cons → ① pre-PT write_sdc → sdc_pr → ② APR（吃 sdc_pr 做 CTS）→ postcts.sdc → ③ POSTPT - 只改 ip_cons 直接重跑 POSTPT = 跳过 ①②，postcts.sdc 还是旧的 - 自检命令： # 约束是否进了 postcts.sdc（应 >0） grep -c \"R_REG03_L_reg_2_\" .../HK1V11_digital_top_postcts.sdc # PT 是否真的读到（read_cons.log 有 -echo 回显） grep \"R_REG03_L_reg_2_\" wc_cbest_125/latest/log/read_cons.log"
   },
   {
    "id": "14-处理与结论",
    "level": 3,
    "title": "1.4 处理与结论",
    "text": "- 快速验证：把 mc 直接 append 到服务器 postcts.sdc 末尾（例外追加即生效） - 固化：走正流程 ip_cons → PREPT → DATABASE → POSTPT（我们最终采用） - 结论：POSTPT 的设计约束只有一个入口 postcts.sdc；ip_cons 是它的\"祖先\"，不是它本身"
   },
   {
    "id": "2-案例-2-0588-配置跨域-mc-缺口三轮打地鼠",
    "level": 2,
    "title": "2. 案例 2：-0.588 配置跨域 mc 缺口（三轮打地鼠）",
    "text": ""
   },
   {
    "id": "21-现象",
    "level": 3,
    "title": "2.1 现象",
    "text": "PT wc_cbest_125 setup：R_REG03_L_reg_2_（WCLK1_A_CHPI_DCLK_SHORT）→ PIX_CLK_EN_reg（RX_CLK）slack -0.588；而 APR 工程师给的 Tempus 截图（ssg_1p62_125_cworst）同路径 +0.300 MET。\"APR 不报错，PT 报错\"。"
   },
   {
    "id": "22-定位思路三步先对齐再拆解再找缺口",
    "level": 3,
    "title": "2.2 定位思路（三步：先对齐，再拆解，再找缺口）",
    "text": "第一步：同 corner 对齐，排除工具分歧。 PT 在 wc_cworst_125（与截图同 corner）同路径 = +0.0798 MET，与 APR +0.300 同量级（残差 0.22 属工具/寄生/derate 正常范围）→ 工具间没有矛盾，矛盾的是 corner 覆盖。 第二步：拆 cbest 为什么最差。 launch 边沿 5.715 / capture 边沿 7.620 → 有效窗口只有 1.905ns（半个 RX_CLK 周期）。cbest↔cworst 的 0.668ns 摆动分解： | 摆动项 | Δ | 方向 | |---|---|---| | capture 时钟 latency（2.929 → 3.100） | +0.168 | cworst capture 更慢，利于 cworst | | launch 时钟 latency（3.119 → 3.001） | +0.117 | cbest 反而更慢 | | 数据路径（5.586 → 5.203） | +0.383 | cbest 反而更慢 | 同单元延迟两 corner 几乎相同（相位 FF CK→Q：0.3697 vs 0.3686）→ 差异在线网。min-RC 下纯 RC 缩放只会更快，变慢只能是 SI 串扰 delta（两 corner 均 SI_CHECK=1；cbest 耦合占比高）→ 只有 cbest 破线。 第三步：找约束缺口。 对照 ip_cons：R_REG*_F_reg* → RX_CLK 有 mc 2/1（L211-212）、R_REG*_L_* → DCLK_DATA_MUX_* 有 mc（L223-226），唯独 R_REG*_L_* → RX_CLK 没有。违例起点恰是 R_REG03_L（0x43 行配置寄存器，R_BKDU 背光禁用位）——准静态配置写被按 1.905ns 单周期检查。"
   },
   {
    "id": "23-证据链关键数字",
    "level": 3,
    "title": "2.3 证据链（关键数字）",
    "text": "| 项 | wc_cbest_125 | wc_cworst_125 | |---|---|---| | launch / capture 边沿 | 5.715 / 7.620 | 5.715 / 7.620 | | launch CK 到达 | 8.833635 | 8.716483 | | 数据到达 | 10.610210 | 10.109614 | | capture CK 到达 | 10.549459 | 10.720139 | | slack | -0.588483 | +0.079763 | （wc_typical -0.204 居中；uncertainty 两边同为 0.4）"
   },
   {
    "id": "24-处理三轮收敛",
    "level": 3,
    "title": "2.4 处理（三轮收敛）",
    "text": "- round1：G1（R_BKDU→PIX_CLK_EN + PIX_DATA×24，25 条）+ G3（→REG_MAPPING 拷贝，17 条）= 42 条逐条 mc；POSTPT（0915 18:57）42 条违例全消、ignored_exceptions 为零 - round2：G2/G4/G5/G6/G7/G8 共 30 对补齐 → G2/G4~G7 全清；POL 组浮出 3 条新起点路径（打地鼠） - round3：推出 POL 扇入矩阵后补最后 3 对，矩阵闭环： POL1_PRE = ~(POLC ^ POL) POL3_PRE = (~H4INV) ^ POL1_PRE POL2_PRE = ~(POLC ^ POL2) POL4_PRE = (~H4INV) ^ POL2_PRE POLC = R_REG00_L[2] POL = R_REG00_L[1] H4INV = R_REG00_L[4] R_POL2 = R_REG03_L[6] （ANCTL.v:98-101；POL1_SYNC 为两级打拍第一级，ANCTL.v:224） - round4：族通配合并 + dc_shell/pt_shell 双分支（见案例 4）"
   },
   {
    "id": "25-结论与遗留",
    "level": 3,
    "title": "2.5 结论与遗留",
    "text": "- 根因是约束缺口，不是工具分歧、也不是节点失配（read_cons.log 零 SEL，u_gate_*/CG_CELL/Q、u_gate_*/CLKMUX2X2/O 在 post-route 网表全部命中） - 打地鼠教训：top-N 报告收集会漏掉被压住的次差路径；按扇入矩阵补全集才能一次收口 - 不可 mc 的残留：DATA_POINT_LAT_reg_9_ → BK_ST_reg（RX_CLK 同域，GBA -0.144 / PBA -0.069）、SMT_CS/FLAG_1H_H2L_reg → CS_SYNC_reg_0/1_（动态标志跨域，待 design 确认 FLAG 是否 sticky）"
   },
   {
    "id": "3-案例-3skew--900空报告--哨兵值",
    "level": 2,
    "title": "3. 案例 3：skew -900（空报告 × 哨兵值）",
    "text": "> 说明：这是当天下午的早期诊断。当天夜间的最终定案——perl 哨兵修复、三份\"非法起点回退\"报表、以及\"改完还是 -900\"的投放路径原因——见 案例 9；本案例给出的探针三原则仍然有效。"
   },
   {
    "id": "31-现象",
    "level": 3,
    "title": "3.1 现象",
    "text": "skew 汇总 Excel/CSV 出现 -993 ~ -998 的 margin 值（wc_cbest 例：-993.55687），明显不是真实时序。"
   },
   {
    "id": "32-定位思路顺着数据流往回找",
    "level": 3,
    "title": "3.2 定位思路（顺着数据流往回找）",
    "text": "report_timing_skew_sd.tcl → rpt/skew/report_timing_sd_*.rpt （10 corner × 8 份） → get_sd_busskew.pl （解析 max/min） → _sd_busskew.txt （单行 48 列） → merge_sd_busskew.pl → summary/latest/report_sd_busskew.csv ← Excel 在这里 逐级回查发现：sd_l_1p_clk_a.rpt 全部 10 个 corner 都是 151 字节空壳，内容只有 SEL-003/005 报错——时钟探针没匹配到任何对象。"
   },
   {
    "id": "33-证据链",
    "level": 3,
    "title": "3.3 证据链",
    "text": "1. 探针层级错：report_timing_skew_sd.tcl:15 写 u_LOGIC_CENTER/CENTER1/DTCTL/u_gate_INV_SD_CLK_INV/O*；该反相器真实位置是 u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_INV_SD_CLK_INV（CLKGEN.v:186） 2. perl 哨兵：get_sd_busskew.pl:33-34 初始化 $max=0; $min=1000;——空报告没有任何 data arrival time 行，值永不更新 3. 差值：get_sd_busskew.pl:117 margin_max = 数据max − clk_min = 6.44 − 1000 = -993.55687，与 Excel 逐位吻合 4. 次生错误：margin_min = 数据min − clk_max = 数据min − 0，数值\"看着正常\"（4.44/5.09…）其实同样是垃圾——真实时钟延迟是 CLKGEN 到 pad 的时钟树延迟（几 ns 量级，需用修好的探针实测），不是 0 5. clk_b 另有一病：DTCTL/DPLC_CLK*、DTCTL/SD_CLK_INV* 用模块输入端口 pin 做探针，把无关起点的路径混进包络。实测 clk_b 的 10 个起点里有 SP_I (input port)、APR_CDM_17/A、LC_CPUWR/R_REG05_F_reg_5/6/7、R_REG06_F_reg_2/7、SHORT_ENCODING_OUTPUT/data_cnt_reg_2_、CLKGEN/short_encoding_phase_data_0_half_dly_reg（clk_b min≈2.3 vs max≈11 的大裂口即由此造成）"
   },
   {
    "id": "34-处理",
    "level": 3,
    "title": "3.4 处理",
    "text": "时钟探针三原则：① 从 CLKGEN buffer/mux 输出脚（时钟分叉点）起量；② 数据从 DTCTL 真实数据寄存器起量；③ 不拿寄存器当时钟探针。 - clk_a → CLKGEN/u_gate_INV_SD_CLK_INV/CLKINVX4/O（与 SDC 生成时钟定义点一致） - clk_b → 双源包络：u_gate_MUX_SD_CLK/CLKMUX2X2/O + u_gate_INV_SD_CLK_INV/CLKINVX4/O（DTCTL.v:741-744：CLKA 恒为 SD_CLK_INV；CLKB = DPLC_MODE_TRUE ? DPLC_CLK : SD_CLK_INV） - 全部时钟报告加 -slack_lesser_than 50；~~补齐 perl 期望的 dplc 8 份报告（暂行值，DPLC_CLK 生成时钟未定义）~~ → 该\"暂行填充\"在案例 9 中被判定为伪造数字并已删除（dplc 行留空，等真实 DPLC 模式 run） - report_timing_skew_io.tcl 同病同修：PAD_INBUF/U3/O、SDA_LO 在 1V11 不存在 → 改 SCL_I / SDA_OE"
   },
   {
    "id": "35-结论与遗留",
    "level": 3,
    "title": "3.5 结论与遗留",
    "text": "- -900 = 探针失配 → 空报告 → 哨兵值进差值，与真实时序无关 - 防呆建议：解析 perl 对空报告（未匹配到任何 data arrival）显式输出 NA 或报错，禁止哨兵静默进 margin - 遗留：DPLC_CLK 生成时钟未定义（ip_cons FIXME DRD 段），dplc 数值待重生成；1V11 合格窗（1p [-2.5:+2.5] / dplc [-1:4]）与流程指南（[-1:+6]）不一致，待后端确认"
   },
   {
    "id": "4-案例-4逐条-mc-的-DC-陷阱与-round4-双分支",
    "level": 2,
    "title": "4. 案例 4：逐条 mc 的 DC 陷阱与 round4 双分支",
    "text": ""
   },
   {
    "id": "41-现象潜在",
    "level": 3,
    "title": "4.1 现象（潜在）",
    "text": "逐条 mc（-from [get_cells .../R_REG03_L_reg_2_] -to [get_pins .../PIX_DATA_reg_18_/D*]）写在 if {$synopsys_program_name != \"pt_shell\"} 之外——dc_shell 也会读它。"
   },
   {
    "id": "42-根因",
    "level": 3,
    "title": "4.2 根因",
    "text": "DC elaborate 阶段没有综合后的位拆分名（R_REG03_L_reg_2_），也没有 /D* 引脚 → get_cells/get_pins 失配 → 约束静默丢失（或报错中断）。pre-PT read_tcl.log 已实证同类失配（SEL-005 ×2，见案例 5）。"
   },
   {
    "id": "43-处理round4",
    "level": 3,
    "title": "4.3 处理（round4）",
    "text": "双分支： if {$synopsys_program_name == \"pt_shell\"} { # PT 分支：综合后网表名 + get_cells/get_pins # （pre-PT write_sdc → postcts.sdc 全链实测可达） } else { # DC 分支：RTL 族通配（R_REG03_L_reg* / PIX_DATA_reg*），不用 get_pins } 同时按族通配把 100+ 行合并为约 30 行（叉乘多覆盖为空匹配，无害）。G2 当时在两分支均注释 ON HOLD（09/16 17:08 改为\"先启用 + 头部标注待确认\"，见案例 6）。"
   },
   {
    "id": "44-结论",
    "level": 3,
    "title": "4.4 结论",
    "text": "共享约束文件里，任何按综合后命名写的约束都必须待在 pt_shell 分支；DC 分支只写 RTL 名/族通配。跨工具共享文件的分支纪律，值得写进流程规范。"
   },
   {
    "id": "5-案例-5改名残留与旧项目探针",
    "level": 2,
    "title": "5. 案例 5：改名残留与旧项目探针",
    "text": ""
   },
   {
    "id": "51-现象",
    "level": 3,
    "title": "5.1 现象",
    "text": "pre-PT read_tcl.log 出现 18 条 SEL-004/005。逐条清点，三类： 1. ip_cons:156-157 clock list 仍写 DPLC_CLK_*（时钟已改名 NORMAL_CLK_*）→ I2C/OSC ↔ NORMAL_CLK_\\* 的 clock-group false path 缺失 2. ip_cons:281 LC_MONBLOCK/DCLK_DIV* 无匹配 → monblock false_path 的排除集为空（div clk 引脚被误纳入 false_path） 3. round2 新 G3 两条 -to 少写一级 LINK_LOGIC/（SEL-005 ×2）→ mc 没生效，0916V1 中对应路径仍违例 -0.322 / -0.288 另外 report_timing_skew_io.tcl 的 PAD_INBUF/U3/O、SDA_LO 是上一代芯片对象，1V11 里不存在 → io 报告 229 字节空壳。"
   },
   {
    "id": "52-处理与教训",
    "level": 3,
    "title": "5.2 处理与教训",
    "text": "- 教训：模块/时钟改名后，所有引用点（clock list、pin 通配、报告脚本、skew 探针）都要过一遍 SEL 计数——把 read_tcl.log / read_cons.log 的 SEL-004/005 总数当回归指标，非零即回归 - L422-428 的层级笔误由人工评审抓住（\"层级和同组不一致\"）——逐行对账仍是最后的安全网"
   },
   {
    "id": "6-案例-6G2-从-ON-HOLD-到先启用待确认",
    "level": 2,
    "title": "6. 案例 6：G2 从 ON HOLD 到\"先启用待确认\"",
    "text": "R_BKDU (R_REG03_L_reg_2_) → BK_ST_reg：RTL 上 BIT_ALIGN_ST = BIT_ALIGN_PT | (R_BKDU & K2_FIND)（LONG_ENCODING_ALIGN.v:429），R_BKDU 与已采纳的 G1/G3 是同一位。最初因 dummy 行发送时 K2 与 BKDU 寄存器之间的时序间隙未确认 而整组注释 ON HOLD。 后续处置（2026-09-16 17:08）：团队决定 enabled first——STA 环境验证 OK，先启用 mc2 收敛该违例；同时在 ip_cons 头部留下状态行：\"The actual timing gap between the K2 word and the BKDU register update during dummy-line transmission STILL NEEDS jjlu confirmation → treat as open, pending jjlu review. If jjlu rejects, re-comment the G2 lines in both branches.\" 这条的启示：\"先启用 + 显式标注待确认\"是一种可接受的中间态，但必须把待确认状态写进约束文件的头部注释里，让评审人一眼看到，而不是默默收敛。"
   },
   {
    "id": "7-案例-7网表-AB-审判同一份约束两版网表选哪版",
    "level": 2,
    "title": "7. 案例 7：网表 A/B 审判——同一份约束，两版网表选哪版",
    "text": ""
   },
   {
    "id": "71-现象",
    "level": 3,
    "title": "7.1 现象",
    "text": "后端连续交付两版网表，都跑了完整 POSTPT：A 版（gating setup 违例 15 条，19373 cells / 25411 nets）与 B 版（gating 30 条，19250 / 25276）。两版 ip_cons 逐字节相同（diff=0，含 round4+round5+NORMAL 修复）——这是难得的纯净 A/B：唯一变量就是网表本身。"
   },
   {
    "id": "72-判据先登记再看数据防止事后凑结论",
    "level": 3,
    "title": "7.2 判据（先登记再看数据，防止事后凑结论）",
    "text": "1. 签核 corner 加权：wc_cworst（setup 主签核）> wc_typical > wc_cbest（min-RC，SI 放大区） 2. 违例率 = 违例数 ÷ 该类检查总数（两版 ICG 数不同，绝对条数不可直接比） 3. 真违例净值（剔除两版共有的 -5.x 系统性家族） 4. 约束兼容性（SEL、mc 落地、ignored）"
   },
   {
    "id": "73-数据对照",
    "level": 3,
    "title": "7.3 数据对照",
    "text": "| 判据 | A (gating15) | B (gating30) | 胜 | |---|---|---|---| | setup wc_cworst（签核点） | 31 (w-0.358) | 49 (w-0.454) | A | | setup wc_cbest | 194 (w-0.681) | 92 (w-0.518) | B | | gating 违例率 | 15/47 = 31.9% | 30/54 = 55.6% | A | | hold CONFIG_DATA 族 | 4~30 | 35~64（裕量差 ×5-10，兄弟时钟 skew 硬伤，约束无解） | A | | DPLC 面板数据通路 | 108 违例（仅 cbest） | 0 | B | | 约束兼容性 | SEL=0 / mc=55 / round5 落地 / ignored=0 | 完全相同 | 平 |"
   },
   {
    "id": "74-判定选-A六条理由",
    "level": 3,
    "title": "7.4 判定：选 A（六条理由）",
    "text": "1. 签核 corner 决定胜负：wc_cworst A 双优（条数与裕量） 2. B 的 hold 是硬伤且约束救不了（CONFIG_DATA ×10、兄弟时钟 skew 类，只能 APR 返工）；A 的对应项本来就小 3. gating 类 A 全面占优（违例率 31.9% vs 55.6%，三个 wc corner 条数全胜）；B 只在 cbest 单点 worst 值占优 4. A 的最大短板（DPLC 108 条）只在 cbest 出现（其余 9 corner 全 0），是单一可圈定的家族，SI 放大性质明显，交给 APR 定向修比 B 的全局 hold 劣化好处理 5. B 的 K1 家族优势已被 round5 中和（96→3，同一约束下） 6. 约束兼容性完全相同 → 差异纯粹是网表质量"
   },
   {
    "id": "75-翻转条件诚实记录",
    "level": 3,
    "title": "7.5 翻转条件（诚实记录）",
    "text": "- cbest 被列为 setup 签核 gate 且 DPLC 必须立刻干净、APR 短期修不了 A 的 108 条 - designer 确认 B 的 CONFIG_DATA hold 可用约束合理豁免 → B 硬伤消失 - B 的 gating 检查总数（54 vs 47）若查出是误检 → 违例率对比需重算 给 APR 的两个破局问题：① A 的 DPLC 108 条（cbest only）能否一个 ECO 轮次修掉？② B 的 CONFIG_DATA hold（41 条 -0.5）什么根因？——谁的问题便宜修，就选谁。"
   },
   {
    "id": "8-案例-8DPLC_GROUP-与-max_delay-优先级陷阱",
    "level": 2,
    "title": "8. 案例 8：DPLC_GROUP 与 max_delay 优先级陷阱",
    "text": ""
   },
   {
    "id": "81-现象",
    "level": 3,
    "title": "8.1 现象",
    "text": "A 版 wc_cbest 冒出 108 条 setup 违例，全部收敛到两个起点寄存器：R_REG06_F_reg_7_（= DPLC_GROUP，DPLC 协议时序模式选择位）×87 和 R_REG00_F_reg_6_（= AVE_RGBW[1]，平均权重配置）×2，终点是 DTCTL 的 DPLC 数据生成/输出寄存器。其余 9 个 corner 全 0。"
   },
   {
    "id": "82-机制为什么只在-cbest-崩",
    "level": 3,
    "title": "8.2 机制（为什么只在 cbest 崩）",
    "text": "数据路径（LC_CPUWR → DPLC_GROUP 组合扇出 → DTCTL）约 9.9ns，而约束是 set_max_delay 6.35（1× DPLC 周期）： required = max_delay(6.35) + capture 时钟网络延迟 cworst：延迟 ~4.4 → required ~10.75 > 9.9 → 过 cbest ：延迟 ~3.0 → required ~9.35 < 9.9 → 崩（108 条） 这条 max_delay 是靠 capture 时钟延迟垫着才能过的——min-RC corner 延迟一缩，全线崩盘。corner 结构性脆弱，不是路径本身慢。"
   },
   {
    "id": "83-为什么-multicycle-救不了",
    "level": 3,
    "title": "8.3 为什么 multicycle 救不了",
    "text": "PT 例外优先级：set_false_path > set_max_delay > set_multicycle_path。实锤：约束文件里本来就有 R_REG*_F_reg* → DCLK_DATA_MUX_* 的 mc2，这 89 条（报告 top 内）照样违例——mc 在 max_delay 面前直接被忽略。"
   },
   {
    "id": "84-解法更具体的-set_max_delay不是新发明是沿用先例",
    "level": 3,
    "title": "8.4 解法：更具体的 set_max_delay（不是新发明，是沿用先例）",
    "text": "同一文件里密码寄存器早有先例：set_max_delay [expr $DPLC_CLKP*2] -from R_REG48_F_reg*。照此办理： set_max_delay [expr $DPLC_CLKP*2] -from .../R_REG06_F_reg_7_/CK -to .../DTCTL/U_DPLC_DATA_GEN//D set_max_delay [expr $DPLC_CLKP*2] -from .../R_REG06_F_reg_7_/CK -thr .../U_DPLC_DATA_GEN/* -to .../data_out_tmp*/D* # R_REG00_F_reg_6_ 同款两行 同类例外里 point-to-point（-from -to）优先于 general（-to），所以只有这两个配置寄存器扇出的路径被放宽到 12.7ns（required = 12.7+延迟 ≥ 15.7 > 9.9，全 corner 收敛），其余 DPLC 动态路径仍按 6.35 严格检查。"
   },
   {
    "id": "85-强限定条款来自用户的明确要求",
    "level": 3,
    "title": "8.5 强限定条款（来自用户的明确要求）",
    "text": "\"-from 精确到 R_REG06_F_reg_7_ / R_REG00_F_reg_6_ 两个寄存器、零族通配\"——宽松只属于这两个静态配置位；R_REG06_F[2]（DPLC_MODE）当前零违例，明确不放，防止顺手扩大化。"
   },
   {
    "id": "86-结论",
    "level": 3,
    "title": "8.6 结论",
    "text": "\"只准 multicycle\"的规则碰到 max_delay 罩着的路径时会失效——此时正确做法不是 break rule 去加 false_path，而是用\"更具体的宽松 set_max_delay\"让路径保持被检查、只是窗口变宽。这是约束工具箱里第三件工具，值得记住。"
   },
   {
    "id": "9-案例-9skew--900-定案改完还是--900的两个额外真相",
    "level": 2,
    "title": "9. 案例 9：skew -900 定案——\"改完还是 -900\"的两个额外真相",
    "text": ""
   },
   {
    "id": "91-现象",
    "level": 3,
    "title": "9.1 现象",
    "text": "按案例 3 修好探针、把文件拷到别处后，报表里 -993.56 依旧。用户判断\"路径找错了或脚本有问题\"——判断对了一半。"
   },
   {
    "id": "92-定案证据本地真实报表目录msys-perl-540",
    "level": 3,
    "title": "9.2 定案证据（本地真实报表目录，msys perl 5.40）",
    "text": "| 步骤 | 内容 | 结果 | |---|---|---| | ① 复现 | 拿 git HEAD 的旧 perl + 0916V5 真实报表跑 | 输出 0,1000,6.44313,... 与 -993.55687，与已发布 csv 完全一致 | | ② 修复 | 新 perl（去掉哨兵）跑同一批报表 | 该字段留空白，stderr 点名 report_timing_sd_l_1p_clk_a.rpt has no 'data arrival time' line | | ③ 回归 | 其余字段逐字节比对 | 完全相同（修哨兵无副作用） |"
   },
   {
    "id": "93-真相一坏的不止一个文件另外三个假得合理",
    "level": 3,
    "title": "9.3 真相一：坏的不止一个文件，另外三个\"假得合理\"",
    "text": "同一 run 的 4 份时钟报表： | 文件 | 状态 | 后果 | |---|---|---| | sd_l_1p_clk_a.rpt | 151 字节空壳（只有 SEL-003/005） | 哨兵 → -993.56（明显假） | | sd_r_1p_clk_a.rpt | 3.3 MB，起点 LC_CPUWR/R_REG06_F_reg_7_（数据寄存器），带 invalid start point (UITE-416) | pt_shell 回退成\"终点为该时钟 pad 的全部路径\"，把 11.3 ns 的数据路径当时钟到达时间 → margin = -5.15（看着像真的超标） | | sd_l_1p_clk_b.rpt | 起点 CLKGEN/short_encoding_phase_data_0_half_dly_reg（数据寄存器），2 invalid start point | margin = +3.75（落在窗口外，像\"超标\"） | | sd_r_1p_clk_b.rpt | 同上 | margin = +2.84（落在 [-2.5:+2.5] 窗口内）——最危险，会被当成\"合格\"信以为真 | 教训：\"有些行看起来正常\"比\"全部离谱\"更危险。哨兵值至少一眼可疑；非法起点回退出的假数字能一路混进签核表。"
   },
   {
    "id": "94-真相二服务器上根本没跑新脚本",
    "level": 3,
    "title": "9.4 真相二：服务器上根本没跑新脚本",
    "text": "最新 PACK_TAR_0916V5（16:12）里 SYNTHESIS/top/sta/post/common/report_timing_skew_sd.tcl 仍是 4747 字节的 56 行旧版（第 15 行还是 DTCTL 层级）。调用链是 pt_setup.tcl:328/333 source ../../common/report_timing_skew_sd.tcl（相对 top/sta/post/pt// 解析）——文件必须落在 top/sta/post/common/，并且要重跑 run_pt（run_summary 只是重新解析已有 corner 报表，不重跑就不会变）。"
   },
   {
    "id": "95-处理本次落地",
    "level": 3,
    "title": "9.5 处理（本次落地）",
    "text": "1. 探针：clk_a → CLKGEN/u_gate_INV_SD_CLK_INV/CLKINVX4/O；clk_b → 双源包络（SD_CLK_INV + u_gate_MUX_SD_CLK/CLKMUX2X2/O）。两点即 SDC 里 create_generated_clock 的源 pin（ip_cons:54-55,60-68；read_cons.log:476-486），pt_shell 按时钟源处理——与 HV2M23 做法一致。 2. perl 去哨兵：$max=0; $min=1000; → undef + defined() 保护；新增 margin()：任一操作数未测到就输出空白；每文件统计 data_lines，为 0 时 stderr WARNING 点名文件。 3. 删掉伪造的 dplc 行：早前为\"填满 perl 期望的文件集\"把 1p 的数据探针复制给 dplc——那是编数字。改为留空（原流程行为），等真实 DPLC 模式 run（2M23 用 latest_1p/latest_2p 两套 run 目录）。"
   },
   {
    "id": "96-验证清单拷服务器后逐条过",
    "level": 3,
    "title": "9.6 验证清单（拷服务器后逐条过）",
    "text": "1. 4 份 _clk_.rpt：>1 KB、grep -c \"data arrival time\" > 0； 2. Startpoint: 必须是 CLKGEN 的时钟源 pin（clock source 'SD_CLK_INV_*'），不应再有 invalid start point (UITE-416)； 3. 日志无 WARNING(get_sd_busskew.pl)； 4. report_sd_busskew.csv 不再出现 < -100 的 margin，左 CLKA margin 为带符号个位数（0 ~ ±3 ns 量级）。"
   },
   {
    "id": "97-结论",
    "level": 3,
    "title": "9.7 结论",
    "text": "- -900 的完整因果链：探针层级错 → 1 份空报表 + 3 份非法起点回退 → perl 0/1000 哨兵 → 假 margin 进签核表。 - 修完还见 -900 的原因不在脚本逻辑，而在投放位置 + 是否重跑 corner：改副本无效，只跑 run_summary 无效。 - 遗留：DPLC 模式 CLKB 的独立 DPLC_CLK（CLKGEN.v:182,190，u_gate_MUX_DPLC_CLK/O）在 SDC 里还没有 create_generated_clock，要测它得先在 ip_cons 补定义；合格窗规格（1V11 [-2.5:+2.5]/[-1:4] vs 指南 [-1:+6]）仍待后端确认。"
   },
   {
    "id": "98-证据文件",
    "level": 3,
    "title": "9.8 证据文件",
    "text": "| 文件 | 内容 | |---|---| | 修改记录/skew_sd_busskew_minus900_rootcause_20260916.md（+ .html / .pdf） | 根因定案全文：空报表原文、三份回退报表的起点与 UITE-416、perl 新旧输出对照、服务器落地与验证清单 | | 修改记录/evidence_skew_fix_20260916/ | 本地复现证据：old.out（精确复现 -993.55687）、new.out（该字段转空白）、new.err（WARNING 点名空报告文件） | | 代码入库 3a2de19（HK1V11） | report_timing_skew_sd.tcl / _io.tcl / get_sd_busskew.pl 修复 + 报告与 PDF |"
   },
   {
    "id": "10-案例-10MPW-规格与pulse-是不是时钟周期的一半",
    "level": 2,
    "title": "10. 案例 10：MPW 规格与\"pulse 是不是时钟周期的一半\"",
    "text": "> ⚠️ 本案例\"处理\"段的 case_analysis 与 SHORT 留模板方案已被案例 12 推翻（终版：无 case、SHORT 族同值 2/0.73、clk_period 零修改）；以下仅保留仍然有效的概念，处理细节见 git 历史（commit c15fe91）。"
   },
   {
    "id": "101-现象",
    "level": 3,
    "title": "10.1 现象",
    "text": "SD 输出口补上 set_min_pulse_width 检查（批次 1）后，wc_cbest 一次冒出 8 条违例（worst CLKA_L -0.365）。规格链：MPW SPEC = 2ns；3G(DPLC) 时 6.37/2=3.175 → 余量 1.175；5G 若按同余量反推检查值只剩 0.73。"
   },
   {
    "id": "102-有效概念三问",
    "level": 3,
    "title": "10.2 有效概念（三问）",
    "text": "- pulse = 半周期只对 50% 占空比成立：LONG 链（÷2，50%）低相 = T/2；SHORT 链（edges {1 3 4} 非对称）低相 = T/3——两条链低相恰好同值（1.905），数字没露馅但概念是错的。 - 5G 通道口上的活时钟 pulse 是 3.81/5.715 不是 1.905（RTL CLKGEN.v:179/185 ÷2 链 + SDC master 链双证）；1.905 是 normal 模式下片上已死的 lane 侧时钟脉冲。 - 规格是绝对值（2ns 面板采样需求），余量是结果：5G 余量 1.81/3.715 比 3G 的 1.175 更宽，不存在\"必须保住 1.175\"的问题。 - MPW 分时钟族设阈值：幻影时钟给等余量阈值（0.73 = 1.905−1.175），检查保持开启，真实恶化仍会报警。"
   },
   {
    "id": "11-案例-11DPLC_CASE-与-3G5G-速率开关为什么-1V11-只有一套约束",
    "level": 2,
    "title": "11. 案例 11：DPLC_CASE 与 3G/5G 速率开关——为什么 1V11 只有一套约束",
    "text": "> ⚠️ 本案例的 DPLC_CASE/SP_CASE 双开关与按编码分 case 方案已被案例 12 全部推翻（终版：无任何 case/开关/if-else）；以下仅保留结构性事实，方案细节见 git 历史（5f78f6f/130f773）。"
   },
   {
    "id": "111-仍然有效的结构性事实",
    "level": 3,
    "title": "11.1 仍然有效的结构性事实",
    "text": "- MPW 值只跟速率轴、不跟编码轴：正常腿 LONG/SHORT 都 >2、数据腿低相恰好同值 1.905（T/2 与 T/3 来历不同数字相同）。 - SP_I 是物理引脚静态声明（板上绑死，2M23 DPSEL_I 对应物），不是按 run 翻的开关。 - 2M23 双网表/RX0+RX1 双周期是双 lane 结构使然（10.08/17.1 独立时钟域并存）；1V11 单 RX_CLK + 双速率共存（RX_CLKP 3.81 / DPLC_CLKP 6.35），结构不同，不能照抄双 case。"
   },
   {
    "id": "12-案例-12最终定稿不用-caseper-clock-MPW-就够了",
    "level": 2,
    "title": "12. 案例 12：最终定稿——不用 case，per-clock MPW 就够了",
    "text": "> 演进链：v1 port 级统一 MPW=1.9（8 条幻影违例）→ v2 per-clock 2/0.73 + case_analysis 双开关/if-else（过度工程，案例 10/11，已删）→ v3 终版：无 case，纯 per-clock MPW 2/0.73 ✅。原\"终版补遗\"节与本节合并（0917 深夜定稿）。"
   },
   {
    "id": "121-现象",
    "level": 3,
    "title": "12.1 现象",
    "text": "案例 10/11 讨论了 case_analysis、速率开关、if/else MPW——最终用户全部推翻：一个都不需要。clk_period.tcl 的老设计本来就是正确的。"
   },
   {
    "id": "122-为什么不需要-case三句话",
    "level": 3,
    "title": "12.2 为什么不需要 case（三句话）",
    "text": "1. clk_period 老设计 = 两档速率共存：RX_CLKP 3.81 管大部分路径（5G），DPLC_CLKP 6.35 管 DPLC 路径（3G）——同一个 run 里各查各的，不需要拆成两次跑。 2. MPW 按时钟对象设值（非端口）：正常腿 2 / 数据腿 0.73——每族带自己的阈值，不活跃的族无 arrival 无检查自动空转。不需要 case 杀时钟。 3. 2M23 要 DPSEL_I case 是因为 RX0/RX1 是两条物理 lane（10.08/17.1 独立时钟域）；1V11 单 RX_CLK + 双速率共存，结构不同。"
   },
   {
    "id": "123-最终约束ip_cons4-行-set_max_delay--14-行-MPW合计-18-行活动约束定稿-commit-a3049b7",
    "level": 3,
    "title": "12.3 最终约束（ip_cons：4 行 set_max_delay + 14 行 MPW，合计 18 行活动约束；定稿 commit a3049b7）",
    "text": "set_max_delay 14 -to CLKA_L set_max_delay 14 -to CLKB_L set_max_delay 14 -to CLKA_R set_max_delay 14 -to CLKB_R set_min_pulse_width -low -high 2 [get_clocks NORMAL_CLK_LONG] # +SD_CLK_LONG/SD_CLK_INV_LONG/NORMAL_CLK_SHORT/SD_CLK_SHORT/SD_CLK_INV_SHORT set_min_pulse_width -low -high 0.73 [get_clocks DCLK_DATA_LONG] # +DCLK_DATA_MUX_LONG/SD_CLK_DPLC_LONG/SD_CLK_INV_DPLC_LONG/SHORT 同族 无 false_path、无 if/else、无开关变量、clk_period 零修改。"
   },
   {
    "id": "124-被推翻的方案防回流",
    "level": 3,
    "title": "12.4 被推翻的方案（防回流）",
    "text": "| 方案 | 否决理由 | |---|---| | DPLC_CASE 速率开关（clk_period if/else） | 老方式（双速率共存）更对，不需要跑两个 case | | set_case_analysis 双开关 | 不需要任何 case 机制 | | MPW 按 DPLC_CASE if/else（0.73↔2） | 随 case 一起删，固定 2/0.73 | | 端口预算 12 / 12.7 | 终值 14（=2M23 原值，覆盖配置路径 12.4） | | G12（总线 12.7） | 被 14 覆盖，SUPERSEDED |"
   },
   {
    "id": "125-2M23-参照",
    "level": 3,
    "title": "12.5 2M23 参照",
    "text": "- HV2M23_digital_top.tcl:657-660：set_max_delay 14 -to CLKA/CLKB × L/R——我们照抄了 - L591-609：数据口 set_output_delay -min 2.6/2.2（将来批次 4） - L647-650：时钟口 set_output_delay 0.5（同上） - 2M23 的 DPSEL_I case：RX0/RX1 两条物理 lane 选数据通路——1V11 没这个结构"
   },
   {
    "id": "126-结论",
    "level": 3,
    "title": "12.6 结论",
    "text": "- 约束不是越多越精密越好——老设计已经正确时，最好的改动是不改 - \"跑两个 case\"的方案精准但复杂度加倍，用户否决正确 - pulse = 半周期只对 50% 占空比成立（LONG 链 T/2、SHORT 链 T/3，低相恰好同值 1.905） - MPW 按时钟对象设值即可同时覆盖活跃/不活跃族，无需 case 机制"
   },
   {
    "id": "127-证据文件",
    "level": 3,
    "title": "12.7 证据文件",
    "text": "| 文件 | 内容 | |---|---| | ip_cons（HK1V11 定稿 a3049b7，其后 fbe6665/a18cd24 仅注释与 STATUS 标注） | 18 行活动约束（4+14），全英文注释，无 case/false_path/if-else；0918 起块头标 STATUS: added 2026-09-17 NOT YET CONFIRMED OK（待 jjlu 确认 MPW 2/0.73 + 下次 run 验证） | | clk_period.tcl | 零修改（原始五行：MARGIN/OSC/I2C/RX_CLKP 3.81/DPLC_CLKP 6.35） | | HV2M23_digital_top.tcl:657-660 | set_max_delay 14 照抄样板 |"
   },
   {
    "id": "13-案例-13俊杰口径全面-review中间路径-setuphold-卡输出口-MPW-卡",
    "level": 2,
    "title": "13. 案例 13：俊杰口径全面 review——中间路径 setup/hold 卡、输出口 MPW 卡",
    "text": "> 俊杰原则（最高指导）：\"中间的路径都是 setup/hold 去卡；只有输出的这几个 CLKA_L/CLKB_L/CLKA_R/CLKB_R 相关的用 MPW 去卡，卡的方法就是 generate 出来，然后对 generate 出来的分别取不同的 MPW\" 这是对最终定稿版（无 case、clk_period 原始、14 行无条件约束）的一次全面交叉检查——三个方面全部干净，不需要改任何东西。"
   },
   {
    "id": "131-三方面-review-结果",
    "level": 3,
    "title": "13.1 三方面 review 结果",
    "text": "#### 13.1.1 方面 1：MPW 14 行有没有过度？ | 时钟对象族 | 是否到达输出口 | 证据 | |---|---|---| | 6 个正常腿（NORMAL/SD_CLK/SD_CLK_INV SHORT+LONG） | ✅ 通过 ÷2 链全部到达 | CLKGEN.v:185 mux→INV→端口 | | 8 个数据/DPLC 腿（DCLK_DATA/MUX/SD_CLK_DPLC/INV_DPLC SHORT+LONG） | ✅ DCLK_DATA_MUX 经 SD_CLK mux(I1) 到达 | V2 run MPW 报表实测 DCLK_DATA_LONG 到达 CLKB_L | 内部寄存器顺带检查：对 DCLK_DATA_*/MUX_* 设 MPW 会顺带检查 DTCTL/DPLC_DATA_GEN/SMT_CS 等内部寄存器的 CK 脚（约 14 个 always 块）——但脉冲 ~1.905 >> 0.73 全部轻松通过，不产生噪音，反而提供了占空比劣化的早期报警。这是有益副作用，不是坏处。 结论：14 行没有过度。 #### 13.1.2 方面 2：其他约束需要联动修改吗？ | 交互对 | 冲突？ | 证据 | |---|---|---| | set_max_delay 14 ×4口 vs G10 12.7（U_DPLC_DATA_GEN） | ✅ 无——端点不同 | L146-149 vs L582-587 | | mc 有指向 4 口的吗？ | ✅ 无——G1~G11 终点全是内部寄存器 | grep = 0 命中 | | set_false_path 与 MPW/max_delay | ✅ 无——L336/338/345 均不涉及 4 口或 14 时钟 | ip_cons L336-345（@337c171；其后注释提交使 HEAD 漂移至 L361-370，语义不变） | | set_input_delay | ✅ 无关——仅 dout_lane* 输入侧 | L240-241 | | G10 12.7 = 2×DPLC_CLKP | ✅ 正确——DPLC_CLKP=6.35 常量，不依赖任何开关 | clk_period.tcl:19 | 结论：零冲突，不需要联动修改。 #### 13.1.3 方面 3：skew 脚本需要调整吗？ | 检查项 | 结论 | |---|---| | clk 探针选点（INV_SD_CLK_INV pin） | ✅ 4 个变体的分叉点，一个探针覆盖全部 | | -slack_lesser_than 50 | ✅ 端口已有 set_max_delay 14，路径 constrained，slack ≈ 8.7 < 50 → 全部打印 | | 无 case 时 4 变体共存包络 | ✅ 合理——skew 测的是最坏情况包络（min/max 跨 4 变体），正是一次 run 覆盖全部产品 case 的设计意图 | | 数据侧（DB*_pre/DB*_reg 探针） | ✅ 已审计无遗漏（案例 9 结论） | 结论：skew 脚本不需要调整。"
   },
   {
    "id": "132-分层设计的精髓",
    "level": 3,
    "title": "13.2 分层设计的精髓",
    "text": "俊杰口径的核心是分层： ┌─────────────────────────────────────────────────────┐ │ 中间路径（内部时序） │ │ → setup/hold 卡：G 系列 mc、APR 修线、传统时序收敛 │ │ → 与 MPW 互不干扰（MPW 查时钟引脚脉冲宽度，不查数据） │ ├─────────────────────────────────────────────────────┤ │ 输出口（CLKA_L/CLKB_L/CLKA_R/CLKB_R） │ │ → MPW 卡：对 generate 出来的时钟分别设 2 / 0.73 │ │ → set_max_delay 14：clock-to-out 总预算 │ │ → 与 mc 互不干扰（mc 终点不是端口） │ └─────────────────────────────────────────────────────┘ 两层各司其职、互不踩脚——这正是\"一套约束覆盖全部产品 case\"的架构基础。 ---"
   },
   {
    "id": "14-案例-14RX_CLK-50-条逐族判定true-path-与设计评审项",
    "level": 2,
    "title": "14. 案例 14：RX_CLK 50 条逐族判定——true path 与设计评审项",
    "text": ""
   },
   {
    "id": "141-现象",
    "level": 3,
    "title": "14.1 现象",
    "text": "0918V0 run（终版约束体系验证通过：MPW 0 违例、skew slack 8.729=14−5.271、setup 129）后，wc_cbest_125 仍剩 RX_CLK 组 50 条 setup 违例。问题：这些都是真路径吗？有没有可以约束掉的？"
   },
   {
    "id": "142-逐族判定按-worst-15-分析全带-RTL-fileline-证据",
    "level": 3,
    "title": "14.2 逐族判定（按 worst 15 分析，全带 RTL file:line 证据）",
    "text": "| 族 | 条数 | worst | 性质 | 处理方式 | |---|---|---|---|---| | A1 LONG_ENCODING_ALIGN | 24 | -0.496 | 同域 RX_CLK→RX_CLK 单周期解码管线 | 设计评审：DATA_POINT_LAT→K4_FIND→flag_det 可否打一拍（同 0917V1 SHORT 修法）；其余 APR 修线。后续（0929-30）：两分支 RTL 打一拍已落地并服务器实证（SHORT 59/60 / LONG 369/382） | | B CHPI_SD_CTRL 半周期 | 16 | -0.220 | 设计故意 negedge 采样（DTCTL.v:672） | 设计评审：STB/HSR negedge→posedge 可否改 | | A2 SHORT_ENCODING_ALIGN | 6 | -0.444 | 同域，0917V1 RTL 已修但未进网表 | 等下版 APR 网表 | | A3 DESCRAMBLE | 2 | -0.049 | 同域轻微 | 随 APR | | A0 BUFFER_I | 1 | -0.083 | 同域轻微 | 随 APR |"
   },
   {
    "id": "143-深度链路追踪worst-path--0496",
    "level": 3,
    "title": "14.3 深度链路追踪：worst path (-0.496)",
    "text": "DATA_POINT_LAT_reg_13_ → lag_det_reg（同域 RX_CLK，无中间寄存器，单周期）： - LONG_ENCODING_ALIGN.v L310：DATA_POINT_LAT 是对齐后 20-bit 数据寄存器 - L318-341：大 mux（20-to-1 → DATA_ALIGN_PRE，组合） - L346-354：K4_CODE 比较（组合）→ K4_FIND 信号 - 跨模块 → AUTO_EQ_TRAINIG_JUDGE.v L67：flag_det 寄存器 功能语义：flag_det 是 auto-EQ 训练判定标志（准静态：set 一次就保持）。K4_FIND→flag_det 的复位很可能不需要下一拍生效——可修法与 0917V1 SHORT_ENCODING_ALIGN 完全相同（RTL 打一拍或 mc2）。~~待俊杰确认。~~ 后续（0929-30）：G13 两分支 RTL 打一拍已落地并服务器实证，本项不再阻塞。"
   },
   {
    "id": "144-结论",
    "level": 3,
    "title": "14.4 结论",
    "text": "1. 50 条全部是 true path（物理上同域、无中间寄存器、有数据流），没有一条可以当前约束修掉。 2. 但 A1 worst（flag_det/cnt_flag）和 B 族（半周期）可能通过设计修改消除——A1 是准静态标志可打拍，B 是 negedge 采样可改 posedge。 3. A2 的 6 条 SHORT 违例将在下版网表（含 0917V1 RTL 修改）后自动消失。 > 【规律修正 2026-09-20，见案例 16】 本案例归纳的\"直接例化库 cell 无层级层\"结论有误：真规律是 AL9 后缀=叶子 cell（无层）/ 无后缀（CLKINVX4 等包装模块）=层级保留。V3 报表实证两者并存。修正采用双形式防呆写法，且——用户当时的写法本来是对的。"
   },
   {
    "id": "15-案例-15同名--add-生成时钟--MPW-幻影违例负脉宽",
    "level": 2,
    "title": "15. 案例 15：同名 -add 生成时钟 → MPW 幻影违例（负脉宽）",
    "text": "> ⚠️ 归因修正（2026-09-20，见案例 17）：本案例\"同名 -add 双 master 波形合并\"的归因不成立——0920V1 改名为 DPLC_CLK_SHORT 后，MPW 数字（6.334/5.727/-0.607）与改名前一模一样，单一 master 依然负脉宽。真根因是时钟 mux 无 case 的多分支传播（MUX_DPLC_CLK 两条腿 + DTCTL 的 DPLC_MODE_TRUE 选择），rise/fall 沿从不同分支到达、延迟差 2.66ns → 脉宽检查交错配对出负脉冲。改名只解决了 write_sdc 同名只留一条的问题，负脉宽伪影需要 case_analysis 或等效机制根治。"
   },
   {
    "id": "151-现象0920V1-run",
    "level": 3,
    "title": "15.1 现象（0920V1 run）",
    "text": "- MPW 从 0 违例 → 40 条，全部 Related clock: DPLC_CLK，Check: clock_tree_pulse_width - 典型路径 CLKB_L 端口：rise 沿到达 6.334ns、fall 沿到达 5.727ns → actual pulse width -0.607ns（负值，物理不可能），required 0.73，slack -1.337 - 伴生两个症状：hold +4 条（DPLC_CLK 发起的 gating hold 检查，data_cnt_pre_reg）；LONG 腿 DPLC_CLK 生成时钟本轮没物化"
   },
   {
    "id": "152-根因SDC-建模错误",
    "level": 3,
    "title": "15.2 根因（SDC 建模错误）",
    "text": "mux 输出 pin（u_gate_MUX_DPLC_CLK/MUX2X2/O）上两条生成时钟用了同一个名字 DPLC_CLK——两个不同周期的 master（LONG 腿 DCLK_DATA_LONG 3.81ns + SHORT 腿 DPLC_CLK_SHORT_DIV 5.715ns）以 -add 同名定义： 1. write_sdc 对同名多 master 非确定性地只保留一条——实测：0920V0 包留了 LONG 腿、0920V1 包留了 SHORT 腿，两轮行为不同 2. PT 把两个 master 的波形合并在同一个时钟名下 → 脉宽检查时边沿交错配对（rise 来自一个 master、fall 配到另一个）→ 幻影负脉冲 为什么没早发现：既有惯例本来就是正确答案——SD_CLK 引脚上的 4 个变体用的就是 4 个不同名字（SD_CLK_SHORT/LONG/DPLC_SHORT/DPLC_LONG）。违反惯例时没有任何报错，只有两个间接症状（同名只物化一条 + 负脉宽）。"
   },
   {
    "id": "153-修复commit-2734ee3",
    "level": 3,
    "title": "15.3 修复（commit 2734ee3）",
    "text": "两条腿改为不同名字：DPLC_CLK_LONG（master DCLK_DATA_LONG）/ DPLC_CLK_SHORT（master DPLC_CLK_SHORT_DIV）；MPW 列表同步两行；rx 时钟组通配 DPLC_CLK* 天然覆盖。修复验证中（用户重跑 0920V2）。"
   },
   {
    "id": "154-本轮对照其余全部达标",
    "level": 3,
    "title": "15.4 本轮对照：其余全部达标",
    "text": "setup 51/-0.632（上一轮 2 条跨域 gating 假违例已消失，见案例 14 后续）、RX_CLK 35/-0.444、lt/ml/tt 全 0、dplc skew 80 格首次全有数、SEL=0。"
   },
   {
    "id": "16-案例-16V3-过渡态新网表切换--约束完善同轮发生1053-条假违例的定位与一次收口",
    "level": 2,
    "title": "16. 案例 16：V3 过渡态——新网表切换 + 约束完善同轮发生，1053 条假违例的定位与一次收口",
    "text": ""
   },
   {
    "id": "161-背景",
    "level": 3,
    "title": "16.1 背景",
    "text": "V3 = 用户从 DC 找到的第一个有效新网表（新 RTL 重综合：K4_FIND 打拍已进网表、CLKGEN 改名 CLKMUX2X2 / 新增 u_gate_INV_DPLC_CLK_LONG、I2C_ST 重构改用 I2C_CLK_INV 时钟）。网表本身是好的，是新基线——数字爆炸全部是 SDC 侧缺口被新网表暴露。"
   },
   {
    "id": "162-现象0920V3-runwc_cbest",
    "level": 3,
    "title": "16.2 现象（0920V3 run，wc_cbest）",
    "text": "- setup 51 → 1053 条 / -6.865（WCLK1_A_DCLK_LONG 组 320 条 I2C 假族 + gating 79） - hold 1917 / -5.078（+171 与 setup 假族同源） - MPW 37（负脉宽伪影）；DPLC 时钟 4 条定义只物化 1 条"
   },
   {
    "id": "163-三个根因与修复commit-88ac9c5--63809e2",
    "level": 3,
    "title": "16.3 三个根因与修复（commit 88ac9c5 + 63809e2）",
    "text": "| # | 根因 | 修复 | |---|---|---| | 1 | I2C_CLK_INV 未入异步组（爆炸主因）：新网表 I2C_ST 状态机改用 I2C_CLK_INV，而 iic_root_clklist 只有 I2C_CLK → I2C_CLK_INV ↔ WCLK1_A_DCLK 无组关系 → 500ns vs 3.81ns 边沿展开 → 320 条假违例 | iic_root_clklist 加 I2C_CLK_INV | | 2 | DPLC pin 半改：手改 ip_cons 只改了 1/3 处（MUX2X2→CLKMUX2X2），时钟定义链断 | DPLC 链 5 条时钟全定义（1P5_SHORT / SHORT_DIV / LONG_LEG / LONG / SHORT）+ 双形式防呆 pin | | 3 | 配置位假 gating 暴露：79 条 gating 大部分是配置位（DPLC_GROUP 等）准静态使能被按每周期检查 | CPUWR 毯子（2M23 L666 同款）set_multicycle_path 2/1 -through u_.../LC_CPUWR/R_*，G14 标 SUPERSEDED |"
   },
   {
    "id": "164-案例-14-教训修正重要",
    "level": 3,
    "title": "16.4 案例 14 教训修正（重要）",
    "text": "之前归纳的\"直接例化库 cell 无层级层\"是错的。V3 报表实证的真规律： - AL9 后缀 = 工艺叶子 cell（CLKBUFX4AL9）→ pin 路径无中间层（inst/O） - 无 AL9 后缀（CLKINVX4 / MUX2X2 / CLKMUX2X2 / CG_CELL）= 包装模块 → 层级保留（inst/CLKINVX4/O） - 证据：u_gate_INV_SD_CLK_INV/CLKINVX4/O 每轮工作；u_gate_BUF_DPLC_CLK_1P5_SHORT/O 无层——V3 报表实证两者并存 - 流程教训：用户写的 /CLKINVX4/O 本来是对的，AI 拿错误归纳的\"规律\"去推翻——必须先查网表报表证据再动手改别人的正确修改 - 终极方案：双形式防呆 proc（先试 /O 再试 /CLKINVX4/O），网表打平差异免疫"
   },
   {
    "id": "165-G14--毯子的架构升级",
    "level": 3,
    "title": "16.5 G14 → 毯子的架构升级",
    "text": "2M23 用一条毯子 -through LC_CPUWR_*/R_* mc 2/1 盖全部配置位（L666-667），其 L727-732 有被注释的逐 pin 历史——他们也走过打地鼠再改毯子。1V11 采纳同款。审计结论：LC_CPUWR 41 个 reg 全是配置/写接口/帧率慢信号（checksum/match 计数器每帧级，无 ns 级动态）；LC_REG_MAPPING 纯映射 + 3 个配置采样寄存器（R_PWRCP/R_PWRCN_COP、BKDU_SYNC 在动态选通 BIT_ALIGN_PT 下采样配置——选通路径不从配置寄存器出发、不被毯子覆盖、保持全查）。"
   },
   {
    "id": "166-V5-预期修复已入库等-run-验证",
    "level": 3,
    "title": "16.6 V5 预期（修复已入库，等 run 验证）",
    "text": "setup ~40-50 真路径 · gating ~6 · hold ~1746 基线 · MPW 0 · dplc skew 全行。"
   },
   {
    "id": "167-汇报口径预期管理",
    "level": 3,
    "title": "16.7 汇报口径（预期管理）",
    "text": "V3 数字是切换过渡态一次性暴露——邮件重点给 V5 预期轨迹和已确认成果（MPW 清零、K4_FIND 结构消失、DPLC 首次可测、毯子），不渲染\"问题扩大\"。 补充教训（合并自第二份重复写入）：网表切换轮的爆炸要先假设既有约束缺口被暴露，逐族定位归因，不要先怀疑网表；过渡态 ≠ 回归（换网表+补约束同轮发生时，逐族分辨\"新暴露的旧缺口\"与\"真新问题\"，本例 100% 是前者）。"
   },
   {
    "id": "17-心法清单",
    "level": 2,
    "title": "17. 心法清单",
    "text": "1. 先同 corner 对齐，再谈工具差异（案例 2 第一步省掉半天弯路） 2. SEL-004/005 计数是约束链的回归指标（案例 1/5） 3. 空报告 + 哨兵值 = 最隐蔽的假数据源，解析脚本要防呆（案例 3/9）；非法起点的回退报表更危险——数字\"假得合理\"，能混进签核表 4. 例外约束的演进路径：逐条（审计友好）→ 家族合并（可维护）→ 双分支（跨工具安全）（案例 4） 5. 改名/重构必过一遍引用点自检（案例 5） 6. 按扇入矩阵补全集，而不是逐个打地鼠（案例 2） 7. 证据链写到 文件:行号，让下一个接手的人不用重走 8. 诚实的待定 > 错误的收敛；但\"先启用+头部标注待确认\"是更好的中间态（案例 6） 9. 判据先登记再看数据；纯净 A/B（约束 diff=0）是判网表质量的黄金机会（案例 7） 10. 记住例外优先级链 false_path > max_delay > multicycle——它决定哪件工具能用（案例 8） 11. \"改完没变化\"先查三件事：文件投放到调用链认的路径了吗？跑的是 run_pt 还是只 run_summary？改的是脚本还是副本？（案例 9） 12. 宁可留空，不要编数字：解析脚本缺数据就输出空白 + 日志点名，\"暂行填充\"迟早变成假签核（案例 9） 13. \"余量\"是结果不是规格——spec 是绝对值（2ns），余量随 pulse 变化且 5G 方向更宽（案例 10） 14. 分时钟族设检查阈值：幻影时钟给等余量阈值（0.73=1.905−1.175），不要统一给 spec 值（案例 10） 15. pulse=半周期要先验证占空比：非对称链（edges {1 3 4}）低相是 T/3，不是一半（案例 10） 16. 约束值跟哪个轴走先问清楚：速率轴决定 MPW 值，编码轴天然对称（同值 2/0.73）不用分套（案例 11→12） 17. 一个物理时钟同时只能有一个周期：多速率的正确形式是\"两档速率共存于同一 run\"（clk_period 的 RX_CLKP + DPLC_CLKP），不是 case 切换（案例 11→12） 18. case_analysis 不是万能解——先问 per-clock 值能不能解决。 如果每个时钟对象可以带自己的阈值，多模式共存比分模式切换更简洁（案例 12） 19. 同一 pin 上多个 -add 生成时钟必须用不同名字——同名 = master 波形合并 = 边沿配对错乱（幻影脉宽/幻影违例），且 write_sdc 行为不确定（V0 留 LONG 腿、V1 留 SHORT 腿）（案例 15） 20. 负脉宽（actual pulse < 0）是建模伪影的标志性信号——物理不可能，见到就该查时钟定义而不是查后端；同理 2000ns 级边沿展开（案例 14 后续的跨域 gating）也是伪影指纹（案例 15） 21. pin 路径先看例化后缀：AL9 = 工艺叶子 cell（无层级层，inst/O）；无后缀（CLKINVX4/MUX2X2/CLKMUX2X2）= 包装模块（层级保留，inst/CLKINVX4/O）——案例 14 的\"直接例化无层级\"归纳不完整（它只对 AL9 叶子成立）；防呆终稿：双形式回退 proc，两种打平行为都兼容（案例 16） 22. 别拿错误归纳的规律推翻用户的正确修改 23. 修复后数字一字不差 = 归因错误：改名后违例逐位相同（6.334016/5.727087/-0.606930）说明问题不在改名处——数字不动是最干脆的错归因信号（案例 17） 24. mux 无 case 传播的脉宽伪影无法靠改名消除：多分支同时传播 + 边沿交错配对 = 负脉宽固有伪影；根治只有 case_analysis 或等效（单分支传播）机制（案例 17）——V3 里用户写的 /CLKINVX4/O 本来是对的，被\"修正\"成 /O 后又改回；正确流程：先查网表报表里的实际路径（报表 startpoint 就是铁证），再动手（案例 16） 26. MPW 伪影的正解是移检查点，不用 case：时钟对象级 MPW 在无 case 多分支传播下不可计算（worst-case 开沿慢分支 + 闭沿快分支配对），把检查钉在时钟生成点（mux 输出 pin）——每条腿自己的上升/下降沿同一条路，自洽可查（案例 19 后续） 27. 块替换后必须 diff 验证：行数对照 + 关键行存在性检查——\"替换成功\"≠\"内容完整\"（案例 19） 28. -through 对 gating 检查可能不生效；准静态寄存器用 -from 更保险——gating 终点是门控单元不是 D pin，-through 匹配的是数据路径经过的 pin；-from 从寄存器出发对全部终点类型生效（案例 20） 29. 跨网表传递的约束 -to 用时钟对象不用寄存器（-from 落 /CK 稳定，-to 落数据脚 D/D1/D2 随 DC 映射变化）；约束\"不生效\"先查三件套（SEL-004 / report_exceptions.rpt / capture 边沿第几拍）；冲突判定看 write_sdc 落地对象集合是否相交（* 跨 /，R_REG*_F_reg* 匹配不到 _L_）；max_delay 的 -to 层级/* 与 //D 是两种检查，固定值对深时钟树结构性必爆——改完约束 diff 落地产物再跑（案例 21）"
   },
   {
    "id": "18-案例-170920V6修复全部生效假违例清零MPW-37-条伪影为唯一残留",
    "level": 2,
    "title": "18. 案例 17：0920V6——修复全部生效，假违例清零；MPW 37 条伪影为唯一残留",
    "text": ""
   },
   {
    "id": "181-四维对账vs-V3-过渡态全部达标",
    "level": 3,
    "title": "18.1 四维对账（vs V3 过渡态，全部达标）",
    "text": "| 维度 | V3（过渡态） | V6 | 判定 | |---|---|---|---| | setup | 1053 / -6.865 | 49 / -0.632（口径修正见案例 18） | ✅ I2C 320 条假违例全消（I2C_CLK_INV 入组） | | gating | 79 / -6.850 | 15 / -0.632 | ✅ 配置位假检查全消（CPUWR 毯子生效） | | hold | 1917 | 1746 / -5.078 | ✅ 回到 0916 基线，零回归 | | RX_CLK | — | 35 / -0.444 | ✅ 持平（G13 保持） | | SEL | — | 0 | ✅ | | 毯子物化 | — | 44 条 mc（-through LC_CPUWR/R_*） | ✅ | | I2C_CLK_INV 入组 | — | ✅ | ✅ |"
   },
   {
    "id": "182-唯一残留MPW-37-条负脉宽伪影DPLC_CLK_1P5_SHORT",
    "level": 3,
    "title": "18.2 唯一残留：MPW 37 条负脉宽伪影（DPLC_CLK_1P5_SHORT）",
    "text": "- 现象：CLKB_L 等端口 clock_tree_pulse_width，actual pulse -0.607 / -0.584（负值，物理不可能） - 真根因（最终版）：时钟链上的 mux 无 case 时 PT 沿多分支同时传播（MUX_DPLC_CLK 双腿 + DTCTL DPLC_MODE_TRUE 选择），rise/fall 沿从不同分支到达、延迟差 2.66ns → 脉宽检查交错配对出负脉冲。物理上每个真实模式只有唯一路径，不存在脉冲坍缩 - 案例 15 的\"同名 -add\"归因被推翻：改名为 DPLC_CLK_SHORT 后数字一模一样（6.334/5.727/-0.607），单一 master 也一样负脉宽——改名只解决 write_sdc 同名只留一条，负脉宽需 case_analysis 或等效机制根治（用户当前选不折腾，接受伪影/待模拟确认窗口） - 伴生待查：DPLC 时钟物化 1/5——dplc_pin proc 运行但两种形式（/O / /CLKINVX4/O）都未匹配（SEL-005），新网表反相器 pin 真实形式待从数据库/netlist 取证"
   },
   {
    "id": "183-教训",
    "level": 3,
    "title": "18.3 教训",
    "text": "- 修复后数字一字不差 = 归因错误：改名后 MPW 数字逐位相同（6.334016/5.727087/-0.606930），说明问题不在改名处——这是识别\"错归因\"最干脆的信号 - 伪影的根治与收敛要分开：案例 15 的同名问题（write_sdc 不确定性）确实修了也属实；案例 17 的负脉宽是另一个叠加问题，不能混为一谈"
   },
   {
    "id": "184-汇报口径",
    "level": 3,
    "title": "18.4 汇报口径",
    "text": "V3/V6 为切换过渡态：修复全部入库、V6 已验证清零；MPW 37 条为伪影（物理不可能），待模拟确认窗口或后续 case 化处理。"
   },
   {
    "id": "19-未闭环清单",
    "level": 2,
    "title": "19. 未闭环清单",
    "text": "| 项 | 状态 | |---|---| | 网表 A/B 选定：已选 A（gating=15）；翻转条件见案例 7 | ✅ 09/16 | | G2（R_BKDU→BK_ST_reg）：0916 启用、K2-BKDU 间隙待 jjlu；0922 收窄注释，0924 ymzhu 确认不能恢复（24 条 BKDU→PIX_DATA 活路径 −0.16、R_BKDU 裸跨域真实 CDC 风险，修复=RTL 两级同步器非 waiver） | 🟢 | | G9 TRAINING_RESULT / G11 SMT_CS mc：已并入 pending bundle，待 jjlu 评审 | 🟡 | | G10 DPLC_GROUP max_delay 2×：待 jjlu 评审 + POSTPT 验证（组 108→0、required 显示 12.7） | 🟡 | | round5 K1 mc：已生效（96→3），头部标 NOT-YET-CONFIRMED 待评审 | 🟡 | | skew -900：根因已定案并修复（哨兵 + 探针层级 + 非法起点回退；perl/sd/io 已改，本地精确复现验证） | ✅ 09/16 定案 | | SD 输出约束（max_delay 14 ×4 + MPW 2/0.73）：0918V0 run 已验证通过——MPW 0 违例、setup 131→129（R_REG06_F→CLKB 清零）、skew slack 8.729=14−5.271 全受约束、hold 零回归；MPW 值待 jjlu 最终签核确认 | ✅ 09/18 验证 | | skew 修复文件待拷服务器 top/sta/post/common/ 并重跑 run_pt 后复验 4 份时钟报表 | 🔴 待服务器 | | DPLC_CLK 生成时钟（案例 15/17）：0920V6 已出数（80 格全有数）；残留：① MPW 37 条负脉宽伪影（mux 无 case 传播固有伪影，物理不可能，待 case 化或接受）② 时钟物化 1/5（dplc_pin 双形式均未匹配，新网表 pin 真实形式待取证） | ⚠️ 0920V6 | | DCLK_CONFIG_SHORT 相位 FIXME（对 setup 无影响已证明，对 hold 未查） | ⏳ | | RX_CLK 50 条逐族判定（0918V0）：全部 true path；A1 worst（flag_det）+ B 族（negedge 半周期）待设计评审可消除；A2 6 条等下版网表 | ⚠️ 交 APR/设计 | | tt_cworst_25 hold -5.42（C2278/C2272） | ⚠️ 专项 | | 生成时钟 uncertainty=0 | ⚠️ | | wc_cbest 是否作 setup 签核 gate | ⏳ | | skew 合格窗规格（1V11 vs 流程指南） | 🟡 待后端确认 | | DPLC_MODE（R_REG06_F[2]）：当前零违例未放松，冒头按 G10 同模式处理 | 🟢 观察 | | DPLC_CASE=1（3G）签核 run：clk_period.tcl 速率开关已备（RX_CLKP 6.35/3.81），待 jjlu 确认出货模式后跑 | ⏳ | | G10 2×DPLC_CLKP=12.7 表达式在 5G/3G 速率切换下的语义复核 | ⏳ 复核项 |"
   },
   {
    "id": "20-案例-21约束明明写了却不生效三个真凶都在落地环节不在语法0921-POSTPT",
    "level": 2,
    "title": "20. 案例 21：约束明明写了却\"不生效\"——三个真凶都在落地环节，不在语法（0921 POSTPT）",
    "text": ""
   },
   {
    "id": "201-背景",
    "level": 3,
    "title": "20.1 背景",
    "text": "UTC_FRM_CNT 计数器路径（发射寄存器 LC_CPUWR/R_REG00_L_reg_0_，时钟 WCLK1_A_CHPI_DCLK_SHORT 5.715ns；捕获 UTC_FRM_CNT_reg_4_，时钟 RX_CLK 3.81ns）违例 −0.369，但约束文件里明明有对应 multicycle——约束\"写了\"和约束\"生效\"之间，隔着整条落地链。"
   },
   {
    "id": "202-真凶一主案例-to-写寄存器-patternwrite_sdc-落成-DC-网表的数据脚名APR-网表没有--异常被静默丢弃",
    "level": 3,
    "title": "20.2 真凶一（主案例）：-to 写寄存器 pattern，write_sdc 落成 DC 网表的数据脚名，APR 网表没有 → 异常被静默丢弃",
    "text": "- ip_cons 里写 -to .../SHORT_ENCODING_ERROR_CTRL/UTC_FRM_CNT_，PREPT 的 write_sdc 把它展开成 [get_pins {.../UTC_FRM_CNT_reg_5_/D1 .../D2}] 共 16 个脚。 - 为什么是 D1/D2：DC 网表里该寄存器是复合单元 AND2DFFRBQX1AL9 (.D1() .D2())；APR 网表里是普通 DFFRBQX1AL9 ... /D。 - POSTPT 读 postcts.sdc 时报 Warning: No pin objects matched '...UTC_FRM_CNT_reg_5_/D1' (SEL-004) ×16，该 exception 匹配 0 个对象被丢弃；report_exceptions.rpt 里只剩一条 /latch/E 的 clock-gating 异常，数据端一条都没有 → 路径退回单周期检查（capture 边沿 7.620 = 2×3.81）→ 违例。 - 同类受害者：G9 约束 bcc_rx_reply_prdata_reg_0..4,9 的 /D1,/D2 同样被丢（同一份 log 里 56 条 SEL-004）。 - 修复：-to 一律用时钟对象（如 -to RX_CLK），clock 对象落地为 [get_clocks {RX_CLK}]，与网表版本无关。证据：-from R_REG*_F_reg* -to RX_CLK 落地后在 report_exceptions.rpt 里表现为 ... } * RX_CLK cycles=2(start)，正常生效。"
   },
   {
    "id": "203-真凶二怀疑两条-multicycle-一个--start-一个--end-冲突先用落地对象证伪",
    "level": 3,
    "title": "20.3 真凶二：怀疑\"两条 multicycle 一个 -start 一个 -end 冲突\"——先用落地对象证伪",
    "text": "- 用户怀疑 -from R_REG*_F_reg* -to RX_CLK（mc2 -start）与 UTC 专用 mc（-end）冲突。 - 实测（read_cons.log 落地结果）：前者 -from 是 346 个 pin 全部为 _F_ 区域，R_REG00_L 出现 0 次；后者 -from 恰是 8 个 R_REG00_L_reg_*/CK。两个集合完全不相交，不可能有路径同时匹配 → 不是冲突。"
   },
   {
    "id": "204-真凶三ifelse-合并时丢了-D-端点限定max_delay-抓进内部节点--伪违例-38",
    "level": 3,
    "title": "20.4 真凶三：if/else 合并时丢了 /D* 端点限定，max_delay 抓进内部节点 → 伪违例 −3.8",
    "text": "- DPLC 数据发生器约束原为 pt_shell 分支 set_max_delay $DPLC_CLKP -to .../U_DPLC_DATA_GEN//D（6.35ns，只查寄存器 D 脚）；合并/回退时 /D* 丢失，变成 -to .../U_DPLC_DATA_GEN/*，层级内部中间节点（如 data_copy，报告显示 \"internal path endpoint\"）也成了检查点。 - 这种内部端点 required 是裸 6.35，arrival 却含 6.819ns 发射时钟树 → 结构性必爆 −3.815，而正式 run 的 worst 其实只有 −0.4 左右。 - 修复：恢复 //D 与 data_out_tmp*/D*。"
   },
   {
    "id": "205-收尾状态",
    "level": 3,
    "title": "20.5 收尾状态",
    "text": "约束文件收敛为：一个 R_REG* 组（F+L 区域）× 4 个 -to（RX_CLK / OSC_CLK / DCLK_DATA_* / SD_CLK_INV_*）共 8 行 mc，全文件所有 multicycle 统一 2 -start -setup + 1 -start -hold，无数值冲突。旧的 \"R_REG* 爆炸\"（289~1000+ 条违例）是无 -to 的裸 blanket 所致，与带明确 -to 的组约束不是一回事。"
   },
   {
    "id": "206-心法-29",
    "level": 3,
    "title": "20.6 心法 29",
    "text": "-from 落成 /CK 脚（稳定），-to 落成数据脚（D / D1/D2，随 DC 映射单元变化）——跨网表传递的约束，-to 要用时钟，不要用寄存器。 配套三句话： 1. 约束\"不生效\"先查三件套：read_cons.log 里的 SEL-004 警告、report_exceptions.rpt 里异常在不在、report_timing 里 capture 边沿是第几拍。异常被丢是静默的，不报错。 2. 判断约束冲突不要看源码猜，看 write_sdc 落地后的对象集合是否相交；Synopsys 通配符 * 会跨 /，R_REG*_F_reg* 字面含 _F_reg，永远匹配不到 _L_ 寄存器。 3. set_max_delay 的 arrival 含发射时钟树延迟，固定值对深时钟树的结构性必爆；-to /* 和 -to //D 是两种完全不同的检查。每次改完约束，diff 一遍 write_sdc 的落地产物再跑。"
   },
   {
    "id": "21-案例-18setuprpt-双重计数把-report-汇总行当分组加总",
    "level": 2,
    "title": "21. 案例 18：setup.rpt 双重计数——把 report 汇总行当分组加总",
    "text": "症状：0920V6 评估时我把 setup 总数算成 99 条，实际应为 49 条。 根因： - report_setup.csv 每 corner 有 4 行：RX_CLK（路径组）、gating（路径组）、setup.rpt（report 级汇总=总数）、其他 - setup.rpt 行就是总数（49），不是第四个分组 - 我误把 35（RX_CLK）+15（gating）+49（setup.rpt）当成 99 证据：0916 邮件的 64 条就是 setup.rpt 行口径——64 才是正确答案，之后所有轮次的 129/103/99 全是双重计数错误。 修法：数字读法：读 setup.rpt 行，不是分组加总。邮件 md 和汇报图已全部修正（99→49），图副标题写明口径。 教训（心法 25）：读总数读 setup.rpt 行，不是分组加总——分组行之间有重叠（一条路径可能同时属于 RX_CLK 和 gating 组）。连续三轮犯同一个错误，用户抓出来的。"
   },
   {
    "id": "22-案例-19V7-全域爆炸块替换删掉一行-createsourcing-中断全部约束失效",
    "level": 2,
    "title": "22. 案例 19：V7 全域爆炸——块替换删掉一行 create，sourcing 中断、全部约束失效",
    "text": "症状（0920V7 run，\"完全用不了\"）：全域跨域爆炸，各 corner ~1000 条/corner，比 V3（1053）范围更广——这次连时钟组都没了。数字快照（wc_cbest）：setup 1000 条 / -9.84、WCLK1_A_DCLK_LONG 480 条 / -9.71、WCLK1_A_DCLK_SHORT 480 条 / -9.66、I2C_CLK 480 条 / -4.05、I2C_CLK_INV 480 条、WCLK1_A_I2C 480 条、async 488 条 / -7.0、gating 71-75——全部是 sourcing 中断后\"无约束裸奔\"的数字，不代表真实时序。 根因（两层自伤，commit acd2178 修复）： 1. quad-form 块替换误删一行 create：做块替换（起止锚点整段换）时，create_generated_clock -name DPLC_CLK_1P5_SHORT 这一行被一起删掉（全文件 create 38→25 条，13 条差异里混着这条不该删的）→ DPLC_CLK_SHORT_DIV 的 master 缺失 → create 报错 → sourcing 中断 → 后面全部约束（时钟组 / CPUWR 毯子 / G 系列 / SD 输出 max_delay）没有加载 → 全域跨域爆炸。与 V3 的 I2C 爆炸同族但范围更大：这次连组都没了。 2. DPLC_CLK_SHORT 的 -source 也被改错：写成了 buffer pin（位于 master 定义点的上游，非法的 source-master 关系）→ 改回反相器输出 pin（喂 mux I1）。 修复（acd2178）：补回 1P5 create 行（全文件 create 25→26）+ source 修正。 心法 26：块替换后必须 diff 验证——行数对照 + 关键行存在性检查（本次 38→25 的 13 条差异里混着 1 条不该删的 create，只确认了\"替换成功\"没查内容完整性）。心法 27：sourcing 中断 = 约束静默失效的最暴力形式——一行 create 报错可能中断整个约束文件加载，后面几百行约束全部不存在；症状（全域跨域爆炸）与根因（一行缺失）距离极远，排查第一步永远是\"约束到底加载到了第几行\"（read_tcl.log 里最后的行号/内容）。判别特征：爆炸范围覆盖本来互不相干的多个域（I2C + WCLK1_A + async 同时爆）→ 先怀疑 sourcing 中断，再怀疑单点约束错误。"
   },
   {
    "id": "23-案例-20毯子--through---fromgating-检查覆盖差异--用户一次纠正省掉三轮-run",
    "level": 2,
    "title": "23. 案例 20：毯子 -through → -from——gating 检查覆盖差异 + 用户一次纠正省掉三轮 run",
    "text": ""
   },
   {
    "id": "231-背景",
    "level": 3,
    "title": "23.1 背景",
    "text": "0921V1 run：DPLC 时钟4/4 全部物化（通配符 pin 生效），hold 零回归——但 setup 从 49 涨到 57、gating 从 15 涨到 17，worst 从 -0.632 恶化到 -1.099。"
   },
   {
    "id": "232-新增-2-条-gating-违例分析",
    "level": 3,
    "title": "23.2 新增 2 条 gating 违例分析",
    "text": "| 起点寄存器 | worst | 性质 | |---|---|---| | R_REG05_F_reg_6_ | -1.099 | 配置位（_F 族）——毯子应该盖住它！ | | R_REG06_F_reg_2_ | -1.072 | 配置位（= R_DPLC_MODE，_F 族）——同上 |"
   },
   {
    "id": "233-根因-through-对-gating-检查不生效",
    "level": 3,
    "title": "23.3 根因：-through 对 gating 检查不生效",
    "text": "CPUWR 毯子用的是 -through u_.../LC_CPUWR/R_*——但 clock-gating 检查的终点是门控单元（SNPS_CG_CELL 等），不是普通寄存器 D pin。-through 模式匹配需要经过指定 pin 的数据路径，而 gating 检查的路径形态（enable 数据 vs 时钟沿）不走 LC_CPUWR 的输出引脚路径——因此 -through 覆盖不到。 用户指出：改成 -from（从寄存器 cell 出发）就覆盖了——-from 对所有终点类型生效（数据 D pin、gating 使能、mux select）。"
   },
   {
    "id": "234-修复commit-890360d单次完成",
    "level": 3,
    "title": "23.4 修复（commit 890360d，单次完成）",
    "text": "| 变更 | 内容 | |---|---| | 毯子 -through → -from | mc 2/1 -from u_.../LC_CPUWR/R_REG*——覆盖全部配置寄存器的所有终点类型（含 gating） | | G14b 删除 | 被 -from 毯子取代（分 bit 补丁不需要了） | | R_REG00_L mc 2→3 | UTC_FRM_CNT 路径 -0.542ns 跨时钟展开伪影（WCLK1_A_CHPI_DCLK_SHORT 5.715 vs RX_CLK 3.81，最小公共窗口 11.43），mc3 再扩 5.715ns 应清零 |"
   },
   {
    "id": "235-网表版本核对",
    "level": 3,
    "title": "23.5 网表版本核对",
    "text": "| 侧 | 网表 | 关键发现 | |---|---|---| | PREPT（DC） | rep_dir_20260901_3（0901 DC） | DC 给 wrapper 起名 HK1V11_digital_top_CLKINVX4_1（前缀+编号） | | POSTPT（APR） | hmnie/.../timing/latest（0916 APR） | APR 简化回 CLKINVX4 | 两套名字的解法：通配符 pin（u_gate_INV_DPLC_CLK*/*/O）同时匹配。"
   },
   {
    "id": "236-心法-28",
    "level": 3,
    "title": "23.6 心法 28",
    "text": "-through 对 gating 检查可能不生效；准静态寄存器用 -from 更保险——gating 终点是门控单元不是 D pin，-through 匹配的是数据路径经过的 pin；-from 从寄存器出发对全部终点类型生效。用户一次纠正省掉了三轮\"分 bit 补丁→跑→再补\"的循环。"
   }
  ]
 },
 {
  "page": "ch11-violation-atlas.html",
  "pageTitle": "十一、违例归因实战 · 0922 约束收窄 vs DC 违例逐路径精读",
  "sections": [
   {
    "id": "0-一周主线--核心结论",
    "level": 2,
    "title": "0. 一周主线 / 核心结论",
    "text": "2026-09-22，HK1V11 完成 CPUWR 约束\"收窄\"重构（commit 79ef0030 → 61eb5605），新 DC 跑（rep_dir_0922_1456）报出 482 条时序违例。逐路径归因后：106 条（22.0%）确属\"收窄前被旧 multicycle 豁免、收窄后失去豁免、按单周期报出来\"（narrowing_exposed）；335 条（69.5%）是真实违例（genuine），在旧约束下同样是单周期裸奔，与本次约束变化无关；41 条（8.5%）是\"从未被任何约束覆盖\"（never_constrained），因 G13 的 pattern 本身有缺陷、从未匹配到实际更差的 DATA_POINT_LAT_D1_reg*。核心教训有三：① 收窄是有意收紧而非约束 bug，恢复 blanket 豁免会掩盖真检查，需逐 bit 二选一处置；② 代际验证必须看报告头 Date 而非文件时间戳，robocopy 会重置 LastWriteTime；③ 约束 diff 后必须做\"三方时间对齐\"（本地约束修改时间 vs DC 跑时间 vs PT 报告时间），否则拿到的 PT 数字可能是旧代基线。 ---"
   },
   {
    "id": "1-背景与时间线代际验证关键坑",
    "level": 2,
    "title": "1. 背景与时间线（代际验证——关键坑）",
    "text": ""
   },
   {
    "id": "11-事件",
    "level": 3,
    "title": "1.1 事件",
    "text": "2026-09-22，HK1V11 做了一次 CPUWR 约束\"收窄\"重构：将原来宽泛的 R_REG* multicycle 豁免组拆细，剔除 10 个分区共 24 个 B 类 bit（bit 级审计判定的\"裸 per-beat 消费者、无同步器\"位），同时注释掉 G13/G14 两组 from-only multicycle。收窄语义：真正失去豁免的只有三块——(a) 10 分区 24 bit 退出 cpuwr_reg_grp；(b) G13 注释；(c) G14 注释。其余删除项均为死约束或空对，功能无变化。"
   },
   {
    "id": "12-关键时间线必须强调代际对齐这个坑",
    "level": 3,
    "title": "1.2 关键时间线（必须强调\"代际对齐\"这个坑）",
    "text": "| 事件 | 时间 | 证据位置 | |------|------|----------| | 本地 ip_cons 0922 终版修改 | 09-22 14:18 | 本地文件 mtime | | 新 DC 跑（rep_dir_0922_1456） | 09-22 14:37 | dc.log 中 cpuwr_reg_grp 出现 9 次、R_REG 排除标记 54 处、COMMENTED OUT 2026-09-22 签名 3 处 | | 服务器 POSTPT 报告 | 09-21 15:25 | read_cons.log 第 399 行：Created by PrimeTime write_sdc on Mon Sep 21 15:24:21 2026 | | 结论 | PT 报告比新 DC 还早一天 | 这批 PT 数字是旧代基线，新约束的真实 STA 效果要等下一轮 PT |"
   },
   {
    "id": "13-代际验证法重点教训",
    "level": 3,
    "title": "1.3 代际验证法（重点教训）",
    "text": "现象：同步回传包后，用文件时间戳判断\"这批报告是不是新约束跑出来的\"——错。 定位思路：robocopy（或任何跨机器同步）会重置文件 LastWriteTime 为同步时间，文件时间戳反映的是\"文件被拷到本机的时间\"，而非\"文件被生成的时间\"。 证据链： - 真跑时间：看报告文件头部。HK1V11_digital_top.sum.rpt / .rpt 头部有 Date: 行，记录的是 PrimeTime/DC 实际执行时间。 - PT 吃到哪代 SDC：看 read_cons.log 中的 Created by PrimeTime write_sdc on 行。这是 PT 在读取 SDC 时打印的\"SDC 文件内部时间戳\"，由 write_sdc 命令在生成 SDC 时写入。 - DC 是否吃到某版约束：看 dc.log 中的标记串——例如 cpuwr_reg_grp 出现次数、COMMENTED OUT 2026-09-22 日期签名、R_REG 排除标记出现次数。 处理：每次同步包必须做三方时间对齐： 本地约束修改时间 vs DC 跑时间 vs PT 报告时间 (14:18) (14:37) (09-21 15:25) 三者不在同一天 → PT 报告是旧代基线，不能用来评估新约束效果。 结论/遗留：本案例中 PT 报告是旧代，所以本分析中所有 DC 侧数字（452 setup + 30 hold）来自新 DC 跑，而 PT 侧数字仅作旧代基线参照。新约束的真实 POSTPT 效果要等下一轮 PT 跑完。"
   },
   {
    "id": "14-验证命令可复制",
    "level": 3,
    "title": "1.4 验证命令（可复制）",
    "text": "grep -c \"cpuwr_reg_grp\" rep_dir_0922_1456/dc.log # DC 是否吃到新约束（标记串） grep \"Created by PrimeTime write_sdc on\" read_cons.log # PT 吃到哪代 SDC head -20 HK1V11_digital_top.sum.rpt | grep \"Date:\" # 报告头 Date > 坑：robocopy 同步后的 LastWriteTime 是同步时间不是生成时间，代际判定必须用报告头 Date / write_sdc 时间戳 / dc.log 标记串三方对齐——完整五方法见 ch13 §10.2 代际验证法（全站唯一出处）。 ---"
   },
   {
    "id": "2-方法论可迁移重点",
    "level": 2,
    "title": "2. 方法论（可迁移，重点）",
    "text": "> 本节是全文核心。将\"怎么把时序违例归因到约束变化\"拆成六个可迁移步骤，每步讲清：怎么做、为什么、容易踩什么坑。这套方法适用于任何\"约束变更后 QoR 突变\"的排障场景，不限于 multicycle 收窄。"
   },
   {
    "id": "21-归因分析总框架",
    "level": 3,
    "title": "2.1 归因分析总框架",
    "text": "┌─────────────────────────────────────────────────────────────┐ │ Step 1: 代际对齐 │ │ 确认\"这批报告对应哪代约束\"——三方时间对齐 │ │ ↓ │ │ Step 2: 约束 diff │ │ 逐条列出约束变更（删除/新增/修改），标注每项影响面 │ │ ↓ │ │ Step 3: 违例抽取 │ │ 从 DC/PT 报告中完整提取所有违例路径，按 startpoint 模式分组 │ │ ↓ │ │ Step 4: 逐路径归因 │ │ 每条违例路径 → 检查旧版是否覆盖（有 waiver）→ 新版是否排除 │ │ ↓ │ │ Step 5: 三分类汇总 │ │ narrowing_exposed / genuine / never_constrained │ │ ↓ │ │ Step 6: 多模型交叉核对 │ │ 独立重做 + 比对，锁定主线结论 │ └─────────────────────────────────────────────────────────────┘ 为什么这样排：代际对齐是前提（如果报告是旧代的，后面全白做）；约束 diff 是\"假设\"（哪些约束变了）；违例抽取是\"事实\"（哪些路径违了）；逐路径归因是\"匹配\"（事实和假设的交集）；三分类是\"归纳\"；交叉核算是\"验证\"。"
   },
   {
    "id": "22-Step-1代际对齐",
    "level": 3,
    "title": "2.2 Step 1：代际对齐",
    "text": "怎么做： 1. 确认本地约束文件的最后修改时间（git log 或文件 mtime）。 2. 确认 DC 跑的时间（dc.log 头部或目录命名 rep_dir_0922_1456）。 3. 确认 PT 报告的时间（报告头 Date: 行 + read_cons.log 中 Created by PrimeTime write_sdc on 行）。 4. 三方对齐：约束修改时间 ≤ DC 跑时间 ≤ PT 报告时间。若 PT 报告时间 < 约束修改时间，则 PT 是旧代。 为什么：约束工程是链路（ip_cons → write_sdc → sdc_pr → APR → postcts.sdc → POSTPT），任何一环断代，后面的数字都不反映你的修改。 坑： - robocopy/scp 重置文件时间戳 → 看文件 mtime 判代际必错。 - 服务器目录命名（如 rep_dir_0922_1456）只反映 DC 跑时间，不反映 PT 时间。 - 一个同步包可能混多代报告（DC 是新的、PT 是旧的），必须逐文件检查。"
   },
   {
    "id": "23-Step-2约束-diff",
    "level": 3,
    "title": "2.3 Step 2：约束 diff",
    "text": "怎么做： 1. git diff 79ef0030 61eb5605 -- ip_cons/ 拿到约束文件逐行 diff。 2. 逐条列出变更：删除项、新增项、修改项（含 remove_from_collection、set_multicycle_path 参数变化、set_max_delay 变化、-through 变化）。 3. 每项标注：影响面（哪些 startpoint/endpoint 受影响）、是否死约束（从未匹配任何对象）、是否空对（约束组内 0 路径）。 为什么：只有知道\"什么变了\"，才能判断\"哪些违例可能因此出现\"。约束 diff 是归因分析的假设来源。 坑： - 死约束：-through .../R_ 这种字面名（无通配符）从未匹配任何对象（DC CMD-036 报错），write_sdc 0 条 -through——删了无影响，但 diff 里看起来像\"删了一个约束\"。必须检查 DC log 中该约束的匹配计数。 - 空 mc 对：-to OSC_CLK 空 multicycle 对，该组 No paths，从未生效——删了无影响。 - from-only vs to-only vs 双向：from-only（无 -to）是全端点无边界放宽，影响面最大；to-only 只影响指定 endpoint 集合。 - remove_from_collection 不是删除约束：是从 collection 中剔除对象，约束本身还在，只是作用域缩小。"
   },
   {
    "id": "24-Step-3违例抽取",
    "level": 3,
    "title": "2.4 Step 3：违例抽取",
    "text": "怎么做： 1. setup 违例：解析 HK1V11_digital_top_max.rpt（约 228116 行），提取 Startpoint / Path Group / slack (VIOLATED) 三元组。 2. hold 违例：解析 HK1V11_digital_top.rpt 的 min_delay 段，提取 Endpoint / Path Group / slack 三元组。 3. 按 startpoint 模式（寄存器名 + 位宽通配）分组，统计每组条数、worst slack。 4. 与 QoR 汇总表交叉核对（QoR 表按 path group 汇总，可能略差几条，属汇总口径差异）。 为什么：完整、无遗漏的违例列表是归因分析的基础。漏掉任何一组都可能导致分类不完整。 坑： - DC 的 .rpt 文件极大（22 万行），必须用脚本解析而非肉眼翻。 - hold 违例：DC 只在 .rpt 输出汇总表（endpoint + slack），不输出逐跳明细——hold 归因需要反查 netlist（.gv 文件）确认 endpoint 的驱动源。 - QoR 表与逐路径计数可能有 ±3 条差异，属汇总口径（如跨 path group 的路径在 QoR 中归入一个 group），不是漏计。 抽取脚本示例： # 从 max.rpt 提取 setup 违例（Startpoint / Path Group / slack） grep -A2 \"VIOLATED\" HK1V11_digital_top_max.rpt | \\ grep -E \"Startpoint:|Path Group:|slack\" | \\ awk '/Startpoint:/{sp=$2} /Path Group:/{pg=$3} /slack.*VIOLATED/{print sp, pg, $2}' > setup_violations.txt # 从 .rpt 提取 hold 违例（min_delay 段） sed -n '/min_delay/,/^$/p' HK1V11_digital_top.rpt | \\ grep -E \"Endpoint:|slack.*VIOLATED\" | \\ awk '/Endpoint:/{ep=$2} /slack.*VIOLATED/{print ep, $2}' > hold_violations.txt # PowerShell：按 startpoint 模式分组统计 Import-Csv .\\setup_violations.txt | Group-Object { $_.Startpoint -replace '_\\d+_.$', '_' } | Sort-Object Count -Descending | Format-Table Name, Count"
   },
   {
    "id": "25-Step-4逐路径归因核心",
    "level": 3,
    "title": "2.5 Step 4：逐路径归因（核心）",
    "text": "怎么做：对每条（或每组）违例路径，回答三个问题： 1. 旧版是否覆盖？（该 startpoint 在旧约束中是否被某条 multicycle/max_delay 豁免？） 2. 新版是否排除？（该 startpoint 在新约束中是否被 remove_from_collection 剔除 / 约束被注释？） 3. 跨时钟关系：launch clock → capture clock，旧版给几个 launch 周期？新版给几个？ 判定规则： - 旧版覆盖 + 新版排除 → narrowing_exposed（收窄暴露） - 旧版未覆盖 + 新版未覆盖 → genuine（真实违例）或 never_constrained（从未约束，视具体原因） - 旧版未覆盖 + 新版新增 → 不应出现（如果出现了，检查约束写错） 为什么：只有逐路径确认\"旧版确实豁免、新版确实排除\"，才能定性为\"收窄暴露\"。否则就是真实违例或从未约束。 坑： - pattern 匹配陷阱：DATA_POINT_LAT_reg_* 永远匹配不到 DATA_POINT_LAT_D1_reg_*（名字里多了 _D1）。旧版看起来\"对\"，其实是 waiver 没打中目标——这是 never_constrained 而非 genuine。必须用 DC 的 get_pins / get_cells 实际验证 pattern 匹配了哪些对象。 - from-only 的无边界性：set_multicycle_path 2 -start -from R_REG06_F_reg_2_（无 -to）覆盖该 startpoint 的一切 endpoint，包括 clock-gating check。注释掉后，gating check 也失去豁免。 - -through 死约束：-through .../LC_CPUWR/R_ 是字面名，DC 报 CMD-036 \"Can't find objects\"，write_sdc 0 条——从未匹配任何对象，删了无影响。 - -to 寄存器命名差异：DC 中 -to 寄存器被 write_sdc 落成数据脚（普通 DFF 是 /D，AND2DFFRBQX 是 /D1+/D2），APR 网表常为 /D → SEL-004 静默丢弃。规则：-to 用时钟对象形式（如 -to RX_CLK）而非寄存器名。 代表路径逐跳分析模板： Path (max.rpt L39120): Startpoint: R_REG47_F_reg_1_/CK (WCLK1_A_DCLK_SHORT, 4.57ns) → Q (register output) → U265 (CLKNAND2) ← clock gating cell → U266 (AND) → R_HIZ_MIN_SEL (net) → LINK_PANEL_CTRL / CHPI_SD_CTRL: U140 → U161 → U190 → U252 → U192 → U330 → U331 → U52 → U187 → U80 → U56 → U215 → U126 ← 12 级组合 → CS_SIG_ORG_reg / D (RX_CLK) 跨时钟: launch WCLK1_A_DCLK_SHORT (4.57ns 边沿) → capture RX_CLK 旧版: mc2 -start → 给 2 个 launch 周期 新版: 单周期（失去 mc2）"
   },
   {
    "id": "26-Step-5三分类汇总",
    "level": 3,
    "title": "2.6 Step 5：三分类汇总",
    "text": "怎么做：将全部违例路径归入三类： | 分类 | 定义 | 判定依据 | |------|------|----------| | (A) narrowing_exposed 收窄暴露 | 旧版被 multicycle/max_delay 豁免，新版失去豁免 | 旧版覆盖证据 + 新版排除证据 | | (B) genuine 真实违例 | 新旧两版均无豁免，路径本身即违例 | 旧版无覆盖 + 新版无覆盖 + 路径在理想时钟下也违 | | (C) never_constrained 从未约束 | 约束 pattern 从未匹配到该 startpoint | pattern 匹配验证（get_cells 实际计数） | 为什么：三分类直接决定处置策略——(A) 可能恢复窄豁免或 RTL 加同步；(B) 必须综合/RTL 优化；(C) 需要补约束（改 pattern）。一刀切\"恢复所有豁免\"会掩盖 (B) 类真实问题。 坑： - (B) 和 (C) 的边界：如果旧版有一条\"看似覆盖\"的约束但 pattern 实际匹配不到目标对象，那就是 (C) 而非 (B)。必须验证 pattern 实际匹配。 - hold 违例通常不参与收窄归因（multicycle 主要影响 setup），但需单独确认。 - 30 条 hold 中，10 条是 DTCTL 门控 hold（结构性），20 条是 INDATA_SYNC 输入 hold（IO 约束）——均与收窄无关。"
   },
   {
    "id": "27-Step-6多模型交叉核对",
    "level": 3,
    "title": "2.7 Step 6：多模型交叉核对",
    "text": "怎么做： 1. 将同一份分析（约束 diff + 违例列表 + 报告片段）派给多个独立模型（跨批次），各自完整重做归因。 2. 每个模型独立输出三分类计数。 3. 主 agent 比对：(A) 类计数是否一致？路径集合是否相同？(B)/(C) 边界是否有分歧？ 为什么：归因分析中 (B) 和 (C) 的边界判定有主观性（\"这条约束到底算不算覆盖？\"），单模型可能系统性偏差。多模型独立重做可以锁定\"主线结论\"（(A) 类计数和路径集合），分歧只留在 (B)/(C) 边界。 坑： - 不同模型对\"是否计入 hold\"的口径不同（有的计入 genuine，有的单独列），需在比对时统一口径。 - 模型可能\"顺着\"你的假设走（如果你先给了\"这 89 条是收窄暴露\"的暗示），需确保每个模型拿到的是原始材料而非你的结论。 - 批次效应：同一模型在不同批次中可能给出不同结果（如 Qwen3.8-27B 批1 给 169+，K3 批2 给 169），需关注批次内一致性。 ---"
   },
   {
    "id": "3-约束-diff79ef0030-收窄前--61eb5605-收窄后",
    "level": 2,
    "title": "3. 约束 diff（79ef0030 收窄前 → 61eb5605 收窄后）",
    "text": ""
   },
   {
    "id": "31-逐条清单共-12-项",
    "level": 3,
    "title": "3.1 逐条清单（共 12 项）",
    "text": "| # | 变更项 | 类型 | 影响 | |---|--------|------|------| | 1 | -through .../LC_CPUWR/R_ blanket mc2/1 | 删除 | 无影响：R_ 是字面名（无通配符），从未匹配任何对象（DC CMD-036 报错，write_sdc 0 条 -through），属死约束 | | 2 | cpuwr_reg_grp：宽 R_REG*（F+L 全含）→ remove_from_collection 剔除 10 个分区 | 收窄（核心动作） | 直接暴露 89 条 RX_CLK setup 违例。保留三对 mc：-to RX_CLK / -to DCLK_DATA_* / -to SD_CLK_INV_*，均为 2 -start -setup / 1 -start -hold | | 3 | -to OSC_CLK 空 mc 对 | 删除 | 无影响：0921V3 中该组 No paths，从未生效 | | 4 | G13 DATA_POINT_LAT_reg_* mc2/1（from-only） | 注释掉 | 暴露 15 条 RX_CLK setup 违例（含 clock-gating 检查） | | 5 | G14 三对 from-only mc（R_REG05_F[6] CH_SEL / R_REG06_F[2] DPLC_MODE / R_REG06_F[7]），且移入 pt_shell guard | 注释掉 | 暴露 2 条 DPLC_CLK_LONG gating setup 违例（R_REG06_F[2]→DTCTL 时钟门控） | | 6 | G1/G2：R_REG03_L(BKDU)→PIX_CLK_EN/PIX_DATA/BK_ST 四对 | 注释掉 | DC 侧影响并入第 2 项（R_REG03_L 已整组剔除）；BKDU 的 bare per-beat 消费链是审计认定的 B 类 | | 7 | R_REG03_L→BKDU_SYNC/CS_SYNC/R_PWRCP_COP + LD_F_SYNC | 保留，未变 | 无变化 | | 8 | R_REG00_L→ANCTL L_CNT/F_CNT | 保留，未变 | 无变化 | | 9 | R_REG00_L -to RX_CLK（时钟对象形式） | 新增 | write_sdc 兼容修复（避免冻 D1/D2 变 SEL-004）；覆盖面与旧等价；本次无相关违例，证明生效 | | 10 | K1 LONG 实例对（LONG_ENCODING_ALIGN/K1_FIND_LATCH→R_REG*_F 等） | 新增 | 补覆盖，无违例 | | 11 | DPLC no-from set_max_delay 两对（-to U_DPLC_DATA_GEN//D 等） | 保留+审计注记 | pending 设计确认，非本次违例来源 | | 12 | G10 max_delay（R_REG06_F_reg_7* / R_REG00_F_reg_6*） | 保留，移入 pt_shell guard | DC 侧本来也匹配不到（reg[n] 命名），无变化 |"
   },
   {
    "id": "32-收窄语义总结",
    "level": 3,
    "title": "3.2 收窄语义总结",
    "text": "真正失去豁免的只有三块： | 块 | 涉及路径 | 来源变更项 | |----|----------|-----------| | (a) 10 分区 24 bit 退出 cpuwr_reg_grp | 89 条 RX_CLK setup | 第 2 项 | | (b) G13 注释 | 15 条 RX_CLK setup（DATA_POINT_LAT） | 第 4 项 | | (c) G14 注释 | 2 条 DPLC_CLK_LONG setup（R_REG06_F[2]） | 第 5 项 | 其余删除项（第 1、3 项）均为死约束或空对，功能无变化。"
   },
   {
    "id": "33-关键约束-Tcl-原文diff-相关",
    "level": 3,
    "title": "3.3 关键约束 Tcl 原文（diff 相关）",
    "text": "# ===== 旧版（79ef0030）：宽 R_REG* 全含 ===== set cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG}] # 覆盖 F+L 全部 R_REG 寄存器，约 60+ 个 bit set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to [get_clocks RX_CLK] set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to [get_clocks RX_CLK] set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ DCLK_DATA_}]] set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ DCLK_DATA_}]] set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ SD_CLK_INV_}]] set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ SD_CLK_INV_}]] # G13: DATA_POINT_LAT from-only set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ DATA_POINT_LAT_reg}] set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ DATA_POINT_LAT_reg}] # G14: R_REG06_F[2] DPLC_MODE from-only set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ R_REG06_F_reg_2_}] set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ R_REG06_F_reg_2_}] # 死约束（从未匹配） set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ R_REG}] -to [get_clocks RX_CLK] -through [get_pins -hier -filter {name =~ /LC_CPUWR/R_}] # ===== 新版（61eb5605）：收窄后 ===== set cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG}] # 剔除 10 个分区（共 24 个 B 类 bit） remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG00_L_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG03_L_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG33_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG34_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG40_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG41_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG46_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG47_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG56_F_}] remove_from_collection $cpuwr_reg_grp [get_cells -hier -filter {name =~ R_REG57_F_}] # 保留三对 mc（仅对剩余对象生效） set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to [get_clocks RX_CLK] set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to [get_clocks RX_CLK] set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ DCLK_DATA_}]] set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ DCLK_DATA_}]] set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ SD_CLK_INV_}]] set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to [get_clocks -of_objects [get_pins -hier -filter {name =~ SD_CLK_INV_}]] # G13: 注释掉 # set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ DATA_POINT_LAT_reg}] # set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ DATA_POINT_LAT_reg}] # G14: 注释掉（移入 pt_shell guard） # set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ R_REG06_F_reg_2_}] # set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ R_REG06_F_reg_2_}] # 新增：R_REG00_L -to RX_CLK（时钟对象形式，write_sdc 兼容修复） set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ R_REG00_L_reg}] -to [get_clocks RX_CLK] set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ R_REG00_L_reg}] -to [get_clocks RX_CLK] # 新增：K1 LONG 实例对 set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ *LONG_ENCODING_ALIGN*K1_FIND_LATCH*}] -to [get_pins -hier -filter {name =~ *R_REG*_F_reg*_D*}] set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ *LONG_ENCODING_ALIGN*K1_FIND_LATCH*}] -to [get_pins -hier -filter {name =~ *R_REG*_F_reg*_D*}]"
   },
   {
    "id": "34-剔除的-10-个分区明细",
    "level": 3,
    "title": "3.4 剔除的 10 个分区明细",
    "text": "| 分区 | 时钟域 | B 类 bit 数 | 功能描述 | |------|--------|-----------|----------| | R_REG00_L | L (Low) | 1 | ANCTL 计数相关（[0]） | | R_REG03_L | L (Low) | 1 | BKDU（bare per-beat 消费者，[2]） | | R_REG33_F | F (Fast) | 3 | UTC 比较（R_UTC/R_FRM_CHK_MODE，[4:6]） | | R_REG34_F | F (Fast) | 1 | HIZ_SEL（组合门控 LD_F_ECO，[0]） | | R_REG40_F | F (Fast) | 1 | R_DBC_VBK_ON（B 类锚点） | | R_REG41_F | F (Fast) | 3 | DBC / R_DBC_WIDTH_OPT（HSR 活计数器目标，[0:2]） | | R_REG46_F | F (Fast) | 1 | TP_F_AHEAD（活 TP_WIDTH_CNT 比较阈值，[3]） | | R_REG47_F | F (Fast) | 6 | HIZ_MIN_SEL/VAL（裸进 TP 计数器，[1:6]） | | R_REG56_F | F (Fast) | 4 | UTC 阈值（[0:3]） | | R_REG57_F | F (Fast) | 3 | UTC 阈值（[0:2]） | | 合计 | — | 24 | — | ---"
   },
   {
    "id": "4-违例抽取方法与总量",
    "level": 2,
    "title": "4. 违例抽取方法与总量",
    "text": ""
   },
   {
    "id": "41-setup-违例",
    "level": 3,
    "title": "4.1 setup 违例",
    "text": "来源：HK1V11_digital_top_max.rpt（约 228116 行） 解析 Startpoint / Path Group / slack (VIOLATED) → 452 条 | Path Group | 条数 | 备注 | |------------|------|------| | RX_CLK | 284 | 含 89 条收窄暴露 + 15 条 G13 + 41 条 _D1 + 139 条真实数据通路 | | WCLK1_A_DCLK_SHORT | 139 | 全部真实 | | DCLK_DATA_MUX_SHORT | 23 | 全部真实 | | SD_CLK_INV_DPLC_LONG | 4 | 真实（gating check） | | DPLC_CLK_LONG | 2 | G14 收窄暴露 | | 合计 | 452 | 与 QoR 表 287 略差 3 条为汇总口径 |"
   },
   {
    "id": "42-hold-违例",
    "level": 3,
    "title": "4.2 hold 违例",
    "text": "来源：HK1V11_digital_top.rpt min_delay 段 → 30 条 | Path Group | 条数 | worst | 备注 | |------------|------|-------|------| | SD_CLK_INV_SHORT | 4 | -4.19 | DTCTL 门控 hold（结构性） | | SD_CLK_INV_LONG | 4 | -2.66 | 同上 | | DPLC_CLK_SHORT | 2 | -1.14 | 同族 | | RX_CLK | 20 | -0.39 | INDATA_SYNC 输入同步器 hold（IO 约束） | | 合计 | 30 | — | DC 未输出 hold 逐跳明细 |"
   },
   {
    "id": "43-总计",
    "level": 3,
    "title": "4.3 总计",
    "text": "482 条违例路径（452 setup + 30 hold） ---"
   },
   {
    "id": "5-逐路径归因",
    "level": 2,
    "title": "5. 逐路径归因",
    "text": ""
   },
   {
    "id": "51-RX_CLK-组284-条",
    "level": 3,
    "title": "5.1 RX_CLK 组（284 条）",
    "text": "RX_CLK 组是本次收窄影响最大的组，284 条中：89 条收窄暴露 + 15 条 G13 + 41 条从未约束 + 139 条真实数据通路。 > 0930 状态总览：89 条已终局闭环（67 条全消 = 65 条组宽 mc 覆盖 + 2 条 DPLC 窄 mc，BKDU 24 条待 RTL 两级同步器）；G13 56 条（15+41）RTL 打一拍已落地、服务器实证（59/60 + 420b 52/52 + 放量 369/382），待下次 DC run 验收；RX 数据通路 139 条 upsize 先行（RX_CLK_DATA 提权组 weight3 a6230772，X4 兜底）。逐组处置详见 ch15《记忆唤醒》。 ✅ 1004V0 DC 复核（rep_dir_1003）· 452 → 11 条 · 已清零组逐项见下方绿色标记 1004V0 DC 复核结果总览（点击展开） 1003 复跑（2026-10-02，vs 本页基线 rep_dir_0922_1456）：setup 违例 452 → 11 条（−97.6%），worst −1.45 → −0.01，负 slack 组 5→1。本页各已清零组的独立\"已闭环\"标记：§5.1.1 cpuwr 65 条全消（40_F 23 / 47_F 13 / 33_F 12 / 56_F 11 / 57_F 6，含 UTC 29 与 AABB/VPS 23）✅、§5.5 DPLC_MODE 2 条（原 2 条已消失；后继组 DPLC_CLK_LONG 现 worst +1.01；\"+4.12\" 为 default 组另一条，基线 +4.40）✅、§5.1.2/5.1.3 G13 56 条（worst −1.31→族内 MET worst 0.00（贴线））✅。BKDU 24 条 1003 复核为单拍 MET（原 24 条现 +1.18 全 MET（DCLK_DATA_MUX_LONG 组）；RX_CLK 组的 +0.02×11 系域重构新生贴线路径（PIX_DATA_ASYNC 端点）、mc 排除未松），但 RTL 两级同步器仍未实施、真 CDC 待办保留。残留 11 条定性 + 全量扫描新发现（BOE 域迁移 / jjlu 编译树 / 本地仓库代际缺口）见 ch16 · 1004 DC 复核（四模型交叉）。 #### 5.1.1 89 条 = 收窄剔除的 R_REG* 分区（全部 narrowing_exposed） startpoint 模式均在 LC_CPUWR 下： | startpoint 模式 | 条数 | worst | 旧版覆盖证据 | 新版排除证据 | |----------------|------|-------|-------------|-------------| | R_REG03_L_reg_2_（BKDU） | 24 | -0.16 | 旧 grp 为宽 R_REG*，mc2 -start -to RX_CLK 覆盖；另有 G1/G2 -to PIX_DATA/PIX_CLK_EN | 新版 remove R_REG03_L_*；G1/G2 注释 | | R_REG40_F_reg_1_/_0_/_6_ | 23 | -1.00 | 旧宽组 mc2 | remove R_REG40_F_reg*（[7] R_DBC_VBK_ON 为审计 B 类锚点，整分区剔出）；[0:1] AABB 0924 + [6] VPS_EN_0 0928 确认一次性初始化配置 → 逐 bit 翻案审查通过，0928 整分区回归组宽 mc（remove 10→1 终局仅剩 BKDU，窄 mc 块删除），23 条全闭环 | | R_REG47_F_reg_7_/_1_ | 13 | -1.45（原全局 WNS） | 旧宽组 mc2 | remove R_REG47_F_reg*（HIZ_MIN_SEL/VAL 裸进 TP 计数器）；0928 ymzhu 确认 mc2/1（-to RX_CLK）已加，13 条全闭环，全局 WNS −1.45 消失；随后 [6:2] HIZ_MIN_VAL 补审翻案（_reg47_rejoin_audit.md：SET 锥不含 HIZ、>= 自愈、锥活防 PVT 复发）→ 整分区回归组宽 mc（commit 769b213f），窄 mc 块删除 | | R_REG33_F_reg_6_/_4_ | 12 | -0.34 | 旧宽组 mc2 | remove R_REG33_F_reg*（R_UTC/R_FRM_CHK_MODE 比较活 UTC 计数器）；✅ 0928 mc 闭环 12 条（[4]×4 worst −0.34 + [6]×8 worst −0.09）→ 翻案后整分区回归组宽 mc | | R_REG56_F_reg_1_/_3_ | 11 | -0.36 | 旧宽组 mc2 | remove R_REG56_F_reg*（UTC 阈值）；✅ 0928 mc 闭环 11 条（[3]×5 worst −0.36 + [1]×6 worst −0.17）→ 翻案后整分区回归组宽 mc | | R_REG57_F_reg_1_ | 6 | -0.88 | 旧宽组 mc2 | remove R_REG57_F_reg*（UTC 阈值）；✅ 0928 mc 闭环 6 条（[1]×6 worst −0.88，9 级锥）→ 翻案后整分区回归组宽 mc | > UTC 29 条 0928 mc 闭环判据（commit 1c447cd1）：同一对 mc2/1（-to RX_CLK），bit-exact -from 共 5 bit（R_REG57_F[1]、R_REG33_F[4]/[6]、R_REG56_F[3]/[1]，bit 精确不加宽——R_MON_DC_VOL 未验不罩）。双重判据：① ymzhu 时序版——寄存器帧以 3 地址/拍写入，0x21/0x38/0x39 = 行 33/56/57、FBANK 收尾 0x44 = 行 68，均非最后一拍（对比 BKDU 反例的\"配置末尾写\"）；② \"钳死\"结构——UTC 计数器使能关时恒清零（SHORT_ENCODING_ERROR_CTRL.v:33/76-79、LONG_ENCODING_ERROR_CTRL.v:193-218），CNT=0 < 最小 THD(2) → mc 垃圾窗内比较输出恒 0，不可能假脉冲。至此 89 条收窄暴露仅剩 BKDU 24 条（定案不加 mc、走 RTL 两级同步器，待实施）。分析报告：_reg33/56/57_mc_analysis.md、_hiz_min_sel_mc_phase_analysis.md。 > 0928 终局（commit 6b5a2394 + 769b213f + 664acef2）：9 分区（R_REG00_L + R_REG33/34/40/41/46/47/56/57_F）经逐 bit 翻案审查（_group_rejoin_audit.md + _reg47_rejoin_audit.md + _reg_audit_C.md）后整组回归 cpuwr_reg_grp 宽 mc——remove 列表 10→1（只剩 R_REG03_L-BKDU 一个），AABB/UTC/R_REG47_F/FSYNC 四组窄 mc 块全删；G14 退役、其 bit2 DPLC_MODE 的 2 条 DPLC_CLK 门控违例改由新纪律窄 mc（-from R_REG06_F_reg_2_ -to DPLC_CLK_*，双分支命名）闭环。休眠 B 类锚点（DBC_VBK_ON/HIZ_SEL/DBC/TP_F_AHEAD/HIZ_MIN_VAL）全部翻案：实为端口换名/门控装载/配置期钳制的 AABB 同构结构。回归检查点：下次 run BKDU 24 条必须仍单拍违例可见 + 其余 67 条全消（65 组覆盖 + 2 DPLC 窄 mc） + SEL-004 无新增。0930 状态：检查点达成——0928 全量 320bit 复审全绿，组宽 mc 终局闭环（cpuwr_reg_grp 仅排除 R_REG03_L/BKDU，mc2/1 × RX_CLK/DCLK_DATA_\\/SD_CLK_INV_\\ 在役，四组窄 mc 全删）；闭环口径 = 67 条全消（89−24=65 组覆盖 + 组8 DPLC 2 条），BKDU 24 条 RTL 两级同步器仍待实施（详见 ch15《记忆唤醒》）。 | 小计 | 89 | — | — | — | 报告定位（89 条逐条行号）：全部 89 条都在同一个文件—— SYNTHESIS/ip/syn_HK1V11_digital_top/dc/rep_dir_0922_1456/HK1V11_digital_top_max.rpt（全文 228116 行）。 该报告共 4338 个路径块，其中 452 个 slack (VIOLATED)（= DC 报告 452 条 setup 违例，逐块核对吻合）。 每条路径块从 Startpoint: 行开始、到末尾 slack (VIOLATED) 行结束（约 56 行/条）；下表行号均为 Startpoint 行，6 个分区的块在报告中与其他路径交错分布（非连续区间）： | startpoint 分区 | 条数 | 首条 Startpoint 行 | 末条 Startpoint 行 | worst 行 | |----------------|------|-------------------|-------------------|---------| | R_REG03_L_reg_2_ | 24 | L53274 | L54562 | L53274（−0.16） | | R_REG40_F_reg_{0,1,6}_ | 23 | L40104 | L53224 | L40104（−1.00） | | R_REG47_F_reg_{1,7}_ | 13 | L39120 | L57050 | L39120（−1.45，原全局 WNS，0928 mc 后消失） | | R_REG33_F_reg_{4,6}_ | 12 | L48730 | L55444 | L48730（−0.34） | | R_REG56_F_reg_{1,3}_ | 11 | L48542 | L54742 | L48542（−0.36） | | R_REG57_F_reg_1_ | 6 | L40642 | L41600 | L40642（−0.88） | 最快查法：编辑器里直接搜 R_REG47_F_reg_1_ / R_REG03_L_reg_2_ 等 startpoint 名（每个分区的所有块都能一次搜出），或按上表行号直接跳转。 代表路径（worst -1.45，max.rpt L39120）： R_REG47_F_reg_1_/CK (WCLK1_A_DCLK_SHORT, 4.57ns) → Q (register output) → U265 (CLKNAND2) ← clock gating cell → U266 (AND) → R_HIZ_MIN_SEL (net) → LINK_PANEL_CTRL / CHPI_SD_CTRL: U140 → U161 → U190 → U252 → U192 → U330 → U331 → U52 → U187 → U80 → U56 → U215 → U126 ← 12 级组合 → CS_SIG_ORG_reg / D (RX_CLK) 跨时钟: launch WCLK1_A_DCLK_SHORT (4.57ns 边沿) → capture RX_CLK 旧版: mc2 -start → 给 2 个 launch 周期 新版: 单周期（失去 mc2）→ 12 级组合在单周期内来不及 定性：形式上 100% 是收窄暴露。但 0921/0922 bit 级审计把这 24 bit 定为 B 类（裸 per-beat 消费者、无同步器），收窄是有意的收紧——其中相当一部分语义上是真检查（尤其 R_REG33/56/57 的 UTC 比较链、R_REG47 的 HIZ_MIN/TP 计数链），不是\"变化之前是对的\"。需逐 bit 由设计确认： - 一次性配置（HIZ 类）→ 恢复窄豁免（R_REG47_F 已 0928 定案并实施 mc2/1（-to RX_CLK），13 条闭环：初判 B 类后经 SET 路径分析翻案——TP_ACT0_SET_OK 不含 HIZ 锥（CHPI_SD_CTRL.v:201/:177），垃圾值不可能造假脉冲，唯一危害是写入拍 ±2 撞上活动行脉冲，而 HIZ 仅寄存器配置阶段写、运行期不热改 → 垃圾窗落在无人消费时段，mc 安全） - 运行时每拍消费（UTC 比较类）→ RTL 加同步/使能门控（0928 更新：UTC 三分区 29 条已定案 mc 闭环（commit 1c447cd1），走的是\"帧相位门控 + 钳死结构\"路线而非 RTL 改动——写窗非最后一拍 + 计数器使能关时恒清零使垃圾窗比较输出恒 0，见 5.1.1 判据块） > 方法论（0928 定案）：\"配置末尾写 + 立马生效\"不能 mc（BKDU 反例）；\"配置中段写 + 消费者后级才激活 / 帧相位门控\"可以 mc。 #### 5.1.2 15 条 DATA_POINT_LAT（G13 注释，narrowing_exposed） | 字段 | 值 | |------|-----| | startpoint 模式 | DATA_POINT_LAT_reg_* | | 条数 | 15 | | worst | -1.31 | | 旧版覆盖 | G13 mc2 -start -from DATA_POINT_LAT_reg_*（from-only，覆盖一切 endpoint 含 gating check） | | 新版排除 | 0922 注释掉 G13 | | 定性 | narrowing_exposed（G13 注释是有意动作，注释中预留了回归口） | 代表路径（L39296）： DATA_POINT_LAT_reg_13_/Q → U212 → U213 → U14 → U36 → U214 → U217 → U205 → U16 → U233 → U234 → U266 （约 11 级组合） → SNPS_CG_CELL_DCLK_DATA_POINT_LAT_reg_0 / latch （RX_CLK 的 clock-gating 检查） 跨时钟: launch DCLK_DATA_POINT_LAT → capture RX_CLK（gating check） 旧版: G13 from-only mc2 → 覆盖一切 endpoint 新版: 注释 → 单周期 回归口：0922 注释中写明： > if a next run shows violating paths whose startpoint matches LONG_ENCODING_ALIGN/DATA_POINT_LAT_reg*, reconsider > 0928 恢复前审查裁决（_g13_datapoint_audit.md）：❌ 不可恢复 mc，15+41 条重分类为真实数据通路。 实读推翻\"准静态\"假设：DATA_POINT_LAT/_D1 不是配置寄存器——是解串器位对齐桶形移位选择寄存器（RX_CLK 域，K 码事件锁存对齐相位 → 20:1 桶形 mux → K1-K4 等值比较 → 每拍捕获；_D1 为 RTL 显式二级）。双判据全不过：更新恰在 idle→data 转换沿（KCODE_REG_PE 触发=非零字出现，流上正有真数据，无无人消费窗）；消费者无 load-enable；漏 K1/K4=丢行/帧边界不自愈。处置：交综合（retime/upsizing 桶形+比较锥）或 RTL 预相移重构（mux 移到 1bit 结果侧），与 139 条 CONFIG_DATA 同桶。0918 waiver\"临时豁免\"定性正确。0930 进展：两分支 RTL 打一拍已落地（SHORT df3e7d32→v2 4a4cd776→v3 16e653e3；LONG v4.1 451211a0 → v4.2 3d51348b 终态）并服务器实证（59/60 + 420b 52/52 + 放量 369/382）——420b 波形深藏装载拍回归已由 v4.2 LAT_EFF 装载拍旁路修复（差分 TB 与 live 严格 +1 全 0 差异、评审 PASS，遗留后端 STA 覆盖新锥），56 条清零待下次 DC run 验收（按 v4.2 重签，详见 ch15《记忆唤醒》）。 ✅ 已闭环 · G13 56 条（15 LAT + 41 LAT_D1）· 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开，覆盖本节 15 条 + §5.1.3 41 条） 1003 复跑验收达成（v4.2 重签口径）：G13 族 56 条 = 15 条 DATA_POINT_LAT + 41 条 DATA_POINT_LAT_D1 全部归零，worst −1.31 → 族内 MET worst 0.00（贴线；此前 \"+1.11\" 系单条路径值 DECODE D_reg_5_→KEY_SHIFT_JUDGE1，非族内 worst；族内另余 1 条 −0.01 CG latch 残留）；G13 waiver 两 run 均保持 OFF，单拍口径真实（清零来自 v4.2 打一拍结构性切短，非豁免）。残留 1 条 −0.01（SHORT DATA_POINT_LAT_D1_reg_13_ → DATA_POINT_LAT_TMP CG latch，v4.2 新锥）非原 56 条家族、另列追踪。详见 ch16 · 1004 DC 复核。 #### 5.1.3 41 条 DATA_POINT_LAT_D1（从未约束，C 类） | 字段 | 值 | |------|-----| | startpoint 模式 | DATA_POINT_LAT_D1_reg_*（SHORT_ENCODING_ALIGN 为主） | | 条数 | 41 | | worst | -1.31 | | 旧版覆盖 | 无：G13 pattern DATA_POINT_LAT_reg_* 从未匹配过 DATA_POINT_LAT_D1_reg_*（名字里多了 _D1） | | 新版排除 | 无（本来就没约束） | | 定性 | never_constrained（C 类） | 证据：0922 注释中写明： > 0921V3 的 20 条近限路径是 _D1 起点且 NOT matched by this waiver pattern 即这 41 条在新旧两版都是单周期，只是这次 RTL/综合结果恶化到违例。若确认 D1 与本尊同为准静态，应把 waiver 改指 _D1_reg*（或 RTL 修）。 > 0928 审查修订：D1 与本尊都不是准静态配置——同为位对齐桶形移位选择寄存器（见 5.1.2 裁决），❌ 不可恢复 mc。41 条与 15 条合并定性：真实数据通路，交综合（retime/upsizing）或 RTL 预相移重构。 代表路径（L39374）：endpoint 同样是 SNPS_CG_CELL_DCLK_DATA_POINT_LAT_TMP_reg_0/latch（gating check）。 #### 5.1.4 139 条纯数据通路寄存器（真实违例 B 类） | startpoint 模式 | 模块 | 条数 | worst | 证据 | |----------------|------|------|-------|------| | o_keep_reg_* | LONG_ENCODING_DESCRAMBLE | 60 | -0.60 | L44108: o_keep_reg_2_ → … → BIT_COUNT_reg_6_(RX_CLK)，同域解扰→输出计数，任何版本均无 waiver | | rx_bit_cnt_reg_* | LONG_ENCODING_DECODE | 46 | -0.85 | L40964: rx_bit_cnt_reg_3_ → … → o_data_reg_12_(RX_CLK) | | boe_bcc_prescale(_cnt)_reg_* | BOE_AUTO_EQ_BCC_CTRL 的 u_boe_rx_bcc_decoder | 26 | -1.14 | L39458: boe_bcc_prescale_reg_2_ → … → sample_mask_cnt_reg_5_(RX_CLK) | | bcc_rx_reply_time_cnt / CS_SIG_ORG / bcc_receive_state / cnt_7b / o_raw_idx | 各 | 1~3（合计 6） | -0.51 | 数据通路/状态机 | | 小计 | — | 139 | — | RX 域内部真实关键路径（理想时钟即违例），与收窄无关，需综合策略/RTL 优化 | > 0930 状态（组4）：RX_CLK_DATA 提权组 weight3 已落地（commit a6230772），逻辑主导 → upsize 先行，X4 兜底（详见 ch15《记忆唤醒》）。"
   },
   {
    "id": "52-WCLK1_A_DCLK_SHORT-139-条真实违例",
    "level": 3,
    "title": "5.2 WCLK1_A_DCLK_SHORT 139 条（真实违例）",
    "text": "| 字段 | 值 | |------|-----| | startpoint | 全部 = LONG_ENCODING_OUTPUT/CONFIG_DATA_reg_*（配置包解码载荷，非 cpuwr 配置 bank） | | 条数 | 139（CONFIG_DATA_reg_2_ 为主） | | worst | -0.11 | | 路径形态 | CONFIG_DATA_reg_2_(DCLK_CONFIG_MUX) → LC_CHPI_DECODE U38/U18 → CHPI_CONFIG_L0 U15 → LC_CPUWR U28… → R_REG*_reg/D (WCLK1_A)，即 CHPI 配置写通路，跨 DCLK_CONFIG→WCLK1_A | | 旧版覆盖 | 唯一可能沾边的 -through LC_CPUWR/R_ blanket 是死约束（0 匹配） | | 定性 | genuine（轻微，-0.11）setup 问题，新旧两版均无豁免 |"
   },
   {
    "id": "53-DCLK_DATA_MUX_SHORT-23-条真实违例",
    "level": 3,
    "title": "5.3 DCLK_DATA_MUX_SHORT 23 条（真实违例）",
    "text": "| 字段 | 值 | |------|-----| | startpoint | 全部 PIX_DATA_reg_8_/9_/14_/18_（SHORT/LONG_ENCODING_OUTPUT） | | endpoint | CENTER1/DTCTL/PIX_DATA_D_reg_*（DCLK_DATA_MUX 同域） | | 条数 | 23 | | worst | -0.43 | | 旧版覆盖 | 旧 G1/G2 的 -to PIX_DATA_reg* 只对 R_REG03_L 起点生效，与本组起点无关 → 从未豁免 | | 定性 | genuine，真实数据通路问题（可考虑 K1 式流水或让 DC retime） |"
   },
   {
    "id": "54-SD_CLK_INV_DPLC_LONG-4-条真实违例",
    "level": 3,
    "title": "5.4 SD_CLK_INV_DPLC_LONG 4 条（真实违例）",
    "text": "| 字段 | 值 | |------|-----| | startpoint | DTCTL/data_cnt_pre_reg_3_/4_（DCLK_DATA_MUX 活计数器） | | endpoint | DTCTL/C2282/C2276（DPLC_CLK 的 clock-gating AND 使能脚 I2） | | 条数 | 4 | | worst | -0.36 | | 旧版覆盖 | 从未被任何 waiver 覆盖（G14 只管 config bit 起点） | | 定性 | genuine，数据计数器对生成时钟的门控 setup 检查 |"
   },
   {
    "id": "55-DPLC_CLK_LONG-2-条G14-注释narrowing_exposed",
    "level": 3,
    "title": "5.5 DPLC_CLK_LONG 2 条（G14 注释，narrowing_exposed）",
    "text": "| 字段 | 值 | |------|-----| | startpoint | R_REG06_F_reg_2_（R_DPLC_MODE） | | endpoint | DTCTL/C2282（DPLC_CLK_LONG gating element） | | 条数 | 2 | | worst | -0.38 | | 旧版覆盖 | G14 mc2 -start -from R_REG06_F_reg_2_（from-only，覆盖 gating check 的一切 endpoint） | | 新版排除 | 0922 注释并移入 pt_shell guard（DC 下本来也无法生效） | | 定性 | narrowing_exposed，DPLC_MODE 是一次性模式配置，属可豁免候选 | 代表路径（L31466）： R_REG06_F_reg_2_/Q → LC_REG_MAPPING/U24 (BUF) → R_DPLC_MODE (net) → CENTER1/DTCTL: U326 → U341 → U327 → U162 → U271 → U531 → U559 → U184 ← 8 级 → C2282 / I2 跨时钟: launch WCLK1_A_DCLK_SHORT → capture DPLC_CLK_LONG（gating check） 旧版: G14 from-only mc2 → 覆盖一切 endpoint 新版: 注释 → 单周期 ✅ 已闭环 · DPLC_MODE 2 条 · 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 1003 复跑（vs 基线 rep_dir_0922_1456）：R_REG06_F[2]（R_DPLC_MODE）2 条违例 −0.38 → 原 2 条（−0.38/−0.37→C2282/C2276）已消失；后继组 DPLC_CLK_LONG 现 worst +1.01（en_1st/2nd→ICG）；\"+4.12\" 为 default 组另一条（R_REG06_F_reg_7_→DPLC_Group，基线 +4.40）——非同路径映射；窄 mc 实测在位——-from R_REG06_F_reg_2_ -to [DPLC_CLK_* 5 时钟对象]（+hold 对），0928 纪律落地。0928 闭环记录 + 1003 复核 0 告警双证。详见 ch16 · 1004 DC 复核。"
   },
   {
    "id": "56-hold-违例-30-条结构性IO-约束问题与收窄无关",
    "level": 3,
    "title": "5.6 hold 违例 30 条（结构性/IO 约束问题，与收窄无关）",
    "text": "| 组 | endpoint | 条数与 worst | 定性 | |----|----------|-------------|------| | SD_CLK_INV_SHORT | DTCTL 的 C2272/C2277/C2278/C2283 的 I2（SD_CLK_INV 门控 AND 使能脚） | 4 条，worst -4.19 | 生成时钟（反相+分频组合出的 SD_CLK_INV vs DPLC_CLK 关系边沿）hold 需求 4.97ns，结构性问题，新旧版均无豁免 | | SD_CLK_INV_LONG | 同上 | 4 条，-2.66 | 同上（需求 3.45ns） | | DPLC_CLK_SHORT | DTCTL 的 C2276/C2282 I2 | 2 条，-1.14 | 同族 | | RX_CLK | BUFFER_I/INDATA_SYNC_reg_0_..19_/D（20 bit 输入同步器） | 20 条，-0.39 | 输入路径 hold：set_input_delay -clock RX_CLK -min -0.3 使 data arrival -0.28 < required 0.11；属 IO 约束/板上关系问题，非收窄 | hold 归因方法：DC 只在 .rpt 输出汇总表（endpoint + slack），不输出逐跳明细。hold 归因需要： 1. 从汇总表拿到 endpoint 列表。 2. 反查 netlist（.gv 文件）确认 endpoint 的驱动源和时钟关系。 3. 判断是结构性（时钟生成结构）还是 IO 约束（input_delay 设置）。 C2272/C2277/C2278/C2283 的 I2 反查结果： - netlist 中 I1 脚 = SD_CLK_INV（时钟） - I2 脚 = n751/n759（数据） - n751/n759 来自 U1186/U1194 半加器链 - 由 data_cnt 计数器驱动 - → 数据计数器对生成时钟的门控 hold，结构性问题 ---"
   },
   {
    "id": "6-多模型交叉核对",
    "level": 2,
    "title": "6. 多模型交叉核对",
    "text": ""
   },
   {
    "id": "61-方法",
    "level": 3,
    "title": "6.1 方法",
    "text": "同一份分析（约束 diff + 违例列表 + 报告片段）派 5 个独立模型（跨 2 批运行）各自完整重做归因。主 agent 比对三分类计数和路径集合。"
   },
   {
    "id": "62-结果",
    "level": 3,
    "title": "6.2 结果",
    "text": "| 模型（批次） | 收窄暴露 (A) | 真实 (B) | 从未约束 (C) | 非收窄合计 (B+C) | |-------------|-------------|----------|-------------|----------------| | Kimi HighSpeed（批1） | 106 | 0 | 约 346–376 | 约 352 | | GLM-5.3-flash（批1） | 约 106 | 约 325 | 约 40 | 约 365 | | Qwen3.8-27B（批1） | 约 106 | 约 169+ | 约 177+ | 约 346 | | K3-256K（批2） | 106 | 169 | 203 | 372 | | GLM-5.3（批2 重跑） | 106 | 335 | 41 | 376 |"
   },
   {
    "id": "63-要点",
    "level": 3,
    "title": "6.3 要点",
    "text": "1. 收窄暴露 = 106 条被 5 个独立模型、2 批运行全部锁定，且路径集合完全相同（10 分区 89 + G13 15 + G14 2）。这是主线结论，置信度极高。 2. 非收窄大头各模型落在约 352–376，差异只在： - 真实 vs 从未约束的边界划分（如 DATA_POINT_LAT_D1 41 条归 B 还是归 C） - 是否计入 30 条 hold（有的计入 genuine，有的单独列） - 属判定口径，不影响主线结论。 3. K3 额外细化： - 全设计 WNS -1.45 精确定位在 R_REG47_F_reg_1_（HIZ_MIN）→ CHPI_SD_CTRL/CS_SIG_ORG_reg（CHPI_SD_CTRL.v:180-201，B 类无同步直喂 TP 计数器）。0928 更新：该全局 WNS 已由 R_REG47_F mc2/1（-to RX_CLK）消除，13 条全闭环。 - BKDU = R_REG03_L[2] 是 B 类 bare per-beat 消费者 = 真实单周期检查（LONG_ENCODING_OUTPUT.v:329-338 PIX_CLK_EN），恢复豁免 = 错误，只能 RTL 加同步。 - 0928 更新：R_REG33/56/57（UTC）29 条已定案 mc 闭环（commit 1c447cd1，判据见 5.1.1）；收窄暴露 89 条仅剩 BKDU 24 条待 RTL 两级同步器实施。"
   },
   {
    "id": "64-交叉核对方法学总结",
    "level": 3,
    "title": "6.4 交叉核对方法学总结",
    "text": "| 步骤 | 做法 | 目的 | |------|------|------| | 材料准备 | 给每个模型：约束 diff 原文 + 违例列表 + 报告片段（不含你的结论） | 避免引导偏差 | | 独立重做 | 每个模型独立完成三分类 | 独立判定 | | 比对 | 主 agent 比对 (A) 计数 + 路径集合 + (B)/(C) 边界 | 锁定主线 | | 分歧处理 | (B)/(C) 边界分歧不否定主线；记录分歧点供后续人工裁决 | 不追求 100% 一致 | ---"
   },
   {
    "id": "7-三分类汇总482-条",
    "level": 2,
    "title": "7. 三分类汇总（482 条）",
    "text": "← 返回总览 | 分类 | 数量 | 占比 | 构成 | |------|------|------|------| | (A) narrowing_exposed 收窄暴露 | 106 | 22.0% | R_REG* 被剔 10 分区 89（RX_CLK）+ G13 DATA_POINT_LAT 15（RX_CLK）+ G14 R_REG06_F[2] 2（DPLC_CLK_LONG） | | (B) genuine 真实违例 | 335 | 69.5% | RX 数据通路 139（o_keep/rx_bit_cnt/boe_*）+ WCLK1 CONFIG_DATA 139 + PIX_DATA 23 + data_cnt_pre gating 4 + hold 30（SD/DPLC 门控 10 + INDATA_SYNC 20） | | (C) never_constrained 从未约束 | 41 | 8.5% | DATA_POINT_LAT_D1（RX_CLK，G13 pattern 从未匹配） | | 合计 | 482 | 100% | — | ---"
   },
   {
    "id": "8-结论回答核心问题是不是收窄把假-path-报出来了",
    "level": 2,
    "title": "8. 结论（回答核心问题：是不是收窄把假 path 报出来了）",
    "text": "1. 是，但只占两成：482 条中 106 条（22%）确实\"收窄前被旧 cpuwr_reg_grp/G13/G14 豁免、收窄后失去 multicycle、按单周期报出来\"。 2. 但 (A) 类多数不是简单\"假 path 该恢复豁免\"：89 条 R_REG* 起点正是 bit 级审计判为 B 类（裸 per-beat 消费者）的 24 bit，收窄是有意收紧，恢复 blanket 会掩盖真检查。需逐 bit 二选一： - 一次性配置（HIZ/DPLC_MODE 类）→ 恢复窄 -to 豁免 - 每拍消费（UTC 比较类）→ 走 RTL 同步器 0928 进度：89 条中 R_REG40_F 23 条（AABB+VPS_EN_0）、R_REG47_F 13 条、UTC 29 条（commit 1c447cd1）均已 mc 闭环，仅剩 BKDU 24 条定案走 RTL 两级同步器（待实施）。 3. 最大头（69.5%）与约束变化无关：WCLK1 139、DCLK_MUX 23、RX 数据通路 139、DTCTL 门控 hold 30，在旧约束下同样是单周期裸奔（唯一疑似覆盖的 -through LC_CPUWR/R_ 是从未匹配任何对象的死约束）。 4. G13 的 pattern 本身有缺陷：DATA_POINT_LAT_reg_* 永远匹配不到实际更差的 DATA_POINT_LAT_D1_reg_*（41 条，C 类）——旧版看起来对，其实是 waiver 没打中目标。 ---"
   },
   {
    "id": "9-处置建议按优先级",
    "level": 2,
    "title": "9. 处置建议（按优先级）",
    "text": "| 优先级 | 目标 | 条数 | 建议 | 风险 | |--------|------|------|------|------| | 1 | DPLC_MODE（2 条 -0.38） | 2 | 恢复 G14 的 R_REG06_F_reg_2_ 对（DC 下用 reg_2_ 形式），或并入 G10 类 set_max_delay | 低风险（一次性模式 bit） | | 2 | DATA_POINT_LAT 家族（15+41 条，worst -1.31） | 56 | 0928 审查裁决 ❌ 不可恢复 mc（_g13_datapoint_audit.md）：DATA_POINT_LAT/_D1 不是配置寄存器——是解串器位对齐桶形移位选择寄存器（K 码事件装载、更新→消费间隔 0 拍、消费者无使能每拍捕获、漏 K1/K4 丢边界不自愈），双判据全不过。重分类：真实数据通路（原\"收窄暴露/never_constrained\"标签不适用），处置 = 交综合（retime/upsizing 桶形+比较锥）或 RTL 预相移重构（mux 移到 1bit 结果侧），与 139 条 CONFIG_DATA 同桶。0930 进展：两分支 RTL 打一拍已落地并服务器实证（SHORT 59/60 / LONG 369/382），待下次 DC run 验 56 条清零 | 高（RTL/综合改动） | | 3 | 89 条 R_REG* (A) 类 | 89 | 0928 终局：逐 bit 翻案审查后 9 分区整组回归组宽 mc，78 条闭环（含 R_REG00_L 回组；休眠 B 类锚点 DBC_VBK_ON/HIZ_SEL/DBC/TP_F_AHEAD/HIZ_MIN_VAL 全部翻案为 AABB 同构门控结构）；G14 退役——其 bit2 DPLC_MODE 的 2 条 DPLC_CLK 门控违例改由新纪律窄 mc（-from R_REG06_F_reg_2_ -to DPLC_CLK_*）闭环；仅剩 R_REG03_L(BKDU) 24 条——0924 ymzhu 确认不能恢复（L 配置末拍写+像素通路立即消费），修复=RTL 两级同步器；remove 列表 10→1（只剩 R_REG03_L） | 高（需逐 bit 设计确认） | | 4 | RX 数据通路 139 + WCLK1 139 + PIX_DATA 23 | 301 | 真实问题，交综合（ungroup/retime/大小 cell 重映射，尤其 CHPI_SD_CTRL 12 级组合链、LC_CPUWR 写通路）或 RTL 流水；WCLK1 仅 -0.11，DC 优化裕量大概率够 | 中（综合迭代） | | 5 | DTCTL SD/DPLC 门控 hold（-4.19 结构性） | 10 | 时钟生成结构问题，考虑 gating cell 换 ICG 或在门控前对 n751/n759 加同步；APR 后用真实时钟树复核 | 高（RTL 改动） | | 6 | INDATA_SYNC hold 20 条 | 20 | 核对 set_input_delay -min -0.3 与板上 RX_CLK skew 预算，必要时调 min 值或加 pad delay | 低（约束调整） |"
   },
   {
    "id": "91-处置建议补充说明",
    "level": 3,
    "title": "9.1 处置建议补充说明",
    "text": "优先级 1（DPLC_MODE）的 Tcl 修复： # 恢复 G14 的 R_REG06_F_reg_2_ 对（DC 下用 reg_2_ 形式，避免 reg[2] 命名问题） set_multicycle_path 2 -start -setup -from [get_cells -hier -filter {name =~ R_REG06_F_reg_2_}] -to [get_clocks DPLC_CLK_LONG] set_multicycle_path 1 -start -hold -from [get_cells -hier -filter {name =~ R_REG06_F_reg_2_}] -to [get_clocks DPLC_CLK_LONG] 优先级 2（DATA_POINT_LAT 家族）的 Tcl 修复： # G13 重写：覆盖本尊 + _D1 set dplat_all [get_cells -hier -filter {name =~ DATA_POINT_LAT_reg}] set_multicycle_path 2 -start -setup -from $dplat_all set_multicycle_path 1 -start -hold -from $dplat_all # 注意：_D1 的名字是 DATA_POINT_LAT_D1_reg_*，被 DATA_POINT_LAT_reg 匹配 # 因为 DATA_POINT_LAT_reg 的 pattern 中 DATA_POINT_LAT 后面跟 *，能匹配 DATA_POINT_LAT_D1_reg # 需验证：get_cells -hier -filter {name =~ DATA_POINT_LAT_reg} | grep D1 > 注意：DATA_POINT_LAT_reg 实际上能匹配 DATA_POINT_LAT_D1_reg_*（因为 * 可以匹配 _D1_）。如果旧版 G13 用的是 DATA_POINT_LAT_reg_*（DATA_POINT_LAT 后紧跟 _reg，无 * 间隔），则匹配不到 _D1。必须用 DC get_cells 实际验证。 ---"
   },
   {
    "id": "10-约束生效链与跨网表纪律补充方法论",
    "level": 2,
    "title": "10. 约束生效链与跨网表纪律（补充方法论）",
    "text": ""
   },
   {
    "id": "101-约束生效链",
    "level": 3,
    "title": "10.1 约束生效链",
    "text": "ip_cons (本地 Tcl) → pre-PT write_sdc (DC 阶段，生成 SDC 文件) → sdc_pr (服务器预处理) → APR (布局布线) → postcts.sdc (POSTPT 阶段) → POSTPT (PrimeTime 最终分析) 任何\"改了没生效\"先沿链找断点： 1. 本地 ip_cons 改了吗？（git diff） 2. DC 吃到了吗？（dc.log 标记串） 3. write_sdc 输出了吗？（SDC 文件中搜索约束） 4. APR 吃到了吗？（APR log） 5. PT 吃到了吗？（read_cons.log） 回归自检：改完用 read_cons.log / read_tcl.log 的 SEL-004/005 计数 + report_exceptions 的 applied 标志（o=被覆盖/p=路径不存在/po）做回归自检。"
   },
   {
    "id": "102-跨网表DCAPR命名差异",
    "level": 3,
    "title": "10.2 跨网表（DC→APR）命名差异",
    "text": "| 场景 | DC 中 | APR 网表中 | 问题 | |------|-------|----------|------| | -from 寄存器 | write_sdc 落成 /CK 脚 | 同 /CK | 稳定，无问题 | | -to 寄存器（普通 DFF） | /D | /D | 通常一致 | | -to 寄存器（AND2DFFRBQX） | /D1 + /D2 | /D | SEL-004 静默丢弃 | 规则： - -to 用时钟对象（如 -to [get_clocks RX_CLK]）而非寄存器名，避免脚名映射问题。 - 层级 -to X/* 会罩内部节点（max_delay 伪违例 -3.8 教训）；//D 才是寄存器 D 脚。 - from-only（无 -to）是全端点无边界放宽，B 类位禁止用。"
   },
   {
    "id": "103-工具命名差异",
    "level": 3,
    "title": "10.3 工具命名差异",
    "text": "| 阶段 | 命名形式 | 示例 | |------|---------|------| | dc_shell elaborate | reg[n] 方括号 | R_REG06_F_reg[2] | | 映射后网表 | _reg_n_ 下划线 | R_REG06_F_reg_2_ | | ip_cons 跨工具 pattern | reg*（不带下划线） | R_REG06_F_reg*（两种通吃） | | bit-exact 精确名 | 只放 pt_shell 分支 | R_REG06_F_reg[2]（否则 DC 报 CMD-036） | ---"
   },
   {
    "id": "11-心法编号教训清单",
    "level": 2,
    "title": "11. 心法（编号教训清单）",
    "text": "> 每条一句话可操作，聚焦个人能力提升。 心法 1：判定约束生效只看落地证据链，不看\"我以为改了\"。 沿 ip_cons → dc.log 标记串 → write_sdc 输出 → read_cons.log 的 SEL-004/005 计数 → report_exceptions applied 标志，逐环确认。任何一环断，约束就没生效。 心法 2：代际验证看报告头 Date，不看文件时间戳。 robocopy/scp 会重置 LastWriteTime。真跑时间看报告文件头部 Date: 行；PT 吃到哪代 SDC 看 read_cons.log 的 Created by PrimeTime write_sdc on 时间行。每次同步包必须做 DC 跑时间 vs PT 报告时间 vs 本地约束修改时间三方对齐。 心法 3：收窄后违例要逐 bit 分类，而非一刀切恢复。 narrowing_exposed ≠ 该恢复豁免。89 条 R_REG* 中，UTC 比较类是真实检查（恢复豁免 = 掩盖真问题），HIZ 类是一次性配置（可恢复窄豁免）。逐 bit 二选一：一次性配置 → 窄 mc；每拍消费 → RTL 加同步。 心法 4：约束 diff 后必须区分\"死约束\"和\"活约束\"。 -through .../R_ 字面名从未匹配任何对象（DC CMD-036），删了无影响——但 diff 里看起来像\"删了一个约束\"。必须检查 DC log 中该约束的匹配计数（write_sdc 条数），避免把死约束的删除误判为功能变更。 心法 5：from-only multicycle 是无边界放宽，B 类位禁止用。 set_multicycle_path 2 -start -from X（无 -to）覆盖 X 的一切 endpoint，包括 clock-gating check。对裸 per-beat 消费者（B 类），from-only 等于关闭所有检查。收窄时注释 from-only 是正确动作，但必须确认哪些 endpoint 因此暴露。 心法 6：pattern 匹配必须用 get_cells 实际验证，不靠肉眼。 DATA_POINT_LAT_reg_* 看起来能覆盖\"DATA_POINT_LAT 家族\"，但 DATA_POINT_LAT_D1_reg_*（名字多了 _D1）是否被匹配取决于 pattern 中 * 的位置。41 条 never_constrained 就是因为 pattern 从未匹配到 _D1。每次写约束后，用 get_cells -hier -filter {name =~ } 验证实际匹配对象数。 心法 7：hold 违例归因必须反查 netlist，DC 不输出逐跳明细。 DC 只在 .rpt 输出 hold 汇总表（endpoint + slack）。hold 归因需要：从汇总表拿 endpoint → 反查 .gv netlist 确认驱动源和时钟关系 → 判断是结构性（时钟生成结构）还是 IO 约束（input_delay 设置）。本案例 30 条 hold 中 10 条是 DTCTL 门控结构问题，20 条是 IO 约束问题，均与收窄无关。 心法 8：-to 用时钟对象，不用寄存器名。 DC 中 -to 寄存器被 write_sdc 落成数据脚（普通 DFF /D，AND2DFFRBQX /D1+/D2），APR 网表常为 /D → SEL-004 静默丢弃。规则：-to [get_clocks RX_CLK] 永远安全；-to [get_pins .../D] 有跨网表风险。 心法 9：多模型交叉核对锁定主线，不追求 100% 一致。 5 个独立模型、2 批运行全部锁定 (A) = 106 条，路径集合完全相同——这是主线结论。(B)/(C) 边界分歧（约 352–376）属判定口径，不影响主线。方法：给每个模型原始材料（不含你的结论），独立重做，主 agent 比对。 心法 10：约束注释中预留回归口，写明\"如果下次跑出现 X 类违例则 reconsider\"。 0922 注释 G13 时写明：if a next run shows violating paths whose startpoint matches LONG_ENCODING_ALIGN/DATA_POINT_LAT_reg*, reconsider。这不是废话——下次跑出现 15 条 DATA_POINT_LAT 违例，注释本身就是归因证据。没有回归口注释，下次就要从头查\"为什么 G13 没了\"。 心法 11：QoR 表与逐路径计数有 ±3 条差异是正常的，属汇总口径。 QoR 表按 path group 汇总，跨 path group 的路径可能被归入一个 group；逐路径解析按 startpoint 精确计数。差异 3 条以内不需追查，超过 5 条才需检查是否漏计。 心法 12：真实违例（genuine）的处置优先级看 worst slack，不是看条数。 WCLK1 139 条但 worst -0.11（DC 优化裕量大概率够）；CHPI_SD_CTRL 12 级组合链 worst -1.45（全局 WNS，必须修）。先修 worst 最深的，条数多的留到综合迭代中自然消化。 ---"
   },
   {
    "id": "12-时钟豁免体系的列表配对方法论1008-hold-假违例沉淀",
    "level": 2,
    "title": "12. 时钟豁免体系的列表配对方法论（1008 hold 假违例沉淀）",
    "text": "> 1008 hold 曾因一对时钟对漏配豁免产生 845 条假违例（补一行 ip_cons L301 即消）；本节沉淀为什么这类缺口会漏、如何系统性不再漏（§12.4 审计清单）。"
   },
   {
    "id": "121-机制约束藏在两层后面",
    "level": 3,
    "title": "12.1 机制：约束藏在两层后面",
    "text": "HK1V11 的时钟豁免不是一条条 set_clock_groups 裸写的，而是三层结构（证据：ip_cons L254-305 + kv_clkio.tcl L480/497）： | 层 | 内容 | 证据行 | |---|---|---| | ① 列表层 | interclk_clklist0-6（注释即 \"clocks in same path (different mode)\"，同一路径不同 mode 的时钟互斥）+ 域列表 iic_root / iic_wclk / rx_clklist / osc | ip_cons L258-264、L275-288 | | ② 过程层 | kv_interclk_group_path（单列表内两两组合）/ kv_2clklist_group_path（两列表整体配对），展开为 set_clock_groups -logically / -async | kv_clkio.tcl L497 / L480 | | ③ 落盘层 | write_sdc 后 SDC 里出现 44 条组——在 ip_cons 里 grep set_clock_groups 一条也搜不到，这就是\"约束去哪了\"的第一课 | ip_cons L266-272、L292-301 | 两层包装的代价：配对关系分散在 7+5 个列表的成员组合里，漏一个组合不会报错、不会有 warning——只会以\"某个时钟对没有组关系\"的形式在数月后的 hold 报告里炸出一大片。"
   },
   {
    "id": "122-族谱视角户口本--血缘",
    "level": 3,
    "title": "12.2 族谱视角：户口本 ≠ 血缘",
    "text": "create_generated_clock 是时钟的\"户口本\"：MUX 输出脚一个物理点可以用 -add 挂多个户口（ip_cons L116-118）： - u_gate_MUX_WCK1_ASEL/CLKMUX2X2/O 同一输出脚上有三个钟：WCLK1_A_DCLK_SHORT / WCLK1_A_DCLK_LONG / WCLK1_A_I2C； - 其中 WCLK1_A_I2C 的 master 是 I2C_CLK（L118，-source SCL_I -master_clock I2C_CLK），却因命名归在 WCLK1_A_* 家族（还进了 interclk_clklist5 的同路径互斥组，L263）。 即：名字家族（WCLK1_A_*）与血缘家族（I2C_CLK 的派生钟）是两张不同的网。按名字分组配对豁免时，跨血缘的父子对天然落空。"
   },
   {
    "id": "123-缺口模式为什么恰好漏掉这对",
    "level": 3,
    "title": "12.3 缺口模式：为什么恰好漏掉这对",
    "text": "本次 bug 三层原因，每层单独看都\"合理\"： 1. 按名字分组漏血缘对：域列表 iic_root={I2C_CLK, I2C_CLK_INV} ↔ iic_wclk={WCLK1_A_I2C} 这对（ip_cons L275/L281）在 0920 版就不存在； 2. 主-派生钟默认同步的惯例盲区：直觉上\"派生钟跟 master 同步，不用配组\"——但这里物理派生路径是 MUX S 腿 + AND 门控 + DEL 延时链（~4.6ns insertion skew），不是干净分频，STA 按同步对做 hold 检查必然爆； 3. hold 侧长期无人审计：setup 侧组关系不全时被 max_delay/mc 遮掉，hold 报告从未逐家族对账。 铁证：同样的\"根域 vs 派生域\"关系，OSC 配齐三连对（ip_cons L294-296）而 I2C 根域只配一对（L292）——一个配齐一个漏，说明不是设计决策而是配对清单没有系统性生成（补法见 §12.5 表）。该 S 腿钟传播的物理分析层修法（set_sense -stop_propagation -type clock，与约束层互补）详见 ch18 skew 教程 §4.2。"
   },
   {
    "id": "124-可复用审计清单",
    "level": 3,
    "title": "12.4 可复用审计清单",
    "text": "(a) 时钟对矩阵法（主手段）：把全部 N 个时钟列成 N×N 矩阵，每格标注 intended 关系——exclusive（同路径不同 mode，进 interclk 列表）/ async（跨域，进 2clklist 配对）/ 同步必查（master↔derived，逐条看物理派生路径）/ 无路径。然后对照 ip_cons 的每一行 kv 调用逐格核销：漏配一格 = 一个潜在的违例家族。44 条落盘组 ↔ 矩阵应有格子数对账，数量对不上立刻能发现缺口。 (b) 派生钟专项：每个 create_generated_clock 的 master↔child 对单独过一遍：语义同步 ≠ 物理同步——派生路径里只要有门控（AND）、延时链（DEL）、MUX 腿，skew 就不再是\"自动满足\"，要么配组要么单独证明。 (c) 列表改动回归：这类缺口会重复犯——09-20（I2C_CLK_INV 漏列表）与 10-08（I2C 根漏父子对）两次共 1200+ 条假违例，同架构、同漏法、隔三周复发。结论：每次列表改动（加钟、改名、netlist 重构产生新派生钟）都必须回到 (a) 的矩阵重新核销，而不是\"哪里报违例补哪里\"。"
   },
   {
    "id": "125-方法论的产出1008-三笔修复",
    "level": 3,
    "title": "12.5 方法论的产出：1008 三笔修复",
    "text": "| commit | 内容 | 违例 | |---|---|---| | 2d0cc6f9 | G15：mc2/1 SMT_CS FLAG_1H → ANCTL ACS counter ICG enable（dc/pt 拆分） | 1008 新路径 −1.10 | | a33c68d8 | K1：latch/E mc 拆独立 pt_shell 保护区（dc/pt 分离） | mc 假保护 | | 629ec58a | hold fix B：补 I2C_CLK ↔ WCLK1_A_I2C async 对（ip_cons L301） | 845 hold + 61 gating 假违例 | 共消解 ~865 条。三笔修复同一个 meta 教训：豁免/例外约束是\"清单资产\"，需要像 RTL 一样做全量审计（矩阵法），而不是被违例报告牵着走打补丁。 --- 数据源：0922 约束收窄分析 + 1008 hold 修复实际 run；方法论部分可迁移至同类排障与时钟豁免列表维护场景。 ---"
   },
   {
    "id": "13-附录-A本次分析涉及的文件与报告",
    "level": 2,
    "title": "13. 附录 A：本次分析涉及的文件与报告",
    "text": "| 文件 | 用途 | |------|------| | HK1V11_digital_top_max.rpt | DC setup 违例报告（约 228116 行） | | HK1V11_digital_top.rpt | DC hold 违例报告（min_delay 段） | | HK1V11_digital_top.sum.rpt | QoR 汇总表 | | dc.log（rep_dir_0922_1456/） | DC 执行日志（约束标记串验证） | | read_cons.log | PT 读取 SDC 日志（代际验证） | | ip_cons/（git 79ef0030 → 61eb5605） | 约束文件 diff | | .gv netlist | hold 违例 endpoint 反查 |"
   },
   {
    "id": "14-附录-B关键-commit-与目录",
    "level": 2,
    "title": "14. 附录 B：关键 commit 与目录",
    "text": "79ef0030 收窄前（旧版约束） 61eb5605 收窄后（0922 新版约束） rep_dir_0922_1456/ 新 DC 跑输出目录"
   },
   {
    "id": "15-附录-C三分类判定速查表",
    "level": 2,
    "title": "15. 附录 C：三分类判定速查表",
    "text": "| 你要问的问题 | 看什么 | 判定 | |-------------|--------|------| | 这条路径旧版有没有被豁免？ | 旧约束中该 startpoint 是否在 mc/max_delay 的 from/to 集合内 | 有 → 继续问下一行；无 → genuine 或 never_constrained | | 新版有没有排除？ | 新约束中该 startpoint 是否被 remove_from_collection / 约束被注释 | 有 → narrowing_exposed；无 → 回到上一行 | | 旧版 pattern 实际匹配到这个对象吗？ | get_cells -hier -filter {name =~ } 实际计数 | 匹配 → genuine；不匹配 → never_constrained | | hold 违例跟收窄有关吗？ | multicycle 主要影响 setup，hold 通常不受影响 | 通常无关，单独确认 |"
   }
  ]
 },
 {
  "page": "ch12-constraint-tutorial.html",
  "pageTitle": "十二、时序约束入门教学 · 用 HK1V11 真实约束讲\"为什么这么设 / 为什么不能那样设\"",
  "sections": [
   {
    "id": "0-这一章怎么用",
    "level": 2,
    "title": "0. 这一章怎么用",
    "text": "每块按\"结论先行 → 真实锚点（本项目 tcl/RTL 实读）→ 两问（为什么这么设 / 为什么不能那样设）\"展开，末尾附自检命令。全章 15 个概念块 + 心法收尾（见侧边 TOC）。 ---"
   },
   {
    "id": "1-先把地图画清楚HK1V11-到底在约束一个什么世界",
    "level": 2,
    "title": "1. 先把地图画清楚：HK1V11 到底在约束一个什么世界",
    "text": "> 一句话：约束不是天上掉下来的魔法语句，它是对\"这张网里有哪些时钟、哪些数据、哪些是准静态、哪些是异步\"的一份契约；看不懂契约就写不对约束。"
   },
   {
    "id": "11-顶层长什么样",
    "level": 3,
    "title": "1.1 顶层长什么样",
    "text": "芯片顶层 HK1V11.v（HDL/TOP/）把数字和模拟分成两块： - HK1V11_digital_top u_HK1V11_digital_top：数字后端关心的就是它。 - MACRO_TOP_1V11 u_MACRO_TOP_1V11：模拟 macro（PHY / pad / 模拟电源域），约束基本不碰它。 HK1V11_digital_top 里只例化一个数字 core： // HDL/TOP/HK1V11_digital_top.v:481 LOGIC_CENTER u_LOGIC_CENTER ( .CLKIN_I(clk_lane), // 这一根就是 RX 数据/时钟主输入 .OSC_CLK_I(OSC_CLK_I), .INDATA_I(dout_lane), // input [19:0] —— 20 bit RX 数据 .SP_I(SP_I), // 编码 strap（静态选择 SHORT / LONG） .SCL_I(SCL_I), // I2C .XON_I(XON_I), .XPONRST_I(XPONRST_I), // 复位 .FYSAL_O(CLKA_L), .FYSBL_O(CLKB_L), // SD 输出 pad .FYSAR_O(CLKA_R), .FYSBR_O(CLKB_R), ... ); 关键数字先记住（后面反复用）： | 量 | 值 | 出处（真实） | |----|----|--------------| | RX 数据位宽 | 20 bit | HK1V11_digital_top.v:430 input [19:0] dout_lane → LINK_LOGIC.v:14 input [19:0] INDATA | | RX 主时钟 | clk_lane | HK1V11_digital_top.v:505 .CLKIN_I(clk_lane) | | 颜色深度 | 24 bit（不是 RX 位宽） | LINK_LOGIC.v:74 output [23:0] PIX_DATA | | SD 输出 pad | CLKA/CLKB _L/_R | HK1V11_digital_top.v:39-42 kiwi conn ... FYSAL_O CLKA_L | > ⚠️ 易错点：RX 位宽是 20（INDATA[19:0]），不是 24。24 是解码后的颜色深度 PIX_DATA[23:0]。数据率换算用的是 20，不是 24——这个坑 ch3 会专门讲。"
   },
   {
    "id": "12-u_LOGIC_CENTER-下的模块地图约束路径里的每一段都有出处",
    "level": 3,
    "title": "1.2 u_LOGIC_CENTER 下的模块地图（约束路径里的每一段都有出处）",
    "text": "约束文件里大量出现 u_LOGIC_CENTER/LINK_LOGIC/LC_CHPI_DECODE/... 这种路径。下面这棵树是我逐个文件确认过实例名/模块名的： HK1V11 └─ HK1V11_digital_top └─ LOGIC_CENTER u_LOGIC_CENTER (LOGIC_CENTER.v) ├─ LC_CLK_RST_GEN ──► CLKGEN.v / RSTNGEN.v ← 时钟/复位生成 ├─ CENTER1 ──► ANCTL.v / DTCTL.v / DPLC_DATA_GEN.v ← 面板控制 ├─ I2C_CTL ──► I2C_EN_CTL.v / I2C_ST.v / I2C_CLK_GEN.v └─ LINK_LOGIC (LINK_LOGIC.v) ├─ LINK_CONFIG_CTRL ──► LC_CPUWR.v / LC_REG_MAPPING.v ← 配置寄存器组 ├─ LC_CHPI_DECODE ──► LONG_ENCODING(→LONG_ENCODING_ALIGN) │ └► SHORT_ENCODING(→SHORT_ENCODING_ALIGN) ├─ LINK_IO_CTRL ──► LC_MONBLOCK.v └─ LINK_PANEL_CTRL ──► CHPI_SD_CTRL.v / SMT_CS.v └► BOE_AUTO_EQ_BCC_CTRL / AUTO_EQ_TRAINIG_JUDGE 确认依据（都在文件里能 grep 到）： LOGIC_CENTER.v:811 LC_CLK_RST_GEN LC_CLK_RST_GEN( LOGIC_CENTER.v:848 CENTER1 CENTER1( LOGIC_CENTER.v:978 I2C_CTL I2C_CTL( LOGIC_CENTER.v:997 LINK_LOGIC LINK_LOGIC( LINK_LOGIC.v:393 LINK_CONFIG_CTRL LINK_CONFIG_CTRL( LINK_LOGIC.v:673 LC_CHPI_DECODE LC_CHPI_DECODE( LINK_CONFIG_CTRL.v:197 LC_CPUWR LC_CPUWR( LINK_CONFIG_CTRL.v:418 LC_REG_MAPPING LC_REG_MAPPING( CENTER1.v:159 ANCTL ANCTL( CENTER1.v:235 DTCTL DTCTL( LINK_PANEL_CTRL.v:200 AUTO_EQ_TRAINIG_JUDGE AUTO_EQ_TRAINIG_JUDGE( > 教学提示：写约束时 -from/-to 用的是网表路径，不是 RTL 模块名。所以下面每块里我会同时给你\"tcl 原文\"（网表路径）和\"RTL 出处\"（模块+信号），两者对应起来你就不会迷路。"
   },
   {
    "id": "13-kv_-系列是项目自定义包装命令",
    "level": 3,
    "title": "1.3 kv_ 系列是项目自定义包装命令",
    "text": "这份 tcl 顶部注释（HK1V11_digital_top.tcl:4-7）声明了它的签名： # kv_clock clk_name clk_period clk_pin # kv_genclock clk_name src_clk_period div_num src_clk_pin clk_pin # kv_reset clk_pin # kv_2clklist_false_path clk_list0 clk_list1 它们最终展开成标准 SDC 命令： | kv_ 包装 | 等价标准命令 | 本项目用途 | |----------|--------------|------------| | kv_clock NAME PERIOD PIN | create_clock（外加 set_clock_uncertainty / set_max_transition -clock_path / ideal+dont_touch network，见 kv_clkio.tcl:88-106） | 定义主时钟（RX_CLK / OSC_CLK / I2C_CLK） | | kv_genclock ... | create_generated_clock（同样自动带 uncertainty） | 生成时钟 | | kv_reset PIN | set_false_path -thr PIN（外加 ideal/dont_touch network，见 kv_clkio.tcl:33-37）——注意：不是 create_reset（SDC 里没有这个命令），它本质是\"复位路径豁免\" | 复位引脚 | | kv_interclk_group_path A logically | set_clock_groups -logically_exclusive | 同域互斥时钟成组 | | kv_2clklist_group_path A B | set_clock_groups -asynchronous | 两个异步时钟族成组 | > 你只需要记住：这些 kv_ 命令最后都会 write_sdc 落成标准 SDC，APR / POSTPT 认的是标准 SDC，不是 kv_。所以排查\"约束有没有落地\"时，要看 write_sdc 的产物，不是看 ip_cons 里写了什么（第 14 块）。 自检方法： # 确认顶层端口/位宽（20-bit RX） grep -n \"input *\\[19:0\\]\" HDL/TOP/HK1V11_digital_top.v # 应为 :430 dout_lane grep -n \"input *\\[19:0\\]\" HDL/HK1V11_digital_top/seperated_code/LINK_LOGIC.v # 应为 :14 ,input [19:0] INDATA ---"
   },
   {
    "id": "2-setup--hold-的物理直觉launch--capture-边沿slackpath-group",
    "level": 2,
    "title": "2. setup / hold 的物理直觉，launch / capture 边沿，slack，path group",
    "text": "> 一句话：setup 管\"数据要赶在上升沿之前到位\"，hold 管\"数据要在上升沿之后再稳一会儿别乱跳\"；slack 是\"还剩多少富余\"；path group 是\"把路径分成几堆分别检查/报告\"。"
   },
   {
    "id": "21-setup赶在-capture-沿之前",
    "level": 3,
    "title": "2.1 setup：赶在 capture 沿之前",
    "text": "物理直觉（生活类比）：capture 触发器像一个\"拍照快门\"，在时钟上升沿那一瞬间\"咔嚓\"采样数据。数据必须在快门按下之前就已经稳定地停在 D 脚上——否则拍到的是模糊/错的。 - 这个\"快门按下前必须稳定\"的时间，就是 setup time（tSU）。 - 采样那一瞬间的时钟边沿叫 capture edge；提供数据的上一个时钟边沿叫 launch edge。 一条典型路径：launch FF（在 CLK 的 t0 发出数据）→ 组合逻辑 → capture FF（在 CLK 的 t1 采样）。 launch FF ──data──► [组合逻辑: delay = Tdata] ──► capture FF ▲ t0(发出) ▲ t1(采样) └─────────────── 数据要\"跑完全程并留出 setup\" ──┘ setup 检查的式子（单周期、同钟：capture 沿 = launch 沿 + 1 个周期 T）： t_launch + tCO + Tdata + tSU ≤ t_capture = t_launch + T ↑出发沿 ↑FF出数 ↑跑路 ↑稳定 ↑同一时钟的下一个沿 也就是\"数据从 launch FF 出来（tCO）、跑完组合逻辑（Tdata）、再提前 setup 时间（tSU）站好\"，全部必须发生在下一个时钟沿之前。其中 tCO（clock-to-output）是 launch FF 的\"数据出来要多快\"。hold 检查则看同一个沿：新数据不能比 capture 沿 + tH 更早窜到。"
   },
   {
    "id": "22-hold沿之后别再跳",
    "level": 3,
    "title": "2.2 hold：沿之后别再跳",
    "text": "同一个 capture 触发器还有个要求：采样之后的一小段时间（hold time，tH）内，D 脚数据不能变。否则刚采进去的值被冲掉了。 hold 的物理来源和 setup 相反：它怕的是\"数据太快\"（新数据在 capture 沿刚过就窜进来）。 > 小白最容易混的一点：setup 违例 = 路径太慢（数据迟到）；hold 违例 = 路径太快（数据早到 / 上一拍数据窜进这一拍）。两者方向相反，所以 hold 几乎不受工艺/温度/电压变慢影响，换频率不会\"救\" hold（详见第 15 块 CTS）。"
   },
   {
    "id": "23-slack还剩多少",
    "level": 3,
    "title": "2.3 slack：还剩多少",
    "text": "slack = 到达时间的余量。 - slack > 0：达标（数据比要求早到 slack 这么多）。 - slack < 0：违例（差 -slack 这么多）。 - setup slack 越大越安全；hold slack 也要 > 0。 本项目真实例子里你会看到 +0.14~+0.44（接近边界的 MET）、w-0.301（wc_cbest 违例 0.301ns）、-3.8（伪违例）这类数字，它们都是 slack。"
   },
   {
    "id": "24-path-group把路径分堆",
    "level": 3,
    "title": "2.4 path group：把路径分堆",
    "text": "一个大设计有成千上万条路径。set_clock_groups / set_path_group / set_group 把路径分组，用途： 1. 报告分组：report_timing 按组分别出最坏路径，方便人看。 2. 约束分组：set_clock_groups 告诉工具\"这几个时钟之间不用互相检查\"（异步 / 互斥），否则会产生海量假违例。 本项目最典型的就是第 5、7 块的 kv_interclk_group_path / kv_2clklist_group_path——本质都是 set_clock_groups 的变体。 自检方法： # 看最坏路径的 slack、launch/capture 边沿 report_timing -delay_type max -path_type full -max_paths 5 > rpt_setup.txt report_timing -delay_type min -path_type full -max_paths 5 > rpt_hold.txt # 在报告里确认 \"Startpoint: ... (rising edge)\" 与 \"Endpoint: ... (rising edge)\" # 数一下 capture 沿：multicycle 生效时 capture 边沿号会跳到第 2 个周期（见第 9 块） ---"
   },
   {
    "id": "3-create_clock-主时钟--clock-uncertainty--数据率时钟换算",
    "level": 2,
    "title": "3. create_clock 主时钟 + clock uncertainty + 数据率↔时钟换算",
    "text": "> 一句话：create_clock 告诉工具\"这是根主时钟，周期多少\"；uncertainty 是\"我承认时钟沿有抖动，给我留点余量\"；而周期本身是从数据率 ÷ RX 位宽推出来的，clk_period.tcl 里的 1.05 只是 5% 的 STA 裕量，不是物理因子。"
   },
   {
    "id": "31-本项目的主时钟定义",
    "level": 3,
    "title": "3.1 本项目的主时钟定义",
    "text": "HK1V11_digital_top.tcl:94-99（第 96 行 I2C_CLK_INV_PIN 定义此处省略）： set OSC_CLK_PIN [get_ports OSC_CLK_I] set I2C_CLK_PIN [get_ports SCL_I] ... kv_clock OSC_CLK $OSC_CLKP $OSC_CLK_PIN kv_clock I2C_CLK $I2C_CLKP $I2C_CLK_PIN 加上 RX 主时钟（:34-35）： set RX_CLK_PIN [get_ports clk_lane] kv_clock RX_CLK $RX_CLKP $RX_CLK_PIN kv_clock 展开成 create_clock -name RX_CLK -period $RX_CLKP [get_ports clk_lane]。"
   },
   {
    "id": "32-周期从哪来clk_periodtcl关键换算",
    "level": 3,
    "title": "3.2 周期从哪来：clk_period.tcl（关键换算）",
    "text": "SYNTHESIS/common/tcl_dir/common/clk_period.tcl（全文，20 行，逐字照抄）： if {$synopsys_program_name != \"pt_shell\"} { set MARGIN 0.80 } else { set MARGIN 1.00 } #set APB_CLKP [expr 3.08*$MARGIN ] #Spec 2.4M set as 50M set OSC_CLKP [expr 20.00*$MARGIN ] # I2C_CLK = 2M set I2C_CLKP [expr 500.00*$MARGIN ] # 5G*1.05/20 = 262.5 M set RX_CLKP [expr 3.81*$MARGIN ] #set RX_CLKP [expr 4.00*$MARGIN ] # 3G*1.05/20 = 157.5 M set DPLC_CLKP [expr 6.35*$MARGIN ] 拆成一张表： | 变量 | dc_shell（MARGIN=0.80） | pt_shell（MARGIN=1.00） | 说明 | |------|--------------------------|--------------------------|------| | RX_CLKP | 3.048 ns | 3.81 ns | 名义 262.5 MHz | | DPLC_CLKP | 5.08 ns | 6.35 ns | 名义 157.5 MHz | | OSC_CLKP | 16 ns | 20 ns | 50 MHz（20ns；注释：spec 2.4M 按 50M 约束，留大量裕量） | | I2C_CLKP | 400 ns | 500 ns | 2 MHz | 三个必须分清的\"因子\"（这是本章的核心理解点）： 1. ×20（RX 位宽）：data_rate(G) = RX_CLK(MHz) × 20 / 1000。×20 来自 INDATA[19:0] 是 20 bit，不是颜色深度 24。 2. 1.05（5% STA 裕量）：设计约定。5G × 1.05 / 20 = 262.5 MHz → 3.81 ns。它把时钟调快 5%（250 → 262.5 MHz），留出裕量。这是工程裕量，不是数据率↔时钟的物理换算系数。 3. 0.8 / 1.0（dc vs pt 的 period 降额）：DC 用 3.81×0.8=3.048ns（更快的时钟，综合时更严），PT 用名义 3.81ns。这是\"综合阶段留 20% 裕量、签核阶段用名义\"的口径。 > ⚠️ 为什么不能把 1.05 当物理因子：如果有人写成 data_rate = RX_CLK × 1.05 就全错了。1.05 只在\"从 5G 规格反推时钟\"这一步出现一次，用来加裕量；真正的数据率换算关系是 data_rate(G)=RX_CLK(MHz)×20/1000（20 = RX 位宽）。把两个因子混在一起，会导致你算错时钟、进而 create_clock 的周期错，后面所有 setup 全跟着错。"
   },
   {
    "id": "33-clock-uncertainty时钟不确定度",
    "level": 3,
    "title": "3.3 clock uncertainty（时钟不确定度）",
    "text": "set_clock_uncertainty 表达的是：时钟沿不是精确的，有 jitter / skew / OCV，给 setup 和 hold 各留一点。 - 它对 setup 是\"再扣一点\"（更严），对 hold 是\"加一点\"（同样更严）。 - 本项目的 uncertainty 不是\"没设\"，而是藏在 kv_clock / kv_genclock 包装里自动设的（kv_clkio.tcl:101-102）：每次 kv_clock 都执行 set_clock_uncertainty -setup [kv_uncertainty $period $setup_uncty] 和 -hold $hold_uncty。 - 数值（kv_clkio.tcl:3-6）：DC 阶段 setup_uncty=0.400、hold_uncty=0.150；POSTPT 走 kv_clkio_postpt.tcl:3-6：setup_uncty=0.10、hold_uncty=0.07。 - kv_uncertainty proc（kv_clkio.tcl:39-69）还有一个 PT 专用规则：pt_shell 下取 max(5% × period, margin)、封顶 2.0ns——所以慢时钟（I2C 500ns）在 PT 里 uncertainty 会被按比例放大。 - 真实的 clock skew 数据则要靠 CTS 之后（APR，本地不可见）才进网表，POSTPT 里通过 set_propagated_clock [all_clocks] + SPEF 体现（第 15 块）。 自检方法： # 确认时钟周期真的等于 clk_period.tcl 推出来的值 report_clocks # 看 RX_CLK period 应 = 3.81（pt）/3.048（dc） get_clocks -quiet RX_CLK; report_clock -transition_max -transition_min RX_CLK ---"
   },
   {
    "id": "4-create_generated_clock分频反相非整数分频-add",
    "level": 2,
    "title": "4. create_generated_clock：分频、反相、非整数分频、-add",
    "text": "> 一句话：网表里大部分时钟不是\"一根干净的钟\"，而是从主钟经过分频 / 反相 / mux 选择得到的；create_generated_clock 把这段\"派生关系\"描述清楚，工具才能算出它们的边沿。"
   },
   {
    "id": "41-先理解-CLKGEN-的物理结构RTL",
    "level": 3,
    "title": "4.1 先理解 CLKGEN 的物理结构（RTL）",
    "text": "CLKGEN.v（u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/）是这个芯片的时钟心脏，关键实例（都能 grep 到）： // CLKGEN.v assign DCLK = I_CLKIN; // :33 RX 直通 CLKINVX4 u_gate_INV_DCLK (.I(DCLK), .O(DCLK_INV)); // :40 反相 CLKMUX2X2 u_gate_MUX_DCLK_DATA( .I0 (PIX_CLK_LONG), .I1 (DCLK_DIV1P5_SHORT), .S (SP), .O (DCLK_DATA)); // :130 CLKMUX2X2 u_gate_MUX_SD_CLK( .I0 (normal_clk), .I1 (DCLK_DATA), .S(PANEL_DPLC_CLK_SEL), .O(SD_CLK)); // :185 CLKINVX4 u_gate_INV_SD_CLK_INV (.I(SD_CLK), .O(SD_CLK_INV)); // :186 CLKINVX4 u_gate_INV_DPLC_CLK_SHORT (.I(DPLC_CLK_1P5_SHORT), .O(DPLC_CLK_SHORT)); // :188 CLKINVX4 u_gate_INV_DPLC_CLK_LONG (.I(PIX_CLK_LONG), .O(DPLC_CLK_LONG)); // :189 CLKMUX2X2 u_gate_MUX_DPLC_CLK(.I0(DPLC_CLK_LONG), .I1(DPLC_CLK_SHORT), .S(SP), .O(DPLC_CLK)); // :191 SP（来自物理 strap SP_I，见 BUFFER_I.v:31 SP_buf）是静态编码选择：SP=0 走 LONG 腿，SP=1 走 SHORT 腿。"
   },
   {
    "id": "42-DCLK_DATA非整数分频-edges",
    "level": 3,
    "title": "4.2 DCLK_DATA：非整数分频（-edges）",
    "text": "HK1V11_digital_top.tcl:48-59： set DCLK_DATA_SHORT_PIN [get_pins u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_BUF_DCLK_DIV1P5_SHORT/O] set DCLK_DATA_LONG_PIN [get_pins u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_LONG_PIX_CLK/CG_CELL/Q] set DCLK_DATA_MUX_PIN [get_pins u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_MUX_DCLK_DATA/CLKMUX2X2/O] create_generated_clock -name DCLK_DATA_SHORT -edges {1 3 4} -source $RX_CLK_PIN $DCLK_DATA_SHORT_PIN -master_clock RX_CLK -add create_generated_clock -name DCLK_DATA_LONG -divide_by 1 -source $RX_CLK_PIN $DCLK_DATA_LONG_PIN -master_clock RX_CLK -add create_generated_clock -name DCLK_DATA_MUX_SHORT -divide_by 1 -source $DCLK_DATA_SHORT_PIN $DCLK_DATA_MUX_PIN -master_clock DCLK_DATA_SHORT -add create_generated_clock -name DCLK_DATA_MUX_LONG -divide_by 1 -source $DCLK_DATA_LONG_PIN $DCLK_DATA_MUX_PIN -master_clock DCLK_DATA_LONG -add 注意 -edges {1 3 4}： - -divide_by 1：1:1 直通。 - -edges {1 3 4}：非整数分频。它不是\"每 2 个 RX 边出一个沿\"，而是\"在 RX 的第 1、3、4 个边沿取事件\"，3 个 RX 边对应一个输出周期，所以低相位是 T/3 而不是 T/2。这就是注释里说的\"MPW 0.73 derivation\"的来源。 > 为什么这么设：SHORT 编码的物理时钟就是\"数据相关\"的非整数分频，只有 -edges 才能表达\"第几拍出沿\"。用 -divide_by 1.5 是错的（divide_by 只接受整数）。"
   },
   {
    "id": "43-DPLC-时钟链分频--反相--mux本项目最完整的一条-generated-clock-链",
    "level": 3,
    "title": "4.3 DPLC 时钟链：分频 + 反相 + mux（本项目最完整的一条 generated clock 链）",
    "text": "HK1V11_digital_top.tcl:206-217： # 中间：DPLC 1.5x 相位移数据驱动钟 create_generated_clock -name DPLC_CLK_1P5_SHORT -edges {2 4 5} -source $RX_CLK_PIN $DPLC_BUF_1P5_SHORT_PIN -master_clock RX_CLK -add # SHORT 腿：反相 create_generated_clock -name DPLC_CLK_SHORT_DIV -divide_by 1 -invert -source $DPLC_BUF_1P5_SHORT_PIN $DPLC_SHORT_PIN -master_clock DPLC_CLK_1P5_SHORT -add # LONG 腿：PIX_CLK_LONG 反相 create_generated_clock -name DPLC_CLK_LONG_LEG -divide_by 1 -invert -source $DCLK_DATA_LONG_PIN $DPLC_INV_LONG_PIN -master_clock DCLK_DATA_LONG -add # mux 输出：两条腿都挂上去（-add） create_generated_clock -name DPLC_CLK_LONG -divide_by 1 -source $DPLC_INV_LONG_PIN $DPLC_MUX_PIN -master_clock DPLC_CLK_LONG_LEG -add create_generated_clock -name DPLC_CLK_SHORT -divide_by 1 -source $DPLC_SHORT_PIN $DPLC_MUX_PIN -master_clock DPLC_CLK_SHORT_DIV -add 这里 -invert（反相）和 -add（同一个 pin 上允许挂多个时钟）都在真实使用。"
   },
   {
    "id": "44--add为什么同一个-pin-挂一堆时钟",
    "level": 3,
    "title": "4.4 -add：为什么同一个 pin 挂一堆时钟",
    "text": "你看到 DCLK_DATA_MUX_PIN 这个 mux 输出上同时挂了 DCLK_DATA_MUX_SHORT 和 DCLK_DATA_MUX_LONG；SD_CLK_INV_PIN 上挂了 4 个（SD_CLK_INV_DPLC_SHORT/LONG、SD_CLK_INV_SHORT/LONG）。 为什么：SP / PANEL_DPLC_CLK_SEL 是静态选择，一次只有一条腿真正走数据。但工具在不知道当前跑的是哪种编码时会把两条腿都当\"可能存活\"来传播边沿。把所有腿都用 -add 定义好，同一份 SDC 就能覆盖两种编码（SHORT/LONG × DPLC/normal），不用改文件。没被选中的腿\"定义着但 inert（不产生路径）\"。 > 为什么不能那样设：如果只定义一条腿，换编码（SP 翻转）后约束就对不上网表了，会报\"找不到这个时钟/这个 pin 上没有时钟\"。而且漏定义的腿不会自动消失——它会让下游路径\"没有 capture 时钟\"，表现为 unconstrained 或错误时钟归属。 自检方法： # 列出某 pin 上挂的所有时钟（验证 -add 生效） get_clocks -of_pins [get_pins u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_MUX_SD_CLK/CLKMUX2X2/O] # 应看到 NORMAL_CLK / SD_CLK 等多个；再核对每个的 period/edges 是否如你所设 ---"
   },
   {
    "id": "5-同一个物理时钟的多副马甲clock-grouplogically-exclusive",
    "level": 2,
    "title": "5. 同一个物理时钟的\"多副马甲\"：clock group（logically exclusive）",
    "text": "> 一句话：同一个物理时钟在不同编码/模式下被命名成多个逻辑时钟（*_SHORT 和 *_LONG 其实是同一根线），必须用 set_clock_groups -logically_exclusive 告诉工具\"这些是互斥的，别互相检查\"，否则会产生一堆假违例。"
   },
   {
    "id": "51-本项目的同域互斥分组",
    "level": 3,
    "title": "5.1 本项目的\"同域互斥\"分组",
    "text": "HK1V11_digital_top.tcl:257-272： #clocks in same path (different mode) set interclk_clklist0 [get_clock [list DCLK_DATA_MUX_SHORT DCLK_DATA_MUX_LONG]] set interclk_clklist1 [get_clock [list NORMAL_CLK_SHORT NORMAL_CLK_LONG ]] set interclk_clklist2 [get_clock [list SD_CLK_DPLC_SHORT SD_CLK_SHORT SD_CLK_DPLC_LONG SD_CLK_LONG ]] set interclk_clklist3 [get_clock [list SD_CLK_INV_DPLC_SHORT SD_CLK_INV_SHORT SD_CLK_INV_DPLC_LONG SD_CLK_INV_LONG]] set interclk_clklist4 [get_clock [list DCLK_CONFIG_MUX_SHORT DCLK_CONFIG_MUX_LONG]] set interclk_clklist5 [get_clock [list WCLK1_A_DCLK_SHORT WCLK1_A_DCLK_LONG WCLK1_A_I2C]] set interclk_clklist6 [get_clock [list WCLK1_A_CHPI_DCLK_SHORT WCLK1_A_CHPI_DCLK_LONG]] kv_interclk_group_path $interclk_clklist0 logically ... kv_interclk_group_path $interclk_clklist6 logically ... logically 展开为 set_clock_groups -logically_exclusive -group [list ...]。"
   },
   {
    "id": "52-为什么这么设",
    "level": 3,
    "title": "5.2 为什么这么设",
    "text": "以 SD_CLK_INV_DPLC_SHORT / SD_CLK_INV_SHORT / SD_CLK_INV_DPLC_LONG / SD_CLK_INV_LONG 为例：它们物理上都是同一根 SD_CLK_INV 线（CLKGEN.v:186 u_gate_INV_SD_CLK_INV），只是\"哪种编码 + DPLC 与否\"的组合不同。同一时刻只有一副\"脸\"在驱动数据。 如果不声明互斥，工具会认为这 4 个是 4 个独立时钟，于是去检查\"SD_CLK_INV_SHORT 发出的数据被 SD_CLK_INV_LONG 采\"这种物理上永远不会发生的路径——大量假 setup/hold 违例。"
   },
   {
    "id": "53-为什么不能那样设",
    "level": 3,
    "title": "5.3 为什么不能那样设",
    "text": "- 不能漏列：HK1V11_digital_top.tcl:283-286 有一段注释记录真实教训——DPLC 时钟被重命名成 NORMAL_CLK_* 后，如果这份互斥列表没同步更新，pre-PT 的 read_tcl.log 里会出现 SEL-004 \"No clock objects matched 'DPLC_CLK_*'\"，也就是这些时钟根本没被识别，于是 I2C/OSC ↔ NORMAL_CLK 的分组静默缺失，产生跨域假违例。 - 不能把不同物理时钟硬塞进一个 logically 组：logically_exclusive 只对\"同一物理信号的不同命名\"成立。不同物理时钟应该用第 7 块的 -asynchronous，不是 logically。 自检方法： # 确认某个时钟被正确分组（report_clocks -group 或 set_clock_groups 查询） get_clocks *_SHORT; get_clocks *_LONG report_clocks # 看每个时钟的 domain，确认 SHORT/LONG 成对出现且被 logical 互斥 grep -n \"SEL-004\\|No clock objects\" /read_tcl.log # 应为 0 条 ---"
   },
   {
    "id": "6-跨时钟域--CDCfalse_path2FF-同步器以及false_path-只管亚稳态",
    "level": 2,
    "title": "6. 跨时钟域 / CDC：false_path、2FF 同步器，以及\"false_path 只管亚稳态\"",
    "text": "> 一句话：两个不同时钟域之间，setup/hold 检查在物理上就没意义（两边沿没有固定相位关系），所以用 set_false_path 豁免；但豁免只解决了\"亚稳态检查\"，不解决\"短脉冲丢失\"和\"多位总线撕裂\"——后者要靠同步器结构 + 协议设计。"
   },
   {
    "id": "61-为什么要-false_path本项目真实例",
    "level": 3,
    "title": "6.1 为什么要 false_path（本项目真实例）",
    "text": "HK1V11_digital_top.tcl:477-481： #short/long mode #LONG_ENCODING output is RX_CLK domain if {$synopsys_program_name != \"pt_shell\"} { set_false_path -from u_LOGIC_CENTER/LINK_LOGIC/LC_CHPI_DECODE/LONG_ENCODING/LONG_ENCODING_OUTPUT/PIX_DATA* -to DCLK_DATA_MUX_SHORT } else { set_false_path -from u_LOGIC_CENTER/LINK_LOGIC/LC_CHPI_DECODE/LONG_ENCODING/LONG_ENCODING_OUTPUT/PIX_DATA*/CK -to DCLK_DATA_MUX_SHORT } LONG_ENCODING_OUTPUT/PIX_DATA（LONG_ENCODING_OUTPUT.v，RX_CLK 域）的输出被送往 SHORT 编码路径（DCLK_DATA_MUX_SHORT 域）。两个域不同 → 单周期 setup 检查会报一堆\"看起来违例但其实不该查\"的路径 → 用 set_false_path 关掉。 > 注意这个 if/else：DC（elaborate）和 PT（netlist）里触发器名不一样（reg[n] vs _reg_n_），所以 -from 的写法要按分支写。这块细节第 13 块展开。"
   },
   {
    "id": "62-2FF-同步器本项目真实存在的同步器",
    "level": 3,
    "title": "6.2 2FF 同步器（本项目真实存在的同步器）",
    "text": "跨域最安全的做法是两级（或多级）触发器同步：第一个 FF 负责\"吸收亚稳态\"，第二个 FF 负责\"读出一个确定值\"。本项目有真实例： // LC_REG_MAPPING.v:322-328 —— BKDU_SYNC（R_BKDU 跨域同步/拷贝，带使能） reg BKDU_SYNC; always @(posedge DCLK or negedge RSTN) begin if (!RSTN) BKDU_SYNC <= #`FF_DLY 1'b0; else if (BIT_ALIGN_PT) // 注意：有使能条件，不是无条件打拍 BKDU_SYNC <= #`FF_DLY R_BKDU; // R_BKDU 来自 RX 域配置 end // BUFFER_I.v:4-6 —— INDATA_SYNC 20-bit 输入同步链（3 级） output reg [19:0] INDATA_SYNC_D1, INDATA_SYNC_D2, INDATA_SYNC_D3; // CHPI_SD_CTRL.v:51/78/309 —— LD_F_SYNC / LD_R_SYNC / LD_W_SYNC_pre output reg LD_F_SYNC; reg [7:0] LD_R_SYNC; reg [7:0] LD_W_SYNC_pre; 约束里对这些同步器的\"上游配置寄存器\"配了 multicycle（第 9~11 块），语义是：\"这些是准静态配置，从 I2C 慢写过来，给 2 个周期的窗口去跨到 DCLK 域\"。"
   },
   {
    "id": "63-false_path-只解决亚稳态不解决另外两类问题重点",
    "level": 3,
    "title": "6.3 false_path 只解决亚稳态，不解决另外两类问题（重点）",
    "text": "很多小白以为\"跨域加个 false_path 就万事大吉\"，这是危险的错觉： | 跨域风险 | 是什么 | false_path 能不能救 | |----------|--------|--------------------| | 亚稳态（metastability） | 采样沿和变化沿太近，FF 输出进入中间态 | ✅ false_path/异步分组能免除\"该不该查 setup/hold\"的检查 | | 短脉冲丢失 | 源域里一个极窄脉冲，目标域慢时钟根本采不到 | ❌ 救不了——那是数据丢了，不是检查问题 | | 多位总线撕裂 | 多位一起跨域，目标域可能采到\"一半旧一半新\" | ❌ 救不了——需要格雷码 / 握手 / 2FF 逐位 + 协议 | 本项目 R_REG* 配置寄存器就是\"准静态\"（I2C 慢写、帧级变化），所以\"撕裂\"在业务层面被\"变化很慢\"规避了；但时序层面仍然要靠同步器（BKDU_SYNC 等）+ 约束（mc2）配合。 > 为什么不能那样设：如果你对一个快速变化的多 bit 总线（比如每拍都变的像素数据）跨域只加 false_path，会\"看起来没有违例\"，但芯片跑起来会采到撕裂数据 / 丢脉冲。false_path 是\"告诉工具别查\"，不是\"让电路变安全\"。安全要靠电路结构（2FF / 握手 / 格雷码）。 自检方法： # 列出所有 false_path / clock_groups，人工核对\"被豁免的是不是真的准静态/异步\" report_exceptions -type false_path -max 50 report_clock_groups # 对每个同步器确认是 ≥2 级 FF：grep 模块里的 \"SYNC\" 寄存器，看是否有 *_D1/*_D2 ---"
   },
   {
    "id": "7-时钟成组asynchronous-新时钟必须进豁免清单",
    "level": 2,
    "title": "7. 时钟成组（asynchronous）+ 新时钟必须进豁免清单",
    "text": "> 一句话：不同物理时钟族之间用 set_clock_groups -asynchronous 成组，告诉工具\"别跨族检查\"；每新增一个时钟，必须同步把它加进相关豁免/分组清单，否则会产生 hold 假违例。"
   },
   {
    "id": "71-异步成组真实例",
    "level": 3,
    "title": "7.1 异步成组（真实例）",
    "text": "HK1V11_digital_top.tcl:274-296： #clocks for different domain set iic_root_clklist [get_clock [list I2C_CLK I2C_CLK_INV]] set iic_wclk_clklist [get_clock [list WCLK1_A_I2C]] set osc_clk_clklist [get_clock [list OSC_CLK]] set rx_non_wclk_clklist [get_clock [list RX_CLK DCLK_* NORMAL_CLK_* SD_CLK_* DPLC_CLK* ]] set rx_clklist [get_clock [list RX_CLK DCLK_* NORMAL_CLK_* SD_CLK_* DPLC_CLK* WCLK1_A_DCLK_* WCLK1_A_CHPI_*]] kv_2clklist_group_path $iic_root_clklist $rx_clklist kv_2clklist_group_path $iic_wclk_clklist $rx_non_wclk_clklist kv_2clklist_group_path $osc_clk_clklist $rx_clklist kv_2clklist_group_path $osc_clk_clklist $iic_root_clklist kv_2clklist_group_path $osc_clk_clklist $iic_wclk_clklist kv_2clklist_group_path A B 展开为 set_clock_groups -asynchronous -group A -group B（A、B 两个时钟族之间全部豁免）。"
   },
   {
    "id": "72-为什么必须把-I2C_CLK_INV-也列进去真实教训",
    "level": 3,
    "title": "7.2 为什么必须把 I2C_CLK_INV 也列进去（真实教训）",
    "text": "HK1V11_digital_top.tcl:276-280 有一段注释记录了一个真实 bug： # NOTE 2026-09-20: I2C_CLK_INV added -- the new netlist (I2C_ST restructure) # clocks the I2C write state machine (MULTI_W_CNT etc) by I2C_CLK_INV; # it was missing from this list -> I2C_CLK_INV WCLK1_A_DCLK paths had # no group relationship -> 500ns-vs-3.81ns edge expansion -> 320 phantom # violations -6.865 + gating 79 + hold +171 in run 0920V3. 翻译：I2C 状态机被重构成用 I2C_CLK_INV 驱动，但这个新时钟漏了进异步分组清单 → 工具拿 I2C_CLK_INV（500ns 级）和 WCLK1_A_DCLK（3.81ns）去跨域检查 → 边沿数爆炸（\"500ns-vs-3.81ns edge expansion\"）→ 一轮跑出 320 条假 setup（-6.865）+ 79 条 gating + 171 条 hold 假违例。把 I2C_CLK_INV 补进 iic_root_clklist 后消失。 > 同类真实教训（CDR_2X hold 假违例）：项目里新造的 CDR 2X 分频时钟，因为没进异步/豁免清单，产生了 hold 假违例（ch06 记录了这个坑，具体数值见当时 run 报告）。规律：新增时钟 = 必须同步更新所有相关 get_clock [list ...] 清单，否则 hold 假违例找上门。"
   },
   {
    "id": "73-为什么不能那样设",
    "level": 3,
    "title": "7.3 为什么不能那样设",
    "text": "- 不能\"先跑起来再说\"：漏一个时钟，表现是\"莫名其妙一堆 hold/gating 违例\"，而且这些违例数字很大、很吓人（-6.865），新手很容易误以为是真违例去\"修电路\"，其实是约束漏列。 - 不能把异步组设得太宽：kv_2clklist_group_path 是\"整个 A 族 × 整个 B 族\"全豁免。如果 A 族里其实有真需要同步检查的边（比如某个同步器就是 A→B 的桥），全族豁免会把这个真检查也杀掉。所以本项目的分组是按\"物理时钟族\"切，不是按\"模块\"切。 自检方法： # 确认每个 defined clock 都至少在一个 group/exception 里被处理过 get_clocks -quiet -hierarchical > clocks.txt report_clock_groups # 关键：新加任何 created clock 后，立即 grep 所有 \"get_clock [list\" 行，确认它被纳入 grep -n \"get_clock \\[list\" SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl ---"
   },
   {
    "id": "8-inout-delay-max---min-各管什么-min-设错造-hold-假违例",
    "level": 2,
    "title": "8. inout delay：-max / -min 各管什么，-min 设错造 hold 假违例",
    "text": "> 一句话：set_input_delay 的 -max 定义\"输入最晚何时变化（喂 setup）\"，-min 定义\"输入最早何时变化（喂 hold）\"；-min 设成负值且过大，会造出输入 hold 假违例。"
   },
   {
    "id": "81-本项目真实例",
    "level": 3,
    "title": "8.1 本项目真实例",
    "text": "HK1V11_digital_top.tcl:311-312： set_input_delay -clock RX_CLK 0.3 [get_ports dout_lane*] set_input_delay -clock RX_CLK -min -0.3 [get_ports dout_lane*] dout_lane* 就是顶层 input [19:0] dout_lane（RX 20-bit 数据，第 1 块确认过），进入 BUFFER_I 后变成 INDATA_SYNC_D1/D2/D3（BUFFER_I.v:4-6）这组同步/打拍寄存器。 拆成表： | 命令 | 管的是 | 物理含义 | 本项目值 | |------|--------|----------|----------| | set_input_delay -clock RX_CLK 0.3（默认 -max） | setup | \"外部数据相对 RX_CLK 沿最晚 0.3ns 后变化\" | 0.3 | | set_input_delay -min -0.3 | hold | \"外部数据相对 RX_CLK 沿最早在 -0.3ns 之前不动\" | -0.3 |"
   },
   {
    "id": "82--max---min-为什么方向相反",
    "level": 3,
    "title": "8.2 -max / -min 为什么方向相反",
    "text": "- setup（-max）：描述的是\"外部数据相对 RX_CLK 的（源端）时钟沿最晚什么时候才到达端口\"。-max 0.3 = 数据最晚在沿后 0.3ns 到达端口；它和芯片内部组合逻辑延迟相加后，必须赶在 capture 沿之前——所以 -max 越大，setup 越紧。 - hold（-min）：描述的是\"外部数据最早什么时候就可能变化\"。-min -0.3 = 数据最早在沿前 0.3ns 就可能已经变了；hold 检查要保证这个新数据不会撞进同一个 capture 沿的保持窗口。"
   },
   {
    "id": "83--min-设错--输入-hold-假违例本项目真实教训INDATA_SYNC--039",
    "level": 3,
    "title": "8.3 -min 设错 → 输入 hold 假违例（本项目真实教训：INDATA_SYNC -0.39）",
    "text": "真实情况：dout_lane 是 PHY 侧 CDR 恢复出来的数据，它相对 RX_CLK（clk_lane）有一个固定的、正的 skew（数据比时钟晚到某固定量）。 - 如果 -min 被设得比实际 skew 更负（即\"允许数据在沿前更早就变\"），工具就会认为\"数据可能在 capture 沿前过早变化\"，于是判 hold 违例。 - 本项目教训：INDATA_SYNC（20-bit 同步器）因为 -min -0.3 与真实 CDR 数据/时钟相对关系不匹配，跑出过 -0.39ns 的输入 hold 假违例——数据其实没违例，是 -min 太\"松\"让工具多算了。 > 为什么不能那样设： > 1. 不能只设 -max 不设 -min：默认 -min 0，相当于告诉工具\"数据在沿前 0 就不能变\"，对 CDR 恢复的数据（有正 skew）会造成 hold 假违例。 > 2. 不能乱给负 -min：-min 的负值要贴合真实 CDR 的 data-clock 相对延迟，凭空设 -0.3 / -0.5 是赌博，赌错就是 hold 假违例。 > 3. 正确做法：从 PHY/CDR 的规格拿到真实的 data-vs-clock skew，-min 设成\"能覆盖最差 skew 但不引入假违例\"的值，并和 PHY 团队确认。 自检方法： # 看输入端口约束，确认 -max/-min 成对且合理 report_port_clocks [get_ports dout_lane*] # 若出现 \"input hold violation\"，先怀疑 -min，而不是电路 report_timing -from [get_ports dout_lane*] -delay_type min ---"
   },
   {
    "id": "9-multicycle-基础准静态配置寄存器为什么-2-setup--1-hold-成对",
    "level": 2,
    "title": "9. multicycle 基础：准静态配置寄存器为什么 2 setup + 1 hold 成对",
    "text": "> 一句话：对\"变化很慢的准静态配置寄存器\"，单周期 setup 检查太严（它其实要的是 I2C 慢写的窗口），所以用 set_multicycle_path 2 -start -setup 放宽 setup 到 2 个周期，同时必须配 set_multicycle_path 1 -start -hold 收紧 hold，两者成对出现。"
   },
   {
    "id": "91-为什么是准静态配置寄存器",
    "level": 3,
    "title": "9.1 为什么是\"准静态配置寄存器\"",
    "text": "HK1V11 的 LC_CPUWR（LINK_CONFIG_CTRL/LC_CPUWR/，LC_CPUWR.v:50）是一大块配置寄存器组（R_REG*）。它们由 I2C（I2C_CLK，2MHz，500ns 周期）慢写，变化是帧级/配置级，不是每拍变化。 - 一个 R_REG* 位，从 I2C 域写进去，再跨到 RX_CLK（3.81ns）域被消费，物理上\"慢写 + 慢消费\"，单周期（3.81ns）的 setup 检查对它过严——它根本不需要在 3.81ns 内跑完，它是\"一帧变一次\"。 - 所以放宽 setup 到 2 个周期（约 7.62ns），匹配它的真实变化节奏。"
   },
   {
    "id": "92-为什么-setup2-必须配-hold1关键最容易漏",
    "level": 3,
    "title": "9.2 为什么 setup=2 必须配 hold=1（关键，最容易漏）",
    "text": "HK1V11_digital_top.tcl:425-432（cpuwr_reg_grp 组）： set cpuwr_reg_grp [get_cells u_LOGIC_CENTER/LINK_LOGIC/LINK_CONFIG_CTRL/LC_CPUWR/R_REG*] set cpuwr_reg_grp [remove_from_collection $cpuwr_reg_grp [get_cells { ... 排除 10 个分区 ... }]] set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to RX_CLK set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to RX_CLK set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to DCLK_DATA_* set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to DCLK_DATA_* set_multicycle_path 2 -start -setup -from $cpuwr_reg_grp -to SD_CLK_INV_* set_multicycle_path 1 -start -hold -from $cpuwr_reg_grp -to SD_CLK_INV_* 为什么 setup 放宽到 2，hold 却要收紧到 1： - 用 -start（从 launch 端算）：setup 路径的 capture 边沿被推迟 1 个周期（第 2 个周期采），所以 setup 窗口变成 2 周期 → 更宽松。 - 但 hold 路径，工具会找\"下一个 capture 边沿\"来检查\"新数据会不会撞进旧数据\"。如果 setup 和 hold 都用 2，那么 hold 的 capture 边沿也会后移，导致\"第 1 个周期的旧数据 vs 第 2 个周期的新数据\"这个真实危险被漏掉。 - 正确做法：setup=2（capture 延后 1 周期），hold=1（capture 不延后，保持在第 1 个周期），这样 hold 仍然检查\"相邻两拍\"，不会漏掉\"上一拍数据窜进这一拍\"。 > 一句话记牢：setup 和 hold 的 cycle 数必须错开 1（这里 2 vs 1）。这是 multicycle 的黄金配对，漏掉 hold 那条 = 留一个真实的 hold 漏洞。"
   },
   {
    "id": "93-为什么不能那样设",
    "level": 3,
    "title": "9.3 为什么不能那样设",
    "text": "- 不能只写 setup=2 不写 hold=1：hold 会默认按单周期算，但和 setup=2 的 capture 边沿不一致，工具可能报\"hold 边界不一致\"或直接漏检查——最危险的是漏检查。 - 不能把准静态放宽用到\"每拍变化的位\"上：第 11 块会讲，R_REG* 里有 24 个 B 类位是\"裸 per-beat 消费者\"（每拍都在用），对这些位用 mc2 会掩盖真检查——0922 收窄就是专门把它们剔出去。 自检方法： # 确认 setup/hold 成对（每条 setup 都有对应 hold，cycle 差 1） report_exceptions -type multicycle # 对某条被 mc 的路径，看 capture 边沿：setup 报告里 capture 应在第 2 周期，hold 报告里在第 1 周期 report_timing -from u_LOGIC_CENTER/LINK_LOGIC/LINK_CONFIG_CTRL/LC_CPUWR/R_REG05_F_reg_6_ -delay_type max ---"
   },
   {
    "id": "10--from---to---through-三种端点模式---to-必须用时钟对象",
    "level": 2,
    "title": "10. -from / -to / -through 三种端点模式 + \"-to 必须用时钟对象\"",
    "text": "> 一句话：set_multicycle_path / set_max_delay / set_false_path 都用 -from（起点）、-to（终点）、-through（必经点）来框定范围；其中 -to 若填\"寄存器名\"会被 write_sdc 落成数据脚、在 APR 网表里对不上而被静默丢弃，所以 -to 要用时钟对象，-from 用寄存器名才是安全的。"
   },
   {
    "id": "101-三种模式",
    "level": 3,
    "title": "10.1 三种模式",
    "text": "| 模式 | 含义 | 本项目例 | |------|------|----------| | -from | 限定起点（launch 端） | set_multicycle_path 2 -start -setup -from .../LC_CPUWR/R_REG48_F_reg*（:381） | | -to | 限定终点（capture 端） | ... -to RX_CLK（时钟对象，:425） | | -through | 限定必经中间点 | set_max_delay $DPLC_CLKP -thr .../U_DPLC_DATA_GEN/* -to .../data_out_tmp*（:359） |"
   },
   {
    "id": "102-真实教训-to-寄存器名--SEL-004-静默丢弃UTC_FRM_CNT--0369--G9",
    "level": 3,
    "title": "10.2 真实教训①：-to 寄存器名 → SEL-004 静默丢弃（UTC_FRM_CNT -0.369 / G9）",
    "text": "HK1V11_digital_top.tcl:442-446 的注释记录了完整机制： # -to MUST be the clock object: a register pattern gets frozen by write_sdc to # DC data-pin names (/D1,/D2, absent in APR -> SEL-004, exception dropped). 机制拆解： 1. write_sdc（pre-PT）把约束物化进 postcts.sdc。它会把 -to 这种按对象的端点，固化成具体的 pin 名（DC 映射后触发器的数据脚，比如普通 DFF 的 /D、或 AND2DFFRBQX 的 /D1、/D2）。 2. 问题在于：DC 映射用的单元和 APR 网表用的单元不是同一个，数据脚名不一样（DC 给的是 /D1、/D2，APR 网表常是 /D）。 3. 于是 postcts.sdc 里写的是 /D1，但 APR 网表里这个 pin 叫 /D → POSTPT 读 SDC 时报 SEL-004（No objects matched），并且——关键——它静默丢弃这条约束（不报错、不中断，只是\"这条约束没了\"）。 真实踩坑：UTC_FRM_CNT -0.369ns（ch10 排障案例记录的实锤：LC_CPUWR/R_REG00_L_reg_0_ → UTC_FRM_CNT_reg_4_ 跨域违例）和 G9 两组（G9 经 0921 审计确认，见第 11 块），都是 -to 填了寄存器 pattern，结果在 APR 网表里对不上、被静默丢弃，约束等于白写。"
   },
   {
    "id": "103-规则记住这一条能避免一大类问题",
    "level": 3,
    "title": "10.3 规则（记住这一条能避免一大类问题）",
    "text": "- -to 永远用时钟对象：-to [get_clocks RX_CLK] 或 -to RX_CLK。时钟对象名稳定，不会被 write_sdc 落成易变的 pin 名。 - -from 用寄存器名是安全的：-from 落在时钟脚（/CK），/CK 这个名字跨 DC/APR 是稳定的，所以 -from 寄存器pattern 不会掉。 - 本项目大量正确示范都是 -from .../R_REG*_reg* + -to RX_CLK / DCLK_DATA_* / SD_CLK_INV_*（时钟对象），见 :425-432。 > 为什么不能那样设：把 -to 写成 -to u_LOGIC_CENTER/.../LC_CPUWR/R_REG05_F_reg_6_（寄存器名）——pre-PT 看似正常，write_sdc 后悄悄变成 pin 名，POSTPT 报 SEL-004 把它丢了，你以为约束在、其实不在。这就是\"改了约束、POSTPT 数字没变\"的一种来源（配合第 14 块一起看）。 真实证据（0924v0 实测，SYNTHESIS/top/sta/post/pt/wc_typical_125/latest/log/read_cons.log）：该日志头部写 # Created by PrimeTime write_sdc on Mon Sep 21 15:24:21 2026，全文 SEL-004 恰好 23 条、SEL-005 0 条，全是\"冻名成 DC pin 名、APR 网表对不上被丢\"。真实几例： Warning: No pin objects matched 'u_LOGIC_CENTER/CENTER1/DTCTL/data_out_tmp1_reg_7_/D1' (SEL-004) Warning: No pin objects matched 'u_LOGIC_CENTER/CENTER1/ANCTL/POL1_SYNC_reg_1_/D2' (SEL-004) Warning: No pin objects matched 'u_LOGIC_CENTER/LINK_LOGIC/LINK_CONFIG_CTRL/LC_CPUWR/R_REG41_F_reg_1_/RB' (SEL-004) Warning: No pin objects matched 'u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/BOE_AUTO_EQ_BCC_CTRL/u_boe_rx_switch_to_bus8/bcc_rx_reply_prdata_reg_9_/D1' (SEL-004) 对应关系：data_out_tmp1_reg_*/D1/D2 是 DPLC 的 -thr .../data_out_tmp*/D*（第 12 块）；POL1_SYNC_reg_1_/D1/D2 是 G8 POL 同步（第 11 块）；bcc_rx_reply_prdata_reg_9_/D1 是 G9——审计（script/mc_audit_0921/multicycle逐条审查.md）统计 G9 丢 12 脚、6/10 bit 豁免未达 APR（当前仍 ≥+0.2 MET，没炸但豁免已不完整）。这就是\"SEL-004 静默丢弃\"的活体标本：约束你以为在，其实这几条 endpoint 在 APR 里没了。 自检方法： # 1) 在 postcts.sdc / read_cons.log 里查 SEL-004 / SEL-005，统计被丢弃的约束条数 grep -c \"SEL-004\\|SEL-005\" /read_cons.log # 2) 用 report_exceptions 看每条 exception 的 applied 标志： # o = only（只在这条上），p = partial，po = partial-only；\"dropped/0 endpoints\" 说明没落地 report_exceptions -type multicycle -id # 3) 强制纪律：所有 -to 都是 get_clocks，绝不填寄存器实例名 grep -n \"\\-to [a-zA-Z_u].*reg\" SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl # 应只出现在注释里 ---"
   },
   {
    "id": "11-from-only-的陷阱与-0922-收窄B-类裸消费者为什么危险",
    "level": 2,
    "title": "11. from-only 的陷阱与 0922 收窄：B 类裸消费者为什么危险",
    "text": "> 一句话：set_multicycle_path -from X（不写 -to）是\"以 X 为起点、所有终点都放宽\"的 from-only 写法；对\"准静态配置位\"安全，但对\"B 类裸 per-beat 消费者位\"会无边界地放宽，把真实单周期检查也一起豁免掉。0922 收窄就是把这 24 个位剔出去。"
   },
   {
    "id": "111-from-only-到底放宽了什么",
    "level": 3,
    "title": "11.1 from-only 到底放宽了什么",
    "text": "set_multicycle_path 2 -start -setup -from （不带 -to）= \"从这个寄存器出发，到任何终点的 setup 都算 2 周期\"。 - 对\"准静态配置位\"（写完就一帧不变）：到所有终点的放宽都合理。 - 对\"裸 per-beat 消费者位\"（这个位每拍都参与一个实时逻辑）：它到某些终点的单周期检查是真的需要的，from-only 的\"到所有终点\"把这个真检查也放宽成 2 周期 → 掩盖真检查。"
   },
   {
    "id": "112-0922-收窄bit-级审计剔出-24-个-B-类位10-个分区",
    "level": 3,
    "title": "11.2 0922 收窄：bit 级审计剔出 24 个 B 类位（10 个分区）",
    "text": "HK1V11_digital_top.tcl:384-424（cpuwr_reg_grp 的定义 + 排除注释）完整记录了这次审计。408 个 bit 分四类：A=212（准静态，留）、B=24（裸 per-beat 消费者，剔）、C=160、?=12。被剔出的 10 个分区（真实 RTL 依据都在注释里）： | 分区（tcl 里 remove_from_collection） | RTL 依据（真实） | 为什么是 B 类 | |------------------------------------------|-------------------|----------------| | R_REG00_L_* | CHPI_SD_CTRL.v:274 → PSR_LINE_CNT（DCLK 域） | FSYNC per-beat 消费者 | | R_REG03_L_* | DATA16TO24.v:198 / CHPI_KCODE_ALIGN_L0.v:265 / ANCTL.v:147,153（BKDU） | BKDU 门控像素通路 & 对齐启动，无同步 | | R_REG33_F_reg* | CHPI_UTC_CHK.v:27-31 / SHORT_ENCODING_ERROR_CTRL.v:27 | R_UTC/R_FRM_CHK_MODE 和活的 UTC 计数器比 | | R_REG34_F_reg* | ANCTL.v:130（LD_F_ECO） | R_HIZ_SEL 组合门控 LD_F_ECO | | R_REG40_F_reg* | LC_REG_MAPPING.v:331（HSR_ACTIVE） | R_DBC_VBK_ON 是 HSR_ACTIVE 裸项 | | R_REG41_F_reg* | CHPI_SD_CTRL.v:514-522（HSR_W_target） | R_DBC/R_DBC_WIDTH_OPT → 活计数器目标 | | R_REG46_F_reg* | CHPI_SD_CTRL.v:196,443（TP_WIDTH_CNT） | TP_F_AHEAD 选活比较阈值 | | R_REG47_F_reg* | CHPI_SD_CTRL.v:180-201 | HIZ_MIN_SEL/VAL 喂 TP 计数器无同步 | | R_REG56_F_reg* | LONG_ENCODING_ERROR_CTRL.v:227-260 | UTC 阈值 vs 活计数器 | | R_REG57_F_reg* | 同 R_REG56_F 链 | UTC 阈值 | （行号口径说明：表内 RTL 行号为审计注释时点引用，随版本漂移，以信号名搜索为准。） 真实审计证据（script/mc_audit_0921/，三路独立审查，bit 级 A212 / B24 / C160 / ?12）： - G1/G2（R_REG03_L[2] → PIX_CLK_EN / BK_ST）是 B 类\"地雷\"（multicycle逐条审查.md 判定）：mc2 放宽的是 PIX_CLK_EN 使能 / BK_ST 解码 FSM 的真实单周期检查；V3 里这两条是 p（pruned——综合把 R_REG*_L→G 终点的组合锥裁掉了），当前空转，但路径一复活就被静默放 2 倍周期。tcl 0922 已把它们注释，留待 jjlu 对 K2-vs-BKDU 时间窗表态。0924 ymzhu 确认不能恢复：0922 run 中 24 条 BKDU→PIX_DATA 路径是活的（worst −0.16），R_BKDU 裸跨域进 DCLK 域像素逻辑无同步器 = 真实 CDC 亚稳态风险，waiver 治不了跨域——修复走 RTL 两级同步器（LC_REG_MAPPING BKDU_SYNC 扩两级），非 STA waiver。 - AABB（R_REG40_F[0:1]）：一次性 I2C 初始化配置、显示期稳定 → 0924 加窄 mc 闭环 21 条，分区 23 条随 0928 终局回归组宽 mc（原窄 mc 块已删，翻案过程见 ch15）。 - UTC 三分区（R_REG33/56/57_F 共 29 条）：靠判据而非 RTL 改动闭环的双重例——① 时序版判据（3 地址/拍写入、垃圾窗不落消费前沿）② \"钳死\"结构（计数器使能关恒清零，mc 窗内比较输出恒 0）。与 BKDU\"配置末尾写+立马生效\"不能 mc 的反例同表对照，正反两案例齐；0928 终局整分区回归组宽 mc（地址级/行号级证据见 ch15）。 - G8 / G11 冻名损失：POL1_SYNC_reg_1_/D1,D2、FLAG_1H_L2H 分支被 write_sdc 冻名丢掉（SEL-004），轻微但真实——豁免名单\"少了一角\"。 - K1 覆盖错位（最重要）：-from SHORT_ENCODING_ALIGN/K1_FIND_LATCH 在 V3 是死实例（po）；活路径 = LONG_ENCODING_ALIGN/K1_FIND_LATCH → R_REG06_F_reg_6_（WCLK1_A_DCLK_SHORT，+0.187 MET，余量仅 0.19ns），换 corner/ECO 极易翻负——这正是 tcl 0922 补上 LONG 实例那对 multicycle 的原因。 - 独立违例：LD_F_SYNC 门控检查 −0.0126 VIOLATED（INDATA_SYNC_D2 起点，mc 不覆盖），与 G 约束无关，需单独 waiver/修复。"
   },
   {
    "id": "113-为什么不能一刀切恢复-blanket-豁免",
    "level": 3,
    "title": "11.3 为什么不能\"一刀切恢复 blanket 豁免\"",
    "text": "ch11 的完整复盘结论：2026-09-22 收窄后新 DC 跑出 482 条违例，其中 106 条（22.0%）是\"收窄前被旧 mc 豁免、收窄后失去豁免、按单周期报出来\"的（narrowing_exposed），335 条是真实违例，41 条是\"从未被任何约束覆盖\"（G13 的 pattern 本身有缺陷，从未匹配到更差的 DATA_POINT_LAT_D1_reg*）。 - 如果为了\"消掉这 106 条\"而恢复 blanket 豁免，等于把 B 类位的真单周期检查也一起关掉——这些位每拍都在用，真违例会被掩盖，芯片跑起来出功能错而 STA 看不出来。 - 正确做法：逐 bit 二选一——确认\"准静态\"的留豁免，确认\"裸 per-beat\"的剔出。这正是 0922 做的。 > 为什么 from-only 对 B 类危险（回到概念）：from-only = \"无边界放宽\"。准静态位的\"所有终点\"确实都不急，所以无边界放宽安全；B 类位的\"部分终点\"是实时逻辑，无边界放宽就把这些实时终点也放过了。from-only 的安全性取决于\"起点是不是真的所有终点都准静态\"，而不是起点本身。 自检方法： # 确认 B 类位已从 cpuwr_reg_grp 剔除（dc.log 里应看到排除标记） grep -c \"remove_from_collection\\|R_REG03_L_\\\\|R_REG40_F_reg\\\" /dc.log # 逐 bit 核对：对每个 R_REG*_reg* 位，确认它的下游消费者是不是 per-beat（grep RTL 里消费点） # 对 41 条 never_constrained：确认 G13 pattern 缺陷（见第 13 块 DATA_POINT_LAT_D1） ---"
   },
   {
    "id": "12-set_max_delay-vs-multicycleDPLC-静态配置位为什么用-max_delay",
    "level": 2,
    "title": "12. set_max_delay vs multicycle：DPLC 静态配置位为什么用 max_delay",
    "text": "> 一句话：set_multicycle_path 是\"把某个时钟关系放宽 N 个周期\"（基于时钟），set_max_delay 是\"直接给一条路径设一个绝对时间上限\"（基于 ns）；对\"没有明确第二周期语义、只要别超过 X ns\"的 DPLC 静态配置位，用 set_max_delay 更直接、更不易误伤。"
   },
   {
    "id": "121-本项目的-DPLC-静态配置位",
    "level": 3,
    "title": "12.1 本项目的 DPLC 静态配置位",
    "text": "HK1V11_digital_top.tcl:356-378（DPLC Mode，分 dc/pt 两支）： if {$synopsys_program_name != \"pt_shell\"} { ##DPLC Mode set_max_delay $DPLC_CLKP -to u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN/* set_max_delay $DPLC_CLKP -thr u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN/* -to u_LOGIC_CENTER/CENTER1/DTCTL/data_out_tmp* # DPLC multicycle 2 set_max_delay [expr $DPLC_CLKP*2] -from u_LOGIC_CENTER/LINK_LOGIC/LINK_CONFIG_CTRL/LC_CPUWR/R_REG48_F_reg* -to u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN/* } else { ##DPLC Mode set_max_delay $DPLC_CLKP -to u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN//D set_max_delay $DPLC_CLKP -thr u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN/* -to u_LOGIC_CENTER/CENTER1/DTCTL/data_out_tmp*/D* # DPLC multicycle 2 set_max_delay [expr $DPLC_CLKP*2] -from u_LOGIC_CENTER/LINK_LOGIC/LINK_CONFIG_CTRL/LC_CPUWR/R_REG48_F_reg*/CK -to u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN/* }"
   },
   {
    "id": "122-为什么用-max_delay-而不是-multicycle",
    "level": 3,
    "title": "12.2 为什么用 max_delay 而不是 multicycle",
    "text": "- U_DPLC_DATA_GEN（CENTER1/DTCTL/，DPLC_DATA_GEN.v）是 DPLC 显示模式的逐拍像素流水，时钟是 PIX_CLK = DCLK_DATA（CENTER1.v:235）。它需要的是一个绝对延迟预算（别超过 $DPLC_CLKP ns），而不是\"放宽到第 N 个周期\"的相对语义。 - R_REG48_F（password address，LC_CPUWR.v）是准静态配置，它的延迟需求是\"2 个 DPLC 周期\"（$DPLC_CLKP*2）——这里其实\"multicycle 2\"更贴切，但团队选择用 set_max_delay [expr $DPLC_CLKP*2]，因为： 1. 它不依赖\"这条路径的 launch/capture 时钟关系\"（max_delay 对任意时钟组合都按绝对 ns 算），更稳。 2. 避免第 10 块的\"-to 落成 pin 名被丢弃\"风险——max_delay 这里 -to 用的是层级（U_DPLC_DATA_GEN/*），不是寄存器名。 - max_delay vs multicycle 的本质区别： | 维度 | set_multicycle_path | set_max_delay | |------|---------------------|---------------| | 基准 | 时钟周期（相对） | 绝对时间（ns） | | 语义 | \"放宽到第 N 个周期\" | \"这条路径别超过 X ns\" | | 依赖时钟关系吗 | 是（需要明确 launch/capture） | 否 | | 适合场景 | 有明确多周期同步关系 | 只想要一个绝对上限 / 时钟关系不明确 |"
   },
   {
    "id": "123--to-层级端点-to-X-会罩住内部节点-to-XD-才指-D-脚-38-伪违例教训",
    "level": 3,
    "title": "12.3 -to 层级端点：-to X/* 会罩住内部节点，-to X//D 才指 D 脚（-3.8 伪违例教训）",
    "text": "看上面 dc 分支和 pt 分支的差别——这是本章最重要的\"为什么不能那样设\"之一： - dc 分支（:358）：set_max_delay $DPLC_CLKP -to .../U_DPLC_DATA_GEN/* - pt 分支（:374）：set_max_delay $DPLC_CLKP -to .../U_DPLC_DATA_GEN//D 为什么 pt 分支要加 /D*： - -to X/* 里的 * 会匹配 X 下所有 pin，包括内部组合节点、时钟脚、使能脚——这些不是触发器的 D 数据脚，对它们施加 max_delay 会产生伪违例。 - 真实教训（ch11 排障案例记录）：用 -to X/*（罩住内部节点）跑出过 max_delay 伪违例 -3.8ns——那些\"违例\"根本不是数据路径，是约束把内部节点当端点了。 - -to X//D 只匹配每个寄存器的 D 脚（* 匹配实例名，D* 匹配 D1/D2/D 等数据脚），把端点精确锁定在\"真正的数据输入\"上。 > 为什么不能那样设：图省事写 -to X/，在 pt（netlist）阶段内部节点暴露出来，max_delay 会去检查\"到某个内部组合节点\"的路径，报出 -3.8 这种假违例，误导你去\"修\"一个不存在的电路问题。规则：max_delay 的 -to 层级端点，尽量精确到 //D*，不要裸 /*。"
   },
   {
    "id": "124-审计更正真正危险的不是配置位是无--from-的那两条",
    "level": 3,
    "title": "12.4 审计更正：真正危险的不是\"配置位\"，是无 -from 的那两条",
    "text": "script/mc_audit_0921/multicycle逐条审查.md 逐条审查后判定：两条没有 -from 的 set_max_delay 是本项目唯一确认的 💀 掩盖真 path（审计文档写于 09-22，引用的行号 364-365（dc 357-358）对应当日版本；当前文件里是 pt 分支 :374-375、dc 分支 :358-359）： set_max_delay $DPLC_CLKP -to U_DPLC_DATA_GEN//D # 无 -from → 罩住全部 D 端点 set_max_delay $DPLC_CLKP -thr U_DPLC_DATA_GEN/* -to data_out_tmp*/D* - 无 -from = 覆盖 U_DPLC_DATA_GEN 内全部 D 端点：PIX_DATA_DD/DDD、p0~p2_{r,g,b,w}、*_1d/_2d、DPLC_DATA_T、data_out_tmp0~5——也就是 PIX_DATA→打拍→加权平均→DPLC_DATA→data_out_tmp 的每拍像素数据通路（DPLC_DATA_GEN.v、DTCTL.v:538-595）。 - GEN 时钟 = PIX_CLK = DCLK_DATA（CENTER1.v:235）→ 真实单周期 3.81（LONG）/ 5.715（SHORT）。max_delay 6.35 = LONG 腿被放宽 2.54ns、SHORT 腿放宽 0.635ns → 每拍 path 可被掩盖。 - 这是原厂 0909 初版就有的约束，疑似\"DPLC 显示模式数据率\"的有意预算——处置需 ymzhu/jjlu 拍板：要么加 -from LC_CPUWR 配置寄存器（让带 -from 的 R_REG48_F / R_REG06_F / R_REG00_F 那三条承担配置路径），要么确认 DPLC 显示模式预算意图后保留并写明依据。 > 修正 12.1/12.2 的说法：DPLC max_delay 里，带 -from R_REG48_F（12.7）/ 带 -from R_REG06_F、R_REG00_F（G10，12.7） 的才是\"配置路径\"（审计判定 ✅）；真正危险的是无 -from、罩住 per-beat 管线的那两条。这也是第 10 块\"端点要框准\"的又一例：max_delay 漏了 -from 等于\"无边界放宽\"（同 from-only）。 自检方法： # 确认 max_delay 的 -to 端点只落在 D 脚 report_exceptions -type delay_max # 若看到 max_delay 违例且 endpoint 不是 *_D / *_D1 / _D2，多半是 -to X/ 罩住了内部节点 ---"
   },
   {
    "id": "13-工具命名与-pattern-匹配regn-vs-_reg_n_pattern-必须-get_cells-验证",
    "level": 2,
    "title": "13. 工具命名与 pattern 匹配：reg[n] vs _reg_n_，pattern 必须 get_cells 验证",
    "text": "> 一句话：同一颗触发器，DC elaborate 阶段叫 reg[2]（方括号），映射后网表叫 _reg_2_（下划线）；跨工具 pattern 用 reg*（不带下划线）两种通吃，bit-exact 的精确名（reg[2]）只能放 pt_shell 分支，否则 DC 报 CMD-036 Can't find objects。任何 pattern 都要用 get_cells 实测匹配，不靠肉眼。"
   },
   {
    "id": "131-两套命名DC-vs-PT",
    "level": 3,
    "title": "13.1 两套命名（DC vs PT）",
    "text": "- DC elaborate 阶段：RTL 的 reg [3:0] X; 展开成 X_reg[0], X_reg[1], ... X_reg[3]（方括号）。 - 综合映射后 / PT netlist：同一个触发器叫 X_reg_0_, X_reg_1_, ...（下划线）。"
   },
   {
    "id": "132-本项目的-ifelse-分支真实例",
    "level": 3,
    "title": "13.2 本项目的 if/else 分支（真实例）",
    "text": "HK1V11_digital_top.tcl:477-481（false_path）和 :606-613（G10 max_delay）都用了这个套路： # G10 max_delay: bit-exact post-route names -> pt_shell only (dc elaborated # names are reg[n] and error \"Can't find objects\"; dc stricter is safe). if {$synopsys_program_name == \"pt_shell\"} { set_max_delay [expr $DPLC_CLKP*2] -from u_LOGIC_CENTER/LINK_LOGIC/LINK_CONFIG_CTRL/LC_CPUWR/R_REG06_F_reg_7* -to u_LOGIC_CENTER/CENTER1/DTCTL/U_DPLC_DATA_GEN/* ... } 注释直接点明了坑：G10 的 R_REG06_F_reg_7* 是 bit-exact 的精确名，只能放 pt_shell 分支——如果放到 DC 分支，DC elaborate 阶段根本找不到 R_REG06_F_reg_7_（DC 里它叫 R_REG06_F_reg[7]），报 CMD-036 Can't find objects。而 DC 分支保持\"更严\"（不放宽）是安全的。"
   },
   {
    "id": "133-三种-pattern-写法的选择",
    "level": 3,
    "title": "13.3 三种 pattern 写法的选择",
    "text": "| 写法 | DC 匹配 | PT 匹配 | 适用 | |------|---------|---------|------| | R_REG06_F_reg*（不带下划线、不带方括号） | ✅（匹配 reg[7]） | ✅（匹配 reg_7_） | 跨工具通吃，默认首选 | | R_REG06_F_reg_7_（下划线精确） | ❌（DC 里没有下划线名） | ✅ | 只能放 pt_shell 分支 | | R_REG06_F_reg[7]（方括号精确） | ✅ | ❌（PT 里没有方括号名） | 只能放 dc_shell 分支 | > 心法：想两边都稳 → 用 reg*（通配、不带下划线/方括号）。想精确到某一位 → 用 if/else 把 bit-exact 名分到对应分支，绝不要让 bit-exact 名出现在\"另一个工具\"的分支里。"
   },
   {
    "id": "134-真实教训pattern-必须-get_cells-实测DATA_POINT_LAT-vs-DATA_POINT_LAT_D1",
    "level": 3,
    "title": "13.4 真实教训②：pattern 必须 get_cells 实测（DATA_POINT_LAT vs DATA_POINT_LAT_D1）",
    "text": "HK1V11_digital_top.tcl:322-328（G13 注释）记录了另一个\"肉眼写 pattern\"的坑： # G13: DATA_POINT_LAT quasi-static waiver -- COMMENTED OUT 2026-09-22. # Audit correction 2026-09-22: the 20 near-margin paths in 0921V3 # (+0.14~+0.44) actually start at DATA_POINT_LAT_D1_reg_* (LONG) / # SHORT-branch DATA_POINT_LAT -- they are single-cycle MET and NOT matched # by this waiver's pattern; paths actually covered by it were all >+0.5 in V3. - G13 的 pattern 是 .../LONG_ENCODING_ALIGN/DATA_POINT_LAT_reg*。 - 但真实\"近边界\"路径的起点是 DATA_POINT_LAT_D1_reg_*（SHORT_ENCODING_ALIGN.v:50 / CHPI_KCODE_ALIGN_L0.v:50 里 reg [19:0] DATA_POINT_LAT_D1;）——多了一个 _D1。 - DATA_POINT_LAT_reg* 永远匹配不到 DATA_POINT_LAT_D1_reg_*（前缀对不上）→ 这条 waiver 形同虚设，真正该管的路径没被覆盖。ch11 里那 41 条 never_constrained 就来自这里。 > 为什么不能那样设：肉眼觉得\"我写了 DATA_POINT_LAT，应该能罩住它\"，但工具做的是前缀匹配，DATA_POINT_LAT_reg* 只匹配\"以 DATA_POINT_LAT_reg 开头\"的名字，DATA_POINT_LAT_D1_reg_* 不匹配。任何 pattern 写完，必须 get_cells -quiet 实测返回的对象数 / 名字，确认匹配到了你以为的那些对象，再进约束文件。 真实计数（mc_audit_0921）：G13 那 20 条近边界路径里，19 条 startpoint = DATA_POINT_LAT_D1_reg_3_（DATA_POINT_LAT_reg* 前缀匹配不到 _D1_reg_*）、1 条在 SHORT 分支 → G13 在 V3 实际一条都没覆盖，\"删掉即 -3.5 违例\"的前提根本不成立。 另一个\"端点选错\"的真实教训（修改记录/skew_sd_busskew_minus900_rootcause_20260916.md）：skew 报表脚本的 -from 给了一个不是合法起点的对象（CENTER1/DTCTL/u_gate_INV_SD_CLK_INV/O*，而该反相器其实不在 DTCTL 下、在 LC_CLK_RST_GEN/CLKGEN/），pt_shell 报 There is 1 invalid start point. (UITE-416) 后回退成\"所有终点为 CLKA_R/CLKB_L 的路径\"，于是把数据路径（11~12ns 的 R_REG06_F_reg_7_ 等）当成了\"时钟到达时间\"——看似有数、实则全假。教训：pattern/端点写错有两种后果——匹配不到（SEL-004，显式警告）或回退成错误路径集（UITE-416，更隐蔽，数字看起来很合理）。 自检方法： # 在 dc_shell / pt_shell 里实测 pattern 匹配（两种工具各跑一次） get_cells u_LOGIC_CENTER/LINK_LOGIC/LC_CHPI_DECODE/LONG_ENCODING/LONG_ENCODING_ALIGN/DATA_POINT_LAT_reg* get_cells u_LOGIC_CENTER/LINK_LOGIC/LC_CHPI_DECODE/LONG_ENCODING/LONG_ENCODING_ALIGN/DATA_POINT_LAT* # 对比两者返回，确认\"你以为的那个\"真的在里面；若 D1 变体不在，说明 pattern 太窄 # 跨工具命名检查：确认 bit-exact 名只在对应分支 grep -n \"synopsys_program_name\" SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl ---"
   },
   {
    "id": "14-约束生效链ip_cons--write_sdc--postctssdc--POSTPT改了没生效找断点",
    "level": 2,
    "title": "14. 约束生效链：ip_cons → write_sdc → postcts.sdc → POSTPT，\"改了没生效\"找断点",
    "text": "> 一句话：ip_cons 只是约束的祖先，它要经过 pre-PT 的 write_sdc 物化、APR 的 CTS，才变成 POSTPT 真正吃的 postcts.sdc；\"改了 ip_cons 重跑 POSTPT 没生效\"的第一反应不是改约束，而是沿这条链找断点。"
   },
   {
    "id": "141-生效链全景",
    "level": 3,
    "title": "14.1 生效链全景",
    "text": "ip_cons (HK1V11_digital_top.tcl) │ ← 人写的是这个（含 kv_ 包装、if/else 分支、tcl 条件） ▼ pre-PT：write_sdc │ ← 把 tcl 物化成标准 SDC：sdc_pr/HK1V11_digital_top.tcl │ ← 这里发生：-to 对象固化成 pin 名、kv_ 展开、条件求值 ▼ sdc_pr/（APR 输入） │ ← APR 做 CTS（时钟树综合） ▼ postcts.sdc ← POSTPT 真正 read 的是这个（不是 ip_cons！） ▼ POSTPT（PrimeTime signoff） 关键事实（ch06 口径，已确认）： - pt_setup.tcl 的 postPT 只 source postcts.sdc（外加 clk 相关），不直接读 ip_cons。 - write_sdc 在 pre-PT 阶段执行，产物带一个内部时间戳（Created by PrimeTime write_sdc on ）。"
   },
   {
    "id": "142-改了没生效怎么找断点",
    "level": 3,
    "title": "14.2 \"改了没生效\"怎么找断点",
    "text": "真实场景：你改了 ip_cons，重跑 POSTPT，数字一点没变。排查顺序： 1. POSTPT 吃的是哪代 SDC？ 看 read_cons.log 的 Created by PrimeTime write_sdc on ——早于你的改动即旧代（最常见）。 2. write_sdc 有没有物化你的改动？ 对比 sdc_pr/ SDC 与 ip_cons diff（-to 寄存器名可能已固化成 pin 名）。 3. 约束是不是被静默丢弃？ 看 SEL-004/SEL-005 计数。 4. DC 吃到的是新版吗？ 看 dc.log 标记串。 > 完整代际验证五方法与 ch11 时间线示范见 ch13 §10.2（全站唯一出处）；ch11 §1.4 有可复制命令。"
   },
   {
    "id": "143-死约束-through-R_-字面名从-0-匹配删了无影响",
    "level": 3,
    "title": "14.3 死约束：-through .../R_ 字面名从 0 匹配，删了无影响",
    "text": "HK1V11_digital_top.tcl:332-337： #---- -through blanket : REMOVED 2026-09-22 ------------------------------------ # Was: set_multicycle_path 2/1 -start -through .../LC_CPUWR/R_ # Dead constraint from day one: \"R_\" is a literal name with no wildcard and # matched 0 objects in every flow. write_sdc never emitted it (0 -through # entries in postcts.sdc and report_exceptions), and dc_shell errored # \"Can't find objects\" (CMD-036). Removal changes nothing functionally. 机制：-through .../LC_CPUWR/R_ 里 R_ 是字面名、没有通配符，网表里没有叫 R_ 的对象 → 从第一天起就匹配 0 个对象 → write_sdc 从来没输出过它（postcts.sdc 和 report_exceptions 里 0 条 -through）→ DC 还报过 CMD-036。 > 为什么不能那样设 / 怎么识别：diff 里看到\"删了一条约束\"别慌——先用 report_exceptions / write_sdc 产物确认它是否真的匹配过对象。匹配 0 个对象的约束是死约束，删了没有任何功能影响（但留着会持续报 CMD-036、污染日志）。识别方法：一条约束如果 write_sdc 后在 postcts.sdc 里一条都搜不到，它八成是死约束。 自检方法： # 1) POSTPT 吃到哪代 SDC（最关键的一条） grep \"Created by PrimeTime write_sdc on\" /read_cons.log # 2) SEL-004/005 计数（被静默丢弃的约束） grep -c \"SEL-004\\|SEL-005\" /read_cons.log # 3) 某条约束是否真的物化进 postcts.sdc grep -c \"through\\|\" /postcts.sdc # 4) 三方时间对齐：ip_cons 改时间 vs dc.log 跑时间 vs read_cons.log 的 write_sdc 时间戳 ---"
   },
   {
    "id": "15-其他约束命令--CTS--skew--balance",
    "level": 2,
    "title": "15. 其他约束命令 + CTS / skew / balance",
    "text": "> 一句话：本项目还用了 set_dont_touch / set_max_transition / set_min_pulse_width，而没有 set_case_analysis / set_disable_timing / set_clock_gating_check / set_bus_skew（这些需求被别的方式覆盖了）；CTS（时钟树综合）里的 insertion delay / skew 是 hold 和\"换频率必须重跑\"的根源。"
   },
   {
    "id": "151-本项目实际用到的其他约束",
    "level": 3,
    "title": "15.1 本项目实际用到的\"其他约束\"",
    "text": "# HK1V11_digital_top.tcl:465 —— 保护时钟/门控单元不被综合优化掉 set_dont_touch [get_cells -hier u_gate] # :470 —— 最大过渡时间（驱动强度下限） set_max_transition 1.2 [current_design] # :228-252 —— 最小脉冲宽度（防止时钟/数据脉冲太窄） set_min_pulse_width -low -high 2 [get_clocks NORMAL_CLK_LONG] ... set_min_pulse_width -low -high 0.73 [get_clocks DCLK_DATA_LONG] ... set_min_pulse_width -low -high 2 [get_clocks SD_CLK_INV_LONG] | 命令 | 作用 | 本项目用法 | |------|------|-----------| | set_dont_touch | 指定单元不许被优化/替换 | 保护所有 u_gate（时钟门控/缓冲/反相单元），防止综合把它们优化掉导致时钟链断裂 | | set_max_transition | 限制最大上升/下降时间（=最小驱动强度） | 全局 1.2，保证长线的驱动能力 | | set_min_pulse_width | 最小高低脉冲宽度 | 对非整数分频/反相时钟（0.73ns 那族）和 /2 时钟（2ns）分别设，防脉冲被 CTS/布线压太窄 |"
   },
   {
    "id": "152-为什么没有-case_analysis--disable_timing--clock_gating_check--bus_skew",
    "level": 3,
    "title": "15.2 为什么没有 case_analysis / disable_timing / clock_gating_check / bus_skew",
    "text": "我通读了整份 ip_cons，确认没有这几个命令。原因（本项目怎么替代）： | 缺失命令 | 通常用途 | 本项目怎么替代 | |----------|----------|----------------| | set_case_analysis | 固定某信号值、砍掉一半逻辑 | 用 -add 多时钟 + set_clock_groups -logically_exclusive（第 4、5 块）：两条腿都定义、互斥组让工具别跨腿检查，等价于\"不选那条腿\" | | set_disable_timing | 直接关掉某段 pin 之间的弧 | 极少需要；用 set_false_path / clock_groups 覆盖 | | set_clock_gating_check | 自定义门控检查 | 用 set_min_pulse_width + clock group 覆盖门控时钟的窄脉冲；ch09 里提到 gating 违例靠分组解决，没有随手加 set_disable_clock_gating_check（需要后端同意） | | set_bus_skew | 多位总线各 bit 间 skew | 本项目数据通路以同步器逐位为主，未用 bus_skew | > 为什么不能那样设：不要看到\"门控违例\"就 set_disable_clock_gating_check——它把真检查也关了（ch09 明确说\"需要后端同意才加\"）。同样，set_case_analysis 用错（把静态 strap 固定成只留一条腿）会让\"另一条腿的约束\"变死——本项目选择\"两条腿都定义 + 互斥组\"，更稳、更覆盖全。"
   },
   {
    "id": "153-CTS--skew--balanceinsertion-delay为什么换频率必须重跑",
    "level": 3,
    "title": "15.3 CTS / skew / balance：insertion delay、为什么换频率必须重跑",
    "text": "概念（小白版）： - 时钟树综合（CTS）：时钟从 root 到每个触发器的 CK 脚要走一段线，CTS 就是设计这棵树（插 buffer / inverter / 分配 skew）。本项目的 CTS 在 APR 阶段做（服务器上，本地不可见）；DC 网表里看到的时钟链单元是 u_gate_* 这族时钟 buffer/inverter/gating wrapper（CLKGEN.v 里手工例化、被 set_dont_touch [get_cells -hier u_gate] 保护，见 15.1）——注意它们不是 CTS 插的，CTS 的树要 APR 之后才有。 - insertion delay：时钟沿从 root 到某个 CK 脚花的时间（绝对 ns）。 - skew：两个 CK 脚的 insertion delay 之差。skew = t_capture_arrival − t_launch_arrival。 - balance：让相关触发器对的 skew 落在\"安全区\"（setup 要 capture 别太早、hold 要 capture 别太晚）。 为什么换频率必须重跑 CTS（关键）： - skew 的绝对值（ns）是布线/几何决定的，换频率不会自动变。 - 但 skew 占周期比例会变：频率翻倍（周期减半）→ 同样的绝对 skew，占周期比例翻倍 → 原来安全的 setup/hold 现在可能违例。 - 反过来：频率降低 → 绝对 skew 不变，占周期比例变小 → 更安全，但不能因此省 CTS（CTS 决定绝对 skew 分布）。 > 本项目相关：DPLC 静态配置位用 set_max_delay（第 12 块）部分原因就是它的延迟需求是绝对 ns（$DPLC_CLKP），而 DPLC 周期（6.35ns）和 RX 周期（3.81ns）不同，用 max_delay 能跨不同周期统一表达绝对预算。换频率（改 clk_period.tcl 的 1.05 / 0.8）后，必须重跑 CTS，因为 skew 的绝对分布要按新周期重新 balance。 > DC 网表里的时钟链 ≠ CTS 树：本项目是 Synopsys 流程（DC + APR），DC 网表里没有 ccopt_* 这类 CTS 单元名（那是 Cadence/Innovus 的命名，已在 rep_dir_0922_1456/HK1V11_digital_top.gv 里 grep 证实 0 命中）。看 hold 违例时 launch/capture 的\"时钟 arrival time\"差异，本质来自时钟网络延迟——DC 阶段是理想时钟/估算，真实 skew 只有 POSTPT（SPEF + set_propagated_clock）才准。"
   },
   {
    "id": "154-skew--busskew-报告里的大负数可能是哨兵不是-STA-结果真实教训",
    "level": 3,
    "title": "15.4 skew / busskew 报告里的\"大负数\"可能是哨兵，不是 STA 结果（真实教训）",
    "text": "本项目没有在 ip_cons 里写 set_bus_skew（见 15.2），但有一套 skew/busskew 报告脚本（SYNTHESIS/top/sta/post/common/report_timing_skew_sd.tcl + get_sd_busskew.pl），它真实踩过一个坑（修改记录/skew_sd_busskew_minus900_rootcause_20260916.md）： - summary/latest/report_sd_busskew.csv 里 sd_l_1p_margin_a_max = -993.56 ~ -998.09（每个 corner 都\"负 900 多\"）——这不是时序结果。 - 根因：时钟探测点写错层级（脚本用 u_LOGIC_CENTER/CENTER1/DTCTL/u_gate_INV_SD_CLK_INV/O*，但 SD 反相器在 LC_CLK_RST_GEN/CLKGEN/ 下）→ report_timing_sd_l_1p_clk_a.rpt 变成空报表（只有 SEL-003/005 报错、0 行 data arrival time）→ get_sd_busskew.pl 的哨兵初值 $min=1000 没被覆盖 → margin = 6.44 − 1000 = -993.5。 - 更隐蔽的是同一次 run 的另外 3 个时钟报表：-from 给了非法起点，pt_shell 报 invalid start point (UITE-416) 后回退成\"终点为 CLKA/CLKB 的全部数据路径\"，把 11~12ns 的数据路径当\"时钟到达时间\"，其中一条 sd_r_1p_margin_b_max = +2.84 恰好落在合格窗内最危险（看起来 PASS，实则假）。 - 修复：探测点改到 CLKGEN 的分叉点（= SDC 里 create_generated_clock 的那两个 pin；修改记录文档引用的是 0916 时行号 ip_cons:54-55,60-68，当前文件对应 :75-76 pin 定义 + :78-89 的 create_generated_clock），并去掉 0/1000 哨兵、测不到就输出空白 + 打 WARNING。 > 教学点：skew/busskew 报告里出现\"巨大负数\"，先怀疑报表是不是空的 / 回退的（SEL-003/005 + 哨兵值），而不是真去\"修 skew\"。判断时钟探测点是否合法的标准 = \"它是不是 SDC 里定义 generated clock 的那个 pin\"（本项目 = LC_CLK_RST_GEN/CLKGEN/ 下的 buffer/mux 输出）。 自检方法： # 看某时钟的 skew 分布（postPT 才有真实 SPEF） report_clock_skew -late_arrivals [get_clocks RX_CLK] report_clock_skew -early_arrivals [get_clocks RX_CLK] # 换频率后：确认 clk_period.tcl 改了、且 CTS 重跑了（看 postcts.sdc 时间戳 + skew 报告） report_clock_timing -type both [get_clocks RX_CLK] # min_pulse_width 是否生效：看 DCLK_DATA 那族时钟的 MPW 报告 report_min_pulse_width [get_clocks DCLK_DATA_LONG] ---"
   },
   {
    "id": "16-心法10-条可操作",
    "level": 2,
    "title": "16. 心法（10 条可操作）",
    "text": "把整章压成 10 条，贴工位上： 1. 先画时钟地图再写约束：搞清楚有哪些主钟、哪些 generated clock、哪些是同一物理线（SP 编码），再谈约束；看不懂网表就写不对 -from/-to。 2. setup 管\"数据别迟到\"，hold 管\"数据别早窜\"：方向相反，hold 不受\"工艺变慢\"影响，换频率救不了 hold。 3. 周期从数据率推：data_rate(G)=RX_CLK(MHz)×20/1000，20 是 RX 位宽（不是颜色深度 24）；clk_period.tcl 的 1.05 是 5% STA 裕量，不是物理因子，别混。 4. generated clock 表达\"派生关系\"：分频用 -divide_by，反相用 -invert，非整数分频用 -edges {…}，同一 pin 多时钟用 -add；漏定义的腿不会消失，会让下游\"没有 capture 时钟\"。 5. 同一物理时钟的多副马甲要 set_clock_groups -logically_exclusive：漏列 → pre-PT 报 SEL-004 No clock objects、跨域假违例静默出现。 6. false_path 只解决亚稳态检查，不解决短脉冲丢失 / 多 bit 撕裂：安全靠 2FF / 握手 / 格雷码，不靠约束。 7. 新增时钟必须同步进所有 get_clock [list …] 清单：否则 hold / gating 假违例找上门（I2C_CLK_INV、CDR_2X 都踩过）。 8. multicycle 的 setup/hold 必须错开 1（2 setup + 1 hold）；-to 永远用时钟对象（-to RX_CLK），-to 寄存器名 会被 write_sdc 落成 pin 名、在 APR 网表对不上、被 SEL-004 静默丢弃。 9. from-only（只 -from 不 -to）是\"无边界放宽\"：对准静态位安全，对\"裸 per-beat 消费者位\"会掩盖真检查——0922 收窄就是逐 bit 把这类剔出去，不要一刀切恢复 blanket。 10. 改约束后\"没生效\"先找生效链断点：POSTPT 只吃 postcts.sdc（ip_cons 是祖先）；查 read_cons.log 的 write_sdc 时间戳 + SEL-004/005 计数 + report_exceptions applied 标志 + report_timing capture 边沿号；任何 pattern 都要 get_cells 实测匹配（DATA_POINT_LAT_reg* 罩不住 DATA_POINT_LAT_D1_reg_*）；-to X/* 罩内部节点，用 -to X//D；bit-exact 名（reg[2]/_reg_2_）只放对应工具分支。 ---"
   },
   {
    "id": "17-附-附本章引用的真实文件清单均可在工作区打开核对",
    "level": 2,
    "title": "17. 附： 附：本章引用的真实文件清单（均可在工作区打开核对）",
    "text": "| 文件 | 用途 | |------|------| | SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl | 约束主文件（615 行，本块全部 tcl 片段来源） | | SYNTHESIS/common/tcl_dir/common/clk_period.tcl | 时钟周期（RX_CLKP/DPLC_CLKP，1.05 与 0.8 MARGIN） | | HDL/TOP/HK1V11.v / HK1V11_digital_top.v | 顶层端口、dout_lane[19:0]、u_LOGIC_CENTER 例化 | | HDL/HK1V11_digital_top/seperated_code/CLKGEN.v | 时钟树（mux/分频/反相，DPLC 链） | | HDL/.../LINK_LOGIC.v | INDATA[19:0]、PIX_DATA[23:0]、K1_FIND_LATCH | | HDL/.../DTCTL.v | PANEL_DPLC_CLK_SEL、FYSAL/FYSBL/FYSAR/FYSBR（SD pad） | | HDL/.../BUFFER_I.v | INDATA_SYNC_D1/D2/D3（20-bit 同步链）、SP_buf | | HDL/.../LC_CPUWR.v | R_REG* 配置组、K1_FIND_LATCH、chksum_mode | | HDL/.../LC_REG_MAPPING.v | BKDU_SYNC/CS_SYNC/R_PWRCP_COP/R_PWRCN_COP/HSR_ACTIVE | | HDL/.../CHPI_SD_CTRL.v | LD_F_SYNC/LD_R_SYNC/LD_W_SYNC_pre/PSR_LINE_CNT/TP_WIDTH_CNT | | HDL/.../ANCTL.v | POL1~4_SYNC/L_CNT/F_CNT/VS_DLY/LD_F_ECO | | HDL/.../LONG_ENCODING_ALIGN.v / SHORT_ENCODING_ALIGN.v | DATA_POINT_LAT(_D1)/BK_ST/BIT_ALIGN_ST/K1_FIND_LATCH | | HDL/.../SMT_CS.v | FLAG_1H_H2L/FLAG_1H_L2H | | HDL/.../bcc_ctrl/boe_rx_switch_to_bus8.v | bcc_rx_reply_prdata | | HDL/.../bcc_ctrl/AUTO_EQ_TRAINIG_JUDGE.v | TRAINING_RESULT | | SYNTHESIS/top/sta/post/pt//latest/log/read_cons.log | POSTPT 约束落地：write_sdc 时间戳 + SEL-004/005 计数（0924v0 实测 23 条 SEL-004） | | SYNTHESIS/top/sta/pre/pt/pt_rpt/read_tcl.log + SYNTHESIS/top/sta/pre/sdc_pr/ | pre-PT 约束读取 / write_sdc 物化产物（postcts.sdc 祖先） | | SYNTHESIS/ip/syn_HK1V11_digital_top/dc/rep_dir_*/dc.log | DC 侧约束落地标记（cpuwr_reg_grp、排除标记、CMD-036） | | script/mc_audit_0921/（multicycle逐条审查.md、寄存器bit级追踪.md 99KB、寄存器mc审计表.md） | 0922 收窄的 bit 级审计（A212/B24/C160/?12）与逐条判定 | | 修改记录/skew_sd_busskew_minus900_rootcause_20260916.md | skew/busskew 报告 \"-900 哨兵\" 根因与修复（第 15.4 块） |"
   }
  ]
 },
 {
  "page": "ch13-toolchain-map.html",
  "pageTitle": "十三、目录结构与工具链教学 · 用 HK1V11 真实目录讲\"每个工具吃什么、吐什么、怎么连\"",
  "sections": [
   {
    "id": "0-这一章怎么用",
    "level": 2,
    "title": "0. 这一章怎么用",
    "text": "每块按\"结论先行 → 真实锚点（SYNTHESIS/HDL 实探）→ 小白自检 3 问\"展开。全章 14 个块（见侧边 TOC）。 ---"
   },
   {
    "id": "1-全景地图HK1V11-工作区目录树--流程顺序图",
    "level": 2,
    "title": "1. 全景地图：HK1V11 工作区目录树 + 流程顺序图",
    "text": "> 一句话：后端流程就是\"RTL + 约束 → 一系列 EDA 工具 → 最终网表 + 时序报告\"，每个工具吃上一阶段的产物做输入，吐自己的产物给下一阶段。"
   },
   {
    "id": "11-工作区目录树真实3-层深度",
    "level": 3,
    "title": "1.1 工作区目录树（真实，3 层深度）",
    "text": "HK1V11/ ├── AGENTS.md # 项目上下文（本文件的读者先读它） ├── HDL/ # ━━ RTL 源码 ━━ │ ├── TOP/ │ │ ├── HK1V11.v # 全芯片顶层（数字 + 模拟 macro） │ │ ├── HK1V11_digital_top.v # 数字顶层（后端流程的入口） │ │ └── MACRO_TOP_1V11.v # 模拟 macro 顶层 │ ├── HK1V11_digital_top/ # 数字 core 子模块 │ │ ├── LOGIC_CENTER.f # 子模块文件列表 │ │ ├── seperated_code/ # 分离后的 RTL（LC_CPUWR 等） │ │ ├── long_encoding/ # 编码相关 │ │ ├── chpi_rx_413b420b/ # CHPI RX │ │ └── rx_phy/ # RX PHY 相关 │ ├── clk_rst/ # 时钟/复位生成 │ ├── STD_IP/ # 标准 IP │ ├── file_list/ # 文件列表 │ │ ├── HK1V11_digital_top.f # 数字顶层文件列表（综合用） │ │ ├── macro.f # macro 文件列表 │ │ └── ... │ └── code_comment/ # 注释版本 RTL ├── SYNTHESIS/ # ━━ 后端流程主目录 ━━ │ ├── common/ │ │ ├── ip_cons/ # 各 IP 的时序约束（tcl） │ │ │ ├── HK1V11_digital_top.tcl # 数字顶层约束（615 行，核心！） │ │ │ ├── LINK_LOGIC.tcl │ │ │ └── LOGIC_CENTER.tcl │ │ ├── top_cons/ │ │ │ └── add_on.tcl # 顶层附加约束（APR 用） │ │ ├── tcl_dir/ # 公共 tcl 脚本 │ │ │ ├── common/ │ │ │ │ ├── clk_period.tcl # 时钟周期定义（DC/PT 共享） │ │ │ │ ├── common_cons.tcl # 公共约束 │ │ │ │ ├── common_cons_postpt.tcl │ │ │ │ ├── common_db.tcl # 库文件定义（lib） │ │ │ │ ├── common_db_pvt.tcl # PVT 条件 │ │ │ │ └── kv_clkio.tcl # 时钟/IO 约束 │ │ │ ├── dc/ │ │ │ │ ├── basic_setup_all.tcl# DC 基础设置 │ │ │ │ ├── dc_user_proc.tcl # DC 用户自定义 proc │ │ │ │ ├── design_rule.tcl # 设计规则 │ │ │ │ └── dont_use_all.tcl # 禁用 cell │ │ │ ├── genus/ # Genus 综合（备选） │ │ │ ├── lec/ │ │ │ │ └── lib_common_lec.do # LEC 公共库加载 │ │ │ ├── nlint/ │ │ │ │ ├── nlint_rules.rs # nLint 规则集（190KB） │ │ │ │ └── nlint_waive.list # 豁免列表 │ │ │ ├── pt/ │ │ │ │ ├── common_pt.tcl # PT 公共脚本 │ │ │ │ ├── common_pt_for_pr.tcl # POSTPT 公共脚本 │ │ │ │ ├── common_pwr.tcl # 功耗分析 │ │ │ │ ├── pt_check_design.tcl │ │ │ │ ├── pt_report.tcl # PT 报告生成 │ │ │ │ └── timing.tcl │ │ │ ├── powerpro/ # （空，PowerPro 用 common/tcl_dir 里的脚本） │ │ │ └── spy/ # （空，SpyGlass 用 ip 目录里的脚本） │ │ ├── template/ │ │ │ └── syn_ip/ │ │ │ ├── design.set # 模板 design.set │ │ │ └── Readme │ │ ├── script/ # 公共辅助脚本 │ │ │ ├── genfilelist # 生成展开文件列表 │ │ │ ├── gensyn # 生成综合目录 │ │ │ ├── signoff # signoff 检查 │ │ │ ├── signoff_dc │ │ │ ├── nlint_filter.pl # nLint 报告过滤 │ │ │ └── ... │ │ └── upf/ # UPF 低功耗（当前 USE_UPF=0，未启用） │ ├── ip/ # 各 IP 综合目录 │ │ ├── syn_HK1V11_digital_top/ # ★ 主 IP（数字顶层） │ │ │ ├── design.set # 设计配置（总开关） │ │ │ ├── rtl_file_list.f # RTL 文件列表 │ │ │ ├── filelist/ # 展开后的文件列表 │ │ │ │ ├── HK1V11_digital_top.f │ │ │ │ └── HK1V11_digital_top.sv.f │ │ │ ├── ckf/ # CKF 检查（LEC 类） │ │ │ │ ├── run_ckf │ │ │ │ └── rtl_ckf.do │ │ │ ├── nlint/ # nLint │ │ │ │ ├── run_nlint │ │ │ │ ├── nlint_dummy.f │ │ │ │ └── no_check_module.f │ │ │ ├── dc/ # DC 综合 │ │ │ │ ├── run_dc # 启动脚本 │ │ │ │ ├── compile_dc.tcl # DC 主流程脚本 │ │ │ │ ├── command.log # DC 命令记录 │ │ │ │ └── rep_dir/ # ★ 产物目录 │ │ │ │ ├── dc.log │ │ │ │ ├── HK1V11_digital_top.gv # 综合网表 │ │ │ │ ├── HK1V11_digital_top.gv_org │ │ │ │ ├── HK1V11_digital_top.sdc # 写出的 SDC │ │ │ │ ├── HK1V11_digital_top.ddc # DDC 约束 │ │ │ │ ├── HK1V11_digital_top.rpt │ │ │ │ └── HK1V11_digital_top.chk_design │ │ │ ├── genus/ # Genus 综合（备选，当前 SYN_TOOL=dc） │ │ │ │ ├── run_genus │ │ │ │ └── compile_genus.tcl │ │ │ ├── lec/ # LEC │ │ │ │ ├── run_lec │ │ │ │ └── rtl_gate.do # LEC 主 dofile │ │ │ ├── lec_upf/ # LEC + UPF 低功耗 │ │ │ │ ├── run_lec_lp │ │ │ │ └── dofile_lp_check.tcl │ │ │ ├── powerpro/ # ★ PowerPro 功耗 │ │ │ │ ├── run # 入口（bsub -Ip run_power_opt） │ │ │ │ ├── run_power_opt # 启动脚本 │ │ │ │ ├── compile_powerpro_opt.tcl # 主流程（804 行） │ │ │ │ ├── powerpro_script.py # 报告提取 │ │ │ │ ├── powerpro_chk.py # 指标占比检查 │ │ │ │ ├── pwr2.py # 另一份检查脚本 │ │ │ │ ├── user_dont_use.tcl # 功耗优化 dont_use │ │ │ │ ├── user_matched_dont_use.tcl │ │ │ │ ├── user_comb_dont_use.tcl │ │ │ │ ├── hier_pwr.csv # ★ 层级功耗 │ │ │ │ ├── hierarchical_power.csv │ │ │ │ ├── cg_pwr.csv # 时钟门控功耗 │ │ │ │ ├── ncef_pwr.csv │ │ │ │ ├── ctds_pwr.csv │ │ │ │ ├── powerpro.log # 完整日志（878KB） │ │ │ │ ├── report_info # 汇总报告 │ │ │ │ ├── report_module_toggle.csv │ │ │ │ ├── report_register_toggle_0bit.csv │ │ │ │ ├── report_register_toggle_dtcs.csv │ │ │ │ └── rep_dir/ # ★ PowerPro 产物 │ │ │ │ ├── hier_pwr_detail.csv │ │ │ │ ├── Dashboard.txt │ │ │ │ ├── Total_Hierarchical_Power.txt │ │ │ │ ├── Peak_Power.txt │ │ │ │ ├── Clock_Gating.txt │ │ │ │ ├── kpi.json │ │ │ │ └── ... │ │ │ ├── pt/ # IP 级 PT（综合后） │ │ │ │ ├── run_pt │ │ │ │ └── pt_setup.tcl │ │ │ └── spy/ # SpyGlass CDC │ │ │ ├── run_spy │ │ │ ├── spy.set │ │ │ └── spy_setup.tcl │ │ ├── syn_LINK_LOGIC/ # LINK_LOGIC IP 综合 │ │ └── syn_LOGIC_CENTER/ # LOGIC_CENTER IP 综合 │ ├── top/ # 顶层 STA │ │ └── sta/ │ │ ├── pre/ # ★ Pre-PT（综合后时序） │ │ │ ├── common/ │ │ │ │ └── pt_setup.tcl # Pre-PT 主脚本 │ │ │ ├── pt/ │ │ │ │ ├── run_pt │ │ │ │ ├── design.set │ │ │ │ ├── read_design.tcl # 指定读哪个网表 │ │ │ │ └── pt_rpt/ # 报告产物 │ │ │ │ ├── HK1V11_digital_top_timing.rpt │ │ │ │ ├── HK1V11_digital_top_cons.rpt │ │ │ │ ├── HK1V11_digital_top_coverage.rpt │ │ │ │ ├── report_timing.rpt │ │ │ │ └── ... │ │ │ └── sdc_pr/ # ★ SDC 传递目录 │ │ │ └── HK1V11_digital_top.tcl # write_sdc 产出 │ │ └── post/ # ★ POSTPT（布局布线后） │ │ ├── common/ │ │ │ ├── pt_setup.tcl # POSTPT 主脚本（352 行） │ │ │ ├── report_timing_prj.tcl │ │ │ ├── report_timing_skew_sd.tcl │ │ │ ├── report_timing_skew_io.tcl │ │ │ ├── report_timing_skew_isprx.tcl │ │ │ ├── report_timing_trans.tcl │ │ │ ├── report_clock_path.tcl │ │ │ ├── get_violate.pl │ │ │ └── ... │ │ └── pt/ │ │ ├── design.set # POSTPT 设计配置 │ │ ├── wc_typical_125/ # ★ 10 corner 之一 │ │ │ ├── run_pt │ │ │ ├── corner_set.tcl │ │ │ ├── latest/ # 符号链接 → history/最新 │ │ │ │ ├── log/ │ │ │ │ ├── rpt/ │ │ │ │ │ ├── summary/ │ │ │ │ │ ├── setup/ │ │ │ │ │ ├── hold/ │ │ │ │ │ ├── skew/ │ │ │ │ │ ├── trans/ │ │ │ │ │ └── clock_path.rpt │ │ │ │ └── whole_session/ │ │ │ └── history/ │ │ ├── wc_cworst_125/ │ │ ├── wc_cbest_125/ │ │ ├── tt_typical_25/ │ │ ├── tt_cworst_25/ │ │ ├── tt_cbest_25/ │ │ ├── lt_typical_m40/ │ │ ├── lt_cworst_m40/ │ │ ├── lt_cbest_m40/ │ │ ├── ml_cbest_125/ │ │ └── summary/ │ ├── powerpro_deploy/ # PowerPro 部署工具 │ │ ├── deploy_powerpro.py │ │ ├── setup_hk11_powerpro.py │ │ └── gen_deploy_powerpro.py │ └── deploy_pt_history.py # PT history 骨架部署 ├── DV_TCON_C/ # ━━ 数字验证 ━━ │ ├── script/ │ │ ├── makefile │ │ ├── run_tc.sh │ │ ├── merge_coverage.py │ │ └── produce_checker1.py │ └── top/ │ ├── tb/ # testbench │ │ ├── chip_tb_top.sv │ │ ├── base_test.sv │ │ └── intf_connect.sv │ ├── agents/ # UVM agent │ │ ├── i2c_sv/ │ │ └── isprx_env/ │ ├── tests/ # 测试用例 │ ├── vseq/ # 虚拟序列 │ ├── filelist/ │ ├── regression/ │ ├── reg_csv/ │ └── ... ├── 修改记录/ # 变更日志 ├── script/ # 项目杂项脚本 └── *.tar.gz # 服务器回传包"
   },
   {
    "id": "12-流程顺序图文字版",
    "level": 3,
    "title": "1.2 流程顺序图（文字版）",
    "text": "┌─────────────────────────────────────────────────────────────────────────┐ │ HK1V11 后端流程顺序 │ ├─────────────────────────────────────────────────────────────────────────┤ │ │ │ HDL/TOP/HK1V11_digital_top.v │ │ + ip_cons/HK1V11_digital_top.tcl（约束） │ │ + clk_period.tcl（时钟周期） │ │ + common_db.tcl（库） │ │ │ │ │ ▼ │ │ ┌──────────┐ ┌──────────┐ ┌──────────┐ │ │ │ nLint │───▶│ SpyGlass│───▶│ DC 综合 │ │ │ │(编码检查) │ │ (CDC 检查)│ │(RTL→网表)│ │ │ └──────────┘ └──────────┘ └────┬─────┘ │ │ │ │ │ ┌────────────────────────┼────────────────────────┐ │ │ │ │ │ │ │ ▼ ▼ ▼ │ │ ┌──────────┐ ┌──────────┐ ┌──────────┐ │ │ │ LEC │ │ Pre-PT │ │PowerPro │ │ │ │(RTL vs │ │(综合网表 │ │(功耗分析 │ │ │ │ 网表对比) │ │ + SDC) │ │ + 优化) │ │ │ └──────────┘ └─────┬────┘ └──────────┘ │ │ │ │ │ ▼ │ │ sdc_pr/HK1V11_digital_top.tcl │ │ （write_sdc 产出，交给 APR） │ │ │ │ │ ▼ │ │ ┌─────────────────────┐ │ │ │ APR / CTS（布局布线）│ ← 本地不可见 │ │ │ （服务器上跑） │ │ │ └──────────┬──────────┘ │ │ │ │ │ postcts.sdc + SPEF │ │ │ │ │ ▼ │ │ ┌─────────────────────┐ │ │ │ POSTPT（10 corner） │ │ │ │ 有 SPEF 的真实时序 │ │ │ └─────────────────────┘ │ │ │ │ LEC 挂在 DC 之后（RTL vs 综合网表对比） │ │ PowerPro 挂在 DC 之后（读 FSDB 波形 + RTL → 功耗） │ │ SpyGlass 挂在 Lint 阶段（CDC 检查，独立于 DC） │ └─────────────────────────────────────────────────────────────────────────┘ 每个阶段\"吃什么、吐什么\"速查表： | 阶段 | 输入（吃什么） | 输出（吐什么） | |------|--------------|--------------| | nLint | RTL 文件列表 (.f) | nlint.log / nlint.rpt | | SpyGlass | RTL 文件列表 (.f) | spy.log / CDC 报告 | | DC | RTL + 约束 (ip_cons + clk_period + common_cons) + 库 | 网表 (.gv) + SDC + rpt + dc.log | | LEC | RTL (.f) + 综合网表 (.gv) | non_eq.rpt / unmapped.rpt / lec.log | | PowerPro | RTL + FSDB 波形 + SDC | hier_pwr.csv + 各 txt 报告 + powerpro.log | | Pre-PT | 综合网表 (.gv) + 约束 | timing.rpt / cons.rpt / coverage.rpt + write_sdc → sdc_pr | | APR/CTS | sdc_pr + 物理约束 | postcts.sdc + SPEF（本地不可见） | | POSTPT | APR 网表 + SPEF + postcts.sdc | 10 corner × (setup/hold/skew/trans 报告) |"
   },
   {
    "id": "13-小白自检-3-问",
    "level": 3,
    "title": "1.3 小白自检 3 问",
    "text": "1. SYNTHESIS/ip/syn_HK1V11_digital_top/ 下有哪些子目录？每个对应什么工具？ 2. DC 综合的网表产物在哪个路径？Pre-PT 怎么找到它？ 3. POSTPT 的 10 个 corner 目录在哪个路径下？ ---"
   },
   {
    "id": "2-设计配置designset所有工具阶段的总开关",
    "level": 2,
    "title": "2. 设计配置（design.set）：所有工具阶段的\"总开关\"",
    "text": "> 一句话：design.set 是整个综合目录的\"配置中心\"，每个工具脚本启动时第一件事就是 source design.set，从里面读变量。"
   },
   {
    "id": "21-真实文件",
    "level": 3,
    "title": "2.1 真实文件",
    "text": "路径：SYNTHESIS/ip/syn_HK1V11_digital_top/design.set（107 行）"
   },
   {
    "id": "22-关键变量解释",
    "level": 3,
    "title": "2.2 关键变量解释",
    "text": "| 变量 | 值 | 含义 | |------|------|------| | TOP_NAME | HK1V11_digital_top | 顶层模块名，所有脚本用它定位文件 | | SDC_NAME | HK1V11_digital_top | 约束文件基名 | | PROJECT_PATH | $env(PROJECT_PATH) | 项目根目录（服务器环境变量） | | TCL_DIR | .../SYNTHESIS/common/tcl_dir | 公共 tcl 脚本目录 | | IP_CONS_DIR | .../SYNTHESIS/common/ip_cons | IP 约束目录 | | LINK_LIB / TAR_LIB | nexchip_145_9t | 链接库 / 目标库 | | NET_DEFINE | [list \"NETLIST\" \"nexchip_145_9t\"] | 编译宏定义 | | SYN_TOOL | \"dc\" | 综合工具（dc 或 genus） | | CORNER | \"wcl_cmax_m40_setup\" | 综合时序 corner | | DERATE_VAL | 1.07 | 时序 derate 系数 | | SCAN_EN | 0 | 是否启用 scan（当前关闭） | | USE_UPF | 0 | 是否启用 UPF 低功耗（当前关闭） | | POSTPT_EN | 0 | IP 级是否跑 POSTPT（IP 级关闭） | | POWERPRO_CORNER | \"tt_typ\" | PowerPro 用的 corner | | FSDB_FILE | \"fsdb/power_4k180.fsdb\" | PowerPro 用的波形文件 | | FSDB_HIER | \"chip_tb_top.u_HK1V11.u_HK1V11_digital_top\" | 波形层级路径 | | CLOCK_MCP_CASE_SDC | \"./sdc/${SDC_NAME}.tcl\" | PowerPro 读 SDC 的路径 |"
   },
   {
    "id": "23-为什么需要这个文件",
    "level": 3,
    "title": "2.3 为什么需要这个文件",
    "text": "所有工具阶段（DC、LEC、nLint、PT、PowerPro）的启动脚本都从 design.set 里 grep 出 TOP_NAME 和 TCL_DIR，用来定位： - 文件列表在哪（../filelist/${TOP_NAME}.f） - 公共约束在哪（$IP_CONS_DIR/${TOP_NAME}.tcl） - 库文件在哪（$TCL_DIR/common/common_db.tcl） 换项目 / 换 IP，只需要改这一个文件 + 对应的 ip_cons/*.tcl。"
   },
   {
    "id": "24-小白自检-3-问",
    "level": 3,
    "title": "2.4 小白自检 3 问",
    "text": "1. SYN_TOOL 改成 \"genus\" 会怎样？哪个脚本会读它？ 2. TAR_LIB 和 LINK_LIB 的区别是什么？ 3. PowerPro 的 corner（tt_typ）和综合的 corner（wcl_cmax_m40_setup）为什么不同？ ---"
   },
   {
    "id": "3-LintnLint--SpyGlass",
    "level": 2,
    "title": "3. Lint：nLint + SpyGlass",
    "text": "> 一句话：Lint 是\"代码风格检查\"，在综合之前跑，目的是抓 RTL 编码问题（不综合、不跑仿真）。"
   },
   {
    "id": "31-nLint编码规范检查",
    "level": 3,
    "title": "3.1 nLint（编码规范检查）",
    "text": "干什么：检查 Verilog/SystemVerilog 编码规范（命名、宽度、敏感列表、latch 推断等）。 物理直觉：就像写论文前的格式检查——不检查内容对不对，只检查格式规不规范。 输入： - RTL 文件列表：../filelist/HK1V11_digital_top.f（展开后的） - macro 文件列表：$PROJECT_PATH/HDL/file_list/macro.f - nLint 规则集：$TCL_DIR/nlint/nlint_rules.rs（190KB，定义所有规则） - 豁免列表：./nlint_dummy.f、./no_check_module.f 脚本清单： | 文件 | 路径 | 角色 | |------|------|------| | run_nlint | ip/syn_HK1V11_digital_top/nlint/run_nlint | 主启动脚本（csh），调用 nLint 命令 + 过滤 | | nlint_rules.rs | common/tcl_dir/nlint/nlint_rules.rs | nLint 规则集（190KB，定义检查项） | | nlint_waive.list | common/tcl_dir/nlint/nlint_waive.list | 全局豁免（当前 0 字节） | | cat_nlint_waive.list | common/tcl_dir/nlint/cat_nlint_waive.list | 类别豁免 | | nlint_dummy.f | ip/syn_HK1V11_digital_top/nlint/nlint_dummy.f | 本 IP 的 dummy 文件列表 | | no_check_module.f | ip/syn_HK1V11_digital_top/nlint/no_check_module.f | 不检查的模块列表 | | nlint_filter.pl | common/script/nlint_filter.pl | 后处理：过滤 nLint 原始报告 | 产出： - rep_dir/nlint.log —— nLint 完整日志 - rep_dir/nlint_org.rpt —— 原始报告 - rep_dir/nlint.rpt —— 过滤后报告 - rep_dir/nlint.rpt.sort —— 排序后报告 - rep_dir/svn.info —— 跑的时间 + svn 版本 run_nlint 脚本核心逻辑（58 行 csh）： # 1. 清 rep_dir # 2. 从 design.set 读 TOP_NAME 和 TCL_DIR # 3. genfilelist 展开文件列表 # 4. 调 nLint： nLint \\ -f ../filelist/$top_name.f \\ -f $PROJECT_PATH/HDL/file_list/macro.f \\ -rs ${tcl_dir}/nlint/nlint_rules.rs \\ -logfile ./rep_dir/nlint.log \\ -top $top_name -lint -lintTop $top_name \\ -out ./rep_dir/nlint_org.rpt # 5. nlint_filter.pl 过滤 # 6. 排序"
   },
   {
    "id": "32-SpyGlassCDC-检查",
    "level": 3,
    "title": "3.2 SpyGlass（CDC 检查）",
    "text": "干什么：检查跨时钟域（CDC）设计问题——哪个信号从时钟 A 域跨到时钟 B 域有没有同步器。 物理直觉：两个不同频的时钟之间传数据，必须加\"两级同步器\"，否则数据可能采到半中间。SpyGlass 就是自动检查\"哪些地方该加同步器但没加\"。 输入： - RTL 文件列表：../filelist/${TOP_NAME}.f + .sv.f - 配置：spy.set（goals、RESET 策略） - 设计配置：../design.set 脚本清单： | 文件 | 路径 | 角色 | |------|------|------| | run_spy | ip/syn_HK1V11_digital_top/spy/run_spy | 主启动脚本（csh），调 sg_shell | | spy.set | ip/syn_HK1V11_digital_top/spy/spy.set | SpyGlass 配置（goals、waiver） | | spy_setup.tcl | ip/syn_HK1V11_digital_top/spy/spy_setup.tcl | 主流程 tcl（152 行） | spy.set 关键配置： set goals \"cdc/cdc_verify_struct cdc/cdc_verify\" set RESET \"sync\" set VOLTAGE 0p9 产出： - rep_dir/spy.log —— SpyGlass 日志 - rep_dir// —— CDC 报告目录（本地不可见，在服务器上） 注意：SpyGlass 环境版本是 /eda/env/spyglass2016.cshrc（老版本），和 DC/PT 的版本不同。"
   },
   {
    "id": "33-CKF也属于-Lint-类",
    "level": 3,
    "title": "3.3 CKF（也属于 Lint 类）",
    "text": "ckf/ 目录里有一个类似 LEC 的检查，用 lec 工具做 RTL vs RTL 的对比检查（gold vs rev 都是 RTL），检查\"RTL 自身有没有不可达逻辑\"。 | 文件 | 路径 | 角色 | |------|------|------| | run_ckf | ip/syn_HK1V11_digital_top/ckf/run_ckf | 启动脚本 | | rtl_ckf.do | ip/syn_HK1V11_digital_top/ckf/rtl_ckf.do | LEC dofile（gold=RTL, rev=RTL） |"
   },
   {
    "id": "34-小白自检-3-问",
    "level": 3,
    "title": "3.4 小白自检 3 问",
    "text": "1. nLint 和 SpyGlass 分别在什么时候跑？谁先谁后？ 2. nlint_rules.rs 是做什么的？如果项目要加一条新规则，改哪个文件？ 3. CKF 和 LEC 的区别是什么？（提示：gold 和 rev 分别是什么） ---"
   },
   {
    "id": "4-DC-综合把-RTL-翻译成门级网表",
    "level": 2,
    "title": "4. DC 综合：把 RTL 翻译成门级网表",
    "text": "> 一句话：DC（Design Compiler）把 RTL（Verilog）翻译成\"门级网表\"（一堆与门/或门/触发器），同时做时序优化和约束检查。"
   },
   {
    "id": "41-物理直觉",
    "level": 3,
    "title": "4.1 物理直觉",
    "text": "RTL 是\"行为描述\"（if (a && b) c = 1），综合后是\"电路\"（一个 AND 门 + 一个 OR 门 + 一个 D 触发器）。DC 的工作就是： 1. 把 RTL 映射到标准单元库（nexchip_145_9t）的 cell 2. 在满足时序约束（setup/hold）的前提下，优化面积/功耗/时序 3. 输出门级网表 + 时序报告"
   },
   {
    "id": "42-输入",
    "level": 3,
    "title": "4.2 输入",
    "text": "| 输入 | 来源 | 说明 | |------|------|------| | RTL 文件列表 | ../filelist/HK1V11_digital_top.f（由 genfilelist 从 HDL/file_list/HK1V11_digital_top.f 展开） | 所有 .v/.sv 文件 | | 库文件 | $TCL_DIR/common/common_db.tcl（定义 lib 路径） | nexchip_145_9t | | 时钟周期 | $TCL_DIR/common/clk_period.tcl | OSC_CLKP=20ns, RX_CLKP=3.81ns 等 | | IP 约束 | $IP_CONS_DIR/HK1V11_digital_top.tcl（615 行） | 时钟定义、false_path、multicycle | | 公共约束 | $TCL_DIR/common/common_cons.tcl | 公共 false_path、IO 延迟 | | 设计规则 | $TCL_DIR/dc/design_rule.tcl | max_fanout、max_cap 等 | | 禁用 cell | $TCL_DIR/dc/dont_use_all.tcl（59KB） | 哪些 cell 不能用 | | 时钟/IO | $TCL_DIR/common/kv_clkio.tcl（20KB） | 时钟/IO 约束 | | UPF | $UPF_DIR/HK1V11_digital_top.upf（当前 USE_UPF=0） | 低功耗（未启用） |"
   },
   {
    "id": "43-脚本清单",
    "level": 3,
    "title": "4.3 脚本清单",
    "text": "| 文件 | 路径 | 角色 | |------|------|------| | run_dc | ip/syn_HK1V11_digital_top/dc/run_dc | 主启动脚本（csh），调 dc_shell | | compile_dc.tcl | ip/syn_HK1V11_digital_top/dc/compile_dc.tcl | DC 主流程脚本（139 行） | | basic_setup_all.tcl | common/tcl_dir/dc/basic_setup_all.tcl | DC 基础设置（目录、库、host options） | | dc_user_proc.tcl | common/tcl_dir/dc/dc_user_proc.tcl（495 行） | 用户自定义 proc（读文件列表、报告 VT 等） | | design_rule.tcl | common/tcl_dir/dc/design_rule.tcl | 设计规则约束 | | dont_use_all.tcl | common/tcl_dir/dc/dont_use_all.tcl（59KB） | 禁用 cell 列表 | | genfilelist | common/script/genfilelist | 辅助：展开文件列表（perl） |"
   },
   {
    "id": "44-compile_dctcl-流程139-行行号实测",
    "level": 3,
    "title": "4.4 compile_dc.tcl 流程（139 行，行号实测）",
    "text": "1. sh date + source ../design.set ← 读配置（:1-3） 2. source dc_user_proc.tcl + basic_setup_all.tcl ← 用户 proc + 基础设置（:6-7） 3. read_filelist_all → current_design → link ← 读 RTL + 关联库（:10-25） 4. check_design ← 基本检查（:27） 5. source design_rule.tcl + dont_use_all.tcl ← 设计规则 + 禁用 cell（:34-35） 6. source clk_period.tcl → kv_clkio.tcl → ip_cons/HK1V11_digital_top.tcl → common_cons.tcl ← 约束顺序：先周期、再 kv 时钟/IO、再 IP 约束、再公共约束（:39-42） 7. report_port / report_design / report_clock / check_timing ← 综合前报告 → .pre_compile（:46-57） 8. kv_compile_unltra $INCR_OPT $USE_SAIF $BOND_OPT ← ★ 综合！（用户 proc，封装 compile_ultra，:61） 9. kv_report_non_scan + kv_change_names ← 名字规整（reg[n]→_reg_n_ 等，:64-66） 10. write -format verilog → .gv_org ← ★ 原始网表（:68） 11. write ddc → .ddc；write verilog → .gv；write verilog → _onlytop.v；write_sdc → .sdc ← ★ 四个写出（:77-80） 12. report_area / report_power / report_clock_gating / report_constraints / report_timing ← 综合后报告 → .rpt / _max.rpt（:83-108） 13. kv_report_dff_num / kv_report_all_latch / 导出 dont_touch.tcl（:115-121） 14. exec netlist_reform.pl ← ★ 最后清理 .gv（去 assign 等，:132） > 注意顺序：先 write 网表/SDC（10-11），再出报告（12）；.gv_org 在 netlist_reform.pl 之前写出，所以它是\"未经清理的原始网表\"，LEC 用它做 Rev（第 5 块）。"
   },
   {
    "id": "45-产出rep_dir",
    "level": 3,
    "title": "4.5 产出（rep_dir/）",
    "text": "| 产物 | 说明 | |------|------| | HK1V11_digital_top.gv | ★ 综合网表（Verilog，给 LEC/Pre-PT 用；末尾经过 netlist_reform.pl 清理 assign） | | HK1V11_digital_top.gv_org | 原始网表（DC write 直接输出，未过 netlist_reform.pl） | | HK1V11_digital_top.sdc | ★ DC 写出的 SDC（约束快照） | | HK1V11_digital_top.ddc | DDC 约束（Design Data Constraints） | | HK1V11_digital_top_onlytop.v | 仅顶层的网表（write -format verilog -o $NETLIST_FILE_TOP） | | HK1V11_digital_top.rpt | 综合报告（时序、面积、功耗） | | HK1V11_digital_top.chk_design | check_design 报告 | | HK1V11_digital_top.pre_compile | 综合前端口/设计报告 | | HK1V11_digital_top.scan_cell | scan cell 清单 | | HK1V11_digital_top_max.rpt | 最大时序路径报告（20MB！） | | dc.log | ★ DC 完整日志（1.6MB） | | dont_touch.tcl | dont_touch 约束记录（compile_dc.tcl:118-121 导出 u_gate 清单） | | svn.info | 跑的时间 + svn 版本 |"
   },
   {
    "id": "46-run_dc-脚本核心逻辑35-行-csh",
    "level": 3,
    "title": "4.6 run_dc 脚本核心逻辑（35 行 csh）",
    "text": "# 1. 建 rep_dir # 2. 从 design.set 读 TOP_NAME # 3. genfilelist 展开文件列表 # 4. 写 svn.info（时间 + 版本） # 5. source 环境（/eda/env/syn1709.cshrc） # 6. 调 dc_shell： dc_shell-t -64bit -f compile_dc.tcl -x \"set exit_flag 0\" | tee ./rep_dir/dc.log"
   },
   {
    "id": "47-QA",
    "level": 3,
    "title": "4.7 Q&A",
    "text": "Q：DC 和 PT 都会跑时序，为什么都要？ A：DC 综合时做时序分析是为了驱动优化（\"这条路径不满足，我换个更快的 cell / 加一级缓冲\"）；PT 做时序分析是为了报告验证（\"最终结果到底满不满足\"）。DC 的分析精度低（没有布局、没有真实 RC），PT 的分析精度高（可以读 SPEF、可以做 SI）。 Q：为什么有 SYN_TOOL 可以选 dc 或 genus？ A：DC 是 Synopsys 的老牌综合工具，Genus 是新一代（支持增量综合、更好的功耗优化）。本项目当前 SYN_TOOL=\"dc\"，genus 目录里有对应的脚本但没在用。 Q：DERATE_VAL 1.07 是什么意思？ A：综合时给时序加 7% 的余量（derate），相当于\"我把周期缩短 7% 来优化\"，这样综合出来的网表到 PT 阶段更不容易违例。"
   },
   {
    "id": "48-小白自检-3-问",
    "level": 3,
    "title": "4.8 小白自检 3 问",
    "text": "1. compile_dc.tcl 里 source 的约束顺序是什么？（先 clk_period 还是先 ip_cons？） 2. DC 的网表产物 .gv 和 .gv_org 有什么区别？ 3. 如果 DC 报 write_verilog 失败，最可能是什么问题？ ---"
   },
   {
    "id": "5-LEC逻辑等价检查",
    "level": 2,
    "title": "5. LEC（逻辑等价检查）",
    "text": "> 一句话：LEC（Logic Equivalence Checking）对比\"综合前 RTL\"和\"综合后网表\"，确认综合没有改变设计逻辑。"
   },
   {
    "id": "51-物理直觉",
    "level": 3,
    "title": "5.1 物理直觉",
    "text": "综合是个\"黑箱\"：你喂进去 RTL，它吐出来网表。你怎么知道它没有偷偷改逻辑？LEC 就是把两个设计逐 pin 对比： - Gold（金色参考）= 综合前的 RTL - Rev（被审查）= 综合后的网表 - 如果所有输入/输出/内部寄存器都能一一映射且逻辑等价 → PASS - 如果有 \"non-equivalent\"（不等价）点 → 综合可能改了你不想改的逻辑"
   },
   {
    "id": "52-输入",
    "level": 3,
    "title": "5.2 输入",
    "text": "| 输入 | 来源 | 说明 | |------|------|------| | Gold RTL | ../filelist/HK1V11_digital_top.f + .sv.f | 综合前的 RTL | | Rev 网表 | ../dc/rep_dir/HK1V11_digital_top.gv_org | DC 综合产物 | | 库 | $TCL_DIR/lec/lib_common_lec.do → common_db.tcl | 标准单元库 | | 设计配置 | ../design.set | TOP_NAME、SYN_TOOL |"
   },
   {
    "id": "53-脚本清单",
    "level": 3,
    "title": "5.3 脚本清单",
    "text": "| 文件 | 路径 | 角色 | |------|------|------| | run_lec | ip/syn_HK1V11_digital_top/lec/run_lec | 主启动脚本（csh），调 lec -xl -64 | | rtl_gate.do | ip/syn_HK1V11_digital_top/lec/rtl_gate.do（157 行） | LEC 主 dofile | | lib_common_lec.do | common/tcl_dir/lec/lib_common_lec.do | 公共库加载（Verilog 格式 stdcell） | | run_lec_lp | ip/syn_HK1V11_digital_top/lec_upf/run_lec_lp | LEC + UPF 低功耗版（perl） | | dofile_lp_check.tcl | ip/syn_HK1V11_digital_top/lec_upf/dofile_lp_check.tcl | UPF LEC dofile |"
   },
   {
    "id": "54-rtl_gatedo-流程157-行",
    "level": 3,
    "title": "5.4 rtl_gate.do 流程（157 行）",
    "text": "1. reset + tclmode 2. source design.set 3. 读库（lib_common_lec.do → 读 Verilog 格式 stdcell） 4. read_design Gold RTL（.f + .sv.f） 5. read_design Rev 网表（../dc/rep_dir/xxx.gv_org） 6. set_root_module 7. set_flatten_model（序列常数、gated clock 处理） 8. set_system_mode lec 9. analyze_setup → map_key_point → analyze_datapath 10. add_compared_points -all 11. compare -NONEQ_stop 999 12. 报告：unmapped.rpt / unreach.rpt / non_eq.rpt / abort.rpt 13. 如果有 nonequivalent → 打开 GUI 让用户看"
   },
   {
    "id": "55-产出",
    "level": 3,
    "title": "5.5 产出",
    "text": "| 产物 | 说明 | |------|------| | rep_dir/non_eq.rpt | ★ 不等价点报告（这是最关键的） | | rep_dir/unmapped.rpt | 未映射点报告 | | rep_dir/unreach.rpt | 不可达点报告 | | rep_dir/abort.rpt | abort 点报告 | | rep_dir/r2g_bbox.rpt | 黑盒报告 | | rep_dir/lec.log | LEC 完整日志 |"
   },
   {
    "id": "56-QA",
    "level": 3,
    "title": "5.6 Q&A",
    "text": "Q：LEC 检查什么？ A：检查\"综合前后的设计逻辑是否完全等价\"。具体来说： - 所有输入端口 → 输出端口的映射关系是否一致 - 所有内部寄存器（DFF）是否一一对应 - 组合逻辑（与门、或门、mux）是否等价 - 时钟/复位是否一致 Q：non_eq 不为 0 就一定是综合 bug 吗？ A：不一定。常见原因： - RTL 里有 (* dont_touch *) 但 DC 还是优化了 - LEC 映射策略不对（比如 set_flatten_model 参数没设对） - 有些黑盒（black box）LEC 看不到内部 - 需要看 unmapped.rpt 和 unreach.rpt 辅助判断 Q：本项目为什么用 gv_org 而不是 gv？ A：gv_org 是 DC write -format verilog 的原始输出；compile_dc.tcl 末尾（:132）还会 exec netlist_reform.pl 对 .gv 做清理（去 assign 等格式规整）。LEC 用 gv_org 保证和 DC 原始输出完全一致，避免后处理差异导致误判。"
   },
   {
    "id": "57-小白自检-3-问",
    "level": 3,
    "title": "5.7 小白自检 3 问",
    "text": "1. LEC 的 Gold 和 Rev 分别是什么文件？ 2. 如果 LEC 报 3 个 nonequivalent，你第一步看什么？ 3. set_flatten_model -seq_constant 是做什么的？ ---"
   },
   {
    "id": "6-PowerPro功耗分析",
    "level": 2,
    "title": "6. PowerPro（功耗分析）",
    "text": "> 一句话：PowerPro 读 RTL + 仿真波形（FSDB），算出每个模块的功耗，找出\"谁在浪费电\"，指导综合/布局阶段做功耗优化。"
   },
   {
    "id": "61-物理直觉",
    "level": 3,
    "title": "6.1 物理直觉",
    "text": "芯片功耗 = 动态功耗（开关活动）+ 静态功耗（漏电流）。PowerPro 的工作： 1. 读仿真波形（FSDB），知道每个信号在什么时候翻转 2. 读 RTL，知道每个模块里有什么 cell 3. 算出每个模块的翻转率（toggle rate） 4. 用库的功耗模型算出每个模块的功耗 5. 找出\"高翻转但功能不重要\"的信号 → 推荐优化"
   },
   {
    "id": "62-输入",
    "level": 3,
    "title": "6.2 输入",
    "text": "| 输入 | 来源 | 说明 | |------|------|------| | RTL 文件列表 | ../filelist/HK1V11_digital_top.f | 同 DC | | FSDB 波形 | fsdb/power_4k180.fsdb（本地不可见，在服务器上） | 仿真波形（4096×180 帧） | | FSDB 层级 | chip_tb_top.u_HK1V11.u_HK1V11_digital_top | 波形里的 DUT 路径 | | SDC | ./sdc/HK1V11_digital_top.tcl | 时钟约束 | | 库 | $TCL_DIR/common/common_db.tcl | 标准单元库 | | dont_use | user_dont_use.tcl（34KB） | 功耗优化时禁用的 cell |"
   },
   {
    "id": "63-脚本清单",
    "level": 3,
    "title": "6.3 脚本清单",
    "text": "| 文件 | 路径 | 角色 | |------|------|------| | run | ip/syn_HK1V11_digital_top/powerpro/run | 入口（2 行：bsub -Ip run_power_opt） | | run_power_opt | ip/syn_HK1V11_digital_top/powerpro/run_power_opt（27 行） | 启动脚本，source 环境 + 调 powerpro | | compile_powerpro_opt.tcl | ip/syn_HK1V11_digital_top/powerpro/compile_powerpro_opt.tcl（804 行） | 主流程脚本 | | powerpro_script.py | ip/syn_HK1V11_digital_top/powerpro/powerpro_script.py（164 行） | 后处理：从 powerpro.log 提取关键信息到 report_info | | powerpro_chk.py | ip/syn_HK1V11_digital_top/powerpro/powerpro_chk.py（69 行） | 后处理：计算指标占比 | | pwr2.py | ip/syn_HK1V11_digital_top/powerpro/pwr2.py | 另一份检查脚本 | | user_dont_use.tcl | ip/syn_HK1V11_digital_top/powerpro/user_dont_use.tcl（34KB） | 功耗优化 dont_use | | user_matched_dont_use.tcl | ip/syn_HK1V11_digital_top/powerpro/user_matched_dont_use.tcl | 匹配 dont_use | | user_comb_dont_use.tcl | ip/syn_HK1V11_digital_top/powerpro/user_comb_dont_use.tcl（0 字节） | 组合 dont_use |"
   },
   {
    "id": "64-compile_powerpro_opttcl-关键配置前-60-行",
    "level": 3,
    "title": "6.4 compile_powerpro_opt.tcl 关键配置（前 60 行）",
    "text": "set OPT 1 # 是否做功耗优化 set RPT_PWR 1 # 1=有向量（FSDB）, 0=无向量 set FSDB 1 # 用 FSDB 格式波形 set MODULE_TOP ${TOP_NAME} set STB_OBJ area # 稳定性目标：面积 set ZWLM 1 # 1=用 wire load model, 0=用物理模型"
   },
   {
    "id": "65-产出",
    "level": 3,
    "title": "6.5 产出",
    "text": "| 产物 | 说明 | |------|------| | hier_pwr.csv | ★ 层级功耗表（CSV，可导入 Excel） | | hierarchical_power.csv | 层级功耗（另一格式） | | cg_pwr.csv | 时钟门控功耗 | | ncef_pwr.csv | 非组合使能 flop 功耗 | | ctds_pwr.csv | 时钟 toggle-data stable 功耗 | | report_module_toggle.csv | 模块翻转率 | | report_register_toggle_0bit.csv | 寄存器 0bit 翻转 | | report_register_toggle_dtcs.csv | 寄存器 toggle（data-toggle-cg-stable） | | report_info | ★ 汇总报告（由 powerpro_script.py 生成） | | powerpro.log | ★ 完整日志（878KB） | | rep_dir/Dashboard.txt | 仪表板 | | rep_dir/Total_Hierarchical_Power.txt | 总层级功耗 | | rep_dir/Peak_Power.txt | 峰值功耗 | | rep_dir/Clock_Gating.txt | 时钟门控报告 | | rep_dir/hier_pwr_detail.csv | ★ 层级功耗明细 | | rep_dir/kpi.json | KPI 数据 |"
   },
   {
    "id": "66-QA",
    "level": 3,
    "title": "6.6 Q&A",
    "text": "Q：PowerPro 的数据从哪来？ A：三个来源： 1. RTL（文件列表）→ 知道电路结构 2. FSDB 波形（仿真产物）→ 知道信号什么时候翻转 3. 标准单元库（.db）→ 知道每个 cell 的功耗模型 三者结合才能算出功耗。没有波形就只能做\"无向量\"分析（默认翻转率 50%），精度差很多。 Q：PowerPro 和 DC 的功耗报告有什么区别？ A：DC 的功耗是\"估算\"（基于默认翻转率），PowerPro 是\"精确\"（基于真实仿真波形）。DC 告诉你\"大概多少\"，PowerPro 告诉你\"到底多少\"。 Q：为什么 PowerPro 要用 tt_typ corner 而不是综合的 wcl_cmax_m40_setup？ A：功耗分析通常用典型条件（typical），因为你要知道\"正常使用时的功耗\"。综合用 worst-case 是因为要保证\"最坏情况下时序也满足\"。两者目标不同。"
   },
   {
    "id": "67-小白自检-3-问",
    "level": 3,
    "title": "6.7 小白自检 3 问",
    "text": "1. PowerPro 的 run 文件只有 2 行，它做了什么？ 2. hier_pwr.csv 和 rep_dir/hier_pwr_detail.csv 有什么区别？ 3. 如果 PowerPro 报 \"FSDB file not found\"，最可能是什么问题？ ---"
   },
   {
    "id": "7-Pre-PT综合后时序",
    "level": 2,
    "title": "7. Pre-PT（综合后时序）",
    "text": "> 一句话：Pre-PT 读综合网表 + 约束，做静态时序分析（STA），确认\"综合后的网表时序满足要求\"。"
   },
   {
    "id": "71-物理直觉",
    "level": 3,
    "title": "7.1 物理直觉",
    "text": "DC 综合时虽然做了时序优化，但它的分析精度有限（没有真实 RC、没有布局）。Pre-PT 用 PrimeTime（更精确的 STA 引擎）重新分析一遍，给出\"综合后到底满不满足时序\"的可靠报告。"
   },
   {
    "id": "72-输入",
    "level": 3,
    "title": "7.2 输入",
    "text": "| 输入 | 来源 | 说明 | |------|------|------| | 综合网表 | $PROJECT_PATH/SYNTHESIS/ip/syn_HK1V11_digital_top/dc/rep_dir_0922_1456/HK1V11_digital_top.gv | DC 产物（read_design.tcl 里指定） | | 库 | $TCL_DIR/common/common_db.tcl | nexchip_145_9t | | 时钟周期 | $TCL_DIR/common/clk_period.tcl | 同 DC | | IP 约束 | $IP_CONS_DIR/HK1V11_digital_top.tcl | 同 DC | | 公共约束 | $TCL_DIR/common/common_cons.tcl | 同 DC | | 时钟/IO | $TCL_DIR/common/kv_clkio.tcl | 同 DC |"
   },
   {
    "id": "73-脚本清单",
    "level": 3,
    "title": "7.3 脚本清单",
    "text": "| 文件 | 路径 | 角色 | |------|------|------| | run_pt | top/sta/pre/pt/run_pt（12 行） | 主启动脚本，调 pt_shell | | pt_setup.tcl | top/sta/pre/common/pt_setup.tcl（121 行） | Pre-PT 主流程脚本 | | design.set | top/sta/pre/pt/design.set（91 行） | Pre-PT 设计配置 | | read_design.tcl | top/sta/pre/pt/read_design.tcl（4 行） | 指定读哪个网表 | | common_db.tcl | common/tcl_dir/common/common_db.tcl（87KB） | 库定义 | | common_pt.tcl | common/tcl_dir/pt/common_pt.tcl（93 行） | PT 公共脚本（IP 级用） | | pt_report.tcl | common/tcl_dir/pt/pt_report.tcl（19 行） | 报告生成 | | pt_check_design.tcl | common/tcl_dir/pt/pt_check_design.tcl | 浮空/短路检查 |"
   },
   {
    "id": "74-read_designtcl最关键的一行",
    "level": 3,
    "title": "7.4 read_design.tcl（最关键的一行）",
    "text": "read_verilog $PROJECT_PATH/SYNTHESIS/ip/syn_HK1V11_digital_top/dc/rep_dir_0922_1456/HK1V11_digital_top.gv 注意：这里写死了 rep_dir_0922_1456（日期目录），每次 DC 重跑后需要改这个路径！"
   },
   {
    "id": "75-pt_setuptcl-流程121-行",
    "level": 3,
    "title": "7.5 pt_setup.tcl 流程（121 行）",
    "text": "1. sh date 2. set_host_options -max_cores 4 3. source design.set 4. 设置各种 timing options 5. source common_db.tcl ← 读库 6. source read_design.tcl ← ★ 读网表 7. current_design + link_design 8. source clk_period.tcl ← 时钟 9. source kv_clkio.tcl 10. source ip_cons/HK1V11_digital_top.tcl ← ★ IP 约束 11. source common_cons.tcl 12. update_timing ← ★ 跑时序 13. source pt_report.tcl ← 生成报告 14. report_timing ← 时序报告 15. write_sdc ../sdc_pr/HK1V11_digital_top.tcl ← ★★ 写 SDC 给 APR！ 16. pt_check_design ← 浮空/短路检查"
   },
   {
    "id": "76-产出",
    "level": 3,
    "title": "7.6 产出",
    "text": "| 产物 | 说明 | |------|------| | pt_rpt/HK1V11_digital_top_timing.rpt | ★ 时序报告（含 constraint + clock + coverage） | | pt_rpt/HK1V11_digital_top_cons.rpt | 约束报告 | | pt_rpt/HK1V11_digital_top_coverage.rpt | 覆盖率报告 | | pt_rpt/report_timing.rpt | 完整时序路径 | | pt_rpt/report_timing_min.rpt | hold 时序路径 | | pt_rpt/pt.log | PT 完整日志 | | pt_rpt/read_sdc.log | 读约束日志 | | pt_rpt/read_verilog.log | 读网表日志 | | pt_rpt/link_design.log | link 日志 | | update_timing.log | update_timing 日志（注意：在 pt/ 目录下，不在 pt_rpt/） | | pt_rpt/pt_input_float.log | 浮空输入检查 | | pt_rpt/pt_output_short.log | 输出短路检查 | | ../sdc_pr/HK1V11_digital_top.tcl | ★★ write_sdc 产出（290 行，给 APR 用） |"
   },
   {
    "id": "77-QA",
    "level": 3,
    "title": "7.7 Q&A",
    "text": "Q：Pre-PT 和 IP 级 PT（ip/syn_HK1V11_digital_top/pt/）有什么区别？ A： - IP 级 PT（ip/.../pt/）：用 common_pt.tcl，读 DC 网表（.gv_org），输出在 rep_dir/，比较轻量。 - Pre-PT（top/sta/pre/pt/）：用独立的 pt_setup.tcl，读 DC 网表（通过 read_design.tcl 指定），输出在 pt_rpt/，更完整（有 write_sdc 给 APR）。 实际上两者做的事情类似，Pre-PT 是\"正式\"的，IP 级 PT 是\"调试\"用的。 Q：write_sdc 是做什么的？ A：把当前 PT session 里所有生效的约束（create_clock、set_false_path、set_multicycle_path 等）原样导出成一个 .tcl 文件，给 APR（布局布线）用。APR 会 read_sdc 这个文件，确保布局布线时的约束和综合时一致。"
   },
   {
    "id": "78-小白自检-3-问",
    "level": 3,
    "title": "7.8 小白自检 3 问",
    "text": "1. read_design.tcl 里写死了网表路径，如果 DC 重跑了，需要改哪里？ 2. Pre-PT 的 write_sdc 输出到哪个路径？这个文件给谁用？ 3. CK_TIM_EN 和 CK_FLT_EN 分别控制什么？ ---"
   },
   {
    "id": "8-SDC-传递链sdc_pr",
    "level": 2,
    "title": "8. SDC 传递链（sdc_pr）",
    "text": "> 一句话：sdc_pr/HK1V11_digital_top.tcl 是 Pre-PT write_sdc 的产物，是\"综合约束\"传递给 APR 的桥梁。"
   },
   {
    "id": "81-文件内容",
    "level": 3,
    "title": "8.1 文件内容",
    "text": "路径：SYNTHESIS/top/sta/pre/sdc_pr/HK1V11_digital_top.tcl（290 行） # Created by PrimeTime write_sdc on Tue Sep 22 14:54:32 2026 set sdc_version 2.1 set_units -time ns -capacitance pF -current mA -voltage V -resistance kOhm set_operating_conditions -analysis_type on_chip_variation -library [...] # 主时钟 create_clock -name RX_CLK -period 3.81 -waveform {0 1.905} [get_ports {clk_lane}] create_clock -name OSC_CLK -period 20 -waveform {0 10} [get_ports {OSC_CLK_I}] create_clock -name I2C_CLK -period 500 -waveform {0 250} [get_ports {SCL_I}] # 派生时钟 create_generated_clock -name WCLK1_A_I2C -source [get_ports {SCL_I}] -divide_by 1 -add -master_clock [get_clocks {I2C_CLK}] [get_pins {u_LOGIC_CENTER/...}] ... # false_path / multicycle / IO delay ..."
   },
   {
    "id": "82-约束生效链",
    "level": 3,
    "title": "8.2 约束生效链",
    "text": "ip_cons/HK1V11_digital_top.tcl（人写的约束） + clk_period.tcl（时钟周期） + common_cons.tcl（公共约束） + kv_clkio.tcl（时钟/IO） │ ▼ （DC 综合时 source） DC session 里的约束 │ ▼ （DC write_sdc → rep_dir/xxx.sdc） DC 的 SDC 快照 │ ▼ （Pre-PT source 同样的约束文件） PT session 里的约束 │ ▼ （PT write_sdc → sdc_pr/HK1V11_digital_top.tcl） ★ sdc_pr 文件（给 APR） │ ▼ （APR read_sdc） APR session 里的约束 │ ▼ （APR 输出 postcts.sdc） postcts.sdc（CTS 后的约束，含 propagated clock） │ ▼ （POSTPT source） POSTPT session 里的约束 关键原则：sdc_pr 里的内容必须和 ip_cons 里的一致。如果 ip_cons 改了但没重跑 Pre-PT，sdc_pr 就是旧的，APR 会用旧约束 → POSTPT 数字不可信。"
   },
   {
    "id": "83-小白自检-3-问",
    "level": 3,
    "title": "8.3 小白自检 3 问",
    "text": "1. sdc_pr 文件是谁生成的？什么时候生成？ 2. 如果改了 ip_cons 里的一个 set_false_path，哪些阶段需要重跑？ 3. sdc_pr 里的 create_clock -period 3.81 和 clk_period.tcl 里的 RX_CLKP 3.81 是什么关系？ ---"
   },
   {
    "id": "9-POSTPT布局布线后时序",
    "level": 2,
    "title": "9. POSTPT（布局布线后时序）",
    "text": "> 一句话：POSTPT 读 APR 产出的网表 + SPEF（真实寄生参数）+ postcts.sdc，做最终时序验证，跑 10 个 corner。"
   },
   {
    "id": "91-物理直觉",
    "level": 3,
    "title": "9.1 物理直觉",
    "text": "Pre-PT 用 wire load model（估算的线延迟），POSTPT 用 SPEF（布局布线后真实的线延迟 + 电容 + 耦合电容）。POSTPT 的数字才是\"最终能不能 tape out\"的依据。"
   },
   {
    "id": "92-输入",
    "level": 3,
    "title": "9.2 输入",
    "text": "| 输入 | 来源 | 说明 | |------|------|------| | APR 网表 | /project/HK1V11/designer/AD/hmnie/release/HK1V11_digital_top/timing/20260916_6/HK1V11_digital_top.v.gz | APR 产出的压缩网表（本地不可见） | | SPEF | ${PR_PATH}/${TOP_NAME}_${RC_FILE}.spef.gz | 寄生参数（按 corner 不同） | | 约束 | clk_period.tcl + kv_clkio_postpt.tcl + ${SDC_PATH}/HK1V11_digital_top_postcts.sdc | postcts.sdc 来自 APR SDC_PATH（design.set 里写死 .../20260921_9；pt_setup.tcl:286-292 source 这三个） | | 库 | $TCL_DIR/common/common_db.tcl | 同前 |"
   },
   {
    "id": "93-10-个-corner",
    "level": 3,
    "title": "9.3 10 个 corner",
    "text": "| 目录名 | CORNER 变量 | RC_FILE | 含义 | |--------|------------|---------|------| | wc_typical_125 | wc_typ | typical_125c | worst-case 典型 125°C | | wc_cworst_125 | wc_cworst | cworst_125c | worst-case RC worst 125°C | | wc_cbest_125 | wc_cbest | cbest_125c | worst-case RC best 125°C | | tt_typical_25 | tt_typ | typical_25c | typical 典型 25°C | | tt_cworst_25 | tt_cworst | cworst_25c | typical RC worst 25°C | | tt_cbest_25 | tt_cbest | cbest_25c | typical RC best 25°C | | lt_typical_m40 | lt_typ | typical_m40c | low-temperature 典型 -40°C | | lt_cworst_m40 | lt_cworst | cworst_m40c | low-temp RC worst -40°C | | lt_cbest_m40 | lt_cbest | cbest_m40c | low-temp RC best -40°C | | ml_cbest_125 | ml_cbest | cbest_125c | mid-low RC best 125°C |"
   },
   {
    "id": "94-脚本清单",
    "level": 3,
    "title": "9.4 脚本清单",
    "text": "| 文件 | 路径 | 角色 | |------|------|------| | run_pt | top/sta/post/pt//run_pt（25 行） | 启动脚本（每个 corner 一份） | | corner_set.tcl | top/sta/post/pt//corner_set.tcl（14 行） | corner 参数 | | pt_setup.tcl | top/sta/post/common/pt_setup.tcl（352 行） | POSTPT 主流程脚本 | | design.set | top/sta/post/pt/design.set（50 行） | POSTPT 设计配置 | | report_timing_prj.tcl | top/sta/post/common/report_timing_prj.tcl | 项目时序报告 | | report_timing_skew_sd.tcl | top/sta/post/common/report_timing_skew_sd.tcl | SD bus skew | | report_timing_skew_io.tcl | top/sta/post/common/report_timing_skew_io.tcl | IO skew | | report_timing_skew_isprx.tcl | top/sta/post/common/report_timing_skew_isprx.tcl | ISPRX skew | | report_timing_trans.tcl | top/sta/post/common/report_timing_trans.tcl | 转换/电容报告 | | report_clock_path.tcl | top/sta/post/common/report_clock_path.tcl | 时钟路径 | | get_violate.pl | top/sta/post/common/get_violate.pl | 提取违例 | | get_violate_trans.pl | top/sta/post/common/get_violate_trans.pl | 提取转换违例 | | merge_violate.pl | top/sta/post/common/merge_violate.pl | 合并违例 | | archive_pt_history.py | top/sta/post/pt/archive_pt_history.py | 归档历史 | | pararrel_run_pt.py | top/sta/post/pt/pararrel_run_pt.py | 并行跑 10 corner | | deploy_pt_history.py | SYNTHESIS/deploy_pt_history.py | 部署 PT history 骨架 |"
   },
   {
    "id": "95-corner_settcl每个-corner-一份14-行",
    "level": 3,
    "title": "9.5 corner_set.tcl（每个 corner 一份，14 行）",
    "text": "set CONS_CHECK 1 set SI_CHECK 1 set EARLY_DERATING 1 set LATE_DERATING 0 set CORNER \"wc_typ\" ← 每个 corner 不同 set DUMP_SDF 0 set QUIT 0 source ../../common/pt_setup.tcl -echo"
   },
   {
    "id": "96-pt_setuptcl-流程352-行",
    "level": 3,
    "title": "9.6 pt_setup.tcl 流程（352 行）",
    "text": "1. source design.set 2. 确定 run_id（从 PT_RUN_ID 环境变量） 3. 建目录：history//{log,rpt,whole_session} 4. 设置 timing options 5. SI 设置（si_enable_analysis 等） 6. source common_db.tcl 7. read_verilog（APR 网表 .v.gz） 8. link_design 9. 根据 CORNER 设 RC_FILE + operating_conditions 10. read_parasitic（SPEF） 11. source clk_period.tcl + kv_clkio_postpt.tcl 12. source postcts.sdc 13. set_propagated_clock [all_clocks] 14. update_timing 15. check_timing 16. 各种 report_timing 17. source report_timing_prj.tcl 18. source report_timing_trans.tcl 19. source report_timing_skew_*.tcl（max + min） 20. source report_clock_path.tcl 21. save_session"
   },
   {
    "id": "97-产出每个-corner",
    "level": 3,
    "title": "9.7 产出（每个 corner）",
    "text": "top/sta/post/pt// ├── history/ │ └── / │ ├── pt.log # PT 日志 │ ├── log/ │ │ ├── read_design.log │ │ ├── link_design.log │ │ ├── read_spef.log │ │ ├── read_cons.log │ │ ├── check_timing.log │ │ ├── report_timing.rpt │ │ ├── report_global_timing.rpt │ │ ├── report_analysis_coverage.rpt │ │ ├── report_exceptions.rpt │ │ └── ... │ ├── rpt/ │ │ ├── summary/ │ │ │ ├── HK1V11_digital_top_timing.rpt │ │ │ ├── HK1V11_digital_top_cons.rpt │ │ │ └── HK1V11_digital_top_coverage.rpt │ │ ├── setup/ # 每个时钟的 setup 报告 │ │ │ ├── report_timing_setup.rpt │ │ │ ├── report_timing_RX_CLK_setup.rpt │ │ │ └── ...（20+ 个时钟） │ │ ├── hold/ # 每个时钟的 hold 报告 │ │ │ ├── report_timing_hold.rpt │ │ │ ├── report_timing_RX_CLK_hold.rpt │ │ │ └── ... │ │ ├── skew/ # bus skew 报告 │ │ │ ├── report_timing_sd_l_1p_a.rpt │ │ │ └── ... │ │ ├── trans/ # 转换/电容报告 │ │ │ ├── trans_slack.rpt │ │ │ └── ... │ │ ├── clock_path.rpt │ │ └── HK1V11_digital_top.clk.sum.rpt │ └── whole_session/ # PT session（可恢复） └── latest -> history/ # 符号链接（服务器上由 pt_setup.tcl:85 sh ln -s 建；本地是 robocopy 拷贝回来的实体目录）"
   },
   {
    "id": "98-QA",
    "level": 3,
    "title": "9.8 Q&A",
    "text": "Q：为什么 POSTPT 要跑 10 个 corner？ A：芯片在不同温度、电压、工艺偏差下的时序表现不同： - wc（worst-case）：最慢条件 → 查 setup（会不会太慢） - lt（low-temperature）：低温 → 查 hold（会不会太快） - typical / cworst / cbest：不同 RC 条件 → 覆盖耦合电容影响 注意这 10 个不是\"温度×RC×电压的全笛卡尔积\"（那会是几十上百个），而是精选子集：PVT 角 {wc, tt, lt, ml} × RC 角 {typical, cworst, cbest} × 温度 {125/25/-40} 里挑出对签核最有意义的 10 个组合（每个 corner 目录的 corner_set.tcl 设 CORNER，pt_setup.tcl:183-259 把它映射成 RC_FILE + operating conditions）。少跑一个 corner，就少覆盖一种物理条件。 Q：set_propagated_clock [all_clocks] 是做什么的？ A：POSTPT 里时钟已经经过 CTS（时钟树综合），时钟路径有真实的延迟。set_propagated_clock 告诉 PT\"把时钟当真实路径分析\"（而不是理想时钟），这样 skew 才能被正确计算。 Q：SI_CHECK 1 是做什么的？ A：开启信号完整性（SI）分析——考虑相邻线之间的耦合电容（crosstalk），分析\"邻近信号翻转时会不会影响这条路径的延迟\"。这是 POSTPT 独有的分析维度。"
   },
   {
    "id": "99-小白自检-3-问",
    "level": 3,
    "title": "9.9 小白自检 3 问",
    "text": "1. POSTPT 的网表输入和 Pre-PT 的网表输入有什么区别？ 2. latest 符号链接的作用是什么？ 3. 如果 10 个 corner 里只有 lt_cworst_m40 有 hold 违例，说明什么？ ---"
   },
   {
    "id": "10-跨阶段纪律约束生效链--代际验证法",
    "level": 2,
    "title": "10. 跨阶段纪律：约束生效链 + 代际验证法",
    "text": "> 一句话：后端流程最大的坑不是\"工具报错\"，而是\"用了旧文件但以为是新的\"。"
   },
   {
    "id": "101-约束生效链任何阶段断代后面的数字都不可信",
    "level": 3,
    "title": "10.1 约束生效链（任何阶段断代，后面的数字都不可信）",
    "text": "生效链 ASCII 图与重跑纪律的全站唯一出处见 ch06 §2；本页只保留口诀：ip_cons → DC(write_sdc) → Pre-PT(sdc_pr) → APR(postcts.sdc) → POSTPT，任何一环用旧文件则其后数字全部不可信；改 ip_cons/clk_period/common_cons 必须整链重跑，只改 design.set 至少 DC→LEC→Pre-PT。"
   },
   {
    "id": "102-代际验证法怎么确认我跑的是最新的",
    "level": 3,
    "title": "10.2 代际验证法（怎么确认\"我跑的是最新的\"）",
    "text": "方法 1：robocopy 重置文件时间戳 robocopy /MIR /XF .bak /MIR 镜像复制会更新所有文件的时间戳，让\"文件时间\"反映\"真实跑的时间\"。 方法 2：看报告头的 Date 每个工具的报告/log 开头都有时间戳： - dc.log 第一行：sh date 的输出 - pt.log 第一行：sh date 的输出 - lec.log 第一行：date 的输出 - powerpro.log：有 \"Date: ...\" 行 方法 3：看 rep_dir/svn.info 每个 run_* 脚本都会写： Date is 20260922145432 这是最可靠的\"这组产物是什么时候、什么版本跑出来的\"。 方法 4：看 read_cons.log 的 write_sdc 时间戳 POSTPT 的 /latest/log/read_cons.log 里回显了 source 进来的约束文件内容，postcts.sdc 头部的 Created by PrimeTime write_sdc on 说明这份 SDC 是哪一代 Pre-PT 物化的（当前本地实测：wc_typical_125/latest/log/read_cons.log:399 = Mon Sep 21 15:24:21 2026）。Pre-PT 侧对应的约束读取日志是 pt_rpt/read_tcl.log / read_sdc.log，名字别搞混。 方法 5：看 dc.log 的标记串 DC 的 dc.log 里搜 compile_ultra，看它后面有没有报错。如果 compile_ultra 后面直接就是 write_verilog，说明综合成功了。"
   },
   {
    "id": "103-小白自检-3-问",
    "level": 3,
    "title": "10.3 小白自检 3 问",
    "text": "1. 如果改了 ip_cons 里的一个 set_multicycle_path，最少需要重跑哪些阶段？ 2. rep_dir/svn.info 里的 \"Date is\" 是什么意思？谁写的？ 3. 为什么 POSTPT 的 design.set 里 SDC_PATH 写死了一个服务器路径？ ---"
   },
   {
    "id": "11-DV_TCON_C-验证简介",
    "level": 2,
    "title": "11. DV_TCON_C 验证简介",
    "text": "> 一句话：DV（Design Verification）用 RTL 跑仿真 case，验证\"功能对不对\"；后端流程用综合后网表跑 STA，验证\"时序/功耗对不对\"。两者输入同源（都是 HDL/ 下的 RTL），但工具和目标完全不同。"
   },
   {
    "id": "111-目录结构",
    "level": 3,
    "title": "11.1 目录结构",
    "text": "DV_TCON_C/ ├── script/ │ ├── makefile # 编译仿真 │ ├── run_tc.sh # 跑 test case │ ├── merge_coverage.py # 合并覆盖率 │ └── produce_checker1.py # 生成 checker └── top/ ├── tb/ # Testbench │ ├── chip_tb_top.sv # ★ 顶层 testbench │ ├── base_test.sv # 基础 test │ └── intf_connect.sv # 接口连接 ├── agents/ # UVM agent │ ├── i2c_sv/ # I2C agent │ └── isprx_env/ # ISPRX 环境 ├── tests/ # 测试用例 │ ├── case_list.txt # case 列表 │ ├── create_new_case.sh # 创建新 case │ └── ... ├── vseq/ # 虚拟序列 ├── filelist/ # 文件列表 ├── regression/ # 回归测试 ├── reg_csv/ # 寄存器 CSV ├── regdir_20260414_134223/ # 寄存器目录 └── HK1V11_Register_20260407.xlsx # 寄存器表"
   },
   {
    "id": "112-和后端流程的关系",
    "level": 3,
    "title": "11.2 和后端流程的关系",
    "text": "| 维度 | DV（验证） | 后端（综合/STA） | |------|-----------|----------------| | 输入 | RTL（HDL/）+ testbench | RTL（HDL/）+ 约束 + 库 | | 工具 | VCS / Xcelium（仿真器） | DC / PT / PowerPro | | 目标 | 功能对不对（case pass/fail） | 时序/面积/功耗对不对 | | 产物 | 波形（FSDB）+ 覆盖率 | 网表 + 时序报告 | | 运行位置 | 服务器 | 服务器 | | 交叉点 | DV 的 FSDB 波形 → PowerPro 的输入 | DC 的网表 → LEC 的 Rev | 关键交叉点： - PowerPro 的 FSDB_FILE（fsdb/power_4k180.fsdb）就是 DV 仿真产生的波形 - FSDB_HIER（chip_tb_top.u_HK1V11.u_HK1V11_digital_top）就是 DV testbench 的层级路径"
   },
   {
    "id": "113-小白自检-3-问",
    "level": 3,
    "title": "11.3 小白自检 3 问",
    "text": "1. DV 的 chip_tb_top.sv 和后端流程有什么关系？ 2. PowerPro 的 FSDB 文件是谁产生的？ 3. 如果 DV 的 case 改了（加了新信号），后端流程需要做什么？ ---"
   },
   {
    "id": "12-公共脚本层common",
    "level": 2,
    "title": "12. 公共脚本层（common/）",
    "text": "> 一句话：SYNTHESIS/common/ 是所有 IP 共享的\"公共库\"，换 IP 不用改这里，只需要改 ip/ 下的 design.set 和 filelist/。"
   },
   {
    "id": "121-公共脚本清单",
    "level": 3,
    "title": "12.1 公共脚本清单",
    "text": "| 文件 | 路径 | 角色 | |------|------|------| | genfilelist | common/script/genfilelist（178 行 perl） | 展开文件列表（递归解析 -f） | | gensyn | common/script/gensyn（24KB） | 生成综合目录结构 | | signoff | common/script/signoff（55KB） | Signoff 检查（综合+LEC+CKF 全通过才 pass） | | signoff_dc | common/script/signoff_dc（35KB） | DC signoff 检查 | | signoff_check | common/script/signoff_check（2.4KB） | signoff 辅助检查 | | nlint_filter.pl | common/script/nlint_filter.pl（4.4KB） | nLint 报告过滤 | | gen_memlist.pl | common/script/gen_memlist.pl | 生成 memory 列表 | | multi_wire_check.pl | common/script/multi_wire_check.pl | 多驱动检查 | | netlist_reform.pl | common/script/netlist_reform.pl | 网表格式转换 | | reg_check.pl | common/script/reg_check.pl | 寄存器检查 | | tkdiff | common/script/tkdiff（341KB） | 文本 diff 工具（二进制） |"
   },
   {
    "id": "122-genfilelist-的作用",
    "level": 3,
    "title": "12.2 genfilelist 的作用",
    "text": "genfilelist HK1V11_digital_top.f ./advanced 读入 HK1V11_digital_top.f（里面可能有 -f 嵌套引用），递归展开成\"平铺\"的文件列表，输出到 ./advanced/ 目录。所有工具（DC/LEC/nLint）都先跑 genfilelist 再读展开后的列表。"
   },
   {
    "id": "123-跨阶段公共文件",
    "level": 3,
    "title": "12.3 跨阶段公共文件",
    "text": "| 文件 | 被谁 source | 作用 | |------|-----------|------| | clk_period.tcl | DC、Pre-PT、POSTPT、IP-PT | 时钟周期定义（所有阶段共享） | | common_cons.tcl | DC、Pre-PT | 公共约束 | | kv_clkio.tcl | DC、Pre-PT、IP-PT | 时钟/IO 约束 | | kv_clkio_postpt.tcl | POSTPT | POSTPT 专用 IO 约束 | | common_cons_postpt.tcl | POSTPT | POSTPT 专用公共约束 | | common_db.tcl | DC、LEC、PT、PowerPro | 库文件定义（87KB！） | | common_db_pvt.tcl | IP-PT | PVT 条件（69KB） | | common_pt.tcl | IP-PT | PT 公共流程 | | common_pt_for_pr.tcl | POSTPT | POSTPT 公共流程 |"
   },
   {
    "id": "124-小白自检-3-问",
    "level": 3,
    "title": "12.4 小白自检 3 问",
    "text": "1. genfilelist 为什么要递归展开？直接读原始 .f 不行吗？ 2. common_db.tcl 有 87KB，里面大概有什么？ 3. 如果加一个新的 IP（比如 syn_NEW_IP），需要改 common/ 里的哪些文件？（答案：通常不用改） ---"
   },
   {
    "id": "13-其他-IP-综合LINK_LOGIC--LOGIC_CENTER",
    "level": 2,
    "title": "13. 其他 IP 综合（LINK_LOGIC / LOGIC_CENTER）",
    "text": "> 一句话：HK1V11 有三个独立综合的 IP，模式完全相同（每个 IP 有自己的 design.set + 各工具子目录）。"
   },
   {
    "id": "131-三个-IP",
    "level": 3,
    "title": "13.1 三个 IP",
    "text": "| IP | 目录 | 说明 | |----|------|------| | HK1V11_digital_top | ip/syn_HK1V11_digital_top/ | ★ 主 IP（数字顶层） | | LINK_LOGIC | ip/syn_LINK_LOGIC/ | 链路逻辑 IP | | LOGIC_CENTER | ip/syn_LOGIC_CENTER/ | 逻辑中心 IP |"
   },
   {
    "id": "132-目录结构完全相同",
    "level": 3,
    "title": "13.2 目录结构（完全相同）",
    "text": "ip/syn_/ ├── design.set ├── filelist/ ├── ckf/ ├── nlint/ ├── dc/ ├── genus/ ├── lec/ ├── lec_upf/ ├── pt/ └── spy/ 区别只在： - design.set 里的 TOP_NAME 不同 - filelist/ 里的文件列表不同 - common/ip_cons/.tcl 里的约束不同"
   },
   {
    "id": "133-小白自检-3-问",
    "level": 3,
    "title": "13.3 小白自检 3 问",
    "text": "1. 三个 IP 的 run_dc 脚本内容一样吗？（提示：读 design.set 里的 TOP_NAME） 2. 如果 LINK_LOGIC 的 RTL 改了，需要重跑哪些阶段？ 3. LOGIC_CENTER.tcl（ip_cons）和 HK1V11_digital_top.tcl（ip_cons）的区别是什么？ ---"
   },
   {
    "id": "14-心法12-条可操作教训",
    "level": 2,
    "title": "14. 心法：12 条可操作教训",
    "text": "> 每条一句话，从\"流程视角\"总结。 1. 改约束必重跑全链：ip_cons / clk_period.tcl / common_cons.tcl 任何一个改了，DC → LEC → Pre-PT → APR → POSTPT 全部重跑，否则后面的数字全是旧的。 2. read_design.tcl 是手工炸弹：Pre-PT 的网表路径写死了（rep_dir_0922_1456），DC 重跑后必须手动改，忘了改就会用旧网表。 3. 看 svn.info 确认代际：每个 rep_dir/svn.info 里有 \"Date is xxx\" + svn 版本，这是\"这组产物什么时候跑出来的\"最可靠证据。 4. LEC 的 non_eq ≠ 综合 bug：可能是映射策略问题（set_flatten_model 参数）、黑盒、或 dont_touch 没生效。先看 unmapped.rpt 再看 non_eq.rpt。 5. POSTPT 的 latest 符号链接是\"当前有效\"的指针：ls -la 看它指向哪个 history/，就知道\"最新一次 POSTPT 是什么时候跑的\"。 6. PowerPro 的 FSDB 是 DV 的产物：fsdb/power_4k180.fsdb 不在 SYNTHESIS/ 里，在 DV 的仿真输出里。如果 DV 没跑，PowerPro 跑不了。 7. design.set 是\"总开关\"：换库、换 corner、换工具（dc/genus），都改这一个文件。但 SYN_TOOL 改了之后，LEC 的 read_design 路径也会变（dc 用 .gv_org，genus 用 .gv）。 8. write_sdc 是\"约束快照\"：Pre-PT 的 write_sdc 输出到 sdc_pr/，APR 读的就是这个。如果 Pre-PT 没重跑，APR 用的就是旧约束 → POSTPT 数字不可信。 9. 10 corner 不是\"跑 10 遍\"那么简单：每个 corner 的 RC_FILE、operating_conditions、derate 都不同，SI_CHECK 也不同。不能只跑一个 corner 就下结论。 10. genfilelist 是所有工具的前置：DC/LEC/nLint/PowerPro 都先跑 genfilelist 展开文件列表。如果 HDL/file_list/*.f 加了新文件但没重跑 genfilelist，综合就看不到新文件。 11. common/ 里的文件改一个影响所有 IP：clk_period.tcl 改了，三个 IP 的 DC/PT/POSTPT 全部受影响。改公共文件前必须评估影响范围。 12. \"本地不可见\"不代表\"不存在\"：APR 网表、SPEF、FSDB、postcts.sdc 都在服务器上（/project/HK1V11/ 或 /XXW_PRJ01/），本地只有脚本和报告。如果本地看不到某个文件，去服务器上看。"
   },
   {
    "id": "141-小白终极自检-3-问",
    "level": 3,
    "title": "14.1 小白终极自检 3 问",
    "text": "1. 你刚改了 ip_cons 里的一个 set_false_path，列出最少需要重跑的阶段顺序。 2. POSTPT 的 design.set 里 PR_PATH 指向哪个路径？如果 APR 重跑了，这个路径会变吗？ 3. 三个 IP（HK1V11_digital_top / LINK_LOGIC / LOGIC_CENTER）的综合流程有什么区别？（提示：流程完全一样，区别在哪？） ---"
   },
   {
    "id": "15-附录-A-附录-A本地不可见清单诚实声明",
    "level": 2,
    "title": "15. 附录 A： 附录 A：本地不可见清单（诚实声明）",
    "text": "以下路径在本地工作区不存在（在服务器上），本文档只引用了脚本中引用的路径名： | 路径 | 说明 | |------|------| | /project/HK1V11/designer/AD/hmnie/release/HK1V11_digital_top/timing/20260916_6/ | APR 网表 + SPEF | | /XXW_PRJ01/HK1V11/DataBase/Digital/Release/Netlist/Prescan/HK1V11_digital_top_to_APR/20260921_9/ | APR SDC（实际文件名 HK1V11_digital_top_postcts.sdc，pt_setup.tcl:292 source 它） | | /eda/env/*.cshrc | EDA 环境（DC/PT/LEC/PowerPro/SpyGlass） | | fsdb/power_4k180.fsdb | PowerPro 用的仿真波形 | | /eda/process/015/ENEXCHIP/standcell/... | 标准单元库（nexchip_145_9t = M31HSSC900EL150SL/SS，common_db.tcl:743-746，ccs .db/.lib.gz 格式） | | SYNTHESIS/ip/syn_HK1V11_digital_top/genus/rep_dir/ | Genus 综合产物（未用） | | SYNTHESIS/top/sta/post/pt//history/ | POSTPT 历史归档（10 个 corner 的 latest/ 本地都在；history/ 归档在服务器上，本地无） | > 更正记录（2026-09-24 复审）：nlint/rep_dir/ 与 lec/rep_dir/ 本地其实存在（nlint.log/nlint.rpt、lec.log/non_eq.rpt 等产物齐全），早前版本误列入本表，已移除。"
   },
   {
    "id": "16-附录-B-附录-B工具版本从脚本中读到",
    "level": 2,
    "title": "16. 附录 B： 附录 B：工具版本（从脚本中读到）",
    "text": "| 工具 | 版本 | 来源 | |------|------|------| | DC | syn1709 | run_dc: source /eda/env/syn1709.cshrc | | PT | pt1706（IP 级）/ pt1806（Pre-PT） | run_pt | | LEC | confrml17 | run_lec / run_ckf | | PowerPro | powerpro2024.2.1 | run_power_opt: source /eda/env/NEXT/powerpro2024.2.1.cshrc | | SpyGlass | spyglass2016 | run_spy: source /eda/env/spyglass2016.cshrc | | Genus | genus1723 | run_genus: source /eda/env/genus1723.cshrc（当前 SYN_TOOL=dc，未启用） |"
   },
   {
    "id": "17-附录-C-附录-C流程-Readme来自-Readme-文件",
    "level": 2,
    "title": "17. 附录 C： 附录 C：流程 Readme（来自 Readme 文件）",
    "text": "SYNTHESIS/ip/syn_HK1V11_digital_top/Readme 原文（24 行）： SYNTHESIS FLOW ver.2.1 1. modify TOP_DESIGN_NAME file : design.set 2. select lib, netlist_define etc.. file : design.set 3. modify filelist file : ./filelist/xx.f ./filelist/xx.sv.f ./filelist/advanced/xx.ddc_dc.f if you have ddc file in dc ./filelist/advanced/xx.vhdl_dc.f if you have vhdl file in dc ./filelist/advanced/xx.vhdl_lec.f if you have vhdl file in lec ./filelist/advanced/xx.dummy_lec.f if you need dummy some file in lec 4. updated you constraint file : $PROJECT_PATH/SYNTHESIS/common/ip_cons/xx.tcl 5. run_ckf & check ckf rpt file : ./ckf/run_ckf ./ckf/rep_dir/ckf.rpt 6. run_nlint & check nlint rpt file : ./nlint/run_nlint ./nlint/rep_dir/nlint.log ./nlint/rep_dir/compiler.log ./nlint/rep_dir/nlint.rpt 7. run_dc & check dc rpt file : ./dc/run_dc ./dc/rep_dir/* 8. run_genus & check genus rpt file : ./genus/run_genus ./genus/rep_dir/* 9. run_lec & check lec rpt file : ./lec/run_lec ./lec/rep_dir/* 10. signoff signoff_target_dir : $PROJECT_PATH/Release/netlist/prescan/xx/latest/dc/ $PROJECT_PATH/Release/netlist/prescan/xx/latest/lec/ $PROJECT_PATH/Release/netlist/prescan/xx/latest/ckf/ $PROJECT_PATH/Release/netlist/prescan/xx/latest/signoff.rpt If your rpt have error the signoff will not pass !!!"
   }
  ]
 },
 {
  "page": "ch14-violation-disposition.html",
  "pageTitle": "十四、违例分组处置 · 新旧约束逐组对照（精确 file:line 索引）",
  "sections": [
   {
    "id": "0--变化分类图例",
    "level": 2,
    "title": "0. Δ 变化分类图例",
    "text": "| Δ 类型 | 含义 | 违例性质 | |---|---|---| | 约束→删除 | 旧约束覆盖，现在被删除/注释/剔除 | narrowing_exposed（假 path 或有意收紧） | | 从未约束 | 新旧两版都没覆盖 | genuine（真实违例）或历史遗留 | | 未约束→新增 | 旧版无，新版新增约束 | （本次无） | | 仍约束 | 新旧都覆盖 | （本次无违例） | > 关键判别：一条违例是不是\"收窄报出来的\"，只看它的 startpoint 在旧版是否落在某个 waiver 的匹配集内、在新版是否被剔除/注释。不看感觉，看 get_cells 实际匹配（教训：G13 的 DATA_POINT_LAT_reg_* 永远匹配不到 DATA_POINT_LAT_D1_reg_*）。 ---"
   },
   {
    "id": "1-总览表9-组一眼看完",
    "level": 2,
    "title": "1. 总览表（9 组一眼看完）",
    "text": "| # | 组 | 条数 | worst | 旧约束干了什么 | 现在是什么 | Δ | 结论 | 优先级 | |---|---|---|---|---|---|---|---|---| | 1 | RX_CLK setup | 89 | -1.45 | 宽 R_REG* 组 mc2 -to RX_CLK 全覆盖 | 组剔除 10 分区（24 B 类 bit） | 约束→删除 | B 类裸消费，有意收紧；逐 bit 二选一；R_REG47_F 13 条 0928 mc 闭环（全局 WNS −1.45 消失）；0928 终局：9 分区整组回归组宽 mc，remove 10→1 | P0 | | 2 | RX_CLK setup | 15 | -1.31 | G13 mc2 from-only 覆盖 | G13 注释 | 约束→删除 | ~~准静态，恢复 G13 即消~~ 0928 重分类：真实数据通路，交综合/RTL 重构 | P1 | | 3 | RX_CLK setup | 41 | -1.31 | G13 pattern 从未匹配 _D1 | G13 注释（pattern 仍窄） | 从未约束 | ~~扩 pattern 消 56~~ 0928 重分类：真实，同上 | P1 | | 4 | RX_CLK setup | 139 | -1.14 | 未覆盖（不在 cpuwr/G13/G14） | 未覆盖 | 从未约束 | RX 域真实关键路径；0930 RX_CLK_DATA 提权落地 | P2 | | 5 | WCLK1_A_DCLK_SHORT | 139 | -0.11 | 唯一沾边的 -through R_ 是死约束(0匹配) | 未覆盖 | 从未约束 | CHPI 配置写通路，真实(轻微) | P2 | | 6 | DCLK_DATA_MUX_SHORT | 23 | -0.43 | G1/G2 只对 R_REG03_L 起点生效 | 未覆盖 | 从未约束 | 像素同域数据通路，真实；0930 RX2DCLK_PIX 提权落地 | P2 | | 7 | SD_CLK_INV_DPLC_LONG | 4 | -0.36 | 未覆盖（G14 只管 config bit） | 未覆盖 | 从未约束 | 活计数器→生成时钟门控；0930 PIX2SD_GATE 提权落地 | P2 | | 8 | DPLC_CLK_LONG | 2 | -0.38 | G14 mc2 from-only 覆盖 | G14 注释+移入 pt_shell guard | 约束→删除 | DPLC_MODE 一次性配置，可恢复；0930 已实施宽约束对（-to DPLC_CLK_*） | P1 | | 9 | hold（4 组） | 30 | -4.19 | 未覆盖 | 未覆盖 | 从未约束 | 生成时钟结构 hold + IO 输入 hold | P1 | > 合计 482 条 = setup 452（89+15+41+139+139+23+4+2）+ hold 30。\"收窄报出来的\"只有 106 条（组1 89 + 组2 15 + 组8 2，均 Δ=约束→删除）；其余 376 条（78%）从未被任何约束覆盖，与收窄无关。 > > 注：QoR 表里 RX_CLK 计 287，逐路径全扫为 284，差 3 条——归因为 clock-gating 检查口径（推断，未实锤；要确证需 report_timing -check_type clock_gating 或 report_exceptions）。 ---"
   },
   {
    "id": "2-逐组详析旧--新--结论--建议--fileline",
    "level": 2,
    "title": "2. 逐组详析（旧 → 新 → 结论 → 建议 → file:line）",
    "text": "← 返回总览"
   },
   {
    "id": "21-组-1--RX_CLK-setup--89-条收窄剔除的-10-分区-worst--145原全局-WNS0928-R_REG47_F-mc-后已消失",
    "level": 3,
    "title": "2.1 组 1 · RX_CLK setup · 89 条（收窄剔除的 10 分区）· worst -1.45（原全局 WNS；0928 R_REG47_F mc 后已消失）",
    "text": "旧约束干了什么：基线里 cpuwr_reg_grp = 宽泛的全部 R_REG*（F+L 全含），对它下 mc 2 -start -setup / 1 -start -hold -to RX_CLK。这 89 条 startpoint 全部在宽组里 → 被 mc2 豁免，按 2 个 launch 周期检查，不报违例。 现在是什么：cpuwr_reg_grp 用 remove_from_collection 剔除了 10 个分区（24 个 bit 级审计判定的 B 类\"裸 per-beat 消费者\"），这 89 条 startpoint 退出组 → 失去 mc2 → 按单周期报 setup 违例。同时 G1/G2（R_REG03_L→PIX 的 2 对/4 行）也被注释，R_REG03_L[2] 的额外豁免也没了。 Δ：约束→删除（组覆盖被剔除）。 逐分区拆解（条数 / worst / 消费点 RTL file:line，行号已实读核实）： | 分区 | bit | 条数 | worst | 下游消费者（无同步器） | RTL file:line | 已做判断 | |---|---|---|---|---|---|---| | R_REG03_L | [2] BKDU | 24 | -0.16 | 像素数据通路/对齐使能 | DATA16TO24.v:198、CHPI_KCODE_ALIGN_L0.v:265、ANCTL.v:162,168,336-342 | 🔴 唯一排除，待 RTL 两级同步器 | | R_REG40_F | [0:1] AABB（+[6] VPS_EN_0） | 23 | -1.00 | HSR_W_cnt/HSR 装载使能（STB_B & HSR_ACTIVE）+ STB_DLY/SCHOP-CG；✅ 0924/0928 窄 mc 落地后，0928 终局整分区翻案回归 cpuwr_reg_grp 组宽 mc、窄块删除（664acef2，\"组覆盖防复发\"取代\"零违例不罩\"） | CHPI_SD_CTRL.v:567、ANCTL.v:171/189/205 | ✅ 已回归组宽 mc，23 条闭环 | | R_REG47_F | [1:6] HIZ_MIN（+reg_7_ LD_D_OPT） | 13 | -1.45 | TP 计数器直喂；0928 ymzhu 确认 mc2/1（-to RX_CLK）已加，13 条全闭环 | CHPI_SD_CTRL.v:180-201 | ✅ 已回归组宽 mc，13 条闭环（WNS 消失） | | R_REG33_F | [4:6] UTC/FRM_CHK | 12 | -0.34 | 比较活 UTC 计数器；✅ 0928 mc 闭环（1c447cd1）：[4] 4 条（−0.34）+ [6] 8 条（−0.09） | CHPI_UTC_CHK.v:27-31、SHORT_ENCODING_ERROR_CTRL.v:27 | ✅ 已回归组宽 mc，12 条闭环 | | R_REG56_F | [0:3] UTC 阈值 | 11 | -0.36 | 活计数器比较；✅ 0928 mc 闭环（1c447cd1）：[3] 5 条（−0.36）+ [1] 6 条（−0.17） | LONG_ENCODING_ERROR_CTRL.v:227-260 | ✅ 已回归组宽 mc，11 条闭环 | | R_REG57_F | [0:2] UTC 阈值 | 6 | -0.88 | 同 R_REG56_F 链；✅ 0928 mc 闭环（1c447cd1）：[1] 6 条（−0.88，9 级锥） | LONG_ENCODING_ERROR_CTRL.v:227-260 | ✅ 已回归组宽 mc，6 条闭环 | > 注：ANCTL.v BKDU 消费点为 L162（DRA_CS）、L168（CS_VCOM）、L336-342（POFF_CH* 族）；LC_REG_MAPPING.v:331 = assign HSR_ACTIVE = (R_HSR_BLANK_ON | ~BKDU_SYNC) & R_HSR_EN。原 ip_cons L385-412 审计注释里的 ANCTL.v:147,153/LC_REG_MAPPING.v:322 为漂移行号（见 §3.4）。另：R_REG40_F[7] DBC_VBK_ON 是本分区审计 B 类锚点（HSR_ACTIVE 裸项，per-beat），但本 run 它 0 条违例——23 条全来自 [0:1] AABB（21）+ [6] VPS_EN_0（2），且两组均已确认加 mc（0924/0928，见下）。 结论：形式上 100% 是\"收窄暴露\"。但这 24 bit 是审计有意挑出来的 B 类（裸 per-beat 消费者、无同步器），收窄是收紧不是 bug。其中要逐 bit 二选一： - 一次性/准静态配置（HIZ 类 R_REG47_F、AABB 类 R_REG40_F[0:1]）：写入窗口远离工作拍 → 可恢复窄 -to 豁免。AABB R_REG40_F[0:1]：0924 ymzhu 确认一次性 I2C 初始化配置、显示期稳定几百拍 → 已加 mc2/1（-to RX_CLK），闭环 21 条 HSR/STB/SCHOP 端点（worst −1.00）；同分区 [7] DBC_VBK_ON 为 B 类 per-beat 保持单拍；[6] VPS_EN_0 0928 ymzhu 确认一次性初始化写、已追加进 mc -from，2 条闭环——消费者 R_PWRCP_COP/R_PWRCN_COP 仅 STB_PE_DLY 拍装载（LC_REG_MAPPING.v:281，配置期不装载，与 AABB 同构），安全前提 = 写入时 R_BKDU=0（此时 casex 输出与 VPS_EN_0 无关）。R_REG40_F 分区 23 条至此全闭环。 0928 终局修订（664acef2）：AABB/VPS_EN_0 窄 mc 块删除，R_REG40_F 整分区随 9 分区翻案回归 cpuwr_reg_grp 组宽 mc——窄 mc 只罩当轮违例路径，PVT/下版网表路径集变化即复发；组宽 mc 覆盖整个分区 bit 集合，防复发。当前 ip_cons 中无独立 AABB 行，覆盖以组形式存在（= LC_CPUWR/R_REG* 排除 R_REG03_L-BKDU）。 R_REG47_F（HIZ_MIN_SEL 3 条 + LD_D_OPT 10 条）0928 ymzhu 确认 mc2/1（-to RX_CLK，-from {R_REG47_F_reg_1_ R_REG47_F_reg_7_}，镜像 AABB/VPS_EN_0 块结构）已加，13 条闭环（worst −1.45 = 原全局 WNS，现已消失）：初判 B 类（组合选通进逐拍比较锥，CHPI_SD_CTRL.v:187）后经 SET 路径分析翻案——TP_ACT0_SET_OK 不含 HIZ 锥（CHPI_SD_CTRL.v:201/:177），垃圾值不可能造假脉冲，唯一危害是写入拍 ±2 撞上活动行脉冲；ymzhu 确认仅寄存器配置阶段写、运行期不热改 → 垃圾窗落在无人消费时段 → mc 安全。方法论：'配置末尾写 + 立马生效'不能 mc（BKDU 反例）；'配置中段写 + 消费者后级才激活 / 帧相位门控'可以 mc。 - 每拍活消费（UTC 比较 R_REG33/56/57、BKDU R_REG03_L[2]）：恢复豁免 = 放走真违例 → 只能 RTL 加同步/门控（0928 修订：UTC 三分区 29 条已定案 mc 闭环、无需 RTL 改动，见下）。 - UTC 三分区 29 条：0928 ymzhu 定案 mc 闭环（commit 1c447cd1）——同一对 mc2/1（-to RX_CLK），bit-exact -from 5 bit（R_REG57_F[1] 6 条 −0.88 + R_REG33_F[4] 4 条 −0.34 + R_REG33_F[6] 8 条 −0.09 + R_REG56_F[3] 5 条 −0.36 + R_REG56_F[1] 6 条 −0.17），bit 精确不加宽（R_MON_DC_VOL 未验不罩）。判据：① ymzhu 时序版——寄存器帧 3 地址/拍写入，0x21/0x38/0x39 = 行 33/56/57、FBANK 收尾 0x44 = 行 68，均非最后一拍；② \"钳死\"结构——UTC 计数器使能关时恒清零（SHORT_ENCODING_ERROR_CTRL.v:33/76-79、LONG_ENCODING_ERROR_CTRL.v:193-218），CNT=0 < 最小 THD(2) → mc 垃圾窗内比较输出恒 0，不可能假脉冲。分析报告：_reg33/56/57_mc_analysis.md、_hiz_min_sel_mc_phase_analysis.md。 - BKDU R_REG03_L[2]（G1/G2）：0924 ymzhu 确认不能恢复（不能加 waiver）——0922 run 中 24 条 BKDU→PIX_DATA 路径是活的（0921V3 曾被综合剪掉标 p 空转，现已复活），worst −0.16；R_BKDU 裸跨域进 DCLK 域像素逻辑无同步器 = 真实 CDC 亚稳态风险，waiver 只放宽 STA、治不了跨域。修复 = 把 LC_REG_MAPPING BKDU_SYNC 由单级扩两级并接像素路径（LONG_ENCODING_OUTPUT.v:333/397）。 - 0928 全量 320bit 复审全绿（9 分区翻案回归组宽 mc 的最终确认，逐 bit 复审无一遗留）。 ✅ 已闭环 · cpuwr 组覆盖 65 条全消 · 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 1003 复跑（2026-10-02 服务器 run，vs 基线 rep_dir_0922_1456 452 条 setup 全量比对）：组覆盖 65 条 = 0 违例——R_REG40_F 23（基线 worst −1.00）、R_REG33_F 12（−0.34）、R_REG56_F 11（−0.36）、R_REG57_F 6（−0.88）、R_REG47_F 13（−1.45）全部清零。约束侧实证：1003 SDC 中 cpuwr 组宽 mc -from 311→383 cells（唯一寄存器基名 44→53，扣 5 个 _WR 伪 bank 后 39→48；新增 bank = 00_L + 33/34/40/41/46/47/56/57_F 共 9 个——01_L/02_L 0922 已在宽组，其窄对属收编删除），-to RX_CLK / DCLK_DATA_ / SD_CLK_INV_* 三对齐备，R_REG03_L(BKDU) 仅 3 对同步器窄 mc、无像素通路 mc（排除未松动）。全档见 ch16 · 1004 DC 复核。 ✅ 已闭环 · R_REG47_F 13 条 · 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 既有闭环记录：0928 mc2/1（-to RX_CLK，-from {R_REG47_F_reg_1_ R_REG47_F_reg_7_}）13 条闭环、原全局 WNS −1.45 消失；0928 终局整分区回归组宽 mc（commit 769b213f）。1004V0 DC 复核（rep_dir_1003）：R_REG47_F 起点 17 路径块 0 违例、基线 worst −1.45 不再出现，0928 闭环记录 + 1003 复核 0 告警双证。详见 ch16 · 1004 DC 复核。 ✅ 已闭环 · UTC 29 条 · 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 既有闭环记录：0928 ymzhu 定案 mc 闭环（commit 1c447cd1）——R_REG57_F[1] 6（−0.88）+ R_REG33_F[4] 4（−0.34）+ R_REG33_F[6] 8（−0.09）+ R_REG56_F[3] 5（−0.36）+ R_REG56_F[1] 6（−0.17），bit-exact 5 bit + -to RX_CLK。1004V0 DC 复核（rep_dir_1003）：R_REG33_F / R_REG56_F / R_REG57_F 起点违例 = 0 / 0 / 0，0928 闭环记录 + 1003 复核 0 告警双证。详见 ch16 · 1004 DC 复核。 ✅ 已闭环 · AABB/VPS_EN_0 23 条 · 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 既有闭环记录：AABB R_REG40_F[0:1] 0924 ymzhu 确认一次性 I2C 初始化配置加 mc（21 条）、[6] VPS_EN_0 0928 追加（2 条，STB_PE_DLY 拍装载）；0928 终局窄块删除、整分区回归组宽 mc（664acef2）。1004V0 DC 复核（rep_dir_1003）：R_REG40_F 起点 27 路径块 0 违例（基线 worst −1.00），23 条闭环 + 1003 复核 0 告警双证。详见 ch16 · 1004 DC 复核。 建议处置：不要一刀切恢复 blanket。逐 bit：准静态的恢复窄 mc（AABB R_REG40_F[0:1] 0924 + VPS_EN_0 [6] 0928 均已确认、mc2/1 已加，23 条全闭环；R_REG47_F 0928 mc 已加，13 条闭环）；UTC 比较类 0928 已定案 mc 闭环（commit 1c447cd1，29 条全闭环，判据 = 非最后一拍写入 + 计数器钳死结构）；BKDU 0924 已确认走 RTL 两级同步器。至此收窄暴露 89 条仅剩 BKDU 24 条待 RTL 实施。0928 终局结构简化（commit 6b5a2394 + 769b213f + 664acef2）：9 分区（R_REG00_L + R_REG33/34/40/41/46/47/56/57_F）经逐 bit 翻案审查（_group_rejoin_audit.md + _reg47_rejoin_audit.md + _reg_audit_C.md）后整组回归 cpuwr_reg_grp 宽 mc——remove 列表 10→1（只剩 R_REG03_L-BKDU），AABB/UTC/R_REG47_F/FSYNC 四组窄 mc 块全删；G14 退役，其 bit2 DPLC_MODE 的 2 条 DPLC_CLK 门控违例改由新纪律 mc 对——-from bit 精确、-to 时钟对象宽终点（-from R_REG06_F_reg_2_ -to DPLC_CLK_*，dc/pt 双分支命名）闭环；休眠 B 类锚点（DBC_VBK_ON 经端口换名进 HSR_ACTIVE、HIZ_SEL、DBC、TP_F_AHEAD、HIZ_MIN_VAL[6:2]——SET 锥不含 HIZ、>= 自愈、锥活防 PVT 复发）全部翻案为 AABB 同构门控结构。回归检查点：下次 run BKDU 24 条必须仍单拍违例可见 + 其余 67 条全消（89−24 BKDU = 65 组覆盖 + 组8 DPLC 2 条；原\"78/80\"系 R_REG47_F 13 条重复计——0928 已回归组，不得再单列） + SEL-004 无新增。 你应该看的 file:line： - 约束剔除本体：ip_cons L413-424（get_cells R_REG* + remove_from_collection 10 分区） - 组 mc 还在（对剩余对象生效）：ip_cons L425-432（-to RX_CLK / DCLK_DATA_* / SD_CLK_INV_* 三对） - 逐分区\"为什么剔\"的理由注释：ip_cons L385-412（注意：该注释里的部分 RTL 行号已漂移，以本表 §3.2 实读核实值为准） - 最深那条（-1.45）：CHPI_SD_CTRL.v:180-201（HIZ_MIN_SEL/VAL → TP 计数器） - DC 报告：worst 路径 startpoint max.rpt L39120（R_REG47_F_reg_1_），slack max.rpt L39209；QoR 汇总 .rpt L20314 ---"
   },
   {
    "id": "22-组-2--RX_CLK-setup--15-条G13-DATA_POINT_LAT-worst--131",
    "level": 3,
    "title": "2.2 组 2 · RX_CLK setup · 15 条（G13 DATA_POINT_LAT）· worst -1.31",
    "text": "旧约束干了什么：G13 = mc 2 -start -setup / 1 -start -hold -from .../LONG_ENCODING_ALIGN/DATA_POINT_LAT_reg_*（from-only，覆盖一切 endpoint 含 clock-gating 检查）。基线里激活。 现在是什么：G13 整对注释掉（ip_cons L329-330），只留审计注释。 Δ：约束→删除（G13 注释）。 结论：准静态 DATA_POINT_LAT，G13 注释直接暴露这 15 条（含 RX_CLK 的 clock-gating 检查）。代表路径 endpoint 是 SNPS_CG_CELL_DCLK_DATA_POINT_LAT_reg_0/latch（gating check）。0928 审查修订（_g13_datapoint_audit.md）：\"准静态\"定性被推翻——DATA_POINT_LAT/_D1 是解串器位对齐桶形移位选择寄存器（K 码事件装载、更新→消费 0 拍、消费者无使能、漏 K1/K4 不自愈），双判据全不过 → ❌ 不可恢复 mc，重分类为真实数据通路。 建议处置：~~与组 3 一起把 G13 重写覆盖本尊+_D1~~（0928 否决）→ 交综合（retime/upsizing 桶形+20bit 比较锥）或 RTL 预相移重构（mux 移到 1bit 结果侧），与组 3 及 139 条 CONFIG_DATA 同桶。 0930 进展（一句话）：SHORT 侧打一拍已落地并批量 59/60 基线转绿；LONG v4.1 420b 52/52 后服务器波形发现深藏装载拍回归 → v4.2 3d51348b 修复收口（三实例差分 TB 严格 +1 等价 + 对抗评审 PASS，遗留一条 HIGH 待后端 STA）——终态详见下方块，两层根因档案与探针全档见 ch15《记忆唤醒》。 0930 终态：LONG v4.1 → v4.2（3d51348b）——波形揪出深藏回归后的收口 回归发现：H3840_420b 服务器波形显示 K1/K4_FIND 恒 0（K2/K3 正常）——52/52 批次通过 ≠ 无潜伏回归（该批数据长游程密度低）。 根因：装载 select 晚 1 拍——触发装载的 K 码 word1 已滑出 barrel 参考窗，CODE1/CODE2 配对断裂；丢失武装 BK_ST 的 K2 后，K1/K4 被 &BK_ST 全部门死。 修复：LAT_EFF 装载拍组合旁路（PE 拍 select 直接用新鲜检测值）+ 撤除 live 没有的 L-11 守卫；0 新 FF，代价一级 20bit 2:1 mux。 验证形态：本地三实例差分 TB（old/v4.1/v4.2 同激励）——v4.2 与 live 严格 +1 等价 664 拍 16 项信号全 0 差异；v4.1 复现回归（对齐输出 414/618 拍损坏）。覆盖 7 相位×长游程扰动×跨通道背靠背×自馈 BIT_ALIGN_PT。 评审：双路对抗评审 PASS（critical=0）；遗留一条 HIGH 需后端 STA 覆盖新同周期锥（PRE_D→比较器→TOTAL→PE→mux→case→PRE_D），备选等值重流水方案已备。 方法收获：① BIT_ALIGN_PT 溯源为模块自身 K2|K3_FIND 派生的自馈环（CHPI_SD_CTRL LONG_END_EVENT），打拍域内自愈，无混域缝隙；② \"批量 PASS ≠ 无潜伏回归\"——低游程密度激励掩盖了装载拍回归，波形 + 差分 TB 才是终审。 待办：服务器 quota 清理后重跑基线（预期 K1/K4_FIND 恢复周期脉冲）；下次 DC 的 G13 清零验收按 v4.2 重签。 你应该看的 file:line： - G13 注释本体：ip_cons L329-330 - G13 审计注释（为什么留 OFF）：ip_cons L321-328 - DC 报告：代表路径 startpoint max.rpt L39296（DATA_POINT_LAT_reg_13_） ---"
   },
   {
    "id": "23-组-3--RX_CLK-setup--41-条G13-的-_D1-漏配-worst--131",
    "level": 3,
    "title": "2.3 组 3 · RX_CLK setup · 41 条（G13 的 _D1 漏配）· worst -1.31",
    "text": "旧约束干了什么：G13 的 pattern 是 DATA_POINT_LAT_reg_*——它从未匹配过 DATA_POINT_LAT_D1_reg_*（名字里多了 _D1，且 SHORT/LONG 实例层级也不同）。所以这 41 条在旧版就没被 G13 覆盖（新旧两版都是单周期）。 现在是什么：G13 注释（pattern 仍窄）。这 41 条依旧无豁免，只是这次 RTL/综合结果恶化到违例（SHORT 实例 21 + LONG 实例 20）。 Δ：从未约束（不是收窄造成的——是 G13 pattern 本身有缺陷）。 结论：C 类。0922 审计已写明：0921V3 那 20 条近限路径里 19 条 startpoint = DATA_POINT_LAT_D1_reg_3_，NOT matched by this waiver's pattern。旧版\"看起来对\"其实是 waiver 没打中目标。 建议处置：~~把 G13 重写覆盖本尊+_D1~~（0928 审查否决——D1 与本尊同为位对齐桶形移位选择寄存器，非准静态，❌ 不可恢复 mc）→ 交综合（retime/upsizing）或 RTL 预相移重构，与组 2 及 139 条 CONFIG_DATA 同桶。 0930 进展（一句话）：同组 2——SHORT 侧打一拍落地批量 59/60；LONG 经 v4.1 420b 52/52 → 波形深藏回归 → v4.2 3d51348b 修复收口，本组随同收敛；细节见组 2 终态块与 ch15。 你应该看的 file:line： - G13 pattern（看它为什么匹配不到 D1）：ip_cons L329（DATA_POINT_LAT_reg*——注意 _reg 前没有 *，中间插不进 _D1） - 审计更正注释：ip_cons L322-327 - DC 报告：代表路径 startpoint max.rpt L39374（DATA_POINT_LAT_D1_reg_10_） ✅ 已闭环 · G13 56 条（15 LAT + 41 LAT_D1）· 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 1003 复跑（vs 基线 rep_dir_0922_1456）：G13 族 56 条 = 15 条 DATA_POINT_LAT（组2）+ 41 条 DATA_POINT_LAT_D1（组3）全部归零，worst −1.31 → 族内 MET worst 0.00（贴线；此前 \"+1.11\" 系单条路径值，非族内 worst；族内另余 1 条 −0.01 CG latch 残留）（v4.2 两分支打一拍结构性切短锥体）；G13 waiver 两 run 均保持 OFF（约束注释实证），单拍口径真实。残留 1 条 −0.01（SHORT DATA_POINT_LAT_D1_reg_13_ → DATA_POINT_LAT_TMP CG latch，v4.2 新锥）非原 56 条家族，另列追踪。详见 ch16 · 1004 DC 复核。 ---"
   },
   {
    "id": "24-组-4--RX_CLK-setup--139-条纯数据通路寄存器-worst--114",
    "level": 3,
    "title": "2.4 组 4 · RX_CLK setup · 139 条（纯数据通路寄存器）· worst -1.14",
    "text": "旧约束干了什么：这些 startpoint（o_keep_reg_*、rx_bit_cnt_reg_*、boe_bcc_prescale_reg_* 等）不在 cpuwr_reg_grp、不在 G13/G14 → 旧版就没覆盖。 现在是什么：仍未覆盖。 Δ：从未约束（真实违例）。 结论：RX 域内部真实关键路径（理想时钟即违例），与收窄完全无关，需综合策略/RTL 优化。整组 worst 是 boe_bcc_prescale_reg_2_ 的 -1.14。 | startpoint 模式 | 模块 | 条数 | worst | DC 报告 startpoint 行 | |---|---|---|---|---| | o_keep_reg_* | LONG_ENCODING_DESCRAMBLE | 60 | -0.60 | max.rpt L44108 | | rx_bit_cnt_reg_* | LONG_ENCODING_DECODE | 46 | -0.85 | max.rpt L40964 | | boe_bcc_prescale_reg_* | BOE_AUTO_EQ_BCC_CTRL/u_boe_rx_bcc_decoder | 20 | -1.14 | max.rpt L39458 | | boe_bcc_prescale_cnt_reg_* | 同上 | 6 | -0.53 | — | | 其他（bcc_rx_reply_time_cnt / cnt_7b / o_raw_idx / CS_SIG_ORG / bcc_receive_state） | 各 | 7 | -0.51 | — | > 合计 60+46+20+6+7 = 139。 建议处置：交综合（ungroup / retime / 大小 cell 重映射）或 RTL 流水。 0930 探针实验：upsize 药效验证（已完成——全档见 ch15《记忆唤醒》） ⚠ 口径声明：本探针全部数据基于打一拍前的旧网表（0922 ddc）——新 RTL（打一拍）效果不包含在本探针任何数字内。after 的 −0.18/−0.22 均为旧网表+增量 upsize 的结果。 目的：验证组 4 深锥（o_keep→BIT_COUNT −0.60 家族，19 级 X1）能否靠 upsize 收敛——决定 Tier-2 提权/RTL 流水的取舍。 方法：bsub -Ip csh → source /eda/env/syn1709.cshrc → dc_shell-t 交互（node043）→ read_ddc 0922 旧网表（纯基线，不改任何约束）→ 定点 before 报告 → compile_ultra -incremental -scan（补设 target/link_library 交互缺失项）→ after 定点报告。 before 基线：组 4 o_keep 家族 −0.57~−0.60 ×10 条；G13 组3 D1 −1.31、组2 LAT −1.31（对照组）。 判读标准：组 4 改善/转绿 = upsize 药效实锤（Tier-2 解注释即可，下次 DC 顺带闭环）；组 4 不动 = 需 RTL 流水；G13 −1.31 = 对照组，不动为预期（打一拍必要性实证）。 0930 探针结果（已完成）：增量 upsize 后三族路径全部大幅收敛——组 4 o_keep 家族 −0.57~−0.60 → −0.18~−0.19（70%）；G13 组3 D1 −1.31 → −0.20~−0.22（83%）；组2 LAT −1.31 → −0.22。均未转绿（残余 −0.18/−0.22）。 结论：① upsize 方向性收敛（65~83%，放宽单元规则下的上界）——组 4 残余 −0.18 由已定案的 upsize X4 兜底（LONG v4.1 未重构该锥）；G13 残余 −0.22 在新网表被打一拍结构性切短，预期直接转绿。② 对照组 G13 同样收敛 83%（上界口径）——\"深锥 upsize 治不了\"的原判偏保守，但 OCV/余量下 X4 兜底仍必要，打一拍+upsize 组合终态不变。③ 探针方法论（旧网表+定点 before/after 对拍）有效，属方向性上界证据，正式 run 终判，已沉淀。 修正（16:40）：探针漏库限制链（dont_use_all.tcl），改善部分来自禁用单元（SFF/X05）——数字为上界，正式 run 终判。 口径重申：G13 残余 −0.22（旧网表）不等价于新网表现状——新网表同族路径已被打一拍结构性切短（锥分两段），预期优于 −0.22；组 4 残余 −0.18 归 X4 兜底不变。 你应该看的 file:line： - 这类 startpoint 没有任何 waiver——在 ip_cons 里 grep 不到对应 -from（这正是\"从未约束\"的证据） - DC 报告：worst 整组 startpoint max.rpt L39120 起（RX_CLK 块），上表逐模块 startpoint 行已列 0930 增补：组 4 提权方案（RX_CLK_DATA 路径组）与触发方式 ① 机制：建独立路径组 group_path -name RX_CLK_DATA -weight 3 -from [get_clocks RX_CLK] -to [get_clocks RX_CLK]——圈定 RX_CLK 域全部路径（含本组 139 条），weight 3 = 组内违例路径分到 3 倍优化精力；已收敛的正 slack 路径不消耗精力，多圈无害。 ② 生效条件：group_path 必须写在 compile_ultra 之前；第二遍增量（compile_ultra -incremental）在其约束下做门级 upsize/重映射——对 −0.60 量级收敛率高，对 worst −1.14 深锥可能不足。决策树（本组逻辑延迟主导——深锥，探针 65~70% 方向性上界——upsize 先于 APR）：upsize 精修 → APR（正常流程物理优化）→ 正式 run 后残余 >0.10 转 RTL 流水（阈值防过早 RTL 化）。 ③ 验证：综合后 report_path_group 核对 RX_CLK_DATA 组内条数；report_timing -group RX_CLK_DATA 看 slack 收敛。 ④ 副作用：邻组路径可能被轻微带紧（全量 report_timing 复查兜住）；面积/功耗微增；无寄存器漂移、约束 pattern 零影响。 ⑤ 状态更新（0930）：RX_CLK_DATA 提权组已正式写入 ip_cons dc 分支（生效态，HK1V11 a6230772），随下次服务器回传上节点——dc run 残余确认后即实际生效，无需再改。 ---"
   },
   {
    "id": "25-组-5--WCLK1_A_DCLK_SHORT--139-条CONFIG_DATA-worst--011",
    "level": 3,
    "title": "2.5 组 5 · WCLK1_A_DCLK_SHORT · 139 条（CONFIG_DATA）· worst -0.11",
    "text": "旧约束干了什么：唯一可能沾边的是基线里的 -through .../LC_CPUWR/R_ blanket mc——但 \"R_\" 是字面名（无通配符），在每一版 flow 里都匹配 0 个对象（write_sdc 0 条 -through，dc_shell 报 CMD-036 Can't find objects）。所以它从第一天就是死约束，从未真正覆盖过这 139 条。 现在是什么：死约束已删除（ip_cons L332-337 注明）。这 139 条依旧无豁免。 Δ：从未约束（真实，但轻微 -0.11）。 结论：CHPI 配置写通路——CONFIG_DATA_reg_*（RX_CLK 域起点）→ LC_CHPI_DECODE → CHPI_CONFIG_L0 → LC_CPUWR → R_REG*_reg/D（WCLK1_A_DCLK_SHORT 域），跨 RX_CLK → WCLK1_A。139 条 startpoint 全部是 CONFIG_DATA_reg_*。真实 setup 问题，但 worst 仅 -0.11，DC 优化裕量大概率够。 建议处置：交 DC 优化；若仍超，考虑对该写通路加窄 mc（确认是低频配置写）。 0930 增补：组 5 处置确认（修复链全自动，无需动作） ① 澄清：DC 增量精修（INCR_OPT=1）对全部违例路径自动生效——本组跨域路径（RX_CLK→WCLK1_A）不在 weight-3 提权组内，以默认优先级参与，\"不插队但有人管\"；提权只留给深锥争抢场景，−0.11 轻伤无需插队。 ② 修复链：先让 APR 物理优化试（常规流程，真实寄生更准）→ 不行再专门设置 upsize（提权组/增量精修）→ 仍超才人工（窄 mc 备选需先确认低频配置写语义）。−0.11（3.6% over）常规防线大概率消化。验证点：report_timing -group WCLK1_A_DCLK_SHORT 转绿为验收标准。 ③ upsize 不改约束不改 RTL——DC 综合时自动换大单元，属工具实现细节。 你应该看的 file:line： - 死约束删除注明：ip_cons L332-337（看它为什么\"删了但无影响\"） - DC 报告：worst 路径 startpoint max.rpt L154274（CONFIG_DATA_reg_2_，\"clocked by RX_CLK\"），slack max.rpt L154346（-0.11）；endpoint 为 R_REG30_F_reg_2_（\"clocked by WCLK1_A_DCLK_SHORT\"）；QoR 汇总 .rpt L20418 ---"
   },
   {
    "id": "26-组-6--DCLK_DATA_MUX_SHORT--23-条PIX_DATA-worst--043",
    "level": 3,
    "title": "2.6 组 6 · DCLK_DATA_MUX_SHORT · 23 条（PIX_DATA）· worst -0.43",
    "text": "旧约束干了什么：G1/G2（R_REG03_L→PIX_DATA 的 2 对/4 行）的 -to PIX_DATA_reg* 只对 R_REG03_L 起点生效，与本组 startpoint（PIX_DATA_reg_*，来自 SHORT/LONG_ENCODING_OUTPUT）无关 → 旧版就没覆盖。 现在是什么：G1/G2 已注释，仍未覆盖。 Δ：从未约束（真实）。 结论：像素同域数据通路（PIX_DATA_reg_* → CENTER1/DTCTL/PIX_DATA_D_reg_*，DCLK_DATA_MUX 同域），真实数据延迟超标。23 条 startpoint 全部是 PIX_DATA_reg_*。 建议处置：K1 式流水或让 DC retime。 0930 增补：组 6 路径功能定性与决策树 ① 真实路径确认：代表路径 PIX_DATA_reg[9]（LONG 解码像素输出，RX_CLK 域）→ CHPI_DECODE 的 PIX_DATA_LONG 选择 mux → SMT_CS 模块逐拍监测（锥含 BK_CNT_NEXT[4] 消隐计数 next-state）→ FLAG_1H_H2L_reg（高→低边沿检测标志，DCLK_DATA_MUX_SHORT 域）。逐拍像素流，每拍都活。 ② 跨域但同源派生钟（launch RX_CLK@3.05 / capture DCLK_DATA_MUX@4.57，窗口 1.52ns）——STA 单拍检查正确，非异步。 ③ mc 不可加（逐拍流不满足准静态前提）；RTL 流水（数据晚 2 拍）可能功能可接受——有利证据：FLAG_1H 下游已有一对 mc2（ip_cons G9：FLAG_1H_*→CS_SYNC），但需走打一拍三查 + 对拍 TB 确认。 ④ 决策树（0930 审查裁决翻转：本组路径 dump 显示 net 增量 0.00~0.04ns、逻辑延迟绝对主导——按判定框架应 upsize 先行，与组7 对齐）：先专门设置 upsize（提权组已落地）→ 残余交 APR → 仍不行才 RTL 流水（先审 SMT_CS 全部消费者；FLAG_1H 下游已 mc2 是 RTL 流水的有利证据）。（已落地：ip_cons dc 分支 RX2DCLK_PIX 提权组 weight 3，RX_CLK→DCLK_DATA_MUX_* 域，HK1V11 6da12b71，三提权组并列） 验证点：综合后 report_path_group 核对 RX2DCLK_PIX 组内条数 + report_timing -group RX2DCLK_PIX 看 slack 收敛。 你应该看的 file:line： - G1/G2 注释（看它的 -to 范围为什么罩不到本组）：基线 diff 里被删的 -from R_REG03_L_reg* -to {PIX_CLK_EN_reg* PIX_DATA_reg*} 一对 + -to BK_ST_reg* 一对（共 2 对/4 行） - DC 报告：worst 路径 startpoint max.rpt L17593（PIX_DATA_reg_9_），slack max.rpt L17659（-0.43）；QoR 汇总 .rpt L20236 ---"
   },
   {
    "id": "27-组-7--SD_CLK_INV_DPLC_LONG--4-条data_cnt_pre-门控-worst--036",
    "level": 3,
    "title": "2.7 组 7 · SD_CLK_INV_DPLC_LONG · 4 条（data_cnt_pre 门控）· worst -0.36",
    "text": "旧约束干了什么：未覆盖（G14 只管 config bit 起点，不管活计数器）。 现在是什么：未覆盖。 Δ：从未约束（真实）。 结论：DTCTL/data_cnt_pre_reg_3_/4_（DCLK_DATA_MUX 活计数器）→ DTCTL 的 SD_CLK_INV_DPLC 门控 AND 使能脚 I2（C2272 / C2277 / C2278 / C2283，每 counter 各 2 条）。数据计数器对生成时钟的门控 setup 检查。 建议处置：换 ICG 或在门控前对使能加同步。 0930 RTL 溯源与处置决策树 ① RTL 结构（DTCTL.v L516-535/726-744）：data_cnt_pre 9bit 逐像素计数器（PIX_CLK 域）→ data_cnt 组合函数（模式相关 -5/-2/右移）→ en_1st/2nd_odd/even 窗口比较器 → 四个手搭门控 AND（SD_CLK_INV/DPLC_CLK & en_*）→ FYSAR/FYSBR/FYSAL/FYSBL 输出到面板的 source 时钟。违例 = 计数器位到使能脚的组合链晚 0.36ns。 命名注：RTL 名 PIX_CLK = 时钟对象 DCLK_DATA_MUX_LONG/SHORT（max.rpt L111894 实证 data_cnt_pre 由 DCLK_DATA_MUX_LONG 驱动，提权组通配符覆盖双腿）。 ② 功能：一行内开出前/后半窗，交替选通左右 source 组的输出时钟（source 型面板驱动选通结构）。 ③ mc 不可加：活计数器逐拍 + mc2 = 窗口边界门控时钟漏/多一个脉冲，FYS* 是面板接口时钟，错位面板可见。 ④ 结构发现：流程 -gate_clock 无法把手搭 AND 换 ICG——ICG 前提是使能来自寄存器，本处 en_* 是计数器组合函数 → 工具侧无解，属 RTL 写法决定的结构问题。 ⑤ 处置决策树（逐组判定，非统一模板）：本组属逻辑延迟主导（单模块内比较器深锥 ~12 级、扇出 1-4、走线短）→ 先专门设置 upsize（提权组/增量精修），再交 APR——逻辑深度问题 APR 修不了，且综合修复自动向 APR 传播，避免白跑物理迭代；仍不行才 RTL 改造（en_* 寄存器化 + ICG；L725\"+1/+1 tolerance\"注释暗示窗口有调节余量，但输出时钟窗口边界须先确认面板容忍度，1 拍窗口后移对前/后半窗边界对齐的影响须量化评估（边界处左右 source 钟错选风险），走打一拍三查+对拍）。（已落地：ip_cons dc 分支 PIX2SD_GATE 提权组 weight 3，HK1V11 85d6de46，与组 4 RX_CLK_DATA 并排，下次 run 同时生效） 验证点：综合后 report_path_group 核对 PIX2SD_GATE 组内条数 + report_timing -group PIX2SD_GATE 看 slack 收敛。 你应该看的 file:line： - 这类 startpoint 在 ip_cons 里无对应 waiver（从未约束证据） - DC 报告：worst 路径 startpoint max.rpt L111894（data_cnt_pre_reg_4_），slack max.rpt L111944（-0.36）；QoR 汇总 .rpt L20327 - （注意：C2282/C2276 是组 8 DPLC_CLK_LONG 的 endpoint，不是本组——本组是 C2272/C2277/C2278/C2283） ---"
   },
   {
    "id": "28-组-8--DPLC_CLK_LONG--2-条G14-R_REG06_F2-DPLC_MODE-worst--038",
    "level": 3,
    "title": "2.8 组 8 · DPLC_CLK_LONG · 2 条（G14 R_REG06_F[2] DPLC_MODE）· worst -0.38",
    "text": "旧约束干了什么：G14 = mc 2 -start -setup / 1 -start -hold -from .../R_REG06_F_reg_2_（from-only，覆盖 gating check 的一切 endpoint）。基线里激活。 现在是什么：G14 三对注释掉并移入 pt_shell guard（ip_cons L351-352 是 DPLC_MODE 那对）。DC 下本来也无法生效（reg[2] 命名）。 Δ：约束→删除（G14 注释）。 结论：R_REG06_F[2]（R_DPLC_MODE）是一次性模式配置 bit，路径 R_REG06_F_reg_2_/Q → LC_REG_MAPPING/U24 → R_DPLC_MODE → CENTER1/DTCTL … → C2282/C2276/I2（endpoint 为 C2282/C2276，DPLC_CLK_LONG 域）。属可豁免候选。 建议处置：恢复 G14 的 R_REG06_F_reg_2_ 对（DC 下用 reg_2_ 形式避免 reg[2] 报错），或并入 G10 类 set_max_delay。低风险。 0930 状态确认：已实施（0928 宽约束对，-to 时钟对象） ① 本节建议已被更优形态取代：mc 2/1-start -from R_REG06_F_reg[2]/reg_2_ -to DPLC_CLK_*——-from bit 精确、-to 时钟对象宽终点（罩住全部 DPLC 派生钟，与组宽 mc 同一纪律，非逐端点窄 mc；dc 方括号/pt 下划线双分支），ip_cons L347-353（行号以当前版 85d6de46 为准），安全依据已审计注明（0x06 中段 F 块写 + 配置期 DPLC 流水空闲）。 ② 机制层：mc2 后 setup 预算 +1 个 launch 周期（-start 2，周期来源 = WCLK1_A 域 3.05ns），−0.37/−0.38 必然转正。 ③ 生效层（下次 run 验证）：report_exceptions applied 标志 + capture 边沿=2 拍 + read_cons.log 无 SEL-004——三证据齐 = 组 8 闭环。 你应该看的 file:line： - G14 DPLC_MODE 注释对：ip_cons L351-352 - G14 审计注释（为什么注释 + 回归口）：ip_cons L339-347 - DC 报告：worst 路径 startpoint max.rpt L31466（R_REG06_F_reg_2_），slack max.rpt L31538（-0.38）；QoR 汇总 .rpt L20249 ✅ 已闭环 · DPLC_MODE 2 条 · 1004V0 DC 复核（rep_dir_1003） 1004V0 DC 复核证据（点击展开） 1003 复跑（vs 基线 rep_dir_0922_1456）：R_REG06_F[2]（R_DPLC_MODE）2 条违例 −0.38 → 原 2 条（−0.38/−0.37→C2282/C2276）已消失；后继组 DPLC_CLK_LONG 现 worst +1.01（en_1st/2nd→ICG）；\"+4.12\" 为 default 组另一条（R_REG06_F_reg_7_→DPLC_Group，基线 +4.40）——非同路径映射；窄 mc 实测在位——set_multicycle_path 2 -setup -start -from R_REG06_F_reg_2_ -to [DPLC_CLK_* 5 时钟对象]（+hold 对），即 0928 定案的 bit 精确 -from + 时钟对象 -to 纪律。上节\"③ 生效层三证据\"中的前两项（applied/违例消失）已由 1003 复核达成。详见 ch16 · 1004 DC 复核。 ---"
   },
   {
    "id": "29-组-9--hold-30-条结构性--IO-worst--419",
    "level": 3,
    "title": "2.9 组 9 · hold 30 条（结构性 / IO）· worst -4.19",
    "text": "旧约束干了什么：未覆盖（multicycle 主要影响 setup，hold 通常不受 mc 收窄影响）。 现在是什么：未覆盖。 Δ：从未约束（与收窄无关）。 > 注：hold 段（.rpt）是 per-endpoint 汇总、无 startpoint，故 INDATA_SYNC 20 条（IO 输入）可确证未被覆盖；DTCTL 10 条门控 hold 的\"从未约束\"是基于结构定性推断（旧版 G14 from-only 是否覆盖这些门控 hold 不可考）。 | 子组 | endpoint（.rpt 行） | 条数/worst | 定性 | |---|---|---|---| | SD_CLK_INV_SHORT | DTCTL/C2272/I2（.rpt L7513）、C2277(L7515)、C2278(L7517)、C2283(L7519) | 4 / -4.19 | 生成时钟（反相+分频）hold 需求 4.97ns，结构性 | | SD_CLK_INV_LONG | DTCTL/C2272/I2（.rpt L7498）、C2277(L7500)、C2278(L7502)、C2283(L7504) | 4 / -2.66 | 同上（需求 3.45） | | DPLC_CLK_SHORT | DTCTL/C2276/I2（.rpt L7440）、C2282(L7442) | 2 / -1.14 | 同族 | | RX_CLK | BUFFER_I/INDATA_SYNC_reg_0_..19_/D（.rpt L7451-7490） | 20 / -0.39 | IO 输入 hold：set_input_delay -min 使 arrival -0.28 < required 0.11 | > hold 段是 per-endpoint 汇总（Required / Actual Path Delay / Slack），无逐跳明细、无 startpoint——要看逐跳得反查 .gv 网表或重跑 report_timing -hold -nworst。 结论：DTCTL 的 SD/DPLC 门控 hold 是时钟生成结构问题（反相+分频组合出的 SD_CLK_INV vs DPLC 生成时钟边沿关系）；INDATA_SYNC 是 IO 约束/板上关系问题。都不是收窄责任。 建议处置：DTCTL 门控换 ICG 或对 n751/n759 加同步，APR 后用真实时钟树复核；INDATA_SYNC 复核 set_input_delay -min 与板上 RX_CLK skew 预算。 0930 状态：处置与验证点 ① 定性：worst −4.19 为结构性 hold（INDATA_SYNC IO 相关，30 条 = 4+4+2+20），非收窄责任。 ② 处置：APR hold 修复（缓冲链插入）。 ③ 验证点：APR 后 report_timing -hold 复扫该组清零。 ④ 联动注：本组与组7 共享门控单元 C2272/C2277/C2278/C2283——若组7 走 en 寄存器化+ICG 改造，须同时复扫组9 路径（一修两得 / 一处改动两处复验）。 你应该看的 file:line： - 输入延迟约束：ip_cons L311-312（set_input_delay -clock RX_CLK 0.3 / -min -0.3 [get_ports dout_lane*]，核对 INDATA_SYNC 对应端口 -min 值） - DC 报告：4 个 hold 组头 .rpt L7435 / L7446 / L7493 / L7508，worst endpoint 行见上表；QoR 汇总 .rpt L20262 / L20314 / L20353 / L20366 ---"
   },
   {
    "id": "3-fileline-速查表",
    "level": 2,
    "title": "3. file:line 速查表",
    "text": ""
   },
   {
    "id": "31-ip_cons-关键行速查基线-61eb56050930-增补行号以当前版-85d6de46-为准",
    "level": 3,
    "title": "3.1 ip_cons 关键行（速查基线 61eb5605，0930 增补行号以当前版 85d6de46 为准）",
    "text": "| 行 | 内容 | 角色 | |---|---|---| | L311-312 | set_input_delay -clock RX_CLK 0.3 / -min -0.3 [get_ports dout_lane*] | inout delay（组9 INDATA_SYNC 相关） | | L329-330 | #set_multicycle_path ... DATA_POINT_LAT_reg* | G13（注释）→ 组2/3 | | L332-337 | -through R_ REMOVED 注释 | 死约束删除（组5 相关） | | L339-347 | G14 审计注释 | G14 为什么注释 + 回归口 | | L349-354 | G14 三对（注释，pt_shell guard 内） | G14 已退役——仅留审计注释 + guard，活跃约束 = 下方 L347-353 组8 mc 对（85d6de46 起 DPLC_MODE 2 条改由该对闭环） | | L347-353 | 组8 mc 对 -from R_REG06_F_reg[2]/reg_2_ -to DPLC_CLK_*（dc/pt 双分支，0928 终局实施） | 组8 闭环（-from bit 精确、-to 时钟对象宽终点） | | —（dc 分支 0930 新增，行号见 85d6de46） | group_path -name RX_CLK_DATA -weight 3 -from [get_clocks RX_CLK] -to [get_clocks RX_CLK] | 组4 提权（生效态 a6230772，随下次回传上节点） | | —（dc 分支 0930 新增，行号见 85d6de46） | group_path -name PIX2SD_GATE -weight 3（SD_CLK_INV/DPLC 门控 upsize 提权） | 组7 提权（生效态 85d6de46） | | —（dc 分支 0930 新增，行号见 6da12b71） | group_path -name RX2DCLK_PIX -weight 3（RX_CLK→DCLK_DATA_MUX_* 域像素路径 upsize 提权） | 组6 提权（生效态 6da12b71，三提权组并列） | | L358-359 | set_max_delay $DPLC_CLKP -to U_DPLC_DATA_GEN/（DC 分支，无 -from，） | DPLC max_delay（DC 侧用 *，罩内部节点） | | L362 | set_max_delay [expr $DPLC_CLKP*2] -from R_REG48_F_reg* -to ...（DC） | DPLC mc2（DC 侧） | | L365-373 | AUDIT NOTE：两条 no-from set_max_delay 覆盖 per-beat 像素管线 | 重点思考：GEN=PIX_CLK=DCLK_DATA（CENTER1.v:239/241），6.35 放宽 LONG 腿 2.54ns，意图未文档化，pending jjlu | | L374-375 | set_max_delay $DPLC_CLKP -to .../U_DPLC_DATA_GEN//D（PT 分支，无 -from，/D） | DPLC max_delay（PT 侧用 /D，正确 D 脚） | | L377 | set_max_delay [expr $DPLC_CLKP*2] -from R_REG48_F_reg*/CK -to ...（PT） | DPLC mc2（PT 侧） | | L385-412 | cpuwr_reg_grp 剔除 10 分区的逐分区理由 + RTL file:line | 组1 的\"为什么剔\"证据（注意：此注释部分 RTL 行号已漂移，以 §3.2 为准） | | L413-424 | set cpuwr_reg_grp [get_cells R_REG*] + remove_from_collection 10 分区 | 组1 收窄本体 | | L425-432 | 组 mc 三对（-to RX_CLK / DCLK_DATA_* / SD_CLK_INV_*） | 组 mc（对剩余对象生效） | | L427-428 | -to OSC_CLK 对删除注明 | 空对删除（无影响） | | L447-452 | R_REG00_L（FSYNC）mc：-to ANCTL/L_CNT、F_CNT、RX_CLK | 已退役——0928 组宽 mc 覆盖（R_REG00_L 整分区回归 cpuwr_reg_grp，窄 mc 块删除） | | L609-612 | G10 max_delay 4 对（R_REG06_F_reg_7* / R_REG00_F_reg_6*，pt_shell guard，bit-exact） | G10（DC 下匹配不到，无变化） |"
   },
   {
    "id": "32-RTL-消费点组-1-逐分区实读核实",
    "level": 3,
    "title": "3.2 RTL 消费点（组 1 逐分区，实读核实）",
    "text": "| 分区 bit | 消费点 | file:line | |---|---|---| | R_REG03_L[2] BKDU | 像素通路/对齐使能（无同步） | DATA16TO24.v:198、CHPI_KCODE_ALIGN_L0.v:265、ANCTL.v:162,168,336-342 | | R_REG33_F[4:6] | 比较活 UTC 计数器 | CHPI_UTC_CHK.v:27-31、SHORT_ENCODING_ERROR_CTRL.v:27 | | R_REG34_F[0] HIZ_SEL | 组合门控 LD_F_ECO | ANCTL.v:133 | | R_REG40_F[7] DBC_VBK_ON | HSR_ACTIVE 裸项 | LC_REG_MAPPING.v:331 | | R_REG41_F[0:2] DBC | HSR_W_target 活计数器目标 | CHPI_SD_CTRL.v:551-559（case R_HSR_W_SEL）+ L568/578（装载） | | R_REG46_F[3] TP_F_AHEAD | 活 TP_WIDTH_CNT 比较阈值 | CHPI_SD_CTRL.v:203,466 | | R_REG47_F[1:6] HIZ_MIN | TP 计数器直喂（无同步） | CHPI_SD_CTRL.v:180-201 | | R_REG56_F[0:3] | UTC 阈值 vs 活计数器 | LONG_ENCODING_ERROR_CTRL.v:227-260 | | R_REG57_F[0:2] | UTC 阈值（同链） | LONG_ENCODING_ERROR_CTRL.v:227-260 |"
   },
   {
    "id": "33-DC-报告行号索引rep_dir_0922_1456",
    "level": 3,
    "title": "3.3 DC 报告行号索引（rep_dir_0922_1456）",
    "text": "> 两个文件：主报告 HK1V11_digital_top.rpt（20540 行，含 QoR 汇总 + hold 段）；全路径 HK1V11_digital_top_max.rpt（228116 行，setup 逐跳路径）。 A. QoR 汇总表（主报告 Report : qor 段，从 L20190 起，每块 13 行） | 组 | QoR 块行 | setup 条数/worst | hold 条数/worst | |---|---|---|---| | DCLK_DATA_MUX_SHORT（组6） | .rpt L20236 | 23 / -0.43 | — | | DPLC_CLK_LONG（组8） | .rpt L20249 | 2 / -0.38 | — | | DPLC_CLK_SHORT（组9） | .rpt L20262 | — | 2 / -1.14 | | RX_CLK（组1+2+3+4） | .rpt L20314 | 287 / -1.45 | 20 / -0.39 | | SD_CLK_INV_DPLC_LONG（组7） | .rpt L20327 | 4 / -0.36 | — | | SD_CLK_INV_LONG（组9） | .rpt L20353 | — | 4 / -2.66 | | SD_CLK_INV_SHORT（组9） | .rpt L20366 | — | 4 / -4.19 | | WCLK1_A_DCLK_SHORT（组5） | .rpt L20418 | 139 / -0.11 | — | B. setup 逐跳路径（全路径报告 max.rpt，worst 整组 + 各子组 startpoint） | 组/子组 | startpoint 行 | startpoint 寄存器 | slack 行 | worst | |---|---|---|---|---| | 组1 RX_CLK worst | max.rpt L39120 | R_REG47_F_reg_1_（HIZ） | L39209 | -1.45（0928 mc 后消失） | | 组1 R_REG40_F（AABB） | max.rpt L40104 | R_REG40_F_reg_1_ | — | -1.00 | | 组1 R_REG03_L（BKDU） | max.rpt L12869 | R_REG03_L_reg_2_ | — | -0.16 | | 组1 R_REG56_F（UTC） | max.rpt L48542 | R_REG56_F_reg_3_ | — | -0.36 | | 组1 R_REG33_F（UTC） | max.rpt L48730 | R_REG33_F_reg_4_ | — | -0.34 | | 组2 G13 | max.rpt L39296 | DATA_POINT_LAT_reg_13_ | — | -1.31 | | 组3 G13-D1 | max.rpt L39374 | DATA_POINT_LAT_D1_reg_10_ | — | -1.31 | | 组4 o_keep | max.rpt L44108 | o_keep_reg_2_ | — | -0.60 | | 组4 rx_bit_cnt | max.rpt L40964 | rx_bit_cnt_reg_3_ | — | -0.85 | | 组4 boe_bcc（worst） | max.rpt L39458 | boe_bcc_prescale_reg_2_ | — | -1.14 | | 组5 WCLK1 | max.rpt L154274 | CONFIG_DATA_reg_2_（RX_CLK 域） | L154346 | -0.11 | | 组6 PIX_DATA | max.rpt L17593 | PIX_DATA_reg_9_ | L17659 | -0.43 | | 组7 gating | max.rpt L111894 | data_cnt_pre_reg_4_ | L111944 | -0.36 | | 组8 DPLC_MODE | max.rpt L31466 | R_REG06_F_reg_2_ | L31538 | -0.38 | C. hold 段（主报告 .rpt，min_delay/hold per-endpoint 汇总，无逐跳） | 子组 | 组头行 | worst endpoint 行 | worst | |---|---|---|---| | DPLC_CLK_SHORT | .rpt L7435 | C2276/I2 L7440 | -1.14 | | RX_CLK（INDATA_SYNC） | .rpt L7446 | INDATA_SYNC_reg_0_/D L7451（_0_~_19_ 共 20 行 L7451-7490） | -0.39 | | SD_CLK_INV_LONG | .rpt L7493 | C2272/I2 L7498 | -2.66 | | SD_CLK_INV_SHORT | .rpt L7508 | C2272/I2 L7513 | -4.19 | > 行号以 rep_dir_0922_1456 本次报告为准；重跑后行号会漂移，但\"QoR 块 / startpoint / endpoint\"的相对结构不变，按组名搜即可定位。"
   },
   {
    "id": "34-行号口径",
    "level": 3,
    "title": "3.4 行号口径",
    "text": "RTL 行号首版转录自 ip_cons L385-412 审计注释、后经 RTL 改动漂移，本版已全部实读核实（修订明细见 git 历史 script/mc_audit_0921/ 归档）；ip_cons L385-412 注释本身待同步修订。 ---"
   },
   {
    "id": "4-优先级处置清单建议顺序",
    "level": 2,
    "title": "4. 优先级处置清单（建议顺序）",
    "text": "| 优先级 | 动作 | 消多少 | 风险 | |---|---|---|---| | P0 | 组 1：整组回归组宽 mc，67 条全消；BKDU 24 条保留单周期 + RTL 加两级同步器（0924 ymzhu 确认不可 mc） | 89（剩 BKDU 24 待 RTL） | 高 | | P1 | 组 2+3：0928 审查否决扩 pattern（位对齐桶形移位寄存器非准静态不可 mc），改走 SHORT 打一拍重构（v4.2 3d51348b 收口，差分 TB +1 等价、对抗评审 PASS）；剩 G13 清零验收与放量定责待办 | 56 | 高 | | P1 | 组 8：已实施宽约束对（-from R_REG06_F_reg_2_ -to DPLC_CLK_*，dc/pt 双分支），待 run 三证据（report_exceptions applied + capture 边沿=2 拍 + SEL-004 无新增） | 2 | 低 | | P1 | 组 9：DTCTL 门控换 ICG / 使能同步；复核 INDATA_SYNC set_input_delay -min | 30 | 中（结构） | | P2 | 组 4/5/6/7：交综合（retime/流水）或 RTL 优化；WCLK1(-0.11) 大概率 DC 收敛 | 305 | 低 | > 两条独立于 482 条归因、但审计挖出的额外问题（建议一并纳入思考）： > 1. ip_cons L358-359（DC 分支）的 no-from set_max_delay -to U_DPLC_DATA_GEN/：用 （罩内部节点），而 PT 分支 L374-375 用 /D（正确 D 脚）——DC/PT 两侧端点口径不一致，且无 -from 覆盖 per-beat 像素管线（放宽 LONG 腿 2.54ns）。看 L358 vs L374 的差异，思考 DC 侧该不该也改成 /D + 加 -from。 > 2. K1 覆盖错位（script/mc_audit_0921/ 判定）：活路径 LONG K1_FIND_LATCH→R_REG06_F_reg_6_ +0.187 裸奔，是覆盖错位而非收窄造成。 --- 本文档基于 HK1V11 0922 收窄实际约束 diff（79ef0030→61eb5605）+ 新 DC（rep_dir_0922_1456）违例 + 五模型交叉核对 + script/mc_audit_0921/ 审计撰写，并经 K3-256K 逐项审查修订。所有 ip_cons 行号、RTL file:line、DC 报告行号均实读核实；行号以 61eb5605 版本 + rep_dir_0922_1456 报告为准，后续改动会漂移。 ---"
   },
   {
    "id": "5-1008-run-判定更新2026-10-08",
    "level": 2,
    "title": "5. 1008 run 判定更新（2026-10-08）",
    "text": ""
   },
   {
    "id": "51-C-簇-27-条-R_REG03_LPIX_DATA_ASYNCBKDU-未同步消费者t9-P1",
    "level": 3,
    "title": "5.1 C 簇 27 条 R_REG03_L→PIX_DATA_ASYNC：BKDU 未同步消费者（t9 P1）",
    "text": "1008 代 wc_cbest_125 setup 67 条中的 C 簇 27 条（worst −0.45，跨时钟 WCLK1_A_CHPI_DCLK_SHORT→RX_CLK）判定为 BKDU 未同步消费者（不可 mc，BKDU 口径全站权威见 ch17 §2）。RTL 实读三条证据：① R_BKDU 在 DCLK 域逐拍直通消费（LONG_ENCODING_OUTPUT.v:411-417/L345，BKDU=1 时每拍强制 PIX_DATA_ASYNC <= VBK 且 PIX_CLK_EN 常开）；② 综合器将其实现为 PIX_DATA_ASYNC 的 ICG 使能（违例首条 endpoint 即该 CG latch/E）；③ 1008 网表 BKDU_SYNC_reg 只覆盖 LC_REG_MAPPING/HSR_ACTIVE 消费者，LONG_ENCODING_OUTPUT 族未同步。 修法 = BKDU_SYNC 两级同步器扩展到 LONG_ENCODING_OUTPUT 消费者（结构根治 27 条）。"
   },
   {
    "id": "52-G15-新增约束记录SMT_CS-FLAG_1HANCTL-ACS-计数器-ICG-使能-mc21",
    "level": 3,
    "title": "5.2 G15 新增约束记录：SMT_CS FLAG_1H→ANCTL ACS 计数器 ICG 使能 mc2/1",
    "text": "1008 代 A 簇最差 2 条（SMT_CS/FLAG_1H_H2L_reg → ANCTL/SNPS_CG_CELL_CLK_IDLE_CNT/CLK_TRIGGER_CNT latch/E，worst −1.10/−1.07，wc_cbest 全局最差）已按\"仿照 ip_cons L38 FLAG_1H→CS_SYNC 先例\"处置：G15 新增 mc2/1（-from SMT_CS/FLAG_1H_* -to ANCTL ACS 计数器 ICG 使能 latch/E，dc/pt 双分支，commit 2d0cc6f9）；预期下次 run wc_cbest worst −1.10 清除。"
   },
   {
    "id": "53-V3-run-验证今日三笔约束全部生效V3-run-10-08PACK_TAR_1008V3",
    "level": 3,
    "title": "5.3 V3 run 验证：今日三笔约束全部生效（V3 run 10-08，PACK_TAR_1008V3）",
    "text": "S1 生效实证（read_cons.log / exceptions rpt applied，wc_cworst_125 核验、10 角同）： | 约束笔 | commit | applied 证据 | 分组效果 | |---|---|---|---| | G15 FLAG_1H mc2/1 | 2d0cc6f9 | SMT_CS/FLAG_1H_{L2H,H2L} mc 组 8 处在列 | wc_cbest setup.rpt FLAG_1H 族 20 路全 MET（A 簇 2 条清零） | | K1 latch/E mc（pt_shell 拆分） | a33c68d8+af45ba94 | SNPS_CG_CELL_WCK1_A_* latch/E mc 136 处匹配 | K1_FIND_LATCH 族 15 路全 MET（K1 worst +0.141，D 簇 18 条清零） | | hold fix B：I2C_CLK↔WCLK1_A_I2C async 对 | 629ec58a | set_clock_groups -asynchronous -name WCLK1_A_I2C_1 -group [WCLK1_A_I2C] -group [RX_CLK DCLK_*…] applied | WCLK1_A_I2C 族 hold 489/角 → 0（全 10 角）；async 178-306/角 → 0-4 | SEL-004=0、/D1/D2=0（10 角核验）；run 晚于三笔约束 push，ip_cons 服务器/本地同代。 S2 数字盘点（全实测 csv，图 = V3 run report_setup.csv / report_hold.csv 快照表格）： - setup：119 → 87（wc_cworst 7→5、worst −0.144→−0.0909；wc_cbest 67→49、−1.10→−0.692；wc_typical 41→33；ml/tt 6 角全 0）； - hold（9 可比角）：7563 → 242（−7321），全角 worst −2.32 → −0.2667： SD 总线 skew（1P+DPLC 合并表，判读窗 normal(1p) ±3.5 / dplc −0.9~+4.1）： 剩余真违例（setup Σ87 / hold Σ244）： - setup 87 全在 RX_CLK + gating：wc_cbest startpoint 构成与旧 run 完全一致（LC_CPUWR R_REG03_L 28 = C 簇、方案已决策不实施存档见 §5.4、SCREN_SYNC_K3 23、K2_FIND 16、o_raw_data 11、K1_FIND 7）+ gating 1/9/1（B/E 族）； - hold 244：RX_CLK 12-37/角 + WCLK1_A_DCLK 5-12 + async/gating 零星（PIX_DATA_START_DLY 29、FCONFIG_ADD 24+22、CONFIG_DATA 14 = hold ECO 35 条范畴）。 gating hold 待办：B/E gating 族残余 0-9 条/角（wc_cbest 9 条 −0.455 最差），处置方案（是否结构改 ICG）待 ECO 评审定。 skew 探针现状：V3 服务器 run 的 skew_sd.tcl 仍是旧探针（MUX2X2/O）→ dplc_clk_b 仍空、csv 999/−993 哨兵保留——探针修复（6a5e7ec8）与 merge_sd_busskew.pl 判读窗修正同在待回传清单，下次 run 验收 dplc_clk_b 真数据（详见 ch18 skew 教程 §4.1/§4.4）。"
   },
   {
    "id": "54-P1-实施计划BKDU_SYNC-扩展已决策不实施模块-owner他人方案存档",
    "level": 3,
    "title": "5.4 P1 实施计划：BKDU_SYNC 扩展【已决策：不实施（模块 owner=他人），方案存档】",
    "text": "> 决策框（ymzhu 2026-10-09）：① 不打拍、不实施——LONG_ENCODING_OUTPUT 非本人模块，改动权在模块 owner；② RTL v1009v1 bkdu_sync 曾实施→已回退（HK1V11 commit 23ed4377 → 回退 d16c3bc5）；③ C 簇 27 条 setup 保留在违例账；方案与全部评估材料（t46/t47 报告 + 2FF 代码于 git 历史 23ed4377）移交模块 owner，owner 未来实施可直接复用；④ spec 证据（BKDU = CHPI 带内 V-blanking 指示位）保留，见 §5.4.2。 > 以下为存档的实施方案原文（未实施，供 owner 复用）。 #### 5.4.1 背景与动机 - C 簇 27 条 setup 违例（wc_cbest 为主，worst −0.54；路径 R_REG03_L_reg_2_ → LONG_ENCODING_OUTPUT/PIX_DATA_ASYNC latch/E 等；rpt = SYNTHESIS/top/sta/post/pt/wc_cbest_125/latest/rpt/setup/）； - 真路径判定：LONG_ENCODING_OUTPUT.v L345/L411 R_BKDU 在 DCLK 域逐拍直通消费，不可 mc（0928 终局裁决：cpuwr_reg_grp 唯一永久排除项）； - V3/V4 run 实测 27 条恒在（§5.3 剩余真违例大头 R_REG03_L 28 中的主体）。 #### 5.4.2 BKDU 功能定论（spec 证据） CHPI 带内 V-blanking 指示位：T5 V-Blanking dummy 行的 CTRL_L 携带 bkdu=1（spec：\"only can be set to H after K4\"）；T4 视频行 bkdu=0（line1 另带 fsync=1）。R_REG03_L[2] = RX 侧逐帧锁存的\"当前处于 V-blanking\"指示器，逐帧翻转（K4 置位 / 首视频行清除）。 消费者全景（按域分组）： | 域 | 消费者 | 现状 | |---|---|---| | DCLK（逐拍直通） | 长编码消隐注入（L411 mux）、PIX_CLK_EN 使能锥（L345）、训练禁用、FLAG 冻结 | C 簇违例所在 | | DCLK（已打拍） | LC_REG_MAPPING BIT_ALIGN_PT 门控采样版→HSR_ACTIVE、CHPI_SCR_DEC→DATA_16_ORG | 已有 BKDU_SYNC 先例 ✅ | | 慢域 | 功控（R_PWRCP/R_PWRCN）、调试读出 | 当前 MET，raw 消费无违例 | #### 5.4.3 修改方案 唯一修改文件 = HDL/HK1V11_digital_top/long_encoding/LONG_ENCODING_OUTPUT.v： 1. 新增 2FF 跟随式同步器（DCLK 域，N_RST_NLOCK 复位 0）： // before（无，raw 直通）： // L345: else if (R_BKDU || HBK_ACTIVE || !PIX_STREAM_ACTIVE) // L411: if(R_BKDU) // after（新增同步器 + 两处换用）： reg R_BKDU_SYNC1, R_BKDU_SYNC2; always @(posedge DCLK or negedge N_RST_NLOCK) begin if (!N_RST_NLOCK) begin R_BKDU_SYNC1 <= 1'b0; R_BKDU_SYNC2 <= 1'b0; end else begin R_BKDU_SYNC1 <= R_BKDU; R_BKDU_SYNC2 <= R_BKDU_SYNC1; end end // L345: else if (R_BKDU_SYNC2 || HBK_ACTIVE || !PIX_STREAM_ACTIVE) // PIX_CLK_EN 使能锥 // L411: if(R_BKDU_SYNC2) // 消隐注入 mux 2. 不动清单：LC_REG_MAPPING 同域消费者、已有 BKDU_SYNC 的两处、其余域当前 MET 的 raw 消费者——只动违例起点到 LONG_ENCODING_OUTPUT 的两条消费链。 #### 5.4.4 风险与必查项 1. 清零沿竞速（对抗评审必查）：BKDU=0（首视频行 CTRL_L）经寄存器写路径 vs 首行数据经解码管道（K1 对齐 + 桶形 + 解码）到 OUTPUT 的延迟对比——预期数据管道远长，2 拍同步后的清除仍早于首行数据到达，无伪影；若不成立则首行头部 2 拍 VBK 伪影，方案需回炉； 2. PIX_CLK_EN 使能锥连带（L345 同步器进锥后时序重排）； 3. BKDU 生效晚 2 个 DCLK 拍（~7.6ns）——V-blanking 整窗合法，功能无感； 4. 对 designer 确认项：消隐边界移 2 像素是否有面板 spec 要求。 #### 5.4.5 验证流程 iverilog（HDL_define.v 同编）→ rtl-code-review 对抗评审（门禁 critical==0 && high≤1，必含重定时消费者审计 + 清零沿竞速专项）→ rtl-signal-trace 信号链路 → 长编码变更记 longcode_ver/CHANGELOG.md（非 Register Change，寄存器映射无变）。 #### 5.4.6 服务器决策点 - 本改动 = RTL 功能变更，生效需服务器重跑 DC+PT（非约束回传可及）； - 传 = C 簇 27 条清零 + 首行 DV 波形核验（首行前 2 拍无 VBK 伪影）； - 不传 = 27 条保留在账（§5.3 剩余真违例构成不变）； - 回滚 = git revert 单文件，无约束/网表连带。 #### 5.4.7 版本纪律 固定文件名 + 版本头注释（// LONG_ENCODING_OUTPUT v1010v1 bkdu_sync）；HDL/ 与长编码归档目录双轨记录（CHANGES.md 两线并行）。"
   }
  ]
 },
 {
  "page": "ch15-memory-jogger.html",
  "pageTitle": "十五、记忆唤醒 · G13 修复与探针全档（指引）",
  "sections": [
   {
    "id": "1-G13-打一拍修复全档SHORT--LONG-两分支终态",
    "level": 2,
    "title": "1. G13 打一拍修复全档（SHORT + LONG 两分支终态）",
    "text": ""
   },
   {
    "id": "11-SHORTSHORT_ENCODING_ALIGNv--SHORT_ENCODING_DECODEv",
    "level": 3,
    "title": "1.1 SHORT（SHORT_ENCODING_ALIGN.v + SHORT_ENCODING_DECODE.v）",
    "text": "- 主体（df3e7d32）：三件套打一拍——新增 DATA_ALIGN_PRE_D / DATA_POINT_D / I_INDATA_D3 三个 20bit FF（异步复位 0）；桶形 case 19 支路+default 数据参考 D1/D2→D2/D3；16 个 K 码比较器改吃 DATA_ALIGN_PRE_D；KCODE_REG 与装载值切 DATA_POINT_D（F-1）；DATA_ALIGN RHS 切 DATA_ALIGN_PRE_D（F-2）。 - v2 修正（4a4cd776）：DECODE KEY_SHIFT_JUDGE 同拍交叉比较（LAT+1 vs FIND+2 相对相位变 1 拍）→ 新增 DATA_POINT_LAT_D 复原判决相位。 - v3 修正（16e653e3）：S-2b 曾把掩蔽比较器整体挪到 PRE_D → 反重触发掩蔽接受集改变，K 码锁失败 → 比较器组拆分：掩蔽吃组合 PRE（lag-1）、K*_FIND 吃 PRE_D（+2 域）。 - 效果：ICG 使能环（worst −1.31）在 PRE_D 处切断两段各 ≤13 级；服务器批量 60 连跑 59/60（基线 t_H3840 转绿）。"
   },
   {
    "id": "12-LONGLONG_ENCODING_ALIGNvv41--v42-终态",
    "level": 3,
    "title": "1.2 LONG（LONG_ENCODING_ALIGN.v，v4.1 → v4.2 终态）",
    "text": "- v4.1（451211a0）uniform+1：+80bit FF、两级桶形数据参考重排、掩码-窗口互锁恢复、回波守卫 L-11；420b 基线 52/52 + 放量 382 case 369/382（96.6%），其后服务器波形暴露深藏装载拍回归（K1/K4_FIND 恒 0——装载 select 晚 1 拍，触发装载的 K 码 word1 滑出 barrel 参考窗，CODE1/CODE2 配对断裂；52/52 批次通过 ≠ 无潜伏回归）；FAIL 聚类（H3456×CH_SEL4×420b 10 条）定责中。 - v4.2 终态（3d51348b）：LAT_EFF 装载拍组合旁路修复 v4.1 装载拍回归 + 撤除 live 没有的 L-11 守卫（0 新 FF）；三实例差分 TB（old/v4.1/v4.2 同激励）与 live 严格 +1 全 0 差异；对抗评审 PASS（critical=0）；遗留一条 HIGH 待后端 STA 覆盖新锥；重跑基线 + 下次 DC run 的 56 条清零验收按 v4.2 重签。"
   },
   {
    "id": "13-验证链",
    "level": 3,
    "title": "1.3 验证链",
    "text": "Qwen×6 + GLM×3 九路独立实施收敛（差异纯表面）+ 6 路对抗评审 + K3 六维终审 + iverilog 受控 + 服务器批量回归。commit 链：df3e7d32 → 4a4cd776（v2）→ 16e653e3（v3）→ LONG 92fc5793/v4.1 451211a0 → v4.2 3d51348b（终态）。 ---"
   },
   {
    "id": "2-组-4-深锥探针实验全档0930旧网表增量精修",
    "level": 2,
    "title": "2. 组 4 深锥探针实验全档（0930，旧网表增量精修）",
    "text": ""
   },
   {
    "id": "21-目的与方法",
    "level": 3,
    "title": "2.1 目的与方法",
    "text": "- 目的：验证组 4 深锥（o_keep→BIT_COUNT −0.60，19 级 X1）能否靠增量综合 upsize 收敛——决定 Tier-2 提权 / RTL 流水的取舍。 - 方法：bsub -Ip csh → source /eda/env/syn1709.cshrc → dc_shell-t 交互（node043）→ read_ddc 0922 旧网表（纯基线，不改任何约束）→ 定点 before 报告 → compile_ultra -incremental -scan → after 定点报告。"
   },
   {
    "id": "22-逐路径-before--after每族-10-条",
    "level": 3,
    "title": "2.2 逐路径 before → after（每族 10 条）",
    "text": "| 家族 | before | after | 收敛 | |---|---|---|---| | G13 组3 D1 | −1.19 ~ −1.31 | −0.20 ~ −0.22 | 83% | | G13 组2 LAT | −1.27 ~ −1.31 | −0.22 ×10 | 83% | | 组4 o_keep | −0.57 ~ −0.60 | −0.18 ~ −0.19 | 65~70% |"
   },
   {
    "id": "23-判读与残余归属",
    "level": 3,
    "title": "2.3 判读与残余归属",
    "text": "⚠ 0930 16:40 重大修正：探针会话漏 source dont_use_all.tcl（流程禁用 SFF/X05 单元族）——after 网表含 SFF 277 + X05 ~600 个生产禁用单元，上述 65~83% 收敛为\"放宽单元规则下的上界\"；生产合法改善只剩 X1→X2/X4 upsize 部分（量级未知）。正式判定只能出自 dont_use 全程生效的正式 DC run。 - upsize 药效实锤（65~83% 收敛，30 条路径分布整齐无离群），但均未转绿——残余 −0.18 / −0.22 需 X4 级处理。 - 残余归属：G13 组2/3 残余 → 新网表打一拍结构性切锥后预期直接消失；组 4 残余 −0.18 → 已定案 X4 兜底。 - 诚实修正：\"深锥 upsize 治不了\"原判偏保守——upsize 实际买回 83%；但 OCV/多角/真实寄生会侵蚀理想线负载下的收敛，X4 兜底仍必要。 - 证据：script/site_audit_0930/probe_rpts/（before/after 六份 + command.log，commit 737afb52）。 ---"
   },
   {
    "id": "3-两层回归根因档案SHORT-打一拍引入已修复",
    "level": 2,
    "title": "3. 两层回归根因档案（SHORT 打一拍引入、已修复）",
    "text": ""
   },
   {
    "id": "31-层-1v2-修复DECODE-钥判决同拍交叉比较",
    "level": 3,
    "title": "3.1 层 1（v2 修复）：DECODE 钥判决同拍交叉比较",
    "text": "KEY_SHIFT_JUDGE 把 f(DATA_POINT_LAT) 与 K*_FIND 放同一表达式同拍比较——打一拍后 LAT +1 / FIND +2，相对相位变 1 拍 → 钥旋转判决翻转 → 配置包解扰错钥 → R_REG30_F 被写错。修复：DECODE 内 DATA_POINT_LAT_D 复原判决相位（4a4cd776）。"
   },
   {
    "id": "32-层-2v3-修复反重触发掩蔽-lag-几何",
    "level": 3,
    "title": "3.2 层 2（v3 修复）：反重触发掩蔽 lag 几何",
    "text": "S-2b 把 16 个比较器全挪到 PRE_D——K*_FIND 寄存器需要 +2 域没错，但 KCODE_REG 的反重触发掩蔽项必须保持原 lag-1 几何。掩蔽接受集改变 → 一次性训练流（K4→CTRL_F→IDLE→K1→CTRL_L→K3）首个装载落错 junction → K 码永不检出 → DCLK_CONFIG 不开全链死。修复：比较器组拆分——掩蔽吃组合 PRE（lag-1）、K*_FIND 吃 PRE_D（16e653e3）。"
   },
   {
    "id": "33-方法论重定时三查--对拍第四关",
    "level": 3,
    "title": "3.3 方法论（重定时三查 + 对拍第四关）",
    "text": "① 同拍交叉比较类消费者（判决器/掩蔽把两个延迟域信号放同一表达式）；② 反重触发掩蔽类（窗口 lag 是校准行为参数，不得随实现移动）；③ 装载值窗==首作用窗级联配平；④ 新旧 RTL 同激励对拍仿真——静态\"相对几何保持\"推演不可信，必须对拍背书。 ---"
   },
   {
    "id": "4-输出域口径--验收检查点",
    "level": 2,
    "title": "4. 输出域口径 + 验收检查点",
    "text": "口径：find 域（K*_FIND/BK_ST/KCODE_TOG/K1_FIND_LATCH）+2 拍、DATA_ALIGN +2 拍（同拍配对）、DATA_POINT_LAT +1 拍；BK_ST/KCODE_TOG/K1_FIND_LATCH 随 find 域 +2。 下次 DC run 验收： 1. G13 组2/组3 56 条：转绿（打一拍切锥 + upsize） 2. 组 4 o_keep 残余：X4 upsize 后转绿 3. BKDU 24 条：单拍可见（修复=RTL 两级同步器，尚未实施） 4. SEL-004：无新增；其余 67 条全消（65 组覆盖 + 2 DPLC 对） 5. 通过后：G13 TEMPORARY mc 标记正式退役 证据归档：script/site_audit_0930/probe_rpts/（before/after 六份 + command.log）、script/_syn_0930v0/（服务器包解压，gitignored）。 --- 本章为记忆唤醒指引——一句话结论在各章，完整判据在这里。"
   }
  ]
 },
 {
  "page": "ch16-dc1004-review.html",
  "pageTitle": "十六、1004 DC 复核 · 四模型交叉全量分析（rep_dir_1003）",
  "sections": [
   {
    "id": "1-总-headline",
    "level": 2,
    "title": "1. 总 headline",
    "text": "setup 违例 452 → 11 条（−97.6%），worst −1.45 → −0.01；负 slack 组 5→1（仅 RX_CLK_DATA）；G13 原 56 条确认根修消失；面积 294907→314707（+6.7%）、时序单元 +333（v4.2 打拍 + 工艺/约束变化的合并代价，待拆分）。 | 维度 | 基线 0922（rep_dir_0922_1456） | 1004V0（rep_dir_1003） | |---|---|---| | setup 违例路径（max.rpt） | 452 | 11 | | worst slack / 最差组 | −1.45（RX_CLK 组，R_REG47_F HIZ） | −0.01（RX_CLK_DATA 组） | | 负 slack 路径组 | 5 组 | 1 组 | | all_violators：setup 端点 / hold / DRC | 455（含 rounding；纯 VIOLATED 452）/ 30 / —（各节口径不同不并列） | 25（含 14 条 0.00-rounding；纯 VIOLATED 452→11）/ 21 / DRC 各节口径不同不并列（all_violators 节 802→755） | | 面积 / 顺序单元 | 294,907 / 2668 | 314,707（+6.7%）/ 3001（+333，dc.log 口径；网表 FF 口径 2526→2839 +313） | | run 代际 | 2026-09-22，ymzhu HDL 树（80 文件） | 2026-10-02 23:17，jjlu HDL 树（81 文件），约束=0930 终版（ymzhu 2026-09-30 17:25 签名） |"
   },
   {
    "id": "2-1b-三代演进图表终版2026-10-04-收录",
    "level": 2,
    "title": "2. 1b. 三代演进图表（终版，2026-10-04 收录）",
    "text": "图注（面积表）：三代演进面积对比表——结构列含 FF / 组合逻辑 / 端口（ports）及各代定位；脚注为面积 +6.7% 归因（v4.2 打拍 / BOE 域迁移 / 新模块 / weight-3 upsizing X1→X16）+ 聂老师推荐语。 图注（总览表）：三代演进总览——每代一行：时间 / 面积 / 时序（worst slack、违例数）/ 主要变化。"
   },
   {
    "id": "3-2-六判据表三路共识",
    "level": 2,
    "title": "3. 2. 六判据表（三路共识）",
    "text": "| # | 判据 | 共论 | 证据要点 | |---|---|---|---| | 1 | G13 56 清零 | ✅ 达成（56 = 15 DATA_POINT_LAT + 41 DATA_POINT_LAT_D1 全部归零；两 run waiver 均 OFF、单拍口径真实）；遗留 11 条 −0.01 微违例（非 G13 原家族）：9× DATA_ALIGN_PRE_D 自环（v4.2 新锥，DC 实测仅差 0.01）+ SHORT DATA_POINT_LAT_D1_reg_13_→_TMP CG latch + STB_DLY_reg_15_→HSR_W_cnt CG latch（40_F 修复后打地鼠） | 口径统一：原 G13 家族=0，残留另列 | | 2 | BKDU 24 单拍可见 | ⚠️ 口径失效（非回归）：原 24 条（R_REG03_L_reg_2_→LONG_ENCODING_OUTPUT/PIX_DATA_reg_0..23）现 +1.18 全 MET（DCLK_DATA_MUX_LONG 组）；RX_CLK 组的 +0.02×11 系时钟域重构后新生贴线路径（R_REG03_L_reg_2_→PIX_DATA_ASYNC_reg_*，扩展集 worst）——此前\"组内 worst +0.02、另有 +1.18\"的归属写反；RTL 两级 BKDU_SYNC 仍未实施（网表 R_BKDU fanout14 直通 PIX_DATA mux，LC_REG_MAPPING.v 仍单级版）——真 CDC open，保留待办 | 三路一致；SDC 核实 R_REG03_L 仅 G3/LD_F/POLn 3 对同步器窄 mc、无像素通路 mc | | 3 | cpuwr 67 全消 + DPLC 2 | ✅ 组覆盖 65 全 0（40_F 23 / 47_F 13 / 33_F 12 / 56_F 11 / 57_F 6）；DPLC_MODE 原 2 条（−0.38/−0.37→C2282/C2276）在 1003 已消失；后继组 DPLC_CLK_LONG 现 worst +1.01（en_1st/2nd→ICG）；\"+4.12\" 系 default 组另一条（R_REG06_F_reg_7_→DPLC_Group，基线 +4.40）——非同路径映射；bit 精确窄 mc（-from R_REG06_F_reg_2_ / -to DPLC_CLK_*）在位 | 三路一致 | | 4 | SEL-004 无新增 | ✅ DC 侧 0 条实际告警（1003 仅注释文本 1 次；基线亦 0；历史 23 条属 PT read_cons.log 口径）；PT 终判已关闭——包内实有 10 份 read_cons.log：9 corner 各 23 条 SEL-004 = 历史口径无新增家族；wc_cbest_125 = 55（多出 32 条全部为 UTC_FRM_CNT /D1/D2 已知遗留） | 三路一致 | | 5 | 总量 / worst / v4.2 新锥 | ✅ 452→11；新 group_path 共 3 条 -weight 3（RX2DCLK_PIX(+0.01) / PIX2SD_GATE(+1.01) / RX_CLK_DATA）生效（QoR 出现新组实证）；v4.2 新锥（DATA_ALIGN_PRE_D 352 处 / I_INDATA_D3 120 处）进报告且扛住 | 三路一致 | | 6 | 全量扫描 | ⚠️ 有发现（见 §7） | — |"
   },
   {
    "id": "4-3-残留-11-条定性全部-001-量级",
    "level": 2,
    "title": "4. 3. 残留 11 条定性（全部 −0.01 量级）",
    "text": "| # | 路径 | 起点 → 终点 | 条数 | Worst Slack | 判读 | |---|---|---|---|---|---| | N1 | LONG_ENCODING_ALIGN DATA_ALIGN_PRE_D 自环族 | DATA_ALIGN_PRE_D_reg_3_ → DATA_ALIGN_PRE_D_reg_{2,3,5,6,10,12,13,14,16} | 9 | −0.01（9 条逐条一致，无离散） | v4.2 打拍新锥（评审 H1 预言的同周期锥），DC 实测仅差 0.01——下轮 upsize 顺手清/复核 | | N2 | SHORT_ENCODING_ALIGN | DATA_POINT_LAT_D1_reg_13_ → SNPS_CG_CELL_DCLK_DATA_POINT_LAT_TMP_reg_0/latch(E) | 1 | −0.01（同端点族 3 条：−0.01 / +2.18 / +3.49） | G13 家族新锥残留（v4.2 新寄存器 → 门控单元），非原 56 条家族 | | N3 | CHPI_SD_CTRL | STB_DLY_reg_15_ → SNPS_CG_CELL_DCLK_HSR_W_cnt_reg_0/latch(E) | 1 | −0.01（同端点族 4 条：−0.01 / 0.00 / +2.35 / +2.40，其中 0.00 即舍入端点之一） | R_REG40_F→HSR_W_cnt（基线 −0.94/−0.98）修复后浮出的打地鼠条目 | > Slack 明细来源：rep_dir_1003/HK1V11_digital_top_max.rpt 逐 Endpoint→slack 配对抽取（1004 复核追加）；11 条 violation 全部精确 = −0.01，无更差值。 另：all_violators 中 14 条端点真值 slack ∈ (−0.005, 0) 被 2 位小数舍入为 0.00 (VIOLATED: increase significant digits)——\"绝对零 margin\"端点，与贴线组合并为下轮收敛目标。"
   },
   {
    "id": "5-3b-优化措施效果对照452-条逐家族归因实测闭合",
    "level": 2,
    "title": "5. 3b. 优化措施效果对照（452 条逐家族归因，实测闭合）",
    "text": "> 对账基线：0922 _max.rpt VIOLATED 全量 452 条 → 1003 同报告 11 条（§4 残留）。逐起点族 × Path Group 归类后逐项对账，452 = 56 + 204 + 23 + 2 + 26 + 24 + 117，闭合无缺口（Python 单遍流式全量解析，非抽样）。"
   },
   {
    "id": "51-3b1-总加法表452-条的归宿",
    "level": 3,
    "title": "5.1 3b.1 总加法表（452 条的归宿）",
    "text": "| 措施 | 归属违例族 | 条数 | 1003 实测归宿 | |------|-----------|-----:|---------------| | RTL 打拍 LONG v4.2 / SHORT v3 | DATA_POINT_LAT 15 + _D1 41（RX_CLK） | 56 | 全 MET：LAT worst −1.31 → +2.10、D1 −1.31 → 0.00（42 条 MET 全部贴 0 显示，含 41 条 D1 + 1 条 LAT 新 ICG 检查） | | cpuwr_reg_grp 宽 mc（寄存器族） | R_REG40_F 23 + 47_F 13 + 33_F 12 + 56_F 11 + 57_F 6（RX_CLK） | 65 | 违例 0；起点被 mc 挤出报告集；SDC mc 命令 32→26 合并扩容（R_REGxx_F 全入统一名单） | | cpuwr_reg_grp 宽 mc（WCLK1 配置写） | CONFIG_DATA_*（WCLK1_A_DCLK_SHORT） | 139 | 违例 0；1003 上报 774 条全 MET，worst −0.11 → +0.97 | | 窄 mc：AABB·VPS | PIX_DATA_reg_*（DCLK_DATA_MUX_SHORT） | 23 | 违例 0；96 条全 MET，组 worst −0.43 → +1.53 | | DPLC_MODE bit 精确 mc | R_REG06_F_reg_2_ → C2276/C2282（DPLC_CLK_LONG） | 2 | 违例 0（原 2 条已消失）；后继组 worst −0.38 → +1.01；\"+4.12\" 系 default 组另一条（基线 +4.40）——非同路径映射；1003 SDC 新增 -from R_REG06_F* 实证 | | BOE 域迁移 RX_CLK→OSC_CLK | boe_bcc_prescale 20 + _cnt 6（RX_CLK） | 26 | 违例 0；全部落 OSC_CLK 组，worst −1.14 → +9.93 / −0.53 → +12.37，与预期逐位吻合 | | R_REG03_L（BKDU，无 mc 物理收敛） | R_REG03_L 24（RX_CLK，终点 LONG_ENCODING_OUTPUT/PIX_DATA） | 24 | 违例 0；77 条全 MET，worst −0.16 → +0.02 | | （清单未覆盖）LONG_ENCODING 数据通路 | rx_bit_cnt 46 + o_keep 60 + misc 11（DECODE/DESCRAMBLE 等） | 117 | 违例 0，全部物理 MET（worst +0.00~+0.02）；系打拍 uniform+1 + group_path 加权的综合作用，非清单单项独立闭环 | | 合计 | | 452 | 闭合无缺口 ✅ | > 注：优化清单曾把 R_REG47_F 13 同时计入\"宽 mc\"与\"窄 mc\"两项（Σ=465 ≠ 452，多出的 13 即重复项）；UTC 29 经定位为 33/56/57_F 子集视图，本表按 65 一次计。"
   },
   {
    "id": "52-3b2-group_path-三组实测-weight-3",
    "level": 3,
    "title": "5.2 3b.2 group_path 三组实测（-weight 3）",
    "text": "| 组 | 0922 等价集合 worst | 1003 worst | n | 判读 | |---|---|---|---:|---| | RX_CLK_DATA（RX→RX） | −1.14（n=1343 子集） | −0.01（残留 ICG，§4） | 1512 | 承载全部残留 | | RX2DCLK_PIX | −0.43 | +0.01 | 62 | 转正 | | PIX2SD_GATE | −0.36 | +1.01 | 30 | 转正 | 三组全部转正；但 group_path 贡献与打拍（v4.2 改变 DECODE/DESCRAMBLE 锥）不可剥离，无法从 rpt 单独归因。另：false_path 第 5 条 MONBLOCK pin 引用 35 → 116（体长 2594→8951 字符），其余 4 条逐字节相同。"
   },
   {
    "id": "53-3b3-hold-侧记30--21",
    "level": 3,
    "title": "5.3 3b.3 hold 侧记（30 → 21）",
    "text": "直接 grep 两 run QoR No. of Hold Violations 全部行：0922 = 2+20+4+4 = 30，1003 = 20+1 = 21。消除明细：RX_CLK 20 条随 group_path 改名迁移至 RX_CLK_DATA 组（未消失，仍 20）；真消除 10 条 = DPLC_CLK 2 + SD_CLK_INV 系 4+4（受益于打拍锥变短 + BOE 迁移余量）；新增 I2C hold 1 → 净 21。（口径以直接 grep 两 run QoR 行为准。） > 完整对账报告与可复现脚本（parse_max.py / analyze1~5.py / mc_sig2.py 等）见 script/dc_1004_review/OPT_EFFECTIVENESS_1004.md。"
   },
   {
    "id": "6-4-BKDU-口径判据-2-需-ymzhu-裁决的实质",
    "level": 2,
    "title": "6. 4. BKDU 口径（判据 2 需 ymzhu 裁决的实质）",
    "text": "1. 排除侧完好（回归检查点通过）：1003 SDC 中 R_REG03_L 仅 3 对同步器窄 mc（G3→BKDU_SYNC/CSYNC/R_PWR*_COP、LD_F_SYNC、POL1-4_SYNC），无任何 -to RX_CLK/PIX_DATA/DCLK_DATA 的 BKDU mc；抽样路径块 launch 0.00→capture 3.05 单周期、slack (MET) +1.18，确证单拍受检。 2. 字面检查点失效（非回归）：原 24 条（R_REG03_L_reg_2_→LONG_ENCODING_OUTPUT/PIX_DATA_reg_0..23）现 +1.18 全 MET（DCLK_DATA_MUX_LONG 组）——时钟域重构 + v4.2 综合结果使路径自然收敛，\"仍违例可见\"不再成立；此前\"组内 worst +0.02、另有 +1.18\"的归属写反——+0.02 是 RX_CLK 组时钟域重构后新生贴线路径（R_REG03_L_reg_2_→PIX_DATA_ASYNC_reg_*，扩展集 worst ×11），非原 24 条。 3. 真 CDC 未修：RTL 两级 BKDU_SYNC 仍未实施（网表 R_BKDU fanout14 直通 SHORT/LONG_ENCODING_OUTPUT 的 PIX_DATA mux；LC_REG_MAPPING.v 仍单级版）；STA 转绿 ≠ 跨域安全，0924 定案（RTL 两级同步器，非 waiver）继续保留待办，+0.02 贴线在 PT/APR 多角下极易翻回。 建议口径：判据 2 改记为\"排除侧 PASS + 24 条单拍受检全 MET（+1.18）+ RTL 两级同步器保留待办（RX_CLK 组新生 +0.02 贴线）\"。 > 精化口径详见 ch17 §2#5（原 24 条 +1.18 / 新生 +0.02×11 双集合）。"
   },
   {
    "id": "7-5-全量扫描新发现",
    "level": 2,
    "title": "7. 5. 全量扫描新发现",
    "text": "1. BOE_AUTO_EQ_BCC_CTRL 整模块时钟域迁移 RX_CLK→OSC_CLK（OSC_CLK 域 FF 68→323，dc.log 口径；boe_bcc 26 条违例 → +9.93 / +12.37 大裕量，已验证）——非本会话 RTL 变更，待 designer 确认意图。 2. 1003 编译树 = jjlu HDL 树（81 文件 vs 基线 ymzhu 树 80），约束读取走 jjlu ip_cons 路径，但内容带 ymzhu 2026-09-30 17:25 0930 终版签名（G6 group_path RX2DCLK_PIX 在 QoR 生效实证）——结果无代际错误，权威源流程需明确。 3. 🔴 本地 1V11 仓库代际缺口：服务器编译清单 81 文件 vs 本地 80——本地 HDL 缺 LENB_CTRL.v，DTCTL.v / LC_REG_MAPPING.v 为旧版（而 LONG/SHORT_ENCODING_ALIGN、BUFFER_I 已是 v4.2 代）——部分同步状态，回传合并需按服务器清单对齐。 4. SDC mc_setup 16→13 对已定案非丢失：删 4 对窄 mc + 增 1 对 DPLC = 净 −3（16→13）；cpuwr 组 mc -from 311→383 cells（唯一寄存器基名 44→53，扣 5 个 *_WR 伪 bank 后 39→48；新增 bank = 00_L + 33/34/40/41/46/47/56/57_F 共 9 个——01_L/02_L 0922 已在宽组，其窄对属收编删除）；SMT_CS FLAG 对保留；G13 waiver 两 run 均 OFF；false_path 计数 5=5 但非全等（第 5 条 MONBLOCK -through 清单扩充约 100 pin：DATA_POINT_LAT[19:0]/UTC_FRM_CNT 等）/ max_delay 120 / clock_groups 44 / create_clock 3 / input_delay 40 全等。 5. 贴线组（下轮收敛目标）：RX_CLK +0.02 / RX2DCLK_PIX +0.01 / WCLK1_A_DCLK_SHORT +0.01 / DCLK_DATA_MUX_LONG 0.00 / default 0.00；另 14 条 0.00-rounding 端点。 6. v4.2 新增 FF 区域：BUFFER_I INDATA_SYNC_D3（新三级同步器组）、ANCTL 新计数器 IDLE_CNT / PWRC_TIME_CNT / TRIGGER_CNT（+71）、DTCTL en_1st/2nd_even/odd、LONG/SHORT_ENCODING 大规模时钟域重排。 7. 规模：FF 2526→2839（+313，网表口径）、端口 6105→6772（+667，意图待确认）。"
   },
   {
    "id": "8-6-待-ymzhu-裁决",
    "level": 2,
    "title": "8. 6. 待 ymzhu 裁决",
    "text": "1. BOE 时钟域迁移（RX_CLK→OSC_CLK）意图确认。 2. BKDU 判据口径改为\"排除侧 PASS + RTL 两级同步器保留待办\"（§6）。 3. 仓库策略：本轮只提交分析产物（0922 存档一份、1004 一份，互不覆盖）；服务器新 RTL（LENB_CTRL.v / DTCTL.v / LC_REG_MAPPING.v）不同步，缺口登记遗留待决策。"
   },
   {
    "id": "9-7-方法论沉淀",
    "level": 2,
    "title": "9. 7. 方法论沉淀",
    "text": "- 四模型交叉分工：3×GLM 独立全量分析（同一任务书：6 判据 + 全量扫描）→ 队长逐判据比对 → 分歧仲裁 → 共识呈 ymzhu 确认后收尾分发。 - 可复用的分析套路（承接 ch11 心法）：① 两 run max.rpt 全量路径块逐块解析（Startpoint/Endpoint/Path Group/slack 四元组 + 起点族分类），不抽样；② SDC unwrap 续行后逐条 setdiff，mc 对数变化必须落到\"哪 3 对、为什么\"；③ dc.log 嵌入的 ip_cons tcl 全文 echo 是约束代际签名的最可靠证据（路径会骗人、签名不会）；④ DFF 域计数 diff（per-clock）是发现\"整模块时钟域迁移\"这类结构性变化的最快手段。 - 验证链：分析基目录 script/pack_1004v0_extract/（源包 387MB/9285 项）；成员报告 glm53 / glm53flash 任务 output，glm53flashx 全文 script/_dc1004_rep1003_analysis_glm53flashx.md。 ---"
   },
   {
    "id": "10-8-复核修订注",
    "level": 2,
    "title": "10. 8. 复核修订注",
    "text": "本页数字经多模型独立复核 + 仲裁后按最终裁定书写（明细归档：script/dc_1004_review/REVIEW_ARBITRATION.md / REVIEW_K3_1004.md）。 --- 本文档由 agent-teams 团队 g13-dc1004-review 四模型交叉分析共识整理而成（2026-10-04），全部数字为两 run 报告全量解析实测值；上承 ch11 违例归因实战 与 ch14 违例分组处置，G13 全档见 ch15《记忆唤醒》。"
   }
  ]
 },
 {
  "page": "ch17-rtl-1006-sync.html",
  "pageTitle": "十七、RTL 1006 整树同步 · 版本对比与符合性终判",
  "sections": [
   {
    "id": "1-A-RTL-逐模块修改表36-项34-同名-diff--2-新增文件",
    "level": 2,
    "title": "1. A. RTL 逐模块修改表（36 项：34 同名 diff + 2 新增文件）",
    "text": "| # | 模块（文件） | 修改内容 | 修改方 | 预期行为 | 实际结果（1003 rpt 实测） | |---|---|---|---|---|---| | 1 | LONG_ENCODING_ALIGN.v | v4.2 打拍：+80bit FF（L-1/L-2/L-3 D3 only）、LAT_EFF 装载拍旁路（撤 v4.1 L-11 守卫）、BK_ST 端口化 | 我方 G13（服务器在 v4.2 基础上追加 BK_ST 端口化） | 消除 G13 56 条（DATA_POINT_LAT 15 + D1 41） | 56→0；LAT 族 worst −1.31→+2.10；D1 族→0.00（42 条 MET 全贴 0）；残留 9 条 −0.01 自环（DATA_ALIGN_PRE_D 新锥，max.rpt L3187-3971） | | 2 | SHORT_ENCODING_ALIGN.v | v3：比较器组拆分（掩蔽吃 PRE、K*_FIND 吃 PRE_D）+ BK_ST wire→output | 我方 G13（服务器在 v3 基础上追加 BK_ST 端口化） | SHORT 分支 15 条清零 | 族内清零（D1_reg_13_→TMP CG latch −0.01 残留 1 条，max.rpt L3889） | | 3 | SHORT_ENCODING_DECODE.v | DECODE 钥判决同拍交叉比较（新增 DATA_POINT_LAT_D 复原相位） | 我方 G13 | 反重触发掩蔽比较器 lag-1 几何 | 59/60 回归 PASS（基线转绿）；网表 DATA_POINT_LAT_D 实存（rpt 全树检索实证） | | 4 | LONG_ENCODING_OUTPUT.v | 像素输出异步重构：DCLK 域内先打 _ASYNC（PIX_DATA_ASYNC/START_ASYNC）+ CONFIG_ 组端口化 + VBK_EN 双源 + 🔴 L47/L50 双声明 | 服务器演进 | BKDU 原 24 条终点消失（PIX_DATA_reg_* 改异步域）+ PIX_DATA_ASYNC 新域建立 | 原 24 条（R_REG03_L→LONG_ENCODING_OUTPUT/PIX_DATA）现 +1.18 全 MET（DCLK_DATA_MUX_LONG 组）；+0.02×11 为域重构新生（PIX_DATA_ASYNC 端点）——双集合勿混；PIX_DATA_ASYNC 字符串命中 455（rpt+max 合计），路径块实测 131 属 RX_CLK/RX2DCLK_PIX 组（max.rpt L1474 等） | | 5 | BOE_AUTO_EQ_BCC_CTRL.v | BOE 域迁移：.clk(OSC_CLK_AEQ)（本地为 OSC_CLK & AUTO_EQ_EN AND 门控）+ BCC_FF 输出端口化 | 服务器演进 | 26 条 RX_CLK 组大裕量收敛至 OSC 组 | 26 条全消除；prescale −1.14→+9.93；prescale_cnt −0.53→+12.37（OSC_CLK 组，max.rpt L107630） | | 6 | boe_rx_bcc_decoder.v | prescale 复位 0xff→0x1b（600MHz luoyang 值）+ 训练判据 10bit 全 1→低 5bit 掩码式（放宽） | 服务器（BCC 参数修订） | 波形行为变化 | BCC prescale/state 寄存器网表留痕（rpt 全树检索实证）；STA 无法直接验证→U3 | | 7 | boe_rx_switch_to_bus8.v | PULLBCC_LOW_TIME 提为常量 12'd2000（值同） | 服务器 | 无行为变化 | ⚠️ 无独立 rpt 端点（功能已编译验证） | | 8 | LENB_CTRL.v（新模块 98 行） | TBK 假训练码（DATA_ALIGN 特征 0000011111/1111100000）/ EOL（BIT_ALIGN_PT_DLY）/ UTC 错误锁存 三重 LENB_ENABLE 保护 | 服务器（新模块） | LENB 门控进 DTCTL；EOL 支路保护 | 1003 已编译（dc.log L1966 编译实录 + dc.log L4687 HDL-193）；LENB_ENABLE_0_reg 网表实存（dc.log L19465 / max.rpt L16450-16452）；ENABLE_1 恒 1 被 OPT-1206 常量消除（dc.log L12834） | | 9 | CHPI_SD_CTRL.v | EOL 检测链：LONG_END_EVENT 增 (SP & reg_eol & K4_FIND) 项 + DATA_END_TIM 增 reg_eol 分支 + 修复 A（CS_NE_SMT_CS 2X 死 mux）+ 修复 B（CS_SIG_SMT_CS_DLY 移位源自纠） | 服务器（EOL/长包尾修正） | SP 模式可用 EOL 事件截段 | reg_eol 网表 234 处实存（max.rpt）；LONG_END_EVENT 3 处（max.rpt）；DV 回归前不确认→U5 | | 10 | ANCTL.v | 新计数器：IDLE/TRIGGER/PWRC_TIME_CNT +71 FF；PWRC_TA/TB/TSEL→COP 相位装载；HSR 穿层 | 服务器（电源/时序） | 分阶段上电时序 | 1004 网表 OSC/RX 域 ANCTL +71 FF（rpt 全树检索实证）；对应域 MET | | 11 | DTCTL.v | en_1st/2nd_odd/even 由组合比较改 PIX_CLK 打一拍 reg + ICG 化 + PIX_CLK_DPLC/LENB_ENABLE/DRA_CS 输入 + DBR0-5/DBL0-5 输出 | 服务器（LENB 集成） | DPLC 域打拍消除 hold | DPLC_CLK_SHORT hold 2 条消除（hold 30→21（分组求和口径；Design 汇总行 26 为另一口径），真消除 10 条含 DPLC 2）；PIX_DATA_START_DLY 78 处（max.rpt） | | 12 | SMT_CS.v | R_CH_SEL 目标表整体移位：3'b000→960 项删除，改 001/010/011=960/726/720，000 落 default | 服务器（寄存器编码变更） | 旧配置 000 行为改变 | 行为变更需 DV 回归→U4；SMART_CS ≥4bit 字段解析一致性规约相关 | | 13 | CLKGEN.v | 六新 ICG 时钟：DCLK_SE/DCLK_LE/DCLK_AEQ/DCLK_DATA_AEQ/OSC_CLK_AEQ/DCLK_DATA_DPLC | 服务器（AEQ/EOL 时钟树） | 新派生时钟供 AEQ/EOL 域 | u_gate_ICG_OSC_CLK_AEQ 网表实存（dc.log L6307）；CG_CELL 派生钟未被 write_sdc 写出——约束覆盖挂账（下轮 DC 前补评） | | 14 | LC_CLK_RST_GEN.v | AUTO_EQ_PERIOD/EN + DCLK_SE/LE/AEQ 穿层 | 服务器 | 同上 | 与 CLKGEN 配套 | | 15 | RSTNGEN.v | AUTO_EQ_PERIOD/EN 输入 + AUTO_EQ_PHY_RSTN 复位输出 | 服务器 | AEQ 复位域 | 网表实存 | | 16 | LINK_LOGIC.v | 新信号穿层枢纽：DCLK_SE/LE/AEQ/DATA_AEQ/OSC_AEQ、EOL_DET、PWRC 族、SMT_CS、K4_FIND、LENB_ENABLE | 服务器 | 全部新信号在本层收发 | 8 处 AEQ 时钟 grep 确认（包内）；1003 编译路径确认 | | 17 | LINK_PANEL_CTRL.v | BOE 实例 .clk(OSC_CLK_AEQ) + LENB_CTRL 实例化（L247） + AUTO_EQ_TRAINIG_JUDGE 时钟改 DCLK | 服务器（BOE 收尾+LENB 集成） | BOE 域迁移正式化 + LENB 门控 | BOE 26 条消除（见 #5）；LENB_CTRL 编译确认（dc.log L1966） | | 18 | LC_REG_MAPPING.v | PWRC 链重构（R_PWRCP/N_COP_reg casex→if-else）+ R_REG10_F_WR/PWRC_TIME/R_REG31_F_WR/SRER/SREF×4 穿层 + BKDU_SYNC 仍单级（L417 单 FF） | 混合（服务器穿层+我方 0924 未实施） | BKDU 真 CDC 修复 | BKDU 两级同步器未实施（包/本地一致单级）→U2；STA 转绿 ≠ 跨域安全 | | 19 | LC_CHPI_DECODE.v | DCLK→DCLK_SE/DCLK_LE（SHORT/LONG 分支各自门控时钟）+ VBK_EN/BK_ST 输出 + DATA_ALIGN 上移（供 LENB_CTRL） | 服务器 | 分支时钟独立 + LENB 数据源 | 1003 编译确认 | | 20 | LC_MONBLOCK.v | 计数器输入进 MONI_OUT 多路选择（DATA_POINT_LAT/ERROR_FRAME_CNT 等）+ 6'h02 监测项 {K4,0,0,K1}→{K4,K3,K2,…} | 服务器（观测链前移） | 监测寄存器内容变化 | MONBLOCK FF 8→24（网表 +16）；6'h02 语义变化→U14；false_path pin 35→116 | | 21 | CENTER1.v | DCLK_DATA_DPLC/PWRC_TA/TB/TIME/SMT_CS_H2L/L2H 穿层 | 服务器 | 贯通层 | 1003 编译确认 | | 22 | BUFFER_I.v | EOL_DET_buf 输出 + EOL_DET_I 输入门控 buffer（APR_CDM u_gate_APR_CDM_EOL_DET） | 服务器（EOL 链起始） | EOL 检测链入口 | EOL 链网表 234 处实存（见 #9） | | 23 | LINK_IO_CTRL.v | DATA_POINT_LAT[19:0]/LONG01_ERROR_FRAME_CNT/HEADER_ERROR_* 计数器输入（监测口前移） | 服务器 | 监测寄存器内容变化 | 与 LC_MONBLOCK 配套 | | 24 | LINK_CONFIG_CTRL.v | TRAINING_RESULT/SDID/AUTO_EQ_EN 穿层 + PWRC_TSEL/ACS_EN 等死寄存器激活 | 服务器（死位激活） | 死位批量激活 | 下轮 DC 新增 cfg→消费锥违例候选→U7 | | 25 | LINK_FAULT_CTRL.v | 接口贯通 | 服务器 | — | ⚠️ 无独立 rpt 端点（功能已编译验证） | | 26 | LONG_ENCODING.v / ERROR_CTRL / SHORT_ENCODING 族 | 端口化：DCLK_DATA/DCLK_CONFIG/RSTN/VBK_EN/BK_ST/DATA_ALIGN/UTC 计数器上移 | 服务器 | 端口对齐 | 1003 编译确认（81/81 basename 全中） | | 27 | SHORT_ENCODING_OUTPUT.v | VBK_EN 双源（与 LONG_OUTPUT 同构）：VBK_stream reg + DCLK_CONFIG/VBK_EN 上移 | 服务器 | blank 行像素值可切换来源 | 1003 已含（网表 .gv ×18；rpt ×30 / max ×63，max.rpt L1474 等） | | 28 | TOP\\HK1V11.v / HK1V11_digital_top.v | VU440_FPGA ifdef 重组 + ACS_O/DRA_CS_L0/L127 由绑 0 真实化 + EOL_DET_I 连通 | 服务器（顶层端口重构） | 顶层端口 +667（6105→6772） | 可解释（AEQ/DPLC/观测新端口规模吻合）→U11；建议 LEC 对拍 | | 29 | I2C_CLK_GEN.v | 本地 CG_CELLX4（ICG）vs 包 AND2X2 | 分叉（本地 0920 ICG 优化未上抛） | 功耗优化 vs 服务器一贯 AND | 1003 网表 L510/L512 = u_gate_AND_REG_LD(_TE)（AND 版）→服务器一贯 AND、本地 CG 0920 后未上抛→U8 待 ymzhu 拍板 | | 30 | LOGIC_CENTER.f | +1 行 LENB_CTRL.v | 服务器 | 编译清单对齐 | 1003 dc.log L1966 已编译 LENB_CTRL.v | | 31 | seperated_code\\LOGIC_CENTER.v | +94/−4：顶层整合/监测口前移（EOL_DET_I 入、ACS_O/DRA_CS 出、六新时钟穿层） | 服务器演进 | 结构整合 | 1003 编译通过、无新违例族 | | 32 | TOP\\LOGIC_CENTER.v（新增文件） | 实为 seperated 版逐字节冗余副本（U9，MD5 哈希一致）；filelist 仅引用 seperated 版，不入编译 | 服务器（冗余） | 无 | 建议服务器删除；本地已随整树替换带入（7dad5525） |"
   },
   {
    "id": "2-B-约束逐项修改表0922--1003",
    "level": 2,
    "title": "2. B. 约束逐项修改表（0922 → 1003）",
    "text": "| # | 约束改动 | 0922 状态 | 1003 状态 | 结果 | |---|---|---|---|---| | 1 | cpuwr_reg_grp 宽 mc 扩容（mc 命令 32→26 合并，cells 311→383） | RX 域寄存器族 65 条 + WCLK1 配置 139 条违例 | R_REGxx_F 全入统一宽 mc 名单 | 204 条全消；CONFIG_DATA 774 条全 MET worst +0.97；R_REG40/47/33/56/57_F 起点不再上报 | | 2 | DPLC_MODE bit 精确 mc 新增（-from R_REG06_F* setup 2/hold 1，→ 7 cell） | R_REG06_F_reg_2_→C2276/C2282 2 条 −0.38 | 新增 bit 级窄 mc | 2 条消失；后继组 DPLC_CLK_LONG worst +1.01（en_1st/2nd→ICG） | | 3 | group_path -weight 3 ×3（RX_CLK_DATA / RX2DCLK_PIX / PIX2SD_GATE） | 0922 SDC group_path 数 = 0 | 三组 weight 3 生效 | RX_CLK_DATA −1.14→−0.01（残留 ICG）；RX2DCLK_PIX −0.43→+0.01；PIX2SD_GATE −0.36→+1.01 | | 4 | MONBLOCK false_path pin 35→116（体长 2594→8951 字符，+81 pin） | 35 pin | 116 pin | 预防性（监测位语义变化 U14）；前 4 条 false_path 逐字节相同 | | 5 | BKDU 不加 mc（RTL 同步器路线，R_REG03_L 从宽 mc 名单排除） | 24 条 −0.16 违例 | R_REG03_L 不在 mc 名单（SDC 实证） | 原 24 条（R_REG03_L_reg_2_→LONG_ENCODING_OUTPUT/PIX_DATA）现 +1.18 全 MET（DCLK_DATA_MUX_LONG 组，端点族在 1003 已变 SHORT 分支族——端点族桥接）；RX_CLK 组 +0.02×11 为域重构新生（PIX_DATA_ASYNC 端点，不同集合勿混）；RTL 两级同步器未实施→U2 CDC open | | 6 | AABB·VPS 窄 mc→组宽收窄 | PIX_DATA_reg_* 23 条 −0.43 | 组宽收窄（mc 2-setup） | 23 条全消；96 条全 MET 组 worst +1.53 | | 7 | WCLK1 配置域 mc | 139 条 −1.45 | 宽 mc 覆盖 | 139 条全消；774 条全 MET worst +0.97 | | 8 | 五项计数全等（cpuwr 383/DPLC 5 时钟/weight3×3/MONBLOCK 116/其余） | 与 1003 一致 | 与 0922 一致 | 约束代际无漂移（L518 标签差异外全同）；窄对净账：删 4 对窄 mc + 增 1 对 DPLC = 净 −3（16→13） | | 9 | SMT_CS FLAG 组 mc 修订（FLAG_1H_H2L→CS_SYNC mc 对保留，3→4 cell） | 3 cell | 4 cell（0928 纪律修订） | 组覆盖不变 |"
   },
   {
    "id": "3-C-总结论",
    "level": 2,
    "title": "3. C. 总结论",
    "text": ""
   },
   {
    "id": "31-45211-八项加法闭合",
    "level": 3,
    "title": "3.1 452→11 八项加法闭合",
    "text": "面积：Total cell area 294907→314707（+6.7%，+19800 um²）（.rpt L203/L445）；452 = 15（LAT）+41（D1）+29（UTC）+367（其余）直接枚举闭合，1003 终态 11 条新 −0.01 ICG（非旧残留）。逐措施八项明细表见 ch16 §5（全站唯一出处；本页 §1/§2 保留 BKDU/LENB 两项专述）。"
   },
   {
    "id": "32-符合性终判",
    "level": 3,
    "title": "3.2 符合性终判",
    "text": "✅ 四路一致：1006V0 包 RTL 就是 1003 DC run 实际使用的版本。 81/81 编译清单 + 541 基名零孤儿 + 97.1% 覆盖率 + 0922 负对照 4 项 ×0。"
   },
   {
    "id": "33-整树替换",
    "level": 3,
    "title": "3.3 整树替换",
    "text": "commit 7dad5525（38 文件），本地≡1003 编译版，452→11 时序结论直接继承。 ---"
   },
   {
    "id": "4-U1-U14-遗留清单",
    "level": 2,
    "title": "4. U1-U14 遗留清单",
    "text": "📋 U1-U14 遗留项（点击展开） | # | 严重度 | 发现 | 状态 | |---|---|---|---| | U1 | 🔴 | LONG_ENCODING_OUTPUT 双声明 PIX_DATA_ASYNC（L47/L50） | 删 L50 修（DC 容忍但规范不合规；工具实证：dc.log 1003 编译零诊断） | | U2 | 🔴 | BKDU 两级同步器双侧未实施 | 同步时叠加（走三关） | | U3 | 🟡 | BCC prescale 0x1b/5bit 判码 | 需 BOE DV 回归 | | U4 | 🟡 | SMT_CS R_CH_SEL 编码移位 | 需寄存器文档+DV | | U5 | 🟡 | CHPI_SD_CTRL LONG_END_EVENT 修订 | 需 DV 回归 | | U6 | 🟡 | LENB_ENABLE_1 恒 1（OPT-1206 已消化） | 服务器待完成 | | U7 | 🟡 | 死位批量激活→下轮 DC 新违例候选 | 下轮约束评审挂账 | | U8 | 🟡 | I2C CG vs AND 分叉 | 待 ymzhu 拍板 | | U9-U14 | 🟢 | 重复副本/em-dash/端口+667/I2C hold/swp/MONBLOCK 0x02 | 低优先 | --- 素材：script/pack_1006v0_rtl_extract/（MERGED/VERDICT/CONFORM×4）+ script/dc_1004_review/OPT_EFFECTIVENESS_1004.md"
   }
  ]
 },
 {
  "page": "ch18-skew.html",
  "pageTitle": "十八、Clock Skew 从原理到实战 · 小白自学教程",
  "sections": [
   {
    "id": "1-原理--零基础",
    "level": 2,
    "title": "1. 原理 · 零基础",
    "text": ""
   },
   {
    "id": "11-发令枪比喻为什么钟到每个人耳朵的时间不一样",
    "level": 3,
    "title": "1.1 发令枪比喻：为什么\"钟\"到每个人耳朵的时间不一样",
    "text": "想象田径场发令枪：枪响只有一个，但每个运动员听到枪声的时刻不同——离发令员近的先听到，远的晚听到（距离 = 延迟）。 数字芯片里： - 发令枪 = 时钟源（晶振进来的 SCL_I、RX_CLK，或它们的分频/门控分支）； - 运动员 = 几千个寄存器（DFF）的 CK 引脚； - 枪声传播 = 时钟树（CTS 综合的一堆 buffer/inverter 链）； - 每人听到枪声的时刻差 = clock skew。 寄存器靠 CK 边沿\"起跑\"（把 D 打进 Q）。两个寄存器 A→B 传数据时，A 的起跑时刻和 B 的起跑时刻如果不一致，数据传输的比赛就变了味——这就是 skew 影响时序的全部来源。"
   },
   {
    "id": "12-三个基础词launch--capture--insertion-delay",
    "level": 3,
    "title": "1.2 三个基础词：launch / capture / insertion delay",
    "text": "一条最简单的时序路径（寄存器到寄存器）： CLK ──树──> [FF_A 的 CK] FF_A.Q ──组合逻辑──> FF_B.D [FF_B 的 CK] <──树── CLK ↑launch clock ↑capture clock - launch 寄存器（FF_A）：数据出发的一端，CK 边沿把 D 打进 Q； - capture 寄存器（FF_B）：数据到达的一端，下一个 CK 边沿把 D 接住； - insertion delay（插入延迟/时钟延迟）：时钟从源点走到某个寄存器 CK 脚的总延迟，记 t_CK(FF)。树上每条分支的 insertion delay 都不一样。"
   },
   {
    "id": "13-skew-的定义式",
    "level": 3,
    "title": "1.3 skew 的定义式",
    "text": "skew = t(capture_CK) − t(launch_CK) 即 capture 端 insertion delay 减 launch 端 insertion delay。注意方向约定：capture 比 launch 晚到（skew > 0）记正。 - skew > 0（capture 晚起跑）：数据\"多跑了一会儿才被接\"——对 setup 友好，对 hold 危险； - skew < 0（capture 早起跑）：数据\"少跑一会儿就被接\"——对 setup 危险，对 hold 友好。"
   },
   {
    "id": "14-skew-怎么进-setuphold-账数字例子",
    "level": 3,
    "title": "1.4 skew 怎么进 setup/hold 账（数字例子）",
    "text": "两个记账公式（uncertainty 暂记 0）： setup slack = T_period + t_capture_CK − t_launch_CK − t_data_delay = T_period − t_data_delay + skew hold slack = t_launch_CK + t_data_delay − t_capture_CK = t_data_delay − skew 数字例子（本项目真实周期 T = 1.905ns，DCLK_DATA 族脉冲周期）： 设数据路径延迟 t_data_delay = 1.6ns： | 场景 | skew | setup 账 | hold 账 | |---|---|---|---| | 理想树 | 0 | 1.905 − 1.6 = +0.305 ✓ | 1.6 − 0 = +1.6 ✓ | | capture 晚 0.5ns | +0.5 | 1.905 − 1.6 + 0.5 = +0.805（setup 更宽松） | 1.6 − 0.5 = +1.1（hold 仍过，但被吃掉 0.5） | | capture 早 0.5ns | −0.5 | 1.905 − 1.6 − 0.5 = −0.195 ✗ setup 违例 | 1.6 + 0.5 = +2.1（hold 更宽松） | 规律一句话：skew 正负一个方向挪，setup 和 hold 一松一紧，永远反向。所以\"故意加正 skew 救 setup\"是在预支 hold 的余量——本项目 K1_FIND 路径 hold 被 −1.16ns 分支 skew 推穿就是这个机制的实战版（见 §4.3）。"
   },
   {
    "id": "15-intra-clock-vs-inter-clock",
    "level": 3,
    "title": "1.5 intra-clock vs inter-clock",
    "text": "| 口径 | 定义 | 谁负责 | |---|---|---| | intra-clock（local）skew | 同一时钟域内，最晚 CK 与最早 CK 之差 | CTS 的本职，目标是压小 | | inter-clock skew | 两条相关时钟（源钟 ↔ generated clock 分支，或两分支之间）的 insertion 差 | 不是 CTS 能救的——分支发散点物理位置决定，要用约束（mc/false_path/set_max_delay）消化 | HK1V11 的特点是 inter-clock 多：CLKGEN 里一堆 u_gate_MUX_* 输出点上定义的 generated clock（SD_CLK_INV / WCLK1_A_* / DCLK_CONFIG_MUX_*），分支间 4ns 级插入差不叫\"CTS 没做好\"，是设计结构使然。 再叠一层global/local/inter-clock 三口径：global（源到各叶的全局插入差，决定 IO 接口相位）、local（域内，CTS 验收指标）、inter-clock（分支间，约束工程视角）。看报表时先问自己\"这份文件是哪个口径\"（§3 清单表每行都标了）。"
   },
   {
    "id": "16-ICG-门控钟树上多了一截私人通道",
    "level": 3,
    "title": "1.6 ICG 门控钟：树上多了一截\"私人通道\"",
    "text": "ICG（integrated clock gating）单元插在时钟树分支上：CK 进、门控后的 gck 出，下游寄存器整块跑在 gck 后面。后果： - ICG 自身的延迟直接加进该分支的 insertion delay，拉开与其他分支的 skew； - 本项目 SHORT_ENCODING 整块逻辑就跑在 ICG 后的时钟上——它的 launch/capture 都在同一 gck 域内时问题不大，一旦跨\"ICG 域 ↔ 非 ICG 域\"传数据，skew 账里就多了一段别人没有的插入； - 审计要点：skew 报表里 ICG 前后分叉的域要单独看（clk.sum.rpt 的 per-clock latency 天然按 gck 分了组）。 ---"
   },
   {
    "id": "2-代码--本项目实战三层",
    "level": 2,
    "title": "2. 代码 · 本项目实战（三层）",
    "text": "skew 从\"物理现象\"变成\"报表上的数字\"，在本项目要过三层代码。每层的坑层不一样：约束层错=钟定义错；采集层错=报告空；解析层错=数字假。"
   },
   {
    "id": "21-约束层钟从哪来ip_cons",
    "level": 3,
    "title": "2.1 约束层：钟从哪来（ip_cons）",
    "text": "文件：SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl。 两个基本包装 + 一个户口本机制： # L98-99：根钟（create_clock 的包装） kv_clock OSC_CLK $OSC_CLKP $OSC_CLK_PIN kv_clock I2C_CLK $I2C_CLKP $I2C_CLK_PIN # kv_genclock 模板 = create_generated_clock 的包装（L5 注释） # kv_genclock clk_name src_clk_period div_num src_clk_pin clk_pin 户口本（重点）：同一个 MUX 输出脚可以挂多个钟（-add），L116-118： create_generated_clock -name WCLK1_A_DCLK_SHORT -divide_by 1 -source $DCLK_CONFIG_MUX_PIN $WCLK1_A_CLK_PIN -master_clock DCLK_CONFIG_MUX_SHORT -add create_generated_clock -name WCLK1_A_DCLK_LONG -divide_by 1 -source $DCLK_CONFIG_MUX_PIN $WCLK1_A_CLK_PIN -master_clock DCLK_CONFIG_MUX_LONG -add create_generated_clock -name WCLK1_A_I2C -divide_by 1 -source $I2C_CLK_PIN $WCLK1_A_CLK_PIN -master_clock I2C_CLK -add 同一个 u_gate_MUX_WCK1_ASEL 输出脚，三个\"户口\"（不同 mode 下选不同的上游）。这一层决定了 skew 报表里\"有哪些钟可测\"——STA 只对定义了的钟做分析。另外 -edges {1 3 4} 的写法（DCLK_CONFIG_SHORT，L110）= 三沿取非等间隔，本质 ÷1.5 分频——钟定义里的数学，直接决定 inter-clock 配对关系。"
   },
   {
    "id": "22-采集层skew-探针report_timing_skew_sdtcl",
    "level": 3,
    "title": "2.2 采集层：skew 探针（report_timing_skew_sd.tcl）",
    "text": "文件：SYNTHESIS/top/sta/post/common/report_timing_skew_sd.tcl（206 行，头部 L13-57 有 2026-09-16/17/18 三轮修复史注释）。 探针思想：skew 没法\"直接报\"，就用 report_timing -from -to 逐对打。时钟树报告（-from 时钟发散点引脚、-to 端口/寄存器）拿到的是该分支 insertion delay 的包络（max/min）；数据报告（-from 数据寄存器、-to 端口）拿到数据到达包络。两者相减就是接口 margin（§2.3）。 L157-158（本次修复点，DPLC 模式 CLKB 时钟树探针）： # 修复前（commit 6a5e7ec8 之前）： report_timing -from [get_pins .../u_gate_MUX_DPLC_CLK/MUX2X2/O] -to [get_ports CLKB_L] ... > .../report_timing_sd_l_dplc_clk_b.rpt # 修复后（现值）：MUX2X2/ 段去掉，挂在被改名 cell 的上一层实例引脚 report_timing -from [get_pins .../u_gate_MUX_DPLC_CLK/O] -to [get_ports CLKB_L] ... > .../report_timing_sd_l_dplc_clk_b.rpt 为什么改：post-route 网表里 PR 把 cell 改名了（§4.1 详述），老探针 get_pins 匹配不到 → SEL-005 空报告。探针是\"点名\"，网表换名就哑——这是采集层最典型的失效模式。"
   },
   {
    "id": "23-解析层哨兵与公式get_sd_busskewpl--merge",
    "level": 3,
    "title": "2.3 解析层：哨兵与公式（get_sd_busskew.pl + merge）",
    "text": "文件：SYNTHESIS/top/sta/post/common/get_sd_busskew.pl（169 行）、merge_sd_busskew.pl。 哨兵（L33-34）： $max = 0; $min = 1000; # 哨兵初值：只在 rpt 里解析到 \"data arrival time\" 行才被真值覆盖 rpt 空 → 哨兵原样进 txt（0,1000）→ 下游 margin 公式算出 −99x 的响亮报警（用户决定保留，历史上正是靠它发现探针失效）。看到 −99x 先查\"报告是不是空的\"，不要当时序数。 margin 公式（L117-133）： margin_max = data_max − clk_min # 最快数据 vs 最慢钟，setup 侧包络 margin_min = data_min − clk_max # 最慢数据 vs 最快钟，hold 侧包络 即 margin = 数据到达 − 钟到达，八个方向（l/r × 1p/dplc × a/b）× max/min 一并算。merge_sd_busskew.pl 把每角一行 txt 合并成 summary/latest/report_sd_busskew.csv（10 角一张表）。 ---"
   },
   {
    "id": "3-找数据点--按图索骥",
    "level": 2,
    "title": "3. 找数据点 · 按图索骥",
    "text": ""
   },
   {
    "id": "31-生成链图run_summary-L54-66-串起来",
    "level": 3,
    "title": "3.1 生成链图（run_summary L54-66 串起来）",
    "text": "PT run（每 corner latest/） ├─ rpt/skew/report_timing_sd_*.rpt ← report_timing_skew_sd.tcl 生成 ├─ rpt/skew/report_timing_rx0_00_*.rpt ← rx0 skew 对（源同步 intra-pair） ├─ rpt/skew/report_timing_io_max/min.rpt ├─ rpt/clock_path.rpt ← report_clock_path.tcl（钟树单路径展开） └─ rpt/HK1V11_digital_top.clk.sum.rpt ← report_clock -skew 汇总（pt_report.tcl:3） ↓ perl get_sd_busskew.pl /latest/rpt/skew/ ← _sd_busskew.txt（每角一行） ↓ perl merge_sd_busskew.pl ← summary/latest/report_sd_busskew.csv（10 角合并）"
   },
   {
    "id": "32-文件清单拿到一份-run-先看这张表",
    "level": 3,
    "title": "3.2 文件清单（拿到一份 run 先看这张表）",
    "text": "以 wc_cworst_125 为例（SYNTHESIS/top/sta/post/pt//latest/ 下，其余 9 角同构）： | 文件 | 大小 | 口径 | 打开看什么 | |---|---|---|---| | rpt/HK1V11_digital_top.clk.sum.rpt | ~30 KB | intra-clock 汇总 | 每个钟的 max/min launch/capture latency、local skew 有无 → 第一个打开的文件 | | rpt/clock_path.rpt | 3.6 KB | full_clock_expanded | 钟树单路径逐级展开；本代 \"No Paths.\"×3 + SEL-005（探针失效直接可见） | | rpt/skew/report_timing_sd_l_1p_clk_a.rpt | 53.5 KB | SD 输出 CLKA_L 时钟树（global/inter 口径） | data arrival time 行的 max/min = insertion 包络 | | rpt/skew/report_timing_sd_l_1p_clk_b.rpt | 60.8 KB | CLKB_L 时钟树（1p 模式） | 同上 | | rpt/skew/report_timing_sd_{l,r}_1p_{a,b}.rpt | 133–318 KB | SD 数据总线（DB0–DB5/start → DBL*/DBR*/SLIN/SRIN） | bus-skew 的 data 侧 | | rpt/skew/report_timing_sd_*_dplc_*.rpt | clk_b 两份曾仅 0.05 KB（空） | DPLC 模式同口径 | 0.05 KB = 空壳 = 探针失效，别当 0 skew | | rpt/skew/report_timing_rx0_00_max/min.rpt | 各 1.25 MB | RX0 通道 00 位 max/min 到达对 | 源同步接口 intra-pair skew | | summary/latest/report_sd_busskew.csv | 5 KB | 10 角合并 | margin_a/b max/min 全景，判读窗见 §4.4 | 三步上手：① 先开 clk.sum.rpt 看 per-clock 包络（哪个钟 spread 大一目了然）；② 有接口问题开 csv 看 margin 行；③ 数字可疑（−99x / 0 / 1000）回追对应 rpt 是否空壳，再回追探针 tcl。 ---"
   },
   {
    "id": "4-真实案例--本项目",
    "level": 2,
    "title": "4. 真实案例 · 本项目",
    "text": ""
   },
   {
    "id": "41-99999x-哨兵事件全复盘1008-包",
    "level": 3,
    "title": "4.1 999/−99x 哨兵事件全复盘（1008 包）",
    "text": "现象：report_sd_busskew.csv 里 4 行醒目的 −992~−997（sd_{l,r}_dplc_margin_b_max），txt 里对应 0,1000。 证据链（四步）： 1. 报表：report_timing_sd_{l,r}_dplc_clk_b.rpt 仅 0.05 KB，内容一行 Error: Nothing matched for from_list (SEL-005)； 2. 脚本：report_timing_skew_sd.tcl L157-158 的 -from [get_pins ...u_gate_MUX_DPLC_CLK/MUX2X2/O] 在 post-route 网表匹配不到； 3. 网表实锤：V1 APR 网表（script/_syn_1008v1/.../HK1V11_digital_top.v）L1323-1326，PR 把该 mux 下 cell 改名 CLKMUX2X2 → HK1V11_digital_top_CLKMUX2X2_2，引脚层变裸 O（原 MUX2X2/O 层级消失）→ get_pins 落空； 4. 解析：空 rpt → 哨兵残留（L33-34）→ margin = 6.03 − 1000 = −993.97。 修复（commit 6a5e7ec8，2026-10-08）：两处 -from 去掉 MUX2X2/ 段，挂上一层实例引脚，天然免疫 PR 内部换名。验收：下个 run dplc_clk_b rpt 恢复 50-60KB 量级、csv 4 行落窗（−0.9~+4.1）。 教训：skew 探针 = \"点名\"，PR 换名就哑；哨兵（999/−99x）是报警不是数据。更稳的方案是 -from [get_clocks DPLC_CLK*] 由钟定义反查发散点。"
   },
   {
    "id": "42-WCLK1_A_I2C-包络-640ns全项目最大--set_sense-完整闭环",
    "level": 3,
    "title": "4.2 WCLK1_A_I2C 包络 6.40ns：全项目最大 + set_sense 完整闭环",
    "text": "clk.sum.rpt：WCLK1_A_I2C latency 0.037~6.439ns，spread 6.40ns 全项目最大——全族 832 条假违例的物理背景。约束侧解法见 ch11 §12；本页只强调：先看钟树包络，再定约束口径。 #### 4.2.1 关键命令：set_sense -stop_propagation -type clock（ymzhu 指示重点学习） 命令解析（PT man set_sense：[-clocks clock_list] pin_object_list [-type signal|clock]）： set_sense u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_MUX_WCK1_ASEL/CLKMUX2X2/S \\ -stop_propagation -type clock - -stop_propagation：在该引脚上打断传播（sense 传播不再穿过此点）； - -type clock：只切钟感（clock sense）传播，signal sense 不动——即只影响时钟传播分析，不动数据路径例外； - 语法注意：set_sense 是一个词（不是 set_sense 命令族分开写）；pin 可用 get_pins 集合或直接路径字符串； - 执行反馈：返回命中数（1 = 命中一个引脚）+ PTE-139 \"Invalidating logical update\"——提示当前 timing 已失效，必须 update_timing 重算才生效（漏掉这步是最常见\"为什么没效果\"）。 本项目案例（1008 实测闭环）： - 目标 = WCLK1_A_I2C 经 TEST_EN 选择腿（MUX_WCK1_ASEL 的 S 脚方向）的钟传播，插入差 4.75~6.9ns（PR hold-fix DEL 链疤痕——布局布线工具为修 hold 加的延时链，把 S 腿时钟拖长）； - 历史注：该命令在 SYNTHESIS/common/top_cons/add_on.tcl L8-9 早已存在但被 ## 注释且路径过期，从未生效； - 1008 修正实测（ymzhu pt_shell）：按当前网表实核路径 u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/u_gate_MUX_WCK1_ASEL/CLKMUX2X2/S 执行，返回 1（命中）+ PTE-139，update_timing 后 skew 报告中该分支传播被正确切断； - ⚠️ 网代形态差异：不同实例/不同网代层级形态不同——同款 DPLC mux cell 在 post-route 已被拍平改名（§4.1 的 999 事件），WCK1_A 这只保留 CLKMUX2X2 层。路径必须按各自网表实核，跨网代复用命令字符串必失败。 #### 4.2.2 三层解法谱系（方法论沉淀） 同一个\"WCLK1_A_I2C 假违例\"问题，三层修法各解决一个面，组合使用： | 层 | 修法 | 状态 | 解决什么 | |---|---|---|---| | a) 约束层 | async clock_groups（父子对） | 629ec58a 已落地，V3 run 实证 832 条清零 | 检查：hold/removal/gating 不再按同步对查 | | b) 报表层 | pt_report.tcl skew 汇总剔除 | 73b37b6f 做过，但 -clock collection 传法在真实 run 失败，已回滚 a9036c2c（根因 K3 t32 审查中） | 报表：skew 汇总不再被疤痕分支污染 | | c) 物理分析层 | set_sense -stop_propagation -type clock | 本条，pt_shell 实测有效 | 传播：分析层面直接切断 S 腿钟传播，skew 包络还原真实 | 教训：报表脚本改动必须真实 run 验证，纸面语法推演不可上服务器。 #### 4.2.3 使用注意 - 会话级命令：pt_shell 里敲只在当前会话生效；固化需进约束文件（位置待定：ip_cons 末尾 / add_on.tcl L9 解注释+改新路径，二选一待评审）； - 验证两步：① report_clock_timing -type skew -clock WCLK1_A_I2C 看插入差变化（6.40 应显著回落）；② 全量 setup/hold 检查确认无误伤真路径（S 腿若被真路径用作数据选通，切钟感不影响数据，但需实证）。"
   },
   {
    "id": "43-G15-与-K1_FINDskew-是违例根因也是杠杆",
    "level": 3,
    "title": "4.3 G15 与 K1_FIND：skew 是违例根因也是杠杆",
    "text": "- G15 路径（DCLK_CONFIG 族）：launch insertion 3.697 vs capture 3.180，+0.5ns 正 skew 是 setup 违例的主要构成（§1.4 表第三行的实况版：正 skew 在帮 setup 的反面场景里，本例 capture 反而早，即负向贡献 −0.517 挪给了数据要求）——修法用 mc 侧（commit 2d0cc6f9）； - K1_FIND 路径：CTS 分支 skew −1.16ns（capture 比 launch 晚 1.16ns 的反向记法），hold 侧直接被推穿——§1.4 \"skew 吃 hold\" 的实战版。 两条路径同一族根源：DCLK_CONFIG_MUX_LONG（spread 3.36ns）分支间插入差。"
   },
   {
    "id": "44-SD-接口-margin-判读窗",
    "level": 3,
    "title": "4.4 SD 接口 margin 判读窗",
    "text": "report_sd_busskew.csv 的 margin 行按 spec 窗判读（ymzhu 2026-10-08 确认）： | 模式 | 判读窗 | 本 run 实况 | |---|---|---| | normal (1p) | ±3.5 | 全部 10 角落窗，最差 sd_l_1p_margin_b_min = −2.02（wc_cworst）→ SD 源同步接口签核过 | | dplc | −0.9 ~ +4.1 | 哨兵修复后 10-15 代 live 复测：margin_b_min 全 10 角 −1.17~−3.74 出左界（真违例，签核待决，见 §4.6） | 注意 csv 行头旧印 [−2.5:+2.5]/[−1:4] 是脚本内旧值，以 spec 为准（get_sd_busskew.pl 里窗值待同步）。"
   },
   {
    "id": "45-签核阈值建议",
    "level": 3,
    "title": "4.5 签核阈值建议",
    "text": "- intra-clock spread：立门限 min(0.15 × T, 300ps) 类经验值。例：RX_CLK T=3.81ns → 上限 ~500ps；当前 clk.sum 里 3.94 的\"spread\"含 inter 分支成分，建议改 report_clock_timing -skew 按 clock group 分开统计再签； - 接口 margin：沿用 spec 窗逐 corner 全过即 PASS； - 哨兵纪律：−99x / 0 / 1000 任何一个出现 = 报表链有断点，先修报表再谈签核。 ---"
   },
   {
    "id": "46-10-15-代-live-复测set_max_delay-14-与-skew-数值的关系10-角全量",
    "level": 3,
    "title": "4.6 10-15 代 live 复测：set_max_delay 14 与 skew 数值的关系（10 角全量）",
    "text": "10-15 代（SDC 10-10 write_sdc，10 corner 全量）把 ch18 的原理全部落成了可复算的数字，四条结论： ① 14 是延迟预算，闭环可复算：约束源 ip_cons L222-225（set_max_delay 14 -to CLKA_L/CLKB_L/CLKA_R/CLKB_R，标注 STATUS: NOT YET CONFIRMED OK）。10 组 × 10 角 = 100 格 slack 矩阵（phy csv 纯数值，正=MET 负=VIOLATED）：8/8 组在 wc_cworst_125 恰好闭环 14.000000（如 sd_l_1p_clk_a：arrival 8.298851 + slack 5.701149）；全矩阵 99 正 + 1 负（−0.001051，rx0_00_min @ lt_typical_m40）。 ② phy 的值是 slack，sd 的 margin 才是真相对 skew：phy csv 的 \"busskew\" = check − 时钟 arrival（延迟预算余量）；sd csv 的 margin = 数据 arrival − 时钟 arrival（真相对 skew，判读窗见 §4.4）。两者共用同一棵时钟树（§1.5 inter-clock 的报表形态）。 ③ DPLC CLKB 出窗 = 真违例（签核待决）：10-15 live sd_{l,r}_dplc_margin_b_min 全 10 角 −1.17~−3.74，全部出左界 −0.9——非哨兵（rpt 非空、值真实），是数据/钟到达差的真实超窗。1p 各 margin 行仍全落窗（最差 −2.02）。 ④ 14 vs 12：差的是触发点，不是对错：当前实测 arrival 包络 2.0~8.2 ns（10 角 min..max），12 与 14 全 MET、每格数值差常数 2；差别 = 报警提前量——退化树（arrival 12~14 ns）12 提前 2 ns 抓住、14 会漏。check 必须夹在\"正常包络\"与\"面板采样失效点\"之间：设小误报、设远漏失。14 = 2M23 同族已验证值（HV2M23 ip_cons L657-660 同款 4 端口）+ pad 绝对预算（非周期数：5G≈3.67 周期 / 3G≈2.20 周期）。 四份完整报告（14 判读 / 5G3G 推演 / 2M23 残留审计 / 全量审计裁决）与图解生成脚本见 ch19 10-15 代 skew 全量审计与 5G3G 推演。 ---"
   },
   {
    "id": "5-小白自测",
    "level": 2,
    "title": "5. 小白自测",
    "text": "Q1：hold 违例 4.6ns，一定是数据跑太快吗？ 不一定。hold slack = t_data − skew，4.6ns 的违例更可能是 capture 钟比 launch 钟晚 4.6ns（skew +4.6）——本项目 WCLK1_A_I2C 族 832 条假违例（hold 489 + removal 282 + gating 61）全是这个机制：先查两域 insertion 包络差，再谈数据路径。 Q2：grep set_clock_groups 一条都搜不到，是不是没配豁免？ 不对。约束可能藏在\"列表 + kv 过程\"两层后面（ip_cons 的 clklist → kv_2clklist_group_path → 落盘才变 set_clock_groups）。要按落盘 SDC 或 kv 调用行去数（详见 ch11 §12）。 Q3：csv 里 margin = −993.97，时序真的崩了吗？ 没有。−99x 是解析器哨兵（$min=1000 未被覆盖）报警：上游 rpt 空了（探针 get_pins 在 post-route 网表失配）。先追 rpt 大小和 SEL-005。 Q4：正 skew 救 setup，能不能故意把 capture 分支做慢？ 能，但每一皮秒正 skew 同时从 hold 账里扣（§1.4 表）。K1_FIND 就是分支 skew 把 hold 推穿的例子；故意 skew 要跟 hold 余量一起做预算。 Q5：DPLC 模式的 clk_a 报告和 1p 模式数字完全一样，是抄错了吗？ 不是。CLKA 两种模式下物理上是同一棵树（SD_CLK_INV），dplc 文件名只是为了让 perl 解析器按文件名规约填 csv 的 dplc 行（脚本 L160-169 注释写明\"NOT fabricated data\"）。看懂数字先看懂口径。 ---"
   },
   {
    "id": "6-交叉引用",
    "level": 2,
    "title": "6. 交叉引用",
    "text": "- 10-15 代 live 数据与四份全量审计报告（14=slack 闭环 / DPLC 出窗 / 5G3G 推演 / 2M23 残留审计）：ch19 10-15 代 skew 全量审计与 5G3G 推演 - 豁免列表配对方法论（为什么 6.40ns 包络要配 async 对）：ch11 §12 时钟豁免体系的列表配对方法论 - 约束入门（kv_clock/kv_genclock 与 multicycle 语义）：ch12 时序约束入门教学 - 999 事件原始分析档：script/_syn_1008_skew_说明.md（HK1V11 仓库，commit 6a5e7ec8 附带）"
   }
  ]
 },
 {
  "page": "ch19-skew-audit.html",
  "pageTitle": "十九、10-15 代 skew 全量审计与 5G3G 推演",
  "sections": [
   {
    "id": "0-结论速览TLDR",
    "level": 2,
    "title": "0. 结论速览（TL;DR）",
    "text": "- 14 是延迟预算不是周期数：10-15 live 8/8 组在 wc_cworst_125 恰好闭环 14.000000（slack + arrival）；phy csv 100 格矩阵 99 正 + 1 负（−0.001051，rx0_00_min @ lt_typical_m40）。 - phy csv 的 \"busskew\" 值是 slack（= check − 时钟 arrival，延迟预算）；真相对 skew = sd csv 的 margin（= 数据 arrival − 时钟 arrival，判读窗 1p ±3.5 / dplc −0.9~+4.1）。 - DPLC CLKB 出窗 = 真违例：10-15 live margin_b_min 全 10 角 −1.17~−3.74，出左界 −0.9（非哨兵），签核待决。 - 14 vs 12 差的是触发点：当前实测 arrival ≤ 8.2 ns（10 角包络 2.0~8.2），两者全 MET、每格差常数 2；退化树（arrival 12~14 ns）12 提前 2 ns 报警。 - 为什么 14：2M23 同族已验证（HV2M23 ip_cons L657-660）+ pad 绝对预算（5G≈3.67 周期 / 3G≈2.20 周期）；STATUS: NOT YET CONFIRMED OK，最终值待系统规格确认。 - 5G3G：5G↔262.5 MHz（base 250）/ 3G↔157.5 MHz（base 150）；换频率需重定 min_pulse_width 等绝对 ns 约束。 - 2M23 残留：F1-F8 全修完（学习笔记重写 + 3 份 SDC NOTE + 2M23 专用脚本标注），live 树功能干净。 - 全量审计：12 项发现全部低危（行号漂移/笔误），当场修正；裁决 = 通过。 ---"
   },
   {
    "id": "1-set_max_delay-14-与-skew-报告判读报告原文",
    "level": 2,
    "title": "1. set_max_delay 14 与 skew 报告判读（报告原文）",
    "text": ""
   },
   {
    "id": "11-HK1V11-skew-技术解释set_max_delay-14--phy-bus-skew--不同-skew-报告",
    "level": 3,
    "title": "1.1 HK1V11 skew 技术解释：set_max_delay 14 / phy bus skew / 不同 skew 报告",
    "text": "> 本文回答 4 个子问题，每个数字均带出处（文件+行号或 rpt 名）。 > 数据源代际声明（防混代）： > - live 树 = 工作区根 SYNTHESIS/top/sta/post/pt/summary/latest/（10-15 09:29 跑批，SDC 10-10 17:31 write_sdc，已三方对齐核验）。本文主数据源，下文所有 csv 实数均出自该代。 > - 10-08 16:31 跑批（script/_syn_1008v4/，script/_skew_最终核验.md 数据源） 是 10-09 10:30 的历史签核基线。两代对 DPLC CLKB 的结论一致（margin_b_min 全 10 角出窗 = 真实违例），但具体数字不同：10-08 代出窗深度 −1.93~−6.42；live（10-15）代 −1.17~−3.74。本文以 live 数为主、历史数作签核对照，二者分开标注，不混用。 > - 模式事实：1V11 = 1p 与 dplc（无 2P）。\"2P/1P\"（POST_PT_2P/POST_PT_1P）是 2M23（HV2M23） 的命名/目录布局，勿与 1V11 的 1p/dplc 混淆。 --- #### 1.1.1 问题 ① set_max_delay 14 与 phy skew 数值的精确关系 ##### 1.1 \"14\" 是什么、在哪 SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl L227-230（t2 插入 5 行 NOTE 后）： set_max_delay 14 -to CLKA_L set_max_delay 14 -to CLKB_L set_max_delay 14 -to CLKA_R set_max_delay 14 -to CLKB_R L225-226 注释块：# SD OUTPUT INTERFACE CONSTRAINTS (final version 2026-09-17 by ymzhu) / # STATUS : added 2026-09-17 by ymzhu -- NOT YET CONFIRMED OK。 即：给 4 个 SD 时钟输出端口（CLKA_L/CLKB_L/CLKA_R/CLKB_R）各加一个 max_delay = 14 ns 的约束。这个约束是这 4 个端口上唯一的时序 check——没有它，端口→时钟源路径不可 reportable（pt_shell 会打印 \"No constrained paths.\"，见 report_timing_skew_sd.tcl L33-51 修复史注释，2M23 正是靠 set_output_delay+set_max_delay 才能测出同一件事）。 ##### 1.2 精确关系：slack = 14 − data arrival（逐格闭环验证） report_phy_busskew.csv 里 8 个 SD 时钟组（sd_{l,r}_{1p,dplc}_clk_{a,b}）的每个数字，是该端口最差 slack，即： slack(到端口 P) = 14 − arrival(时钟树到端口 P 的最晚 data arrival) 其中 \"data arrival\" 是 report_timing 口径下时钟树输出到该端口的到达时间（在 get_sd_busskew.pl L37-51 中被当 data arrival time 行解析），对应 report_sd_busskew.csv 里的 sd_*_clk_a_max / sd_*_clk_b_max 行。 8 格全闭环（live 10-15 代，wc_cworst_125 列）——每格 slack + arrival = 14.000000： | 组 | phy csv slack | sd csv arrival（clk_max） | slack + arrival | |---|---|---|---| | sd_l_1p_clk_a | 8.298851 | 5.701149 | 14.000000 | | sd_l_1p_clk_b | 7.876998 | 6.123002 | 14.000000 | | sd_l_dplc_clk_a | 8.298851 | 5.701149 | 14.000000 | | sd_l_dplc_clk_b | 6.483085 | 7.516915 | 14.000000 | | sd_r_1p_clk_a | 9.010716 | 4.989284 | 14.000000 | | sd_r_1p_clk_b | 8.396956 | 5.603044 | 14.000000 | | sd_r_dplc_clk_a | 9.010716 | 4.989284 | 14.000000 | | sd_r_dplc_clk_b | 7.003043 | 6.996957 | 14.000000 | > 出处：SYNTHESIS/top/sta/post/pt/summary/latest/report_phy_busskew.csv L2-11 + report_sd_busskew.csv L2/11/20/29/6/15/24/33。 > 2M23 同构实证：report_timing_skew_sd.tcl L42-43 注释 —— 2M23 工作 clk 报告 slack (MET) 7.732434 = 14 − 6.267566 arrival，\"the check IS that set_max_delay\"。 结论：14 不是\"出现在注释里的一个数\"，而是直接作为减数写进 phy csv 每个 SD 时钟 slack 数字里的基准线。改 14 → 改 phy csv 全部 8 组的每个数字（一一对应，差一个常数）。 ##### 1.3 \"14 是随便设置的，是不是不可以？\"——明确回答 + 正反两面论证 回答：不可以随便设。14 是一个有物理意义的上界，必须夹在\"正常到达包络之上、面板采样失效点之下\"。 论证如下（全部基于实测到达包络与同族芯片约束，不拍脑袋）。 （A）14 必须大于数据/时钟到达包络，否则误报。 live 10-15 代实测到达包络（report_sd_busskew.csv，全 10 角 min..max）： - 1p 时钟到达（sd_{l,r}_1p_clk_a/b_max）：约 2.0 ~ 6.5 ns； - 1p 数据到达（sd_{l,r}_1p_a/b_max）：约 2.1 ~ 6.1 ns； - dplc CLKB 时钟到达（sd_{l,r}_dplc_clk_b_max）：约 2.8 ~ 8.2 ns（DPLC 时钟树插入最深）。 最坏到达 ≈ 8.2 ns（dplc CLKB, wc_cbest）。若把 14 设得太小（例如 5 ns），正常设计（到达 6.2~8.2 ns）就会被判违例（slack 变负）——误报。这正是约束\"设太紧\"的失败模式。 （B）14 必须小于面板采样失效点，否则漏报。 若把 14 设得太大（例如 20 ns），一棵真正坏掉的时钟树（到达 15~19 ns）也不会报警，csv 里 slack 仍为正、看起来\"通过\"，但面板已采不到数据——漏报。14 卡在\"正常到达上限（~8.2 ns）\"与\"面板采样失效\"之间，使\"坏树\"能被抓住。 （C）14 是 2M23 同族已验证约定，不是 1V11 单独拍脑袋。 E:/project/HV2M23/SYNTHESIS/common/ip_cons/HV2M23_digital_top.tcl L657-660 用完全相同的 set_max_delay 14 -to CLKA_L/CLKB_L/CLKA_R/CLKB_R。2M23 的 CLKA_L 时钟到达 ~6.267566 ns，slack = 14 − 6.267566 = 7.732434（report_timing_skew_sd.tcl L42-43）。1V11 的到达包络（1p ~2.0-6.2 ns）与 2M23（~6.27 ns）同量级 → 14 是被同族芯片（2M23）验证过的值。 （D）面板采样关系（2M23 实锤 14 的物理依据）。 2M23 把接口端口成对约束（HV2M23_digital_top.tcl）： - 数据端口 DBL*/DBR*：set_output_delay -min 2.6（max 4.02 已注释，L591-599）； - 时钟端口 CLKA/CLKB：set_output_delay 0.5（L647-654）。 即面板期望数据在时钟沿后约 2.1~3.5 ns 被采样（(2.6−0.5) ~ (4.02−0.5)）。 1V11 的\"绝对时钟上界 14 + margin 相对窗（1p ±3.5 / dplc −0.9~+4.1，见问题③）\"共同保证这个数据↔时钟相对关系不跑偏。真正的面板采样签核是 margin 窗（相对 skew）；14 是让 phy csv slack 数字有意义的绝对参考线。 两者配套，缺一不可。 （E）正反两面对照表（为什么不能随便设）： | 设法 | 后果 | 失效模式 | |---|---|---| | 设太紧（如 5 ns）| 正常到达 6.2~8.2 ns > 5 → slack 负 | 误报：设计没问题却报违例，浪费 ECO、延误签核 | | 设太松（如 20 ns）| 坏树到达 15~19 ns < 20 → slack 正 | 漏报：csv \"通过\"但面板采不到 → 良率/功能事故 | | 随便设（无物理依据）| csv 数字与真实规格脱钩 | 失去签核意义：数字看着是数，但不对应任何物理约束 | | 14（现值）| 14 > 8.2（正常上界）且 14 < 面板失效点 | 既有裕量又能抓坏树，与 2M23 同族一致 | 关键 caveat（必须写清）：ip_cons L226 注释明确 STATUS: NOT YET CONFIRMED OK。即 14 是合理的工作值（上面 A~D 论证），但尚未被系统/接口正式确认。最终签核值——尤其 DPLC 模式的采样倍率——需 ymzhu/接口同事定规格：script/_skew_最终核验.md S3 修复选项 2 指出，\"若 DB 在 CLKB 下一拍采样成立，则 dplc 窗需按 2 倍周期重立（现窗 [−0.9,+4.1] 按 1 倍周期立，若实际 2 倍则 −6.4 仍在窗内）\"。这不影响\"14 不是随便设的\"这一结论，但说明 \"14 的最终确认\"本身是一个待办签核项。 --- #### 1.1.2 问题 ② phy bus skew 的意义 ##### 2.1 它保证什么 report_phy_busskew.csv 的每一格 = 该\"有 check 的路径组\"的最差 slack，即\"从时钟发散点到 check 点（端口）还剩多少裕量\"。 - 对 8 个 SD 时钟组：check = set_max_delay 14（问题①），slack = 14 − 时钟到达，正值越大 = 时钟树到端口的裕量越足。 - 对 2 个 RX 组（rx0_00_max/min）：check = RX_CLK 域两级同步器（dout_lane[0] → BUFFER_I/INDATA_SYNC，report_timing_skew_isprx.tcl L3-8），slack = 同步裕量，正值越大 = 输入同步越稳。 它保证：所有被显式加了 check 的接口（4 个 SD 时钟输出端口 + RX 输入同步对），到各自 check 点的最差裕量 ≥ 0（MET）时，该接口在 STA 口径下\"到 check 点来得及\"。 ##### 2.2 它不保证什么（边界） - 无 check 的路径不在其中。phy csv 只覆盖 10 个\"有 check 的组\"（2 RX + 8 SD 时钟）。没有被 set_max_delay/set_output_delay/同步器 check 覆盖的端口或路径，不会出现在 phy csv，其时序是否达标 phy csv 不表态。 - 它不直接回答\"数据总线 vs 时钟的相对 skew 在不在面板采样窗内\"——那是 report_sd_busskew.csv 的 margin 行回答的（问题③）。phy csv 的 8 个 SD 组只测\"时钟树绝对到达 vs 14\"，不测\"数据↔时钟相对关系\"。 - 它只报 worst（最差）slack，不报 best；且 get_phy_busskew.pl L28-31 只提 ^ slack 行并排除 derate 行，所以 derate 后的修正值不在表内。 ##### 2.3 phy csv 的 10 组构成（report_phy_busskew.csv L2-11） | # | 组名 | 物理对象 | check 来源 | |---|---|---|---| | 1 | rx0_00_max | RX0 通道 dout_lane[0]→BUFFER_I/INDATA_SYNC 两级同步器，RX_CLK 域（max） | 同步器（isprx.tcl L3-8）| | 2 | rx0_00_min | 同上（min） | 同步器 | | 3 | sd_l_1p_clk_a | CLKGEN SD_CLK_INV 发散点→CLKA_L 端口 | set_max_delay 14 | | 4 | sd_l_1p_clk_b | CLKGEN SD_CLK_INV 发散点→CLKB_L 端口（1p 模式 CLKB）| set_max_delay 14 | | 5 | sd_l_dplc_clk_a | 同 #3（dplc 文件名，CLKA 两模式同一棵树）| set_max_delay 14 | | 6 | sd_l_dplc_clk_b | CLKGEN DPLC_CLK 发散点→CLKB_L 端口（DPLC 模式 CLKB）| set_max_delay 14 | | 7 | sd_r_1p_clk_a | →CLKA_R 端口 | set_max_delay 14 | | 8 | sd_r_1p_clk_b | →CLKB_R 端口（1p）| set_max_delay 14 | | 9 | sd_r_dplc_clk_a | →CLKA_R（dplc 文件）| set_max_delay 14 | | 10 | sd_r_dplc_clk_b | →CLKB_R（DPLC）| set_max_delay 14 | > 10 corner 列（report_phy_busskew.csv L1 表头）：wc_cworst_125 / wc_cbest_125 / wc_typical_125 / lt_cworst_m40 / lt_cbest_m40 / lt_typical_m40 / ml_cbest_125 / tt_cworst_25 / tt_cbest_25 / tt_typical_25 → 10 组 × 10 角 = 100 格，与 raw rpt 逐格一致。 --- #### 1.1.3 问题 ③ 不同 skew 报告的意义与关系 ##### 3.1 三份报告的分工（谁回答什么问题） | 报告文件 | 生成链 | 规模 | 每个数字的含义 | 回答的问题 | |---|---|---|---|---| | report_phy_busskew.csv | report_timing_skew_{sd,isprx}.tcl → PT 内发 20 rpt/corner → get_phy_busskew.pl（提 ^ slack 行、排除 derate，L28-31）→ merge_phy_busskew.pl | 10 组 × 10 角 | 有 check 路径组的最差 slack（到 check 点的裕量） | \"每个被约束的接口，到 check 点还剩多少裕量？\" | | report_sd_busskew.csv | report_timing_skew_sd.tcl（16 条 data 路径 + 8 条 clk 路径）→ get_sd_busskew.pl（提 data arrival；margin=data−clk，L117-133）→ merge_sd_busskew.pl（L61-77 套窗） | 每角 32 原始行 + 16 margin 行 | clk_a/clk_b 树到达 max/min、data 到达 max/min、margin_a/b_max/min（相对 skew）| \"SD 数据总线 vs 时钟，相对到达在不在面板采样窗内？\" | | report_timing_io_max/min.rpt | report_timing_skew_io.tcl L12-17（-from SCL_I / -to SDA_OE）| I2C SCL_I（输入）+ SDA_OE（输出）| 当前 \"No constrained paths\" 为空 | \"I2C 输入/输出路径的 skew 是多少？\"（当前无约束 → 空，属正常占位） | ##### 3.2 report_sd_busskew.csv 的读法（margin 公式 + 判读窗） get_sd_busskew.pl L117-133： margin_a_max = data_a_max − clk_a_min （数据最晚 − 时钟最早 = 数据晚到/时钟早到 的极值） margin_a_min = data_a_min − clk_a_max （数据最早 − 时钟最晚 = 数据早到/时钟晚到 的极值） （b / left / right / 1p / dplc 同构。） 判读窗（merge_sd_busskew.pl L61-77，ymzhu 2026-10-08 提供的 spec，L269-270 注记）： - 1p 模式：[−3.5 : +3.5] ns - dplc 模式：[−0.9 : +4.1] ns margin 落在窗内 = 数据↔时钟相对到达满足面板采样要求；出窗 = 违例。 ##### 3.3 dplc 与 1p 的 a/b 同源/异源关系（已逐格核验） | 行 | 1p vs dplc 是否相同 | 原因 | |---|---|---| | sd_*_clk_a_max/min（a 侧）| 完全相同（10 角逐格一致）| CLKA = SD_CLK_INV，两模式同一棵树（DTCTL.v:773/777（clka_1st/clka_2nd）无 DPLC 分支；report_timing_skew_sd.tcl L160-169 注释：dplc 文件名只是让 perl 解析器填 csv 的 dplc 行，物理同 1p）| | sd_*_clk_b_max/min（b 侧）| 不同 | 1p CLKB 源 = SD_CLK_INV；dplc CLKB 源 = DPLC_CLK 发散点（report_timing_skew_sd.tcl L157-158：-from [get_pins .../CLKGEN/u_gate_MUX_DPLC_CLK/O]）。dplc 下 CLKB 走 DPLC 时钟树，到达更深（~6.5-8.2 ns vs 1p ~5.6-6.4 ns，live 1015 代）| > 注：任务背景提到 \"dplc b 源=R_REG05_F_reg_7_\"——R_REG05_F_reg_7_ 是 LC_CPUWR 内 DPLC 控制域的一个触发器（见 netlist HK1V11_digital_top.gv L8257——已核对；prects.sdc L198 multicycle 列表——该文件不在本地工作区，未复核），是 DPLC 模式的控制/寄存器侧对象；而 skew 探针的物理发散点是 CLKGEN 的 u_gate_MUX_DPLC_CLK/O（DPLC_CLK）。两者一致：DPLC 模式由 LC_CPUWR 寄存器（含 R_REG05_F_reg_7_）置位 → 选通 DPLC_CLK → 驱动 CLKB。 ##### 3.4 一张图：三份报告如何拼出\"SD 接口签核全景\" PT 每 corner 发 20 个 rpt（rpt/skew/） │ ┌─────────────────────┼───────────────────────────┐ ▼ ▼ ▼ report_timing_ report_timing_ report_timing_ rx0_00_max/min.rpt sd_*_{a,b,clk_a, io_max/min.rpt (RX 同步对) clk_b}.rpt (I2C SCL_I/SDA_OE) │ │ │ get_phy_busskew.pl get_sd_busskew.pl （当前无约束→空） (提 slack) (提 arrival / margin) │ │ merge_phy_busskew.pl merge_sd_busskew.pl │ (套窗 1p±3.5 / dplc−0.9~+4.1) ▼ ▼ report_phy_ report_sd_ busskew.csv busskew.csv (10组×10角 (32+16 行×10角) 值=slack) 值=arrival / margin) │ │ └──────┬──────────────┘ ▼ 签核四查：① 无哨兵 0/1000/−99x ② margin 是否落窗（出窗=违例） ③ slack 是否 MET（正=裕量） ④ 代际对齐（live 10-15 vs 历史 10-08） --- #### 1.1.4 问题 ④ 签核时这些数值\"正确\"的含义 \"正确\"= 同时满足以下四条（script/_skew_最终核验.md S2 的\"签核四查\"口径）： ##### 4.1 无哨兵 0 / 1000 / −99x - get_sd_busskew.pl L33-34 初始化 $max = 0; $min = 1000; 是解析器哨兵：只有 rpt 里真正解析到 data arrival time 行才被真实值覆盖。 - 若某 clk 报告为空（探针落空 / 端口无约束），哨兵原样输出 → margin = data − 1000 ≈ −99x，或 clk = 0/1000。 - 正确 = csv 里没有任何 0、1000、−99x 残留。live 10-15 代：四查 ④ \"0/1000、−993.x 全部消失\" ✅（_skew_最终核验.md S2）；所有 100 格均为真实测量值。 - 历史背景：10-08 前曾因 PR 把 u_gate_MUX_DPLC_CLK 下 cell 改名（MUX2X2/O 层级消失）导致 dplc_clk_b 探针落空 → 哨兵残留（_syn_1008_skew_说明.md §3/§5，commit 6a5e7ec8 已修）。 ##### 4.2 出窗 / 违例须处置（不能\"放着不管\"） - 1p 模式：全角全行在 ±3.5 窗内 ✅（live 最差 sd_l_1p_margin_b_min wc_cworst = −2.02，仍 > −3.5）。 - DPLC 模式 CLKB margin_b_min：全 10 角出窗（左界）❌ = 真实违例，必须处置： - live（10-15）代：sd_l_dplc_margin_b_min = −3.42/−3.74/−3.51/−1.23/−1.47/−1.32/−2.11/−1.80/−2.05/−1.88；sd_r_dplc_margin_b_min = −3.29/−3.52/−3.36/−1.17/−1.35/−1.24/−1.85/−1.71/−1.91/−1.78（report_sd_busskew.csv L54/L56）。全 10 角 < −0.9。 - 历史（10-08）代：出窗深度 −1.93~−6.42（_skew_最终核验.md S3，数据源 _syn_1008v4 run 10-08 16:31）。 - 物理解释（_skew_最终核验.md S1/S3）：DPLC 模式 CLKB 时钟树插入最深（live 代最晚到达 ~8.2 ns），比 CLKB 侧数据总线最早到达（~1.4-4.5 ns，live 1015 代）晚得多 → 相对 skew（data−clk）严重负偏 → 出 dplc 窗左界。是真实计算值，非哨兵、非错位。 - 处置（_skew_最终核验.md S3 修复选项，待 ymzhu/接口定规格）：① PR 侧 DPLC_CLK 后 CLKB 树重平衡/去长绕线（ECO）；② 与系统确认 DPLC 模式 CLKB↔DB 的有效采样倍率——若 DB 在 CLKB 下一拍采样，则按 2 倍周期重立 dplc 窗；③ 先核规格再决定是否 ECO。 - 正确 = 每个出窗格要么已处置、要么有明确的\"待确认规格\"闭环，不允许静默通过。 ##### 4.3 代际对齐（防混代） - 签核数字必须标注来自哪一代跑批，不同代数字不可混用。 - 本任务涉及两代：live 10-15 09:29（主） 与 历史 10-08 16:31（签核对照）。二者对 DPLC CLKB 的结论一致（全 10 角出窗 = 真违例），数字不同（−1.17~−3.74 vs −1.93~−6.42）。 - 正确 = 引用任何数字时带\"文件+代际\"出处；跨代对比时明确两代各自来源（本文 1.2/4.2 已分开标注）。 ##### 4.4 小结：\"正确\" = 四查全过 | 查项 | 判定 | live 10-15 代结果 | |---|---|---| | ① 哨兵归零 | 无 0/1000/−99x | ✅ 全 100 格真实值 | | ② 出窗/违例处置 | margin 落窗 or 违例已闭环 | 1p ✅ 全落窗；dplc CLKB margin_b_min ❌ 全 10 角出窗 = 真违例，待规格确认/ECO | | ③ slack MET | phy csv 8 SD 组 + 2 RX 组 slack 正 | ✅（8 SD 组 slack 5.79~12.19，2 RX 组 0.002~1.89）| | ④ 代际对齐 | 数字带代际出处 | ✅（本文分 live / 历史两代标注）| --- #### 1.1.5 附：关键引用索引 | 事实 | 出处 | |---|---| | set_max_delay 14 四端口 | SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl L227-230 | | \"NOT YET CONFIRMED OK\" | 同文件 L226 | | 2M23 同款 14 + 面板采样约束 | E:/project/HV2M23/SYNTHESIS/common/ip_cons/HV2M23_digital_top.tcl L647-654（clk 0.5）/ L591-599（data 2.6/4.02）/ L657-660（14）| | slack = 14 − arrival（8 格闭环）| report_phy_busskew.csv L2-11 + report_sd_busskew.csv L2/6/11/15/20/24/29/33 | | margin 公式 margin=data−clk | SYNTHESIS/top/sta/post/common/get_sd_busskew.pl L117-133 | | 判读窗 1p±3.5 / dplc−0.9~+4.1 | SYNTHESIS/top/sta/post/common/merge_sd_busskew.pl L61-77（spec 注记 L269-270）| | 哨兵 0/1000 | get_sd_busskew.pl L33-34；历史根因 _syn_1008_skew_说明.md §3/§5 | | DPLC CLKB 真违例（10-08 代 −1.93~−6.42）| script/_skew_最终核验.md S1/S2/S3 | | RX 输入同步探针 | SYNTHESIS/top/sta/post/common/report_timing_skew_isprx.tcl L3-8 | | I2C IO 探针（当前空）| SYNTHESIS/top/sta/post/common/report_timing_skew_io.tcl L12-17 | ---"
   },
   {
    "id": "2-1pdplc-5G3G-推演报告原文",
    "level": 2,
    "title": "2. 1p/dplc 5G3G 推演（报告原文）",
    "text": ""
   },
   {
    "id": "21-HK1V11--1P5G--DPLC3G-工作推演--负-skew-是否允许",
    "level": 3,
    "title": "2.1 HK1V11 · 1P@5G / DPLC@3G 工作推演 + 负 skew 是否允许",
    "text": "> 生成：2026-10-19 15:34 · 只读分析（不跑仿真，项目规则 3.1-2） > 数据源：live 树 SYNTHESIS/（1015 代：SDC 10-10 17:31 write_sdc，PT 跑批 10-15 09:29） > 事实一律带出处；推演一律标注「待验证」。1V11 模式 = 1p 与 dplc（无 2P）。 --- #### 2.1.1 0. 前置事实基线（带出处） ##### 0.1 数据率 ↔ 时钟换算（事实） - 公式（项目约定，不乘 1.05）： data_rate(G) = RX_CLK(MHz) × 20 / 1000 ⟺ RX_CLK(MHz) = data_rate(G) × 50，period(ns) = 1000 / RX_CLK(MHz)。 20 = 20bit RX 通路（非颜色深度）；1.05 是 STA 周期 margin 约定，不参与数据率换算。 - 已知工作档（任务背景给定）： | 档 | data_rate | RX_CLK | period | |---|---|---|---| | 低速档 | 2.97G | 148.5 MHz | 6.73 ns | | 4K180 高速档 | 4.47G | 223.5 MHz | 4.47 ns | - 目标档（Q1）： | 模式 | data_rate | RX_CLK | period | |---|---|---|---| | 1P | 5G | 250 MHz（×1.05→262.5） | 4.00 ns（STA 3.81） | | DPLC | 3G | 150 MHz（×1.05→157.5） | 6.67 ns（STA 6.35） | ##### 0.2 当前 SDC 周期变量（事实，关键） SYNTHESIS/common/tcl_dir/common/clk_period.tcl： - L14-15：set RX_CLKP [expr 3.81*$MARGIN]，注释 # 5G*1.05/20 = 262.5 M → RX 域 = 5G 档（262.5 MHz）。 - L18-19：set DPLC_CLKP [expr 6.35*$MARGIN]，注释 # 3G*1.05/20 = 157.5 M → DPLC 面板时钟 = 3G 档（157.5 MHz）。 - L1-5：MARGIN = 0.80（dc_shell）/ 1.00（pt_shell）。PT 下 RX_CLKP=3.81ns、DPLC_CLKP=6.35ns。 > 结论（事实）：当前 SDC 已经把 1P@5G（RX=262.5MHz）与 DPLC@3G（DPLC_CLK=157.5MHz）两档周期都定义了，且 1.05 margin 已烘焙进 base 周期（3.81=5G×1.05/20、6.35=3G×1.05/20）。 ##### 0.3 时钟真值表：1p vs dplc 采样关系（事实） 出处：HDL/HK1V11_digital_top/seperated_code/CLKGEN.v、DTCTL.v、report_timing_skew_sd.tcl:65-76（CLOCK TRUTH 段）。 | 信号 | 1P（PANEL_DPLC_CLK_SEL=0） | DPLC（PANEL_DPLC_CLK_SEL=1） | 出处 | |---|---|---|---| | SD_CLK | normal_clk = DCLK_DATA/2 | DCLK_DATA | CLKGEN.v:242, 231-239 | | normal_clk | = DCLK_DATA/2（toggle FF，每 DCLK_DATA 上升沿翻转） | （不参与） | CLKGEN.v:231-239 | | DCLK_DATA | = PIX_CLK_LONG = RX_CLK（LONG 编码） | = DCLK_DATA（RX_CLK） | CLKGEN.v:173, 179-184 | | CLKA_L/CLKA_R | SD_CLK_INV = ~SD_CLK | SD_CLK_INV = ~SD_CLK（= ~DCLK_DATA） | DTCTL.v:773/777+847/849；tcl:74 | | CLKB_L/CLKB_R | SD_CLK_INV（与 CLKA 同源，单泵） | DPLC_CLK = ~PIX_CLK_LONG（第二棵钟树，双泵） | DTCTL.v:774-780+848/850；tcl:75 | | DPLC_CLK | — | SP ? DPLC_CLK_SHORT : DPLC_CLK_LONG；LONG=~PIX_CLK_LONG | CLKGEN.v:246,245 | - 采样关系差异（事实 + 推演）： - 1P = 单泵：4 个输出端口（CLKA_L/R、CLKB_L/R）全部由同一 SD_CLK_INV（= RX_CLK/2）驱动；a/b 两组数据被同一钟边沿采样。 - DPLC = 双泵：CLKA 钟（~DCLK_DATA=RX_CLK）与 CLKB 钟（DPLC_CLK=~DCLK_DATA，独立钟树）各驱动一组（a 组 DB0/2/4、b 组 DB1/3/5），两泵合并吞吐 2×。CLKB 有自己独立的钟树 —— 这正是 DPLC CLKB skew 问题（S3）的物理根源。 - 推演（待验证）：1P 面板钟 = RX_CLK/2、DPLC 面板钟 = RX_CLK 的\"泵\"语义与面板侧像素吞吐的精确对应，需设计/系统确认。 ##### 0.4 模式选择信号（事实） - DTCTL.v:476：assign DPLC_MODE_TRUE = ((SEL == 3'b011) | (SEL == 3'b001)) & DPLC_MODE;（注释：DPLC only enable @960/720ch）。 - DTCTL.v:477：assign PANEL_DPLC_CLK_SEL = DPLC_MODE_TRUE;。 - CLKGEN.v:13,78,111：PANEL_DPLC_CLK_SEL 进 CLKGEN，作 u_gate_ICG_DCLK_DATA_DPLC 使能与 u_gate_MUX_SD_CLK.S 选择。 ##### 0.5 当前 skew 数据（事实，1015 live csv） SYNTHESIS/top/sta/post/pt/summary/latest/report_sd_busskew.csv（10 corner × 10 组）： - DPLC CLKB margin_b_min 全 10 角出窗（左界 −0.9）： - sd_l_dplc_margin_b_min：−3.418 / −3.742 / −3.511 / −1.229 / −1.467 / −1.321 / −2.106 / −1.799 / −2.051 / −1.883（wc_cworst…tt_typical）。 - sd_r_dplc_margin_b_min：−3.289 / −3.520 / −3.356 / −1.167 / −1.353 / −1.240 / −1.847 / −1.710 / −1.911 / −1.776。 - 合 l+r 范围：−3.74 ~ −1.17（最差 wc_cbest −3.742）。 - sd_l/r_1p_margin_*（1p，窗 [−3.5:+3.5]）：全角全行在窗内（最差 sd_l_1p_margin_b_min wc_cworst −2.024）。 - report_phy_busskew.csv：report_timing_rx0_00_min.rpt lt_typical_m40 = −0.001051（真实亚皮秒 min 路径违例）；report_timing_rx0_00_max.rpt 与四份 sd_*_clk_a/b rpt 均正常出数（如 wc_cworst sd_l_1p_clk_a 8.299 ns）。 > 口径核验（事实）：get_sd_busskew.pl:131/133 margin_b_min = data_b_min − clk_b_max。复算：sd_l_dplc_b_min(wc_cworst)=4.098762 − sd_l_dplc_clk_b_max(wc_cworst)=7.516915 = −3.418153（与 csv 精确吻合）。负 margin = 最早数据到达早于最晚钟沿（源同步失衡）。 > 代际对比（事实）：script/_skew_最终核验.md S3（1008v4 包，10-09 终审）DPLC CLKB margin_b_min 出窗 −1.93~−6.42（最差 wc_cbest −6.42）。1015 live 为 −3.74~−1.17，较 1008v4 改善约 2.7 ns，但仍在窗外 —— DPLC CLKB 仍是活跃签核项。 ##### 0.6 约束 check 位置（事实） - set_max_delay 14 -to {CLKA_L/CLKB_L/CLKA_R/CLKB_R}：SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl:227-230（t2 插入 5 行 NOTE 后），注释 STATUS: NOT YET CONFIRMED OK, 2026-09-17 by ymzhu。check 路径主源 = LC_CPUWR/R_REG05_F_reg_7_ → 四输出端口（rpt 实证，见 .../rpt/skew/report_timing_sd_l_dplc_clk_b.rpt 多条 Startpoint: .../R_REG05_F_reg_7_）。 - 参考 2M23（report_timing_skew_sd.tcl:40-43）：2M23 用 set_output_delay 0.5 + set_max_delay 14 -to CLKA_L/CLKB_L，其 working slack 7.732434 = 14 − 6.267566 arrival，证明 check 就是那条 set_max_delay 14。 --- #### 2.1.2 1. Q1 —— 1P@5G / DPLC@3G 应该怎么办（可执行动作清单） ##### 1.1 频率目标换算（事实 + 推演） | 模式 | 目标 data_rate | RX_CLK（base / ×1.05 STA） | period（base / STA） | 面板钟 | 相对 4K180(4.47G/4.47ns) | |---|---|---|---|---|---| | 1P | 5G | 250 / 262.5 MHz | 4.00 / 3.81 ns | SD_CLK=RX/2=125/131MHz（单泵） | 频率 +17.4%、周期 −14.8% | | DPLC | 3G | 150 / 157.5 MHz | 6.67 / 6.35 ns | CLKA=CLKB=RX=150/157.5MHz（双泵） | 频率 −29.5%、周期 +41.7% | - 事实：上表 base 值来自 0.1 公式；STA 值（262.5/157.5）来自 clk_period.tcl:15/19 注释；当前 SDC 周期变量已就位（0.2）。 - 推演（待验证）：DPLC@3G 时 RX 域是否同步降到 3G（整芯片 157.5MHz），还是仅 DPLC 面板钟降（RX 仍 5G、DPLC_CLKP 仅作 multicycle budget）——两种口径下 CTS/报告范围不同，需设计/jjlu 确认。DPLC_CLKP 是约束级变量（用于 set_max_delay $DPLC_CLKP*2），而 netlist 里物理 DPLC_CLK=~DCLK_DATA（=RX_CLK），两者口径是否一致需确认。 ##### 1.2 换频率对 STA 的影响（原理） 1. 换频率必重 CTS：时钟树插入的绝对 skew 基本不变，但占周期比变化；周期变短 → 占比翻倍。4.47G→5G（周期 4.47→3.81ns，−14.8%）时，同一绝对 skew 占周期比 +17%；CTS 以\"周期分数\"为目标优化，故必须重跑 CTS（compile_ultra），不能只改 period 复用旧树。 2. set_max_delay 14（绝对 ns）：14 是寄存器→输出端口的绝对 pad 接口 budget（bandwidth/slew 性质），不是周期数。5G 下 14ns=3.67 周期、3G 下=2.20 周期。是否随 5G/3G 规格变 → 需系统规格确认（与 t3 的 14 论证联动：t3 已论证 14 为 pad 接口绝对预算，倾向保持 14，除非系统规格改 pad 时序预算）。 3. margin 窗（绝对 ns）：1p [−3.5:+3.5]、dplc [−0.9:+4.1]（merge_sd_busskew.pl:61-77）。周期变短时同一绝对窗覆盖更少周期 → 相对更紧（5G 下 1p 窗 ≈ ±0.875 周期，3G 下 ≈ ±0.525 周期）。是否随规格重定 → 需系统规格确认（窗是 data−clk 的绝对采样容差，应由面板/接口 spec 定，不由频率单方面推）。 4. min_pulse_width / multicycle 随周期缩放：set_min_pulse_width 0.73（DCLK_DATA_*/SD_CLK_DPLC_*/DPLC_CLK_* family，ip_cons:241-257）与 set_min_pulse_width 2（NORMAL/SD family，ip_cons:233-238）是绝对 ns 脉宽 budget，周期变则实际脉宽变（5G 下 DCLK_DATA 脉宽≈1.905ns、3G≈3.33ns（base，STA 角 ≈3.18ns）），需按新周期重定；set_max_delay [expr $DPLC_CLKP*2]（ip_cons:369/384/526-529）随 DPLC_CLKP 自动缩放，前提是 DPLC_CLKP 指向正确周期。 ##### 1.3 动作清单（四类全覆盖） | # | 类别 | 动作 → 文件/命令 → 原因 | |---|---|---| | 约束 C1 | 约束 | 确认/锁定 RX_CLKP=3.81（5G）→ clk_period.tcl:15（PT MARGIN=1.00）→ 5G 档 base 周期，含 1.05。已设，核对 PT 跑批实际读入值（read_sdc.log）。 | | 约束 C2 | 约束 | 确认/锁定 DPLC_CLKP=6.35（3G）→ clk_period.tcl:19 → DPLC 面板钟 3G 档 budget。已设，核对；并确认 DPLC@3G 口径（1.1 推演）。 | | 约束 C3 | 约束 | set_max_delay 14 -to {CLKA_L/CLKB_L/CLKA_R/CLKB_R} → ip_cons/HK1V11_digital_top.tcl:227-230 → 是否随 5G/3G 变：需系统规格确认（绝对 pad budget，倾向保持 14，联动 t3）。 | | 约束 C4 | 约束 | set_min_pulse_width 0.73（DCLK_DATA_*/SD_CLK_DPLC_*/DPLC_CLK_*）→ ip_cons:241-257 → 按 5G/3G 新周期重定（脉宽随周期缩放，0.73 是绝对 budget）。 | | 约束 C5 | 约束 | set_min_pulse_width 2（NORMAL/SD family）→ ip_cons:233-238 → 同上，按新周期重定。 | | 约束 C6 | 约束 | set_max_delay [expr $DPLC_CLKP*2]（DPLC multicycle）→ ip_cons:369,384,526-529 → 随 DPLC_CLKP 缩放；核对 DPLC_CLKP 指向正确周期（C2）。 | | 约束 C7 | 约束 | 历史脉络核对：pending_constraints_SD_output_20260917.tcl（前 20260916.tcl，项目 modify-log 目录）是 set_max_delay 14 的引入处 → 确认已并入 ip_cons:227-230，历史文件保留不动（只读参考）。 | | CTS T1 | CTS | 重跑 CTS（compile_ultra，10 corner）→ 换频率必重（1.2-1：绝对 skew 不变、占周期比翻倍）。5G 相对 4K180 周期 −14.8% → skew 占比 +17%。 | | CTS T2 | CTS | DPLC CLKB 树重平衡/去长绕线（PR/ECO）→ 把 DPLC_CLK→CLKB 的 clk_b_max（当前 ~9.5-12ns）压向 data 包络 → 直接处置 DPLC CLKB 出窗（S3 修复选项 1）。 | | CTS T3 | CTS | 保证 5G 下 DCLK_DATA/DPLC_CLK/SD_CLK 脉宽 ≥ 重定后的 min_pulse_width（C4/C5）→ CTS 上 size 约束。 | | 报告 R1 | 报告 | phy skew 全 corner：SYNTHESIS/top/sta/post/common/report_timing_skew_io.tcl（isprx+io）→ report_phy_busskew.csv（10 corner×10 组）。 | | 报告 R2 | 报告 | sd skew 全 corner：report_timing_skew_sd.tcl → report_sd_busskew.csv（10 corner×16 行）。重点盯 sd_{l,r}_dplc_margin_b_min。 | | 报告 R3 | 报告 | setup/hold 全 corner：PT 标准 report_timing（.../rpt/setup/、.../rpt/hold/）。5G 下 setup 更紧、3G 更松。 | | 报告 R4 | 报告 | 10 corner 全覆盖：wc_cworst/cbest/typical_125、lt_cworst/cbest/typical_m40、ml_cbest_125、tt_cworst/cbest/typical_25（与 0.5 csv 列一致）。 | | RTL L1 | RTL | PANEL_DPLC_CLK_SEL 选择逻辑 → DTCTL.v:476-477（DPLC_MODE_TRUE=((SEL==011)|(SEL==001))&DPLC_MODE）→ 确认 5G(1P)/3G(DPLC) 模式下 SEL/DPLC_MODE 配置正确进入对应模式，无误进 DPLC。 | | RTL L2 | RTL | R_REG05_F[7]（SD 输出 check 源）→ 确认其配置写入在 5G/3G 下时序收敛；与 G10 的 set_max_delay $DPLC_CLKP*2（ip_cons:526-529，R_REG06_F_reg_7*/R_REG00_F_reg_6*→U_DPLC_DATA_GEN）联动。 | | RTL L3 | RTL | 两级同步器亚稳态裕量（rx0_00：dout_lane[0]→BUFFER_I/INDATA_SYNC，RX_CLK 域）→ 5G(262.5MHz,3.81ns) 下同步器须 <1 周期 settle；MTBF 随频率指数下降，需评估 2-stage 在 3.81ns 下亚稳态裕量（推演：待验证，静态 MTBF 推演，不跑仿真）。 | | RTL L4 | RTL | CLKGEN.v:231-239 normal_clk 分频 → 1P 模式 SD_CLK=RX_CLK/2；确认 5G 下 normal_clk(125/131MHz) 的 setup/脉宽收敛（配合 C5）。 | ##### 1.4 推演汇总（全部标注：待验证） 1. DPLC@3G 的 RX 域口径（整芯片降 vs 仅面板钟降）→ 设计确认（1.1）。 2. DPLC_CLKP(3G budget) 与物理 DPLC_CLK(=RX_CLK) 的口径一致性 → jjlu/设计确认。 3. set_max_delay 14、margin 窗 [−3.5:+3.5]/[−0.9:+4.1] 是否随 5G/3G 规格重定 → 系统规格确认。 4. 两级同步器 5G 下亚稳态 MTBF → 静态推演/STA，不跑仿真。 5. 1P SD_CLK=RX/2、DPLC CLKA/CLKB=RX 的\"泵\"语义与面板像素吞吐的精确对应 → 设计确认（0.3）。 --- #### 2.1.3 2. Q2 —— \"skew 为负应该允许，可以解释吗？\" ##### 2.1 三态区分（负值的三种来源，互不混同） | 态 | 名称 | 物理/数学含义 | csv 实例（1015 live） | 出处 | 是否测量值 | 处置 | |---|---|---|---|---|---|---| | a | slack 为负 | 真实 min（hold）路径违例：slack = required − actual < 0 | report_phy_busskew.csv L3：report_timing_rx0_00_min.rpt，lt_typical_m40 = −0.001051 ns | report_phy_busskew.csv | 是 | 违例，必须 fix（hold 违例流程） | | b | sd margin 为负 | 源同步失衡：margin = data − clk；负 = 最早数据早于最晚钟沿（数据比时钟先到） | report_sd_busskew.csv L54：sd_l_dplc_margin_b_min : [-0.9:+4.1]，全 10 角 −1.17~−3.74（出左界） | report_sd_busskew.csv；_skew_最终核验.md S3 | 是 | 出窗违例，10-09 已升级签核项；需规格确认/CLKB 树 ECO | | c | 哨兵伪负 | 0/1000 解析哨兵：空 rpt → clk_min=1000 → margin = data − 1000 ≈ −99x | 09-16 事故：sd_l_1p_margin_a_max = −993.56（151 字节空 rpt，SEL-003/005） | report_timing_skew_sd.tcl:13-24 | 否 | 非测量值，出现即报警；修探针/约束（已修，当前 csv 无 −99x） | ##### 2.2 明确结论 - 负值是合法测量结果（允许存在）：skew / margin / slack 本质都是代数差（data−clk、required−actual），正负都是物理/数学事实，负号本身不是错误。 - 但\"允许\" ≠ \"允许忽略\"——必须按态分流处置： - 态 a（slack<0）= 时序违例 → 进 fix 流程（hold/setup 违例，不可带病放行）。 - 态 b（margin 出窗）= 出窗 → 出窗即需处置（S3 已升级签核项）；先核规格（DB 是否在 CLKB 下一拍采样、是否应按真实倍率补 multicycle/改窗，_skew_最终核验.md S3 选项 2），再决定 ECO。 - 态 c（−99x）= 解析失败信号 → 不是测量值，出现即报警；处置对象是探针/约束（空 rpt），不是 RTL，也不是\"放行\"。 - 判定链（可操作）： 1. 先看是不是 −99x 哨兵（是 → 态 c，报警查探针/约束，非测量值）； 2. 否 → 区分是 slack 还是 margin； 3. slack < 0 → 态 a，违例必 fix； 4. margin → 看是否出窗：出窗 → 态 b，进规格确认/ECO；在窗内 → 通过（如 1p 全角全行在 [−3.5:+3.5] 内）。 > 一句话回答\"负 skew 允许吗\"：允许负值存在（合法测量），但不允许负值出窗/违例被忽略 —— 负 slack 必 fix、负 margin 出窗必处置、−99x 必报警，三者处置路径不同，不可混同。 --- #### 2.1.4 3. 出处汇总 | 事实 | 出处 | |---|---| | 数据率公式 / 工作档 | 任务背景；clk_period.tcl:14-19 注释 | | RX_CLKP=3.81(5G)/DPLC_CLKP=6.35(3G)/MARGIN | SYNTHESIS/common/tcl_dir/common/clk_period.tcl:1-5,14-19 | | 1p/dplc 时钟真值 | CLKGEN.v:173,231-239,242-249,245-246；DTCTL.v:476-477,773-780,847-850；report_timing_skew_sd.tcl:65-76 | | set_max_delay 14 / STATUS NOT YET CONFIRMED | ip_cons/HK1V11_digital_top.tcl:225-230 | | check 源 R_REG05_F_reg_7_ | .../rpt/skew/report_timing_sd_l_dplc_clk_b.rpt（多 Startpoint 行） | | 2M23 参考（check=14） | report_timing_skew_sd.tcl:40-43 | | margin 公式 / 窗 | get_sd_busskew.pl:120-133；merge_sd_busskew.pl:61-77 | | 当前 skew 数据（DPLC CLKB 出窗 −3.74~−1.17） | report_sd_busskew.csv L54-56（1015 live） | | rx0_00_min 亚皮秒违例 −0.001051 | report_phy_busskew.csv L3（1015 live） | | DPLC CLKB 终审 −1.93~−6.42 / 三态 / 哨兵 | script/_skew_最终核验.md S1-S3（1008v4，10-09） | | 哨兵 −993 事故与修复 | report_timing_skew_sd.tcl:13-24 | ---"
   },
   {
    "id": "3-2M23-拷贝残留全量审计报告原文",
    "level": 2,
    "title": "3. 2M23 拷贝残留全量审计（报告原文）",
    "text": ""
   },
   {
    "id": "31-HK1V11-工作区-2M23-内容全量审计报告",
    "level": 3,
    "title": "3.1 HK1V11 工作区 2M23 内容全量审计报告",
    "text": "> 报告日期：2026-10-19 > 审计对象：E:/project/HK1V11（HK1V11 芯片项目，live 树 = 工作区根 SYNTHESIS/，1015 代） > 只读参考：E:/project/HV2M23（2M23 = HV2M23，另一颗芯片，用于确认 2M23 侧原始口径，只读不改） > 审计范围（边界）：docs/、back_ppt/、script/（含 _skew_*.md、_syn_1008_skew_说明.md、dc_1004_review/、_audit_*.md）、SYNTHESIS/（注释与文档性内容，不含 rpt 数据）、修改记录/、根级 *.md。 > 约束：只读审计，唯一写动作 = 新建本报告；script/_syn_*、pack_* 为历史服务器包归档，只列入清单、不读不改细节。 > 方法：对全部 in-scope 文本文件 grep 关键模式（2M23 / HV2M23 / 2P / 1P / 1p / dplc / latest_1p / latest_2p / POST_PT / set_max_delay 14），逐条核对 file:line 原文；对 2M23 侧（HV2M23 SDC/summary/RTL）做只读抽样确认原始口径；对 0909V2 历史包（pack_0909v2_extract）做 tar 清单核对 2p 文件是否存在。 --- #### 3.1.1 0. 结论摘要 核心结论：live 树（1015 代）功能面是干净的——SYNTHESIS 现役约束/脚本全部用 1V11 自己的 1p / dplc 模式命名 + 单 summary/latest（无 latest_1p/latest_2p 拆分、无 set_case_analysis，ip_cons 明确\"case_analysis → 否决 → 纯 per-clock MPW\"）。2M23 的\"1P/2P 双模式 + latest_1p/2p 分 run 目录\"命名只残留在文档层（学习笔记、历史包评估、2M23 参考文档）与少量注释态 SDC 行，绝大多数是合理的跨芯片对照或 2M23 专属参考文档，真正\"误导拷贝（需修）\"只有 2 处文件。 分类计数（in-scope 文件级）： | 分类 | 文件数 | 说明 | |---|---|---| | A：2M23 专属（保留/标注） | 3 | 2M23_postsim_method、2M23_reference_showcase、back_ppt/_gen_be_review_images.py | | B：合理跨芯片对比（保留） | ~30 | postsim 三文档、flow 评估、server_sync、README、SYNTHESIS 注释、back_ppt 生成器、review/audit 等 | | C：1V11 误导拷贝（需修/标注） | 2 文件 / 约 8 行 | 学习笔记 1P/2P 行；SDC 注释态 2M23 命名残留 | --- #### 3.1.2 ① 全量引用清单（文件 / 行 / 引用 / 分类） > 说明：每条给出 文件:行号 + 原文引用 + 分类。同一文件多处的，列代表性条目并标总计数。分类 ∈ {A：2M23专属(保留/标注) | B：合理跨芯片对比(保留) | C：1V11误导拷贝(需修)}。 ##### A. 2M23 专属（保留/标注） A1. 修改记录/2M23_postsim_method_20261012.md（2M23 命中 23 处） - 修改记录/2M23_postsim_method_20261012.md:1 # 2M23 后仿（gate-level + SDF）方法论调研 - :3 > 调研对象：E:\\project\\HV2M23（HV2M23 项目） - :88 3. STA 对照证据：每 corner latest_1p/latest_2p/rpt/ 下 ... - :108 ...latest_1p/latest_2p、sdf/ 三份文件（约 11.4MB 各）——证据链可信。 - 分类：A（整篇以 2M23 为调研对象的参考文档，latest_1p/2p 是 2M23 真实目录布局，保留） A2. 修改记录/2M23_reference_showcase_20260917.md（21 处） - :1 # 2M23 参考组展示：SD 输出接口时序的正确做法（逐文件逐行）2026-09-17 - :15 环节3 perl 解析 + 场景分离（latest_1p / latest_2p 两套 run 目录） - :68 E:\\project\\HV2M23\\SYNTHESIS\\top\\sta\\post\\pt\\summary\\ 下只有 latest_1p 和 latest_2p 两个目录 - :71 2M23 实测数字（summary\\latest_1p\\report_sd_busskew.csv，wc_cbest_125 列） - 分类：A（2M23 参考样板文档，latest_1p/2p = 2M23 事实，保留） A3. back_ppt/_gen_be_review_images.py（2M23 命中 12 处） - :4 数据源全部为真实报告文件（server-reports/ 与 HV2M23/SYNTHESIS/） - :24 HV = r\"E:/project/HV2M23\"（t2 头部插入 4 行后） - :278 for mode, tag in ((\"2P\", \"2p\"), (\"1P\", \"1p\")):（t2 头部+函数标注后） - :280 csv_path = os.path.join(SR, \"postpt_summary\", f\"POST_PT_{mode}\", - :371 \"MARGIN 0.80 · DPSEL_I=1（2P）· RX_CLKP 10.71ns\", - :363/385/399 read_lines(f\"{HV}/SYNTHESIS/ip/syn_HV2M23_digital_top/...\")、HV2M23_digital_top_power.rpt - 分类：A（2M23 BE Review 图生成脚本本体，硬编码 HV2M23 路径 + POST_PT_2P/1P 布局，是 2M23 专属工具；1V11 真正生成器是 gen_1v11_*.py / gen_1008v3_*，不读 POST_PT_*。保留/标注：建议头部注明\"本脚本为 2M23 专用，1V11 勿调用\"） ##### B. 合理跨芯片对比（保留） B1. 修改记录/HK1V11_postsim_readiness_20261012.md（26 处） - :4 > 范围：E:\\project\\HK1V11（...）；对照项目 E:\\project\\HV2M23（2M23 已有完整后仿流程） - :58 | P0 | t_8b1lane（基础链路） | 对应 2M23 t_8b1lane；最小激励... | - :92 - 对照 2M23：HV2M23/SYNTHESIS/top/sta/post/sdf/ 有 3 个 SDF（typical_25c、cbest_125c、cbest_m40c）。 - :97 ## 3. HK1V11 与 2M23 结构差异对后仿的影响 - 分类：B（1V11 后仿就绪度盘点，全程\"对照 2M23\"做选型/结构比对，合理跨芯片对照） B2. 修改记录/HK1V11_postsim_preparation_plan_20261012.md（22 处） - :10 ## 0. 总路线（对照 2M23 蓝本） - :12 2M23 后仿 = run_pt_sdf.py 三 corner DUMP_SDF=1 ... HK1V11 沿用该骨架，差异项：无 DRDOD、有 DPLC... - :23 A2 ... 2M23 script/nospecify.cfg - 分类：B（1V11 后仿准备计划，\"对照 2M23 蓝本\"，合理） B3. 修改记录/HK1V11_postsim_case_build_20261013.md（16 处） - :33 SYNTHESIS/top/sta/post/pt/run_pt_sdf.py | 2M23 移植：三 corner 并行 DUMP_SDF=1 跑 PT ... - :87 ## 8. ymzhu 裁决（2026-10-14）：tb 三文件回滚 + 2M23 对照终审 - :89 裁决：... 准绳：2M23 没改的 tb 文件 HK1V11 不改；后仿 tb 侧以 2M23 服务器原文为唯一答案。 - 分类：B（1V11 case 构建记录 + 2M23 对照终审，合理） B4. 修改记录/CONTEXT_HANDOFF_20260917.md（5 处） - :21 2. 输出端口的 clock-to-out → set_max_delay 14（照抄 2M23 L657-660） - :130 | Round 4 (0917夜) | 要不要 case_analysis | 讨论后否决 | per-clock MPW，无 case | 2M23_reference_showcase_20260917.md | - :182 | 2M23 式分两个网表/run | 不需要，一次 run 全覆盖 | 彦铭 | - 分类：B（交接文档，\"照抄 2M23 L657-660\" 是正确继承 set_max_delay 14 口径；\"2M23 式分 run 不需要\" 明确 1V11 不走 2M23 的 latest_1p/2p，合理且澄清性强） B5. 修改记录/skew_probe_audit_20260917.md（10 处） - :56 | 场景分离 | latest_1p / latest_2p 两个 run 目录分别出 1p/2p 报表 | 单 run，-add 双模式时钟混传播 | dplc 分组需补 | - 分类：B（2M23 分 run vs 1V11 单 run 的对照，明确差异，合理） B6. 修改记录/skew_sd_busskew_minus900_rootcause_20260916.md（9 处） - :127 HV2M23 是靠 latest_1p / latest_2p 两个 run 目录分别出报表的，1V11 需要时照此办理。 - 分类：B（负 900 哨兵根因分析，引用 2M23 做法作参考，合理） B7. 修改记录/pending_constraints_SD_output_20260917.tcl（15 处，注释） - :137 # latest_1p/latest_2p directory split like HV2M23): it is ONE constraint in - :180 # duplication, no latest_1p/2p directories, no 4 runs. HV2M23 needed the - 分类：B（约束 tcl 注释解释\"1V11 是单一约束、不像 HV2M23 分 latest_1p/2p\"，澄清性强，保留） B8. 修改记录/CHANGES.md（40 处） - :759 5. 常见坑：... 多模式评估按 rep_dir_/ 分目录（HV2M23 六模式先例：1P/2P×normal/dplc/drdod） - 分类：B（变更总览，\"HV2M23 六模式先例：1P/2P×...\" 明确标注为 2M23 先例，合理） B9. docs/HK1V11_流程准备评估报告_PACK_TAR_0909V2.md（6 处） - :4 > 评估基线：《ASIC IP Synthesis & Integration Flow 工具使用指南》（HV2M23 流程规范）+ 两场培训会议纪要 - :100 ## 四、已知坑对照（HV2M23 13 条 → 1V11 现状） - :106 | 3 | 2P 版 skew 报告脚本缺失 | 1V11 有 2p_l0/2p_l1 报告文件（但内容无效） 结构在 | - 分类：B（0909 包流程评估，以 HV2M23 为基线逐条对照；:106 经核验属实——0909V2 历史包确含 report_timing_sd_l_2p_l0/l1_*.rpt（见 ④-保留项 D3），是历史包事实而非误导。保留） B10. back_ppt/gen_1v11_images.py（2 处） - :4 作图规范完全复用 _gen_be_review_images.py（2M23 BE Review 风格） - :127 B) max_delay 14 x4 口（= 2M23 L657-660 原值） - 分类：B（1V11 图生成器，注明\"复用 2M23 风格\"+\"=2M23 原值\"，合理） B11. back_ppt/gen_1008v3_csv2png_k3.py（4 处） - :2 # gen_1008v3_csv2png_k3.py — csv→PNG 批量转换（1:1 复刻 2M23 to-signoff 样例表格样式，零分析零加工） - :164 # 完全照抄 2M23 style_violation：正=深墨 INK，0=绿，负=红加粗+红底 - :249 # ③ skew：1P + DPLC 合一张图，行标签带规格窗，出窗红底加粗 - :310 \"SD skew margin, 1P 规格 [-3.5,+3.5] / DPLC 规格 [-0.9,+4.1] ns\", - 分类：B（1V11 图生成器，\"1:1 复刻 2M23 样式/配色\" 合理；:249/:310 图内标注用大写\"1P\"，数据键实为小写\"1p\"——属图表标签风格沿用，非模式语义错误，见 ④-D4 低优先备注） B12. back_ppt/gen_variants.py（3 处） - :4 A. TEAL（2M23 原版，已用） B. 藏蓝 NAVY C. 深灰墨 INK - :21 \"A_teal\": {\"main\": (14, 124, 107), \"sub\": (217, 242, 236)}, # 2M23 原版 - 分类：B（配色变体，\"2M23 原版 TEAL\" 是样式继承，合理） B13. back_ppt/gen_power_compare_hk11.py（5 处） - :4 # HV2M23/HV3310B1/HV1V21 = HV2M23/back_ppt/gen_power_compare_vertical.py（PowerPro LVT） - :16 [\"HV2M23 (opt)\", \"1.8G\", \"145\", \"170352\", \"1L\", \"8.91\", \"9.672\", \"9.571\"], - :55 ... 其余=后仿（gate level）：HV2M23/3310B1/1V21=back_ppt LVT，HV1V22=Nexchip 145nm ... - 分类：B（多芯片功耗对比表，含 HV2M23 数据行，属跨芯片对比，合理） B14. back_ppt/gen_powerpro_hk11_image.py（2 处） - :3 # 风格同 HV2M23 back_ppt（teal 表格）。 - :8 # 不乘 1.05 —— 1.05 是 2M23 clk_period.tcl 里 STA 时钟周期的 5% margin， - 分类：B（功耗图，\"风格同 2M23\"+\"1.05 是 2M23 的 STA margin\" 解释正确，合理） B15. back_ppt/gen_1v11_v3.py（1 处） - :76 [\"配置位豁免\", \"体系升级\", \"2M23 同款毯式方案，新配置位自动覆盖，不再逐条补丁\"], - 分类：B（1V11 汇报图，\"2M23 同款毯式方案\" 合理） B16. README.md（2 处） - :13 数据率换算因子 = 20bit：RX 数据通路位宽（LINK_LOGIC.v INDATA[19:0]），不是颜色深度（vs HV2M23 doutx[17:0] = 18bit）。公式 data_rate(G) = RX_CLK(MHz) × 20 / 1000，不乘 1.05 - :14 功耗评估口径 = Initial Design（...与 HV2M23 back_ppt 约定一致）。HK1V11 无 DRDOD 功能（2M23 有），跨芯片对比图 DRDOD 列填 \"-\"。 - 分类：B（README 明确 1V11=20bit vs 2M23=18bit 的差异，跨芯片对照，合理且是 1V11 口径的正面澄清） B17. server_sync_0918v1.md（2 处） - :13 | 3 | 旧注释块（ip_cons L105-131 一带，引用 2M23 时钟名的注释段） | 保持注释状态，未启用 | 无 | - :18 - 端口预算取 14ns（照抄 2M23 L657-660 原值），不是 12/12.7。 - 分类：B（服务器同步记录，\"引用 2M23 时钟名的注释段保持注释\" + \"照抄 2M23 14\"，合理） B18. server_sync_1013v1.md（3 处） - :8 > 理由：2M23 对应文件未做此类修改，HK1V11 不自行发明改法；后仿 tb 侧处理以 2M23 服务器原文为唯一准绳。 - :66 | DV_TCON_C/script/check.py | ... | run_tc.sh:85 引用，原先缺失（2M23 逐字节拷入） | - 分类：B（同步记录，\"以 2M23 原文为准绳\"+\"2M23 逐字节拷入 check.py\"，合理） B19. SYNTHESIS/top/sta/post/common/report_timing_skew_sd.tcl（7 处，现役 skew 脚本注释） - :36 # (ip_cons L105-131 block fully commented, still referencing 2M23 clock - :40-42 # HV2M23 measures the same thing successfully because it constrains these ports: HV2M23_digital_top.tcl:647-658 set_output_delay 0.5 + set_max_delay 14 -to CLKA_L/CLKB_L. - :59 # PROBE RULE (ref HV2M23 SYNTHESIS/top/sta/post/common/report_timing_skew_sd.tcl:37-42,80-83) - :89-91 # NOTE: there is no DPLC/2p data file set here. The _dplc_ rows of ... (HV2M23 does this with separate latest_1p / latest_2p run dirs). - 分类：B（现役 skew 抓取脚本，注释引用 2M23 作探针规则/口径依据；:89-91 明确\"1V11 无 2p 数据文件\"，澄清性强，合理） B20. SYNTHESIS/top/sta/post/pt/archive_pt_history.py / run_pt_sdf.py / run_summary - archive_pt_history.py:6 Structure aligned with HV2M23. - run_pt_sdf.py:47 # TODO: project env file at server $PROJECT_PATH root (2M23 uses cshrc.HV2M23); HK1V11 candidates: HK1V11.env / cshHK1V11.VM - run_summary:9 # 20260910: summary run dirs now go under history/ (aligned with HV2M23); - 分类：B（现役 PT 脚本，\"aligned with HV2M23\" 目录布局对齐，合理） B21. SYNTHESIS/common/ip_cons/HK1V11_digital_top_中文复盘_20261016.tcl（6 处，SDC 中文复盘） - :42 # max_delay 14 (8) | 输出口 clock-to-out 总预算 | 照抄 2M23 tcl:657-660；ch10 案例12 - :132 # 1.05 那个数是 2M23 的 STA 时钟周期 5% margin（设计约束约定），不是物理因子。 - :269-272 # 层级 L102 用了 2M23 的 LINK_LOGIC/CLKGEN（1V11 应是 LC_CLK_RST_GEN/CLKGEN）、时钟名是 2M23 的 RX_CLK_DIV1P5。 - :346 # 【会议速答】输出口 clock-to-out 预算照抄 2M23=14 - 分类：B（SDC 复盘文档，\"照抄 2M23=14\"+\"1.05 是 2M23 margin\" 口径正确；:269-272 明确指出注释块用了 2M23 的 LINK_LOGIC/RX_CLK_DIV1P5，是澄清性说明——保留） B22. SYNTHESIS/ip/syn_HK1V11_digital_top/powerpro/sdc/HK1V11_digital_top.tcl（1 处） - :324 #---- BLANKET : quasi-static config registers (2M23 ip_cons L666 pattern) ---- - 分类：B（PowerPro SDC 注释，\"2M23 ip_cons L666 pattern\" 跨芯片引用，合理） B23. script/_review_postsim_1013_glm.md / _1013_k3.md / _1014_k3.md（各含 2M23 残留扫描） - _review_postsim_1013_glm.md:121 ### 6.4 2M23/HK2M21/HK600A 残留 — PASS - _review_postsim_1013_k3.md:90 2M23/HK600A/HV1V22 残留扫描（全部 157 变更文件）：存活命中均为有意注释引用 - _review_postsim_1014_k3.md:89 2M23 对应文件 HV2M23/DV_TCON_C/top/tb/base_test.sv:177-237 存在完全同构裸引用且 2M23 后仿已实证跑通 → 风险等级等同 2M23 - 分类：B（后仿评审，\"2M23 残留扫描 PASS / 2M23 同款 / 2M23 准绳\"，合理） B24. script/_audit_day_1008_k3.md / _site_ux_k3.md / _daily_slim_qwen.md - _audit_day_1008_k3.md:54 skew 1P+DPLC 合并单表（图核验，1P/DPLC 合并是 1V11 图风格） - _site_ux_k3.md:61 注意条目必须按 1V11 脚本实读重写，不能照抄 2M23 的 39 条 - _daily_slim_qwen.md:38 | 4 | 0917 L99-277 | 定版段 + 2M23 参考组 + 深夜定稿 | 已清理——无新发现 | - 分类：B（审计/站点/日报，\"不能照抄 2M23\"+\"2M23 参考组\" 合理） B25. script/_dplc_deep_k3.md / _dplc_final.md / _dPLC_deep_glm.md / _1v11_vs_1v22_*.md - _dplc_final.md:19 架构差异（1）：1V11 全速 PIX_CLK 串行计算 + DTCTL 双相触发器上总线；1V22 半速率 1P 并行域 + 输出级去寄存器化 - 分类：B（1V11 vs 1V22 的 DPLC/RTL 对比——此处 \"1P/2P 双线、CLK_1P、SR_2P\" 是 1V22 的 RTL 信号命名，与 2M23 无关，属合理跨芯片对比，保留） ##### C. 1V11 误导拷贝（需修/标注） C1. docs/HK1V11_后端综合集成流程_学习笔记.md（\"1P/2P\" 命中 8 处） 该文档是\"1V11 流程评估知识底座\"，源自一份\"脱敏自 HV2M23\"的指南（:10 自述\"1V11 评估时必须以 1V11 自己的约束/库/corner 为准，不能照抄\"）。但多处把 2M23 的 1P/2P 双模式 + latest_1p/latest_2p 分 run + set_case_analysis 直接写进流程骨架/POSTPT 章节，读起来像 1V11 自己的流程——而 1V11 实际是 1p/dplc + 单 summary/latest + 否决 case_analysis（per-clock MPW）。这是本次审计中最主要的误导拷贝。 - :23 → APR 布局布线 → postPT（10 corner 全量，1P/2P 各一轮） ← 需改：1V11 无 1P/2P，实为 1p/dplc - :106 - 1P/2P 双模式：set_case_analysis 固定 DPSEL_I 切换，各跑一轮，报告拆 latest_1p/latest_2p。 ← 需改：1V11 已否决 case_analysis（ip_cons L359），用 per-clock MPW，单 summary/latest 无 1p/2p 拆分 - :130 - 附录便捷改造：...；summary latest_1p/2p 拆分。 ← 需改：1V11 单 summary/latest - :213 7. 1P/2P（或对应多模式）：case_analysis 开关、报告 latest_1p/2p 拆分、skew 分组脚本与 perl 抓取层期待文件名是否对齐（2P 脚本缺失先例）。 ← 建议：明确 1V11=1p/dplc（该句已有\"（或对应多模式）\"软化，但 case_analysis/latest_1p2p 描述仍为 2M23 口径） - :6 进阶子站：advanced-design/（1P/2P 双模式约束专题 7 页） ← 可保留（描述源指南专题），建议加\"（2M23 术语，1V11 对应 1p/dplc）\" - :182 ## 三、进阶专题：1P/2P 双模式约束（advanced-design 7 页精髓） ← 可保留（2M23 专题），建议标题加\"（2M23 术语）\" - :184 问题本质：...1P 下 lane1 被 RTL 复位（N_RST_NLOCK1 = N_RST & (LOCK_FREQ1_DEB & DP_SEL)，DP_SEL=0 → lane1 恒复位）不工作...；2P 下同一族路径真实工作必须真查。 ← 可保留（2M23 模式语义），建议注明\"此为 2M23 1P/2P 语义，1V11 的 1p/dplc 语义不同\" - :167 / :178 2P 版 skew 报告脚本缺失... ← 保留（属\"HV2M23 13 条已知 bug\"清单，是 2M23 侧事实） - 分类：C（:23/:106/:130 读作 1V11 流程但用 2M23 1P/2P+latest_1p2p+case_analysis 口径，需修/标注；:6/:182/:184 描述 2M23 专题，建议标注） C2. SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl（现役 SDC，注释态 2M23 命名残留）+ 同构拷贝 powerpro/sdc/HK1V11_digital_top.tcl + 中文复盘_20261016.tcl 现役 SDC 的注释块（## 全注释、非功能）保留了 2M23 的层次名 + 时钟名，而 1V11 现役方案已改用 LC_CLK_RST_GEN/CLKGEN + dplc_pin 过程（下方活跃行）。属\"2M23 拷贝残留\"（注释态），需标注防误用。 - HK1V11_digital_top.tcl:131 ##set DPLC_CLK_AUX_SHORT_PIN（t2 后行号） [get_pins u_LOGIC_CENTER/LINK_LOGIC/CLKGEN/u_gate_BUF_DPLC_CLK_DIV1P5/BUFX2/O] ← LINK_LOGIC/CLKGEN 是 2M23 层次（1V11=LC_CLK_RST_GEN/CLKGEN） - :139 ##create_generated_clock -name DPLC_CLK_DIV1P5 -edges {2 4 5} -source $RX_CLK_PIN $DPLC_CLK_DIV1P5_PIN -master_clock RX_CLK -add ← DPLC_CLK_DIV1P5 为 2M23 时钟名 - :141-144 ##create_generated_clock -name CLKA_L_NORMAL -divide_by 2 -source $RX_CLK_DIV1P5_PIN $CLKA_L_PIN -master_clock RX_CLK_DIV1P5 -invert -add（CLKA_L/CLKB_L/CLKA_R/CLKB_R 共 4 条） ← RX_CLK_DIV1P5 为 2M23 时钟名 - :147-150 ##create_generated_clock -name CLKA_L_DPLC ... $RX_CLK_DIV1P5_PIN / $DPLC_CLK_DIV1P5_PIN ...（CLKA/CLKB_L/R_DPLC 共 4 条） - 同内容亦见：SYNTHESIS/ip/syn_HK1V11_digital_top/powerpro/sdc/HK1V11_digital_top.tcl:129-150、SYNTHESIS/common/ip_cons/HK1V11_digital_top_中文复盘_20261016.tcl:278-288（t2 后行号） - 分类：C（注释态 2M23 命名残留，需标注；注：此处 \"1P5\"=1.5 数值（÷1.5 分频），不是 2M23 的 \"1P\" 模式，勿误判——见 ④-D1） --- #### 3.1.3 ② 2M23 vs 1V11 关键差异表 | 维度 | 2M23（HV2M23，只读确认） | 1V11（HK1V11，live 1015） | 证据（file:line） | |---|---|---|---| | 模式命名 | 1P / 2P（双 lane 场景，case_analysis 固定 DPSEL_I 切换） | 1p / dplc（无 2P；per-clock MPW 替代 case_analysis） | 2M23: back_ppt/_gen_be_review_images.py:278 (\"2P\",\"2p\"),(\"1P\",\"1p\")（t2 后行号）；1V11: report_sd_busskew.csv 行名 sd_{l,r}_{1p,dplc}_*；ip_cons 中文复盘:362 \"case_analysis→否决→纯 per-clock MPW\"（t2 后行号） | | RX 数据位宽 | 18 bit（doutx[17:0] / I_INDATA[17:0]） | 20 bit（LINK_LOGIC.v INDATA[19:0]） | 2M23: HDL/.../CSPI_CMD_ALIGN_L0.v:104 I_INDATA_D1[17:0]；1V11: README.md:13 | | 数据率换算 | data_rate(G) = RX_CLK(MHz) x 18 / 1000 | data_rate(G) = RX_CLK(MHz) x 20 / 1000（不乘 1.05） | README.md:13 | | 时钟集合（SD 输出） | CLKA_L_RX0_1P / CLKB_L_RX0_1P / CLKA_R_RX0_1P / CLKB_R_RX0_1P（1P 后缀）+ RX0_CLK_DIV1P5 / _1P / _ADJ 分频链 | CLKA_L / CLKB_L / CLKA_R / CLKB_R（无 1P 后缀）；DPLC 走 DPLC_CLK_1P5_SHORT / DPLC_CLK_SHORT_DIV（1P5=1.5 分频，非模式） | 2M23: HV2M23_digital_top.tcl:137-140,591-600；1V11: HK1V11_digital_top.tcl:189-214（t2 后行号） | | SD 输出约束 | set_output_delay -clock CLKA_L_RX0_1P -min 2.6 [get_ports DBL*]（依赖端口 generated clock，多为注释失效）+ set_max_delay 14 | set_max_delay 14（不依赖端口时钟，自洽；照抄 2M23 L657-660 原值，STATUS: NOT YET CONFIRMED OK） | 2M23: HV2M23_digital_top.tcl:591-600(output_delay)+:647-658(max_delay 14)；1V11: 中文复盘:42,349,366（t2 后行号） | | skew csv 结构 | 16 条 sd 路径 max/min 的 data arrival，margin=data-clk；窗 1p[-3.5:+3.5] dplc[-0.9:+4.1] | 同结构，行名 sd_{l,r}_{1p,dplc}_{a,clk_a,b,clk_b}_{max,min}；10 组 x 10 角 | SYNTHESIS/.../report_sd_busskew.csv（实测行名） | | 目录布局（post/pt/summary） | latest_1p + latest_2p 两套 run 目录（分场景各出 summary，报表不混） | 单 summary/latest（一次 run，双模式时钟混传播，-add 分组） | 2M23: ls 实测 summary/latest_1p + latest_2p；1V11: ls 实测 pt/summary/latest/（仅单套） | | 后仿 case 命名 | t_8b1lane{,_wc,_bc,_dplc,_drdod_panel1}、t_8b2lane*、t_i2c_access_reg_{wc,bc} | t_8b1lane、t_reg_i2c_* 等；无 DRDOD（2M23 有） | 2M23: 2M23_postsim_method.md:80；1V11: HK1V11_postsim_readiness.md:101 | | skew 报告文件命名 | report_timing_sd_l_{1p,2p}_{l0,l1}_{a,b,clk_a,clk_b}.rpt（模式 x lane 拆分） | report_timing_sd_{l,r}_{1p,dplc}_{a,clk_a,b,clk_b}.rpt（模式拆分，无 l0/l1 lane 维——1V11 单 DTCTL 末级唯一） | 2M23 历史包: pack_0909v2_extract/.../report_timing_sd_l_2p_l0_a.rpt；1V11: report_timing_skew_sd.tcl:98-129 | 差异表关键结论： 1. 1V11 的 1p/dplc 不是 2M23 的 1P/2P——2M23 是\"双 lane（1P 单 lane 工作/2P 双 lane 工作）+ case_analysis 分 run\"，1V11 是\"1p（normal）/dplc（DPLC 时钟域）+ per-clock MPW 单 run\"。二者语义不同，不可互套。 2. 1V11 已否决 set_case_analysis（改 per-clock MPW），因此不需要 2M23 的 latest_1p/latest_2p 双 run 目录，live 树用单 summary/latest——这是 1V11 对 2M23 蓝本的正确偏离（CONTEXT_HANDOFF.md:182 \"2M23 式分两个网表/run 不需要\"）。 3. set_max_delay 14 是两芯片口径一致的继承（照抄 2M23 L657-660），属合理跨芯片复用，非拷贝错误。 --- #### 3.1.4 ③ 可执行修正清单（t1-fix 照单执行） > 原则：只标注/澄清，不删除（2M23 参考与 SDC 注释块均为已记录的历史对照，删除会丢失上下文）。所有改法均为加注释/改词，不动任何功能行、不动 rpt 数据、不跑仿真。被改文件末尾按 AGENTS.md 替换最新签名。 | # | 文件 | 位置 | 现状 | 建议改法（逐条可执行） | 严重度 | |---|---|---|---|---|---| | F1 | docs/HK1V11_后端综合集成流程_学习笔记.md | L23 | postPT（10 corner 全量，1P/2P 各一轮） | 改为 postPT（10 corner 全量，1p/dplc 各一轮），并就近加注：（2M23 指南原文为 1P/2P；1V11 实为 1p/dplc，无 2P） | 中 | | F2 | 同上 | L106 | 1P/2P 双模式：set_case_analysis 固定 DPSEL_I 切换，各跑一轮，报告拆 latest_1p/latest_2p。 | 改为：模式切换：2M23 用 set_case_analysis 固定 DPSEL_I 分 1P/2P 跑、报告拆 latest_1p/latest_2p；1V11 已否决 case_analysis（见 ip_cons 复盘），改用 per-clock MPW + 单 summary/latest，模式为 1p/dplc，无 latest_1p/2p 拆分。 | 中 | | F3 | 同上 | L130 | ...；summary latest_1p/2p 拆分。 | 改为 ...；summary 单 latest（1V11 无 latest_1p/2p 拆分）。 | 低 | | F4 | 同上 | L213 | 7. 1P/2P（或对应多模式）：case_analysis 开关、报告 latest_1p/2p 拆分、... | 改为 7. 模式拆分（1V11=1p/dplc，对应 2M23 的 1P/2P）：1V11 用 per-clock MPW（非 case_analysis）、单 summary/latest（非 latest_1p/2p）、skew 分组脚本按 1p/dplc 对齐... | 低 | | F5 | 同上 | L6 / L182 / L184 | 1P/2P 专题标题与 2M23 模式语义（lane1 复位/双 lane 工作） | 在 L6、L182 标题处加（2M23 术语，1V11 对应 1p/dplc）；在 L184 末尾加（以上为 2M23 1P/2P 语义；1V11 的 1p/dplc 语义不同，勿直接套用） | 低 | | F6 | SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl | L129-150 注释块前（t2 已加 NOTE 后） | 注释块用 2M23 层次 LINK_LOGIC/CLKGEN + 时钟名 RX_CLK_DIV1P5 / DPLC_CLK_DIV1P5 | 在注释块首行加：# 注意：以下 ## 注释块为 2M23 命名残留（LINK_LOGIC/CLKGEN、RX_CLK_DIV1P5/DPLC_CLK_DIV1P5）；1V11 现役已改用 LC_CLK_RST_GEN/CLKGEN + dplc_pin 方案（见下方活跃行），本块仅作历史对照，勿启用。 | 低 | | F7 | SYNTHESIS/ip/syn_HK1V11_digital_top/powerpro/sdc/HK1V11_digital_top.tcl | L129-150（同 F6，t2 已加 NOTE 后） | 同 F6 | 同 F6 加同款注释（与 F6 保持一致，避免两份 SDC 漂移） | 低 | | F8 | SYNTHESIS/common/ip_cons/HK1V11_digital_top_中文复盘_20261016.tcl | L278-288（同 F6，t2 已加 NOTE 后） | 同 F6 | 同 F6 加同款注释（复盘文档已有 :269-272 说明，加一行指向即可） | 低 | 非修复（保留）项提示（以下不改）： - 所有\"照抄 2M23 L657-660 = 14\"、\"1:1 复刻 2M23 样式/配色\"、\"2M23 逐字节拷入 check.py\"、\"aligned with HV2M23\"——属合理跨芯片继承，保留。 - 2M23 专属文档（2M23_postsim_method.md、2M23_reference_showcase.md、back_ppt/_gen_be_review_images.py）——整篇 2M23 参考，保留（可选在 _gen_be_review_images.py 头部加\"2M23 专用\"标注，非必须）。 - SDC 中 \"1P5\"（DPLC_CLK_1P5_SHORT / DCLK_DIV1P5_SHORT）——=1.5 数值，非 1P 模式，不改。 --- #### 3.1.5 ④ 保留项说明（看着像拷贝、其实合理） D1. SDC 里的 \"1P5\" 不是 2M23 的 \"1P\" 模式 - 现象：HK1V11_digital_top.tcl 大量出现 DPLC_CLK_1P5_SHORT、DCLK_DIV1P5_SHORT、edges {2 4 5} 等。 - 判定：\"1P5\" = 1.5（÷1.5 分频时钟，1P5 的 P = point 小数点），是 1V11 自己的时钟名/数值，与 2M23 的 \"1P\"（单 lane 模式）无关。grep 时易被 \"1P\" 子串误命中，勿当 2M23 残留处理。 D2. \"1P/2P 双线 / CLK_1P / SR_2P / DATA*_1P\"（_dplc_*.md、_1v11_vs_1v22_*.md）是 1V22 的 RTL 命名，不是 2M23 - 现象：_dplc_final.md:19、_1v11_vs_1v22_hdl_*.md 出现 \"1P/2P 双线、CLK_1P、SR_2P/SL_2P、DATA0-5_1P\"。 - 判定：这些是 1V22（另一颗芯片）TOTAL_DTCTL 的 RTL 信号后缀（1V22 用半速率 1P 并行域），出现在\"1V11 vs 1V22 对比\"文档里，属合理跨芯片对比，与 2M23 的 1P/2P 模式无关。保留。 D3. 流程评估文档 :106 \"1V11 有 2p_l0/2p_l1 报告文件\" 是历史包事实，不是误导 - 现象：docs/HK1V11_流程准备评估报告_PACK_TAR_0909V2.md:106 称 0909V2 包\"1V11 有 2p_l0/2p_l1 报告文件（但内容无效）\"。 - 核验：pack_0909v2_extract/SYNTHESIS/top/sta/post/pt/lt_cbest_m40/latest/skew/ 下确有 report_timing_sd_l_2p_l0_a.rpt / _2p_l1_*.rpt 等。 - 判定：0909 代（1V11 早期、直接套用 2M23 模板时）的包确实含 2M23 命名的 2p_l0/l1 skew 报告；live 树（1015）已改为 1p/dplc 单 summary。该文档是对 0909 历史包的准确评估，非误导拷贝。保留（可选加注\"0909 历史包 2M23 命名残留，live 已改 1p/dplc\"）。 D4. gen_1008v3_csv2png_k3.py 图内标注用大写 \"1P\"（:249/:310）——低优先备注 - 现象：该 1V11 图生成器图内副标题用 \"1P 规格 [-3.5,+3.5]\"，而数据键是 \"sd_l_1p_*\"（小写）。 - 判定：数据/判读窗正确（1p 窗 [-3.5:+3.5]、dplc 窗 [-0.9:+4.1]，与 merge_sd_busskew.pl 一致），仅图内文字用大写 \"1P\" 是 2M23 风格沿用，非模式语义错误。不改（如需统一风格可把图内 \"1P\" 改 \"1p\"，纯外观，低优先，可选）。 D5. 所有 \"照抄 2M23 L657-660 = set_max_delay 14\" 是正确继承，不是拷贝错误 - 依据：2M23 与 1V11 的 SD 输出 clock-to-out 预算口径一致（14ns），1V11 有意照抄该原值（CONTEXT_HANDOFF.md:181 \"端口值 12→12.7 最终定为 14（=2M23 原值）\"；server_sync_0918v1.md:18 \"不是 12/12.7\"）。这是跨芯片复用同一签核口径，合理。保留。 D6. 2M23 专属参考文档整篇保留 - 2M23_postsim_method_20261012.md（2M23 后仿方法论）、2M23_reference_showcase_20260917.md（2M23 正确做法逐行样板）、back_ppt/_gen_be_review_images.py（2M23 BE Review 图脚本）——三者整篇以 2M23 为对象，是 1V11 学习/对照 2M23 的素材库，保留；其中 _gen_be_review_images.py 硬编码 HV=HV2M23 + POST_PT_2P/1P，是 2M23 专用工具，1V11 的图生成器（gen_1v11_*.py / gen_1008v3_*）不读 POST_PT_*，二者职责分离，无冲突。 --- #### 3.1.6 附：审计覆盖与边界说明 - 已覆盖：docs/（2 文件）、back_ppt/（7 生成脚本）、修改记录/（2M23 两参考 + postsim 三文档 + CONTEXT_HANDOFF + CHANGES + skew 两文档 + pending_constraints_SD_output.tcl）、SYNTHESIS/ 注释与文档性内容（skew_sd.tcl、archive_pt_history.py、run_pt_sdf.py、run_summary、ip_cons SDC 三份、powerpro SDC）、script/（_skew_最终核验、_syn_1008_skew_说明、_audit_*、dc_1004_review、_review_postsim_*、_site_ux、_dplc_*、_1v11_vs_1v22_*）、根级 *.md（README、server_sync_0918/1013）。 - 按边界只列清单、未读细节：script/_syn_*（_syn_0917v0 … _syn_1015v3 等历史服务器包归档，其中含 2M23 命中的 report_timing_skew_sd.tcl / ip_cons 拷贝，属历史包，未展开）、pack_*（0828/0909/1004/1006 提取目录，仅对 0909v2 做了 tar 清单核对 2p 文件）。 - 边界外（未纳入主清单，仅备注）：DV_TCON_C/（tests_netlist_post 的 user_def.sv / waves_dumper.sv / make_post_case.py / tb_post.f 含 2M23 命中，属验证目录，不在本审计主边界内；其 2M23 引用多为\"对照 2M23\"注释，性质同 B 类，如需可另起一轮）、resume/（简历含 2M23 字样，与本项目技术内容无关）。 - 2M23 侧只读确认：HV2M23 SDC（1P 后缀时钟 + output_delay + set_max_delay 14 位置）、summary/latest_1p+latest_2p 双目录、RTL I_INDATA[17:0]=18bit——均用于 2 差异表口径确认，未对 HV2M23 做任何改动。 ---"
   },
   {
    "id": "4-全量审计裁决报告原文",
    "level": 2,
    "title": "4. 全量审计裁决（报告原文）",
    "text": ""
   },
   {
    "id": "41-HK1V11-全量审计裁决报告t5",
    "level": 3,
    "title": "4.1 HK1V11 全量审计裁决报告（t5）",
    "text": "> 审计人：verifier（hk1v11-2m23-skew 团队）｜日期：2026-10-19｜对象：t1（2M23 残留审计）/ t2（残留清除修正）/ t3（skew 解释）/ t4（1p/dplc 5G3G 分析）四份交付物 + 全部团队文件修改（含 AGENTS.md、修改记录/CHANGES.md）。 > 方法：逐条事实核对（read/grep 直查源文件与 csv/rpt 数据）+ 机械化校验（md5 / py_compile / mtime 边界扫描 / 残留复扫）。所有引用行号均按当前 live 文件复核。 --- #### 4.1.1 ① 逐任务裁决 ##### t1 — 2M23 拷贝残留审计（docs/HK1V11_2M23_content_audit_20261019.md） 裁决：PASS（低危引用漂移，已当场修正） - 四段结构完整：① 引用清单（A 2M23 本体 / B 合理跨芯片对比 / C 残留）② 2M23 vs 1V11 差异表 ③ F1-F8 修正清单 ④ 保留项 + 边界声明。 - 关键事实抽检全部通过： - HV2M23_digital_top.tcl L657-660 = set_max_delay 14 四端口 ✓；L647-654 = output_delay 0.5（SD 输出口）✓；L591-600 = output_delay 2.6（DBL*，依赖 1P 后缀端口 generated clock）✓。 - 2M23 双 run 目录 latest_1p/latest_2p ✓（与 1V11 单 summary/latest 对照成立）。 - 位宽差：2M23 doutx[17:0]=18bit vs 1V11 INDATA[19:0]=20bit（README.md L13 明确）✓。 - F1-F5（学习笔记）修正全部落地：L23 / L106 / L130 / L213 / L6 / L182 / L184 / 举一反三 L164 逐一核对 ✓。 - F6/F7/F8（三份 SDC tcl NOTE）落地（见 t2 项）。 - 低危问题（已修正）：t2 于 16:01 插入行（SDC +5 / _gen +4 / 中文复盘 +3）后，t1 中的 16 处行号引用（A3 :20/:273/:275/:364/:356-392；C2 :126/:134/:136-139/:142-145/:124-145/:275-285；D1 :273/:359/:184-209/:42,346,363）全部漂移。根因：报告写于 15:48、t2 完成于 16:01，引用按 t2 前状态。 ##### t2 — 2M23 拷贝残留清除（5 文件 + AGENTS.md，CHANGES.md 条目 2026-10-19 16:01） 裁决：PASS（1 处低危缺陷，已当场修正） - CHANGES.md 条目与实际修改完全一致：5 文件（学习笔记 / 3 份 SDC tcl / _gen_be_review_images.py）+ AGENTS.md §5 文档索引 3 行（本轮）；delay_skew 条目（16:32，并行任务）另在。 - 学习笔记 F1-F5 + 举一反三标注全部在位（行号与 t1 F 清单吻合）✓。 - 三份 SDC tcl 的 NOTE 块在位；功能行零改动：现役 DPLC 链 L162-222、set_max_delay 14 L227-230、MPW 2 L233-238、0.73 数据腿 L241-257、DPLC_CLKP*2 约束 L369/384/526-529 均与 t2 前一致 ✓。 - _gen：头部 4 行 NOTE + 3 处「2M23-only」函数标注（L276/297/321 前）✓；3 个 gen_1v11_*.py md5 与基线一致（未被触碰） ✓。 - 边界合规（mtime 扫描）：今日（2026-10-19）script/（含 _syn_* / _dv_* 归档）、pack_*、.kimi/、HDL/ 下无任何被修改文件 ✓。 - 机械化校验：py_compile 4 脚本全过（exit 0）✓；残留复扫：活跃文件所有 2M23/HV2M23/POST_PT_2P/1P 命中均带「2M23 专属 / 跨芯片对比 / 2M23 术语」标注，无未标注误导引用 ✓。 - 低危缺陷（已修正）：两份现役 SDC 的 NOTE 写 \"active lines from L157\"，但 NOTE 自身插入 5 行后，现役 DPLC 链实际起于 L162——t2 内部引用漂移。 ##### t3 — set_max_delay 14 与 phy bus skew 解释（docs/HK1V11_skew_explainer_20261019.md） 裁决：PASS（低危引用/数值错误，已当场修正） - 四个子问题（14 与 slack 关系 / skew 保证与不保证 / phy-sd-io 报告关系 / 签核四查）均有答案且论据可复现。 - 核心数据抽检全部通过： - 8 格 14.000000 闭环：report_sd_busskew.csv（1015 live）sd_{l,r}_{1p,dplc}_{a,b}_max 全 10 角 = 14.000000 ✓。 - 判读窗 1p[−3.5:+3.5] / dplc[−0.9:+4.1]：merge_sd_busskew.pl L61-77 + spec 注记 L269-270 ✓。 - margin 复算：sd_l_dplc_b_min(wc_cworst)=4.098762 − sd_l_dplc_clk_b_max(wc_cworst)=7.516915 = −3.418153 = csv 值 ✓。 - DPLC CLKB margin_b_min 全 10 角出窗：live −1.17~−3.74（1015）vs 1008v4 −1.93~−6.42（S3 终审）✓。 - 哨兵 −993.56（09-16 事故，151 字节空 rpt）与修复（tcl L13-24）✓；当前 csv 无 −99x ✓。 - 全部 tcl/pl 引用通过：skew_sd.tcl L13-24/33-51/40-43/59/65-76/89-91/157-169；get_sd_busskew.pl L33-34/37-51/117-133；get_phy_busskew.pl L28-31；report_timing_sd_io_skew.tcl L12-17 ✓。 - gv L8257 = R_REG05_F_reg_7_ ✓；dplc CLKB rpt 左右各 24 个 startpoint（共 48）均为 R_REG05_F_reg_7_ ✓。 - 2M23 同族验证：HV2M23 tcl L657-660（14）/ L647-654（0.5）/ L591-600（2.6）✓。 - 低危问题（已修正）： 1. set_max_delay 行号 L222-225/L219-221/L221 → L227-230/L225-226/L226（t2 插入漂移，3 处）。 2. \"DTCTL.v:741 无 DPLC 分支\" → live 树 ICG mux 在 L773-780（741/742 系 10-06 RTL 整树替换前旧行号）。 3. 4.2 数据到达范围 \"~1.5-4.8 ns\" → ~1.4-4.5 ns（live 1015 代）（4.8 为 1008v4 代数据）。 4. 3.3 到达范围 \"~2.8-8.2 vs 1p ~2.2-6.5\" → ~6.5-8.2 vs ~5.6-6.4（live csv 实测：clk_b_max l+r 全角范围）。 5. \"prects.sdc L198\"：该文件不在本地工作区（glob 全树无命中），标注为\"未复核\"（主论据 gv L8257 已验证，不影响结论）。 ##### t4 — 1P@5G / DPLC@3G 推演 + 负 skew 三态（docs/HK1V11_1p_dplc_5G3G_analysis_20261019.md） 裁决：PASS（低危引用错误 + 2 处数值计算（F11/F12），均已当场修正；核心推演无高危事实错误） - Q1 18 项动作清单（C1-C7 约束 / T1-T3 CTS / R1-R4 报告 / L1-L4 RTL）覆盖四类，事实与推演边界清晰（推演全部标注\"待验证\"）✓。 - Q2 负 skew 三态（a=slack / b=margin / c=哨兵）+ 结论\"允许负值存在，不允许出窗/违例被忽略\"——三态均对应实测值（−0.001051 / −1.17~−3.74 / −993.56），处置路径互不混同 ✓。 - 关键事实抽检通过： - clk_period.tcl L14-19：RX_CLKP=3.81×MARGIN（=5G×1.05/20）、DPLC_CLKP=6.35×MARGIN（=3G×1.05/20）、MARGIN=0.80(dc)/1.00(pt) ✓。 - 数据率公式 ÷20 与 RTL 20-bit dout_lane[19:0]（HK1V11_digital_top.v L562 input [19:0]）自洽 ✓。 - DTCTL.v L476-477（DPLC_MODE_TRUE / PANEL_DPLC_CLK_SEL）✓；CLKGEN.v L13/78/111/173/179-184/231-239/242-249 ✓。 - 1P 单泵（4 端口全由 SD_CLK_INV 驱动）/ DPLC 双泵（CLKB 独立钟树）与探针结构（tcl L65-76、L157-169）一致 ✓。 - 5G/3G ↔ 250/150 MHz（base）↔ 262.5/157.5 MHz（STA）换算（除 F11/F12 两处，本次已修）全表自洽（0.1/0.2/1.1 三表一致）✓。 - 低危问题（已修正）： 1. DTCTL.v:741/742/741-744（3 处）→ L773-780 / L847-850（同 t3-2 根因）。 2. ip_cons 行号 8 处漂移（222-225→227-230 ×3、220-225→225-230、228-233→233-238 ×2、236-252→241-257 ×2、364/379/521-524→369/384/526-529 ×2）。 3. C7 文件名 \"pending_constraints_SD_output_20260916/20260917.tcl\" → 现仅 20260917 存在（0916 已改名，见其 L3 头注）。 4. F11：L86（1.1 表 1P 行）\"频率 +16.9%\" → \"+17.4%\"（262.5/223.5 = 1.1745；同行周期 −14.8% 已复核正确，未动）。 5. F12：L97（1.2 项4）\"3G≈2.82ns\" → \"3G≈3.33ns（base，STA 角 ≈3.18ns）\"（3G base = 3G/20 = 150MHz，DCLK_DATA 周期 6.67ns，脉宽 = 半周期 3.33ns（PIX_CLK_LONG = gated DCLK，3G base DCLK = RX = 150MHz，周期 6.67ns）；5G 值 1.905ns 已复核正确，未动）。 --- #### 4.1.2 ② 发现的问题清单 | # | 位置 | 严重度 | 问题 | 证据 | 处置 | |---|------|--------|------|------|------| | F1 | 两份现役 SDC tcl NOTE（L129-130） | 低 | \"active lines from L157\" 指向错误（t2 自身插入导致漂移 5 行） | 现役 DPLC 链首行 = L162（\"--- DPLC_CLK chain (2026-09-18 ...) ---\"） | 已修：L157→L162 | | F2 | t3 L15/L24/L89/L236/L237 | 低 | set_max_delay 行号 L222-225 / L219-221 / L221 漂移 | live 文件：set_max_delay 14 四行 = L227-230，注释块 = L225-226 | 已修 | | F3 | t3 L157 | 低 | \"DTCTL.v:741\" 为 10-06 整树替换前旧行号 | live DTCTL.v：clka_1st/clka_2nd ICG mux = L773-780，FYS 映射 = L847-850 | 已修：→773/777 | | F4 | t3 L211（4.2） | 低 | 数据到达范围 \"~1.5-4.8 ns\" 混用代际 | live 1015 代 data_b_min 全角范围 ≈1.4-4.5；4.83 为 1008v4 代（S1） | 已修 | | F5 | t3 L158（3.3） | 低 | 到达范围 \"~2.8-8.2 vs ~2.2-6.5\" 与实测不符 | live csv：clk_b_max dplc 6.483-8.212，1p 5.603-6.435 | 已修 | | F6 | t3 L160（3.3 注） | 低 | prects.sdc L198 引用不可验证（文件不在本地工作区） | glob **/prects.sdc 全树无命中 | 已标注\"未复核\" | | F7 | t4 L45/L46/L165 | 低 | DTCTL.v:741/742/741-744 旧行号 | 同 F3 | 已修：→773-780/847-850 | | F8 | t4 8 处（L75/97/105-109/118/166） | 低 | ip_cons 行号漂移（t2 插入 5 行） | live 文件实测行号（227-230 / 233-238 / 241-257 / 369/384/526-529 / 526-529） | 已修 | | F9 | t4 L109（C7） | 低 | \"20260916/20260917.tcl\"——0916 已改名 0917 | 修改记录/ 下仅 pending_constraints_SD_output_20260917.tcl（其 L3 注明改名） | 已修 | | F10 | t1 16 处（A3/C2/D1/F6-F8） | 低 | 行号漂移（SDC +5 / _gen +4 / 中文复盘 +3） | live 文件实测行号 | 已修 | | F11 | t4 L86（1.1 表 1P 行） | 低 | \"频率 +16.9%\" 计算错误（vs 4K180） | 262.5/223.5 = 1.1745 → +17.4%（同行周期 −14.8% = 4.47/3.81，已复核正确） | 已修：+16.9% → +17.4% | | F12 | t4 L97（1.2 项4） | 低 | \"3G≈2.82ns\" DCLK_DATA 脉宽错误 | 3G base：3G/20 = 150MHz → DCLK_DATA 周期 6.67ns，脉宽（半周期）= 3.33ns（PIX_CLK_LONG = gated DCLK，3G base = 150MHz，周期 6.67ns，脉宽 = 半周期 3.33ns）；STA 6.35ns → 3.18ns | 已修：2.82ns → 3.33ns（base，STA 角 ≈3.18ns） | 无高危/中危问题：四份交付物的核心结论、数据换算、RTL 事实全部与源文件/实测 csv 一致；未发现功能行/rpt/HDL 被误改。 --- #### 4.1.3 ③ 已修正清单（file + before/after） | 文件 | 修正（before → after） | |------|------------------------| | SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl | NOTE \"(active lines from L157)\" → \"L162\"；签名 16:01 → 16:45 | | SYNTHESIS/ip/syn_HK1V11_digital_top/powerpro/sdc/HK1V11_digital_top.tcl | 同上 | | docs/HK1V11_skew_explainer_20261019.md | 10 处：L222-225→L227-230；L219-221→L225-226；L221→L226（×2）；DTCTL.v:741→773/777；~2.8-8.2 vs ~2.2-6.5→~6.5-8.2 vs ~5.6-6.4；~1.5-4.8→~1.4-4.5（live 1015 代）；prects.sdc 标注未复核；出处汇总 220-225→225-230；签名 15:39 → 16:45 | | docs/HK1V11_1p_dplc_5G3G_analysis_20261019.md | 15 处（13 + 本次补 F11/F12）：DTCTL.v:741→773/777+847/849；:742→774-780+848/850；:741-744→773-780,847-850；ip_cons:222-225→227-230（×3）；220-225→225-230；228-233→233-238（×2）；236-252→241-257（×2）；364/379/521-524→369/384/526-529（×2）；521-524→526-529；C7 文件名 20260916/20260917→20260917（前 20260916.tcl）；（本次补）+16.9%→+17.4%（F11，L86）；3G≈2.82ns→≈3.33ns（base，STA 角 ≈3.18ns）（F12，L97）；签名 15:34 → 16:45 → 10-19 17:07 | | docs/HK1V11_2M23_content_audit_20261019.md | 18 处：_gen :20→:24、:273→:278、:275→:280、:364→:371、:356/378/392→:363/385/399；SDC :126→:131、:134→:139、:136-139→:141-144、:142-145→:147-150、:124-145→:129-150；中文复盘 :275-285→:278-288、:359→:362、:346,363→:349,366；D1 :273→:278、:184-209→:189-214；签名 15:48 → 16:45 | | 修改记录/CHANGES.md | 顶部新增「全量审计修正」条目（本修正全记录） | --- #### 4.1.4 ④ 总体结论 通过。 - 四份交付物（t1/t2/t3/t4）核心结论与数据全部准确：2M23 残留分类与修正清单、set_max_delay 14 的 slack 关系与签核四查、1p/dplc 5G/3G 推演与负 skew 三态，均经逐条事实核对（源文件 + live csv/rpt 数据 + RTL）复现无误（除 F11/F12 两处数值计算，本次补修）。 - 全部 12 项发现均为低危（10 项行号引用漂移/旧行号 + 2 项数值计算 F11/F12），无一项触及功能、数据或结论；已全部当场修正并逐条记入 CHANGES.md「全量审计修正」条目（含 before/after）。 - 边界合规：t2 修改面与 CHANGES.md 条目完全一致；script/_syn_*、pack_*、.kimi/、HDL/ 零触碰；3 个 gen_1v11_*.py md5 与基线一致；py_compile 4 脚本全过。 - 遗留待办（非审计问题，需人定）：① set_max_delay 14 最终确认（STATUS: NOT YET CONFIRMED OK，2M23 同族先例 + 8 格 14.000000 闭环支持其合理性）；② DPLC CLKB margin_b_min 出窗（live −1.17~−3.74）签核处置（规格确认/CLKB 树 ECO）；③ 5G/3G 新规格下判读窗与 set_max_delay 是否重定（t4 1.4 推演汇总第 3 项）。 ##### 机械化校验证据 | 校验 | 命令/方法 | 结果 | |------|-----------|------| | 脚本完整性 | python -m py_compile gen_1v11_v3/v3r/v6.py _gen_be_review_images.py | exit 0（PYC_ALL_OK） | | t2 未误改生成器 | md5 vs 基线（91aca28b…/af2143c1…/8a406d65…） | 3 个 gen_1v11_*.py 一致；_gen 已变更（预期） | | 100 格 MET 口径 | report_phy_busskew.csv 统计 | 100 格 = 99 MET + 1 VIOLATED（rx0_00_min −0.001051） | | 残留复扫 | grep HV2M23/POST_PT_2P/1P（docs/back_ppt 活跃文件） | 全部命中带「2M23 专属/跨芯片对比/术语」标注 | | 修改边界 | mtime 扫描（script/pack_*/.kimi/HDL，2026-10-19） | 无今日修改文件 | | AGENTS.md 索引 | §5 新增行 vs 实际文件 | 3 行（t1/t3/t4 文档）+ docs/delay_skew/（并行任务）全部存在 | ---"
   },
   {
    "id": "5-交叉引用",
    "level": 2,
    "title": "5. 交叉引用",
    "text": "- 原理 + 1008 包实战（哨兵事件 / set_sense / 判读窗）：ch18 Clock Skew 从原理到实战 - 豁免列表配对方法论：ch11 §12 - 工作副本（HK1V11 仓库）：docs/HK1V11_skew_explainer_20261019.md · docs/HK1V11_1p_dplc_5G3G_analysis_20261019.md · docs/HK1V11_2M23_content_audit_20261019.md · docs/HK1V11_full_audit_verdict_20261019.md · docs/delay_skew/（图解 + 生成脚本）"
   }
  ]
 },
 {
  "page": "ch20-half-cycle-mutual-blocking.html",
  "pageTitle": "二十、Setup-Hold 互卡",
  "sections": [
   {
    "id": "1-什么是互卡",
    "level": 2,
    "title": "1. 什么是互卡",
    "text": "互卡（mutual blocking）：两条（或多条）时序路径对同一个调节手段的需求方向相反，导致修一条必然恶化另一条。 在半周期路径中，互卡发生在三个层面： | 层面 | 描述 | 调节手段 | |------|------|----------| | 时钟层面 | skew 帮一个方向的 setup 就伤另一个方向的 hold | useful skew | | 路径层面 | 缩短路径修 setup 可能触发 hold，加长路径修 hold 可能触发 setup | ECO buffer | | 跨方向层面 | 同一个时钟域的入口和出口对 skew 需求相反 | CTS 分支控制 |"
   },
   {
    "id": "2-半周期基础",
    "level": 2,
    "title": "2. 半周期基础",
    "text": ""
   },
   {
    "id": "21-正常路径-vs-半周期路径",
    "level": 3,
    "title": "2.1 正常路径 vs 半周期路径",
    "text": "正常路径（全周期 T=3.81ns）： DCLK: _/‾‾\\_/‾‾\\_/‾‾\\___ | | launch capture |←── T ──→| ← 数据有 3.81ns 半周期路径（T/2=1.905ns）： DCLK: _/‾‾\\_/‾‾\\_ DCLK_INV: _/‾‾\\_/‾‾\\_ | | launch capture |←T/2→| ← 数据只有 1.905ns！"
   },
   {
    "id": "22-HK1V11-的-DCLK_INV-域",
    "level": 3,
    "title": "2.2 HK1V11 的 DCLK_INV 域",
    "text": "RTL 设计（CHPI_SD_CTRL.v L530-580, CLKGEN.v L118-165）： // 正常相位源寄存器 always @(posedge DCLK) STB_P <= ...; // 反相影子寄存器（LD_R timing，20241225 添加） assign DCLK_INV = ~DCLK; // CLKGEN.v L46 always @(posedge DCLK_INV) STB_P_neg <= STB_P; // 半周期捕获！ // 延时链（也在反相域） always @(posedge DCLK_INV) STB_DLY <= {STB_DLY[14:0], STB_A_PRE}; // 16 级移位 86 个 FF 分布在 5 条时钟网： | 时钟网 | FF 数 | 内容 | |--------|-------|------| | ccopt_net__1 | 27 | CS_SIG_SMT_CS_DLY 全链 | | ccopt_net__2 | 30 | CS_SIG_DLY + STB_FAKE_DLY + 影子寄存器 | | ccopt_net__3 | 25 | STB_DLY + 部分混合 + 影子 | | ccopt_net__59 | 3 | short_encoding_phase half_dly | | CLK_clone3 | 1 | STB_DLY 个别级 |"
   },
   {
    "id": "3-五组互卡模式",
    "level": 2,
    "title": "3. 五组互卡模式",
    "text": "> 一句话总结：DCLK_INV 域同时被入口 setup 和出口 setup 挤压，任何 skew >0.25ns 都是拆东墙补西墙。治本方案是 RTL 加一级 posedge 打拍。"
   },
   {
    "id": "31-互卡-A入域-setup--入域-hold",
    "level": 3,
    "title": "3.1 互卡 A：入域 setup ↔ 入域 hold",
    "text": "> 一句话：skew 帮 setup 修违例，但同时消耗 hold 余量——hold 余量是未知盲区。 Setup 侧（8 条违例，worst -0.675ns）： | 路径 | Slack | 说明 | |------|-------|------| | PSR_LINE_CNT → STB_DLY_reg_0 | -0.675 | 行计数器→延时链入口 | | PSR_LINE_CNT → STB_FAKE_DLY_reg_0 | -0.675 | 伪选通链入口 | | CS_SIG_ORG_SMT_CS → _neg | -0.588 | SMART_CS 影子 | | CS_SIG_ORG → _neg | -0.488 | 片选影子 | | STB_IO_pre → _neg | -0.388 | IO 预选通影子 | | STB_FAKE_ORG → _neg | -0.349 | 伪选通影子 | | STB_P → _neg | -0.340 | 选通影子 | Hold 侧：零违例（余量未知——PT 报告只列 VIOLATED 不列 MET 余量）。 📋 展开 PT 完整路径（点击展开） Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/PSR_LINE_CNT_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_0_ (rising edge-triggered flip-flop clocked by RX_CLK') data arrival: 4.038 data required: 3.364 slack = -0.675 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/PSR_LINE_CNT_reg (clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_DLY_reg_0_ (clocked by RX_CLK') slack = -0.675 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_SMT_CS_reg (clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_SMT_CS_neg_reg (clocked by RX_CLK') slack = -0.588 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_reg (clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_neg_reg (clocked by RX_CLK') slack = -0.488 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_IO_pre_reg (clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_IO_pre_neg_reg (clocked by RX_CLK') slack = -0.388 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_ORG_reg (clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_ORG_neg_reg (clocked by RX_CLK') slack = -0.349 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_P_reg (clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_P_neg_reg (clocked by RX_CLK') slack = -0.340 解决方案： | 方案 | 效果 | 风险 | |------|------|------| | RTL 打拍（推荐） | 彻底消除半周期约束 | 一拍延迟需 designer 确认 | | 分别 skew +0.48 | 修 4 条（影子类） | hold 余量未知 | | 保守 skew +0.25 | 修 1 条 | hold 风险较小 | ---"
   },
   {
    "id": "32-互卡-B出域-setup--出域-hold",
    "level": 3,
    "title": "3.2 互卡 B：出域 setup ↔ 出域 hold",
    "text": "> 一句话：同一个 skew 帮 hold（-0.690 改善）就伤 setup（+0.259 恶化）。 | 路径 | 类型 | Slack | 含义 | |------|------|-------|------| | STB_DLY_15 → HSR_W_cnt_5 | setup | +0.259 | 最薄！skew 上限锁死因素 | | STB_DLY_3 → LENB1_DLY | hold | -0.690 | 全设计最差 hold | 📋 展开 PT 完整路径 【setup 侧，10 条极薄】 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_15_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/HSR_W_cnt_reg_5_ (rising edge-triggered flip-flop clocked by RX_CLK) launch: RX_CLK'@1.905 capture: RX_CLK@3.810 slack (MET) = +0.259 ← 最差余量 （其余 9 条均从 STB_DLY_reg_15_ 出发，slack +0.272~+0.479） Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_DLY_reg_7_ (clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/HSR_FAKE_reg (clocked by RX_CLK) slack = +0.479 【hold 侧，全设计最差】 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_3_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/CENTER1/DTCTL/LENB1_DLY_reg_0_ (rising edge-triggered flip-flop clocked by DCLK_DATA_MUX_SHORT) launch: RX_CLK'@5.715 capture: DCLK_DATA_MUX_SHORT@5.715 slack (VIOLATED) = -0.690 互卡推演： | skew 量 | setup 效果 | hold 效果 | |---------|-----------|-----------| | +0.675 | +0.259-0.675 = -0.416 ❌ | -0.690+0.675 = -0.015 ✅ | | +0.25 | +0.259-0.25 = +0.009 ✅ | -0.690+0.25 = -0.44 ⚠️ | 解决方案：net__3 只加 +0.25ns（保 setup），hold 残余 -0.44 用 delay buffer 单独修。 ---"
   },
   {
    "id": "33-互卡-C入域-setup--出域-setup最强互卡",
    "level": 3,
    "title": "3.3 互卡 C：入域 setup ↔ 出域 setup（最强互卡）",
    "text": "> 一句话：两边都是 setup 且 skew 需求相反——但入口和出口在不同时钟网，可分别控制。 网表证据： 入口 FF: STB_DLY_reg_0_ .CK = ccopt_net__2 ← 可多加 skew 出口 FF: STB_DLY_reg_15_ .CK = ccopt_net__3 ← 只能少加 skew ↑ 不同网！ 📋 展开 PT 完整路径 【入口（需要 net__2 skew ↑）】 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/PSR_LINE_CNT_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_0_ (rising edge-triggered flip-flop clocked by RX_CLK') 网表: AND2DFFRBQX4AL9 STB_DLY_reg_0_ (.CK(ccopt_net__2)) slack (VIOLATED) = -0.675 【出口（需要 net__3 skew ↓）】 Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_15_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/HSR_W_cnt_reg_5_ (rising edge-triggered flip-flop clocked by RX_CLK) 网表: DFFRBQX1AL9 STB_DLY_reg_15_ (.CK(ccopt_net__3)) slack (MET) = +0.259 ← 不能再少 解决方案推演： | 方案 | net2 | net3 | 入口 | 出口 | |------|--------|--------|------|------| | 统一 +0.675 | +0.675 | +0.675 | ✅ 全修 | ❌ 全毁 | | 分别 skew | +0.48 | +0.25 | ⚠️ -0.195 | ✅ +0.009 | | 统一 +0.25 | +0.25 | +0.25 | ❌ -0.425 | ✅ +0.009 | 推荐：分别 skew。入口残留 -0.195ns 由 RTL 打拍解决。 风险：链中间 net2→net3 过渡处窗口缩 0.23ns，需确认域内 setup 余量。 ---"
   },
   {
    "id": "34-互卡-DECO-缩短-vs-hold",
    "level": 3,
    "title": "3.4 互卡 D：ECO 缩短 vs hold",
    "text": "> 一句话：修 setup 缩短路径→太短可能触发 hold。但此路径差距大（0.90ns），安全。 | 项目 | 数值 | |------|------| | 当前 data_delay | 4.04ns | | 修 setup 需缩至 | 1.90ns | | hold 阈值 | ≈1.0ns | | 修完后距阈值 | 0.90ns → 安全 | 解决方案：ECO upsize（2.14ns 幅度太激进）或 RTL 打拍（推荐）。 ---"
   },
   {
    "id": "35-互卡-EECO-加长-vs-setup",
    "level": 3,
    "title": "3.5 互卡 E：ECO 加长 vs setup",
    "text": "> 一句话：修 hold 加长路径→太长可能触发 setup。但域内全周期余量大（3.6ns），安全。 | 路径 | Slack | 处置 | |------|-------|------| | STB_DLY_3 → STB_DLY_4 | -0.160 | hold-fix buffer | | STB_DLY_7 → STB_DLY_8 | -0.182 | hold-fix buffer | | STB_FAKE_DLY_3 → _4 | -0.159 | hold-fix buffer | 解决方案：标准 hold-fix buffer（独立操作，与 skew 互不干扰）。 ---"
   },
   {
    "id": "4-PT-报告路径全集完整层级",
    "level": 2,
    "title": "4. PT 报告路径全集（完整层级）",
    "text": ""
   },
   {
    "id": "41-入域-Setup-违例8-条wc_cbest_125",
    "level": 3,
    "title": "4.1 入域 Setup 违例（8 条，wc_cbest_125）",
    "text": "Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/PSR_LINE_CNT_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_DLY_reg_0_ (rising edge-triggered flip-flop clocked by RX_CLK') launch: RX_CLK@0.000 capture: RX_CLK'@1.905 slack = -0.675 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/PSR_LINE_CNT_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_0_ (rising edge-triggered flip-flop clocked by RX_CLK') launch: RX_CLK@0.000 capture: RX_CLK'@1.905 slack = -0.675 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_SMT_CS_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_SMT_CS_neg_reg (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.588 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/CS_SIG_ORG_neg_reg (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.488 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_IO_pre_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_IO_pre_neg_reg (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.388 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_ORG_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_ORG_neg_reg (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.349 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_P_reg (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_P_neg_reg (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.340 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LC_CHPI_DECODE/SHORT_ENCODING/SHORT_ENCODING_OUTPUT/SHORT_ENCODING_PHASE_DATA_reg_0_ (rising edge-triggered flip-flop clocked by RX_CLK) Endpoint: u_LOGIC_CENTER/LC_CLK_RST_GEN/CLKGEN/short_encoding_phase_data_0_half_dly_reg (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.045 (VIOLATED)"
   },
   {
    "id": "42-出域-Setup-极薄余量10-条锁死-skew-上限",
    "level": 3,
    "title": "4.2 出域 Setup 极薄余量（10 条，锁死 skew 上限）",
    "text": "Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_15_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/HSR_W_cnt_reg_5_ (rising edge-triggered flip-flop clocked by RX_CLK) launch: RX_CLK'@1.905 capture: RX_CLK@3.810 slack = +0.259 (MET) ← 最差余量，skew 上限锁死因素！ （其余 9 条均从 STB_DLY_reg_15_ 出发，slack +0.272~+0.479，略） Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_DLY_reg_7_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/HSR_FAKE_reg (rising edge-triggered flip-flop clocked by RX_CLK) slack = +0.479 (MET)"
   },
   {
    "id": "43-Hold-违例4-条wc_cworst_125",
    "level": 3,
    "title": "4.3 Hold 违例（4 条，wc_cworst_125）",
    "text": "Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_3_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/CENTER1/DTCTL/LENB1_DLY_reg_0_ (rising edge-triggered flip-flop clocked by DCLK_DATA_MUX_SHORT) launch: RX_CLK'@5.715 capture: DCLK_DATA_MUX_SHORT@5.715 slack = -0.690 (VIOLATED) ← 全设计最差 hold！ Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_7_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_8_ (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.182 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_3_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_DLY_reg_4_ (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.160 (VIOLATED) Startpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_DLY_reg_3_ (rising edge-triggered flip-flop clocked by RX_CLK') Endpoint: u_LOGIC_CENTER/LINK_LOGIC/LINK_PANEL_CTRL/CHPI_SD_CTRL/STB_FAKE_DLY_reg_4_ (rising edge-triggered flip-flop clocked by RX_CLK') slack = -0.159 (VIOLATED)"
   },
   {
    "id": "44-网表关键-FF-的时钟连接",
    "level": 3,
    "title": "4.4 网表关键 FF 的时钟连接",
    "text": "// 入口 FF（setup 违例的 capture 端） AND2DFFRBQX4AL9 STB_DLY_reg_0_ ( .CK(ccopt_net__2), // DCLK_INV → 可多加 skew .D1(STB_EN), .D2(STB_P_neg) ); // 出口 FF（setup 极薄的 launch 端） DFFRBQX1AL9 STB_DLY_reg_15_ ( .CK(ccopt_net__3), // DCLK_INV → 只能少加 skew .D(STB_DLY[14]) ); // 不同时钟网！这是分别 skew 的物理基础"
   },
   {
    "id": "5-分析方法论RTL--网表--PT",
    "level": 2,
    "title": "5. 分析方法论：RTL → 网表 → PT",
    "text": ""
   },
   {
    "id": "51-三级追踪法",
    "level": 3,
    "title": "5.1 三级追踪法",
    "text": "| 步骤 | 做什么 | 产出 | |------|--------|------| | ① RTL | 找 posedge 与 posedge *_INV 配对，确认信号链 | 源寄存器→影子→延时链→输出 | | ② 网表 | 找每个 FF 的 .CK() 连接，确认时钟网分布 | 时钟网→FF 映射表 | | ③ PT | 提取 setup + hold 违例的 startpoint→endpoint | 违例路径清单 | | ④ 交叉 | 匹配 RTL 信号名与 PT 路径名 | 完整因果链 | | ⑤ 推演 | 对每个 skew 值推演六个方向的变化 | 互卡矩阵 |"
   },
   {
    "id": "52-从-PT-报告提取半周期路径",
    "level": 3,
    "title": "5.2 从 PT 报告提取半周期路径",
    "text": "关键：识别 launch 和 capture 钟名互补（RX_CLK vs RX_CLK'）。 if base_l == base_c and lc != cc: # 同名不同相 category = 'half_cycle' # 半周期路径"
   },
   {
    "id": "53-判定互卡的充要条件",
    "level": 3,
    "title": "5.3 判定互卡的充要条件",
    "text": "两条路径互卡 ⟺ 存在一个调节手段 D，使得： - 路径 1 的 slack(D) 单调递增（D 帮它） - 路径 2 的 slack(D) 单调递减（D 伤它）"
   },
   {
    "id": "6-解决策略",
    "level": 2,
    "title": "6. 解决策略",
    "text": ""
   },
   {
    "id": "61-分别-skew利用不同时钟网",
    "level": 3,
    "title": "6.1 分别 skew（利用不同时钟网）",
    "text": "| 时钟网 | 建议 skew | 锁定因素 | |--------|----------|----------| | ccopt_net__2 | +0.48ns | STB_FAKE_DLY 出口余量 0.479 | | ccopt_net__3 | +0.25ns | STB_DLY_15 出口余量 0.259 | | ccopt_net__59 | +0.05ns | 仅需修 -0.045 | 效果：4/10 条 setup 修复，但 3 条大违例仍在。"
   },
   {
    "id": "62-RTL-打拍治本",
    "level": 3,
    "title": "6.2 RTL 打拍（治本）",
    "text": "// 在正常钟域与影子寄存器之间插一级 posedge DCLK FF reg STB_P_pipe; always @(posedge DCLK) STB_P_pipe <= STB_P; // 全周期，无压力 always @(posedge DCLK_INV) STB_P_neg <= STB_P_pipe; // 半周期，但 reg→reg 直连！ 原理：半周期约束从\"4ns 长路径\"变为\"0.1ns 直连\"——互卡根源消除。"
   },
   {
    "id": "63-hold-fix-buffer独立修复",
    "level": 3,
    "title": "6.3 hold-fix buffer（独立修复）",
    "text": "域内 hold 违例不涉及互卡（skew 不影响域内），用标准 hold-fix buffer 即可。"
   },
   {
    "id": "7-互卡矩阵速查",
    "level": 2,
    "title": "7. 互卡矩阵速查",
    "text": "| 互卡 | 方向 | 类型 | 当前状态 | skew 敏感 | 解决 | |------|------|------|----------|-----------|------| | A | 入域 | setup↔hold | setup 违 + hold 未知 | 反向 | RTL 打拍 | | B | 出域 | setup↔hold | setup 薄 + hold 违 | 反向 | 分别 skew | | C | 入↔出 | setup↔setup | 入违 + 出薄 | 反向 | 不同网 skew | | D | ECO | 缩短→hold | 低风险 | — | 距离大，安全 | | E | ECO | 加长→setup | 中风险 | — | 确认余量 | ---"
   }
  ]
 },
 {
  "page": "ch21-skew-probe-audit.html",
  "pageTitle": "二十一、skew 探针污染审计定案（1028 run · 假出窗撤回）",
  "sections": [
   {
    "id": "1-结论速览TLDR",
    "level": 2,
    "title": "1. 结论速览（TL;DR）",
    "text": "| # | 现象 | 定性 | 一句话根因 | |---|------|------|-----------| | 1 | sd_l/r_dplc_margin_b_min 全角出窗（l −2.51 / r −2.59 @wc_cworst） | 假出窗（脚本 bug） | dplc clk_b 探针少写 CLKMUX2X2/ 层次 → UITE-416 → -from 失效 → 56 条 WCLK1 数据路径冒充时钟到达 | | 2 | 同上真值 | 在窗内（l −0.743596 / r −0.816993 @wc_cworst，窗 [−0.9:+4.1]） | 真 DPLC 时钟到达 l 4.492146~5.470022、r 3.927408~5.104511；r 侧余量仅 0.083，是真正的签核关注点 | | 3 | sd_r_dplc_margin_a_min 六角 −0.99~−2.07 出窗 | 标签口径出窗，不判真违例 | CLKA 两模式恒 SD_CLK_INV（RTL 证实），dplc_clk_a 复用 1p 合法 → 数值=1p margin_a；dplc 窗 [-0.9:+4.1] 套 a 侧无规格依据（四份文档均只用于 b 侧） | | 4 | rx0_00_max(0.45~2.06) 与 rx0_00_min(−0.05~0.09) 差距小、都贴 0 | 不是 skew，是两类路径的最差 setup/hold slack | max 行=FF→FF setup（INDATA_SYNC→D1，借 3.81ns 周期）；min 行=port→FF hold（dout_lane，±0.3 input delay 模型吃满窗口）；两角真违例需跟 | | 5 | 2M23 rx0_00_min=7.0~9.0 悬空 | 真实 slack 但 71% 是时钟架构贡献，跨项目不可比 | DIV2 生成时钟周期 10.08ns，launch 12.6 vs capture 2.52 恰差一个周期；input delay=0 且 DIV2 无 uncertainty | | 6 | 1V11 phy csv 无 io 行 | 约束缺失（覆盖缺口） | SDA_OE 无 set_output_delay、SCL_I 仅 create_clock → \"No constrained paths.\"（736B×2）；2M23 有 ±1 → io 行存在 | 被本次推翻的旧结论：script/_skew_最终核验.md（10-09）与网站 ch19-skew-audit.html 的「DPLC CLKB margin_b_min 全 10 角出窗 = 真实违例，PR 重平衡 ~11ns」——其 clk_b_max=10.840927（1008 代）/ 7.516915（1015 代）本身是 R_REG05_F 数据路径污染值，\"~11ns\" 打错了对象。但方向歪打正着一半：1008 代真值 l_min=−1.762325 / r_min=−0.978207 确实真出窗（超下界 0.862 / 0.078），1028 run 已把两侧修回窗内。 ---"
   },
   {
    "id": "2-焦点一sd-margin-出窗的真假判定",
    "level": 2,
    "title": "2. 焦点一：sd margin 出窗的真假判定",
    "text": ""
   },
   {
    "id": "21-数值从哪来公式与窗口",
    "level": 3,
    "title": "2.1 数值从哪来（公式与窗口）",
    "text": "- 公式（get_sd_busskew.pl:117-133）：margin_max = data_max − clk_min、margin_min = data_min − clk_max；_clk 文件取全部非负 data arrival time 行的 max/min（L39/L108），数据文件取减去 clock rise edge 后的 arrival 包络。 - 窗口标签（merge_sd_busskew.pl:61-77 硬编码）：1p [−3.5:+3.5]、dplc [−0.9:+4.1]。出处=ymzhu 本人 2026-10-08 口径（commit e6df4922；_syn_1008_skew_说明.md §6.3；旧值链 1p [−2.5:+2.5]/dplc [−1:4]）。仓库内无书面 spec、无 panel 推导；skew_explainer L89 与 5G3G 文档 L96/L126 均自标「需系统规格确认」。 - 48 字段全链一一对应已逐位核对，无贴错窗、无错位。"
   },
   {
    "id": "22-污染机制假出窗根因",
    "level": 3,
    "title": "2.2 污染机制（假出窗根因）",
    "text": "tcl L157/158: -from [get_pins .../u_gate_MUX_DPLC_CLK/O] ← 少写 CLKMUX2X2/ 层 → get_pins 空 collection → rpt L14: Warning: There is 1 invalid start point. (UITE-416) → -from 被丢弃，退化为纯 -to CLKB_L/CLKB_R catch-all → 74 条 = 6 真 DPLC 时钟 + 12 SD 时钟（SD_CLK_INV_SHORT / SD_CLK_INV_DPLC_SHORT 各 6） + 56 条数据路径（R_REG05_F/R_REG06_F @WCLK1_A_DCLK_SHORT / WCLK1_A_I2C， 经 u_gate_MUX_clkb_1st/2nd 的 S 脚组合穿透到 O，搭同一棵 CTS 树到 pad） → perl 取 max/min → 7.238948 / 4.157456（都是数据路径 arrival）冒充 DPLC 时钟到达 → margin_b 假出窗 证据： - report_timing_sd_l_dplc_clk_b.rpt（wc_cworst_125，1028）L14 UITE-416；L16-59 第一条路径 Startpoint: .../LC_CPUWR/R_REG05_F_reg_7_ (rising edge-triggered flip-flop clocked by WCLK1_A_DCLK_SHORT) → Endpoint: CLKB_L (output port)，arrival 7.238948，check max_delay 14.000000，slack 6.761052；最晚数据路径经 u_gate_MUX_clkb_2nd/CLKMUX2X2/O（L36）与 C_76__IOBUF/O（L48）。 - 真 pin：read_cons.log:480 create_generated_clock -name DPLC_CLK_SHORT ... [get_pins {...u_gate_MUX_DPLC_CLK/CLKMUX2X2/O}]；对照其余 6 个时钟探针全部带单元层（u_gate_INV_SD_CLK_INV/CLKINVX4/O，tcl L106/122/135/145/168/169）→ 1p clk_a/b 报告 12 条纯时钟路径（l/r 侧同，grep 实测）、无警告（clk_a 27558B vs 被污染的 dplc_clk_b 224290B）。 - read_cons.log:535/537/539/541 set_max_delay 14 -to CLKA_L/CLKB_L/CLKA_R/CLKB_R（端口被约束是泄漏数据路径\"可报告\"的前提）；L518/520 set_clock_groups -logically_exclusive（两种 SD launch 互斥）。 - RTL：CLKGEN.v:255 CLKMUX2X2 u_gate_MUX_DPLC_CLK(...)——连脚本自己的\"正确答案\"注释都写错：tcl L121 TODO 与 ip_cons L132 注释写成 MUX2X2/O，应为 CLKMUX2X2/O。 - 教训重演：E:\\每日记录\\HK1V11\\遗留问题.md:46（09/16）已记「UITE-416 非法起点回退产生假得合理的 margin，空/回退报告必须显式留空+日志点名，禁止静默出数」；09/18 新增的 dplc 探针又踩同一坑，且现有四查哨兵（0/1000/−99x）只防\"空报告\"，不防\"混入数据路径\"。"
   },
   {
    "id": "23-真值重算wc_cworst_125公式同-perl数据侧取-CSV-包络",
    "level": 3,
    "title": "2.3 真值重算（wc_cworst_125；公式同 perl，数据侧取 CSV 包络）",
    "text": "1028 run（真 DPLC 时钟：l 4.492146~5.470022、r 3.927408~5.104511）： | 指标 | CSV 现值 | 真值 | 判定 | |---|---|---|---| | sd_l_dplc_margin_b_max | 1.870438 | 1.535748（6.027894−4.492146） | 窗内→窗内 | | sd_l_dplc_margin_b_min | −2.512522（假出窗） | −0.743596（4.726426−5.470022） | 出窗→窗内（余 0.156404） | | sd_r_dplc_margin_b_max | 2.922254 | 2.922254（6.849662−3.927408，r clk_min 恰为真值） | 不变，窗内 | | sd_r_dplc_margin_b_min | −2.585920（假出窗） | −0.816993（4.287518−5.104511） | 出窗→窗内（余仅 0.083007） | 十角真值总表（wc_cworst 为双路复核，其余九角为第二轮 QWEN 单路复核，2026-10-28；窗口 [−0.9:+4.1]）： | 角 | l margin_b_min 真值 | r margin_b_min 真值 | 判定 | |---|---|---|---| | wc_cworst_125 | −0.743596 | −0.816993 | 在窗（全角最差，r 余 0.083） | | wc_typical_125 | −0.596194 | −0.710304 | 在窗 | | wc_cbest_125 | −0.395181 | −0.608548 | 在窗 | | lt_cworst_m40 | −0.284366 | −0.264832 | 在窗 | | lt_cbest_m40 | −0.086396 | −0.160159 | 在窗 | | lt_typical_m40 | −0.239143 | −0.231755 | 在窗 | | ml_cbest_125 | −0.172700 | −0.224808 | 在窗 | | tt_cworst_25 | −0.398438 | −0.380320 | 在窗 | | tt_cbest_25 | −0.158864 | −0.251214 | 在窗 | | tt_typical_25 | −0.297811 | −0.312853 | 在窗 | → 「1028 真值十角全在窗」经逐角复核成立；最差仍是 wc_cworst r 侧 −0.816993，其次 wc_typical r 侧 −0.710304。 1008 代对照（真 DPLC 时钟：l 6.072117~6.594295、r 5.231152~5.514824）： | 指标 | CSV 现值 | 真值 | 判定 | |---|---|---|---| | sd_l_dplc_margin_b_min | −6.008957 | −1.762325（4.831970−6.594295） | 仍出窗（超 0.862325，真出窗） | | sd_r_dplc_margin_b_min | −5.254307 | −0.978207（4.536617−5.514824） | 仍出窗（超 0.078207，真出窗） | → 1008 有真出窗、1028 已修复（l 改善 ~1.02ns、r 改善 ~0.16ns）；1028 之后 r 侧余量 0.083 是当前最紧项。注：l 侧走 clkb_2nd 分支、r 侧走 clkb_1st 分支（rpt 块头证据）。"
   },
   {
    "id": "24-margin_a-为什么也出窗不是复用-bug是窗口适用性未定义",
    "level": 3,
    "title": "2.4 margin_a 为什么也\"出窗\"——不是复用 bug，是窗口适用性未定义",
    "text": "- RTL 事实：DTCTL.v:791-796/823-828 clka_1st/2nd 的 ICG CLKIN 恒为 SD_CLK_INV，无 DPLC_MODE_TRUE mux；只有 clkb_1st/2nd 有（L815/847）。→ CLKA 两模式同一棵树。 - 因此 dplc_clk_a 文件与 1p_clk_a md5 相同（e04c36be/eb10ec30）是合法复用（tcl L160-169 注释明说），sd_*_dplc_clk_a 与 1p_clk_a 行 10 角逐位相同符合设计。 - 推论：dplc margin_a 数值 ≡ 1p margin_a。sd_r_dplc_margin_a_min 六角 −0.99~−2.07（wc_cbest 最差 −2.068876）过不了 dplc 窗左界 −0.9，但同样的数在 1p 窗 [−3.5:+3.5] 内全部合格。 - 四份既有文档（核验/解释器/5G3G/1008 说明）全部只把 dplc 窗用于 b 侧，没有任何一处定义 a 侧适用性；5G3G 文档 L45-46/L51 还指出 DPLC 模式下 a 组采样频率已变（CLKA=RX 全速 vs 1p=RX/2），机械沿用 ±3.5 或照贴 −0.9/+4.1 都缺依据。 - 处置：不定真违例；待两方收口——① ymzhu：−0.9/+4.1 的原始出处与适用 lane 范围；② jjlu/系统接口：DPLC 模式下 CLKA↔DB0/2/4 的采样倍率（与已挂账的「DPLC_CLKP 口径、窗口随 5G/3G 重定」同族）。"
   },
   {
    "id": "25-b-侧数据行的第二个隐患launch-混模",
    "level": 3,
    "title": "2.5 b 侧数据行的第二个隐患：launch 混模",
    "text": "report_timing_sd_l_dplc_b.rpt 与 1p_b.rpt 逐字节相同；路径 launch 只有两族：SD_CLK_INV_SHORT 与 SD_CLK_INV_DPLC_SHORT（read_cons L518/520 互斥组）。b_min=4.726426 属 SD_CLK_INV_DPLC_SHORT（DB5_reg_5_，DPLC 模式相关），b_max=6.027894 属 SD_CLK_INV_SHORT（DB5_reg_1_，1p 模式路径）。若数据侧也按模式过滤（仅 DPLC launch，l 侧 max=5.548695），则 margin_b_max=1.056549，仍在窗内——结论稳，但修完探针后建议数据行也按 launch 分组。"
   },
   {
    "id": "26-对既有文档网站的更正清单",
    "level": 3,
    "title": "2.6 对既有文档/网站的更正清单",
    "text": "| 位置 | 原结论 | 更正 | |---|---|---| | script/_skew_最终核验.md S1-S3 | DPLC CLKB 真违例 −6.42 系列、PR 重平衡 ~11ns | clk_b_max=10.840927 是污染值；真值 1008 l −1.76/r −0.98（真出窗）、1028 全在窗；「窗口倍率待规格确认」诉求反而更必要 | | 同上 S2 四查 | 未把 dplc_margin_a 列为查项 | 补查项：a 侧窗口适用性（1.4） | | docs/HK1V11_skew_explainer_20261019.md L207-213 | 违例清单只含 b_min（基于 1015 代 −1.17~−3.74） | 1015 的 clk_b_max=7.516915 同为污染值；1028 真值在窗 | | docs/delay_skew/ 展示图 Panel A | 用 7.516915 当\"时钟树 arrival\"、margin −3.418 当出窗示例 | 数字本身是污染值，仅机制讲解仍成立；已加更正注记 | | 网站 ch19-skew-audit.html（L43/65/285-287/393-405/469/854-857/927） | 「真违例，待规格确认/ECO」「check 主源=R_REG05_F_reg_7_」 | R_REG05_F 是污染源不是 check 主源；本日已在 ch19 加更正段 | ---"
   },
   {
    "id": "3-焦点二rx0_00-maxmin-为什么都小且差距小",
    "level": 2,
    "title": "3. 焦点二：rx0_00 max/min 为什么\"都小且差距小\"",
    "text": ""
   },
   {
    "id": "31-这些行测的是什么",
    "level": 3,
    "title": "3.1 这些行测的是什么",
    "text": "- 探针（isprx tcl）：report_timing -delay_type ${delay_type} -group RX_CLK -through u_LOGIC_CENTER/BUFFER_I/INDATA_SYNC_reg* -max_paths 100 -nworst 20 -derate（无 -from/-to）；perl 取每文件第一条 slack（get_phy L28、merge L45-62）。 - -through INDATA_SYNC_reg* 单过滤 → 同一报告混两类路径：FF→FF（INDATA_SYNC→INDATA_SYNC_D1）与 port→FF（dout_lane[]→INDATA_SYNC_reg_）。 - max 行（2.050226 @wc_cworst）= FF→FF setup：INDATA_SYNC_reg_11_ → INDATA_SYNC_D1_reg_11_，launch RX_CLK 边沿 0.000000 / capture 3.810000（read_cons.log:419 create_clock RX_CLK 3.81ns ≈262.5MHz（精确 262.47）），arrival 4.472315、required 6.522541（CK 7.089138 − CRPR 0.013034 − uncertainty 0.400000 + setup 0.179631 计入），slack 2.050226。 - min 行（0.081905 @wc_cworst）= port→FF hold：dout_lane[7] → INDATA_SYNC_reg_7_，launch 边沿 3.810000 + input external delay −0.300000（set_input_delay 0.3/−0.3 -clock RX_CLK，read_cons L1005-1023）+ IOBUF 0.109526 → arrival 3.619526；capture 边沿 0.000000，CK 3.391954 + uncertainty 0.150000 − hold 0.004333 → required 3.537621；slack 0.081905。±0.3ns input delay 模型 + 0.15ns uncertainty 把 3.81ns 窗口吃到只剩 ~0.08。 - 所以「max/min 都贴 0、差距小」的真相：两行是不同路径、不同窗口的各自最差 slack——setup 借一个 3.81ns 周期、hold 被 ±0.3 模型压线；数值接近只是两个窗口都紧。这不是 bus skew 的最大/最小，也不跨行可比。"
   },
   {
    "id": "32-两个负角是真违例量级定性",
    "level": 3,
    "title": "3.2 两个负角是真违例，量级定性",
    "text": "- wc_cbest_125 min = −0.051536：port→FF hold，dout_lane[5] → INDATA_SYNC_reg_5_（arrival 3.621104 vs required 3.672640），同型负 slack 一族（−0.050469/−0.050202/−0.049138…）——~50ps 级多 bit 真 hold 违例，cbest 角时钟最快所致，建议列入跟办。 - lt_typical_m40 min = −0.000113：FF→FF hold（INDATA_SYNC_reg_0_ → D1_reg_0_，CRPR −0.129712 对冲不了 uncertainty 0.150000），0.1ps 量级 ≈ 数值噪声。 - 卫生问题：rpt 头回显 -input_pins -sort_by slack 而磁盘 tcl 没有（两项目同）——服务器执行版与仓库版漂移，不改 path 集合与数值，但回传同步时应统一。"
   },
   {
    "id": "33-2M23-的-min7090-怎么来的为什么不可比",
    "level": 3,
    "title": "3.3 2M23 的 min=7.0~9.0 怎么来的（为什么不可比）",
    "text": "- 探针不同：2M23 isprx 是 -group RX0_OD_CLK_DIV2 -rise_through dout_lane_L0[] -through .../I_INDATA_D1_reg 双过滤 → 只剩 port→FF 一类（18 条，无 FF startpoint）。 - 时钟不同：捕获时钟是片内 DIV2 生成时钟（create_clock RX0_OD_CLK 5.04 → create_generated_clock RX0_OD_CLK_DIV2 -edges {2 4 6}，周期 10.08ns，rise 沿在 2.52/12.60/…）；set_input_delay 0（无 ±0.3）；DIV2 上无 uncertainty（generated 不继承 master 的 ±0.4/0.15）。 - min=7.237304 的分解（dout_lane_L0[8] → I_INDATA_D1_reg_8_）： 7.237304 ≈ 10.080000（launch 12.600000 − capture 2.520000，恰 1 个 DIV2 周期） − 3.354717（capture 网络 4.546443 − launch 网络 1.191726） + 0.360863（数据路径） + 0.146561（hold） + 0.004598（CRPR） → 边沿差一项即达 slack 的 1.39 倍（10.08 / 7.237304；若以数据到达 14.152589 为分母则占 71%）。它是该约束模型下的真实 slack（不是排序假象），但 1V11 与 2M23 的 min 差 ~6.7ns 里：边沿基准 10.08 vs 3.81（+6.27）、input delay 0 vs −0.3、uncertainty 无 vs 0.15——全是时钟架构/约束口径差，只有零头是电路差。1V11 若套 input delay=0、无 uncertainty 模型，其 port→FF hold 同样是 6~7ns 量级。「max−min 差距大/小」不能跨项目当裕度比。"
   },
   {
    "id": "34-io-行缺失机制约束决定行存在性",
    "level": 3,
    "title": "3.4 io 行缺失机制（约束决定行存在性）",
    "text": "- 1V11 io tcl（L12-17）：-from [get_ports SCL_I] + -to [get_ports SDA_OE]。SCL_I 只有 create_clock I2C_CLK 500ns（read_cons L433，无 input delay）→ 从端口出发只有 clock network，无 data path；SDA_OE 无任何约束（grep 零匹配）→ 无约束 endpoint。两段均 \"No constrained paths.\"（各 36 行、736B）→ perl 提不出 slack → csv 里根本没有 io 行。 - 2M23：I2C_CLK 500ns + set_input_delay 1/−1（CSCL_I/CSDA_I，L813-819）+ set_output_delay 1/−1（I2C_SDA_OE，L987/989）→ io 行存在：io_max=241.741440（I2C_BIT_CNT_reg_1_ → I2C_SDA_OE，required 497.000000 = 500 − 2.0(uncertainty) − 1.0(output delay)，arrival 255.258560）；io_min=251.998322（required 1.150000 = 0.15 + 1.0，launch 沿 250 vs capture 0 的半周期错位，与 2.3 同源机制）。注意 2M23 io 报告第一个探针对象不存在（SEL-003/005），其 io 行实际只有输出侧。 - 顺带：1V11 的 io rpt 是 10-22 旧代产物混在 10-28 latest 目录（ls 时间戳 10:58 vs 11:19）——latest 目录混代，需清理重跑。 ---"
   },
   {
    "id": "4-INPUT--OUTPUT--MAX_DELAY-三约束如何决定这些输出配图-Panel-",
    "level": 2,
    "title": "4. INPUT / OUTPUT / MAX_DELAY 三约束如何决定这些输出（配图 Panel ④）",
    "text": "| 约束 | 存在时 | 缺失时 | 在本项目的事实 | |---|---|---|---| | set_max_delay 14 -to CLKA/CLKB | clk 行存在，slack = 14 − arrival（8.155258 = 14 − 5.844742 逐格闭环） | \"No constrained paths.\" + perl 哨兵 0/1000 → csv 出现 −99x（09-16 round2 实况） | 副作用：端口被约束后，经 mode MUX S 脚泄漏到端口的数据路径也变\"可报告\"——本次污染能被看见的前提 | | set_output_delay（SDA_OE） | io 行存在且数值巨大（2M23 241.7/252.0，I2C 500ns 所致） | io 报告空、csv 无 io 行（1V11 现状 = 覆盖缺口） | 1V11 若补 ±X，则 io 行数值 = f(500ns 周期, X, uncertainty) | | set_input_delay（RX 侧） | port→FF 受限、产生 min 行（1V11 ±0.3 → 0.08 贴线）；2M23 =0 → min 7~9 | pin→FF unconstrained、不进 csv，只剩 FF→FF | 换约束 = 换窗口：min 行贴 0 不是电路差，是 ±0.3 模型定义出来的近贴线检查 | ---"
   },
   {
    "id": "5-2M23-对照哪些可比哪些不可比",
    "level": 2,
    "title": "5. 2M23 对照：哪些可比、哪些不可比",
    "text": "- sd 数据行/margin 行不可比：2M23 report_timing_skew_sd.tcl L29/71/122/161 四处 SLIN/SRIN 段用 > 覆盖了前面全部 DBL/DBR 探针段 → 四个数据 rpt 只剩 SL_DLY*/SL_reg* startpoint（16 条），csv 数据行（sd_l_1p_a_max=8.538174 等）与 margin 行（[-1:6] 窗，margin_a_max=3.73864）实为 SLIN 单信号 arrival 冒充 DBL 总线。1V11 已修（>→>>，SLIN 段 L102-103 等全追加），数据行才是真 DBL/DBR+SLIN 包络。 - 2M23 clk 报告干净的真正原因：探针 pin 与 generated-clock 定义 pin 完全一致（CLKGEN_U0/BUF_DCLK0_DIV/O 等）+ 端口有 set_max_delay 14（read_cons L594-600；phy txt 里 12−arrival=5.698337 是 08-17 旧轮遗留，当前为 14）。 - 2M23 侧待修（跨项目协作项）：>→>>；DBR 补充探针被注释段（L118-120 等）；其 data rpt 头 UITE-416: 5 invalid start points（catch-all 前缀匹配；10-28 深夜 grep 实测 8 份 rpt 均为 5，初稿误记 3）。 - 跨项目只有 clk 行机制同类（同为发散点→端口 arrival，但发散点层次不同），仅供参考。 ---"
   },
   {
    "id": "6-修复清单按优先级",
    "level": 2,
    "title": "6. 修复清单（按优先级）",
    "text": "| # | 动作 | 位置 | 说明 | |---|---|---|---| | P1 | 探针 pin 补层次：u_gate_MUX_DPLC_CLK/O → u_gate_MUX_DPLC_CLK/CLKMUX2X2/O | common/report_timing_skew_sd.tcl:157/158 | 核心修复；预期重跑后 dplc clk_b 得 ~5.47/~5.10 级真值 | | P2 | 同步修注释：L121 MUX2X2/O→CLKMUX2X2/O；ip_cons L132 同；L47 set_max_delay 12→14（“12”字样在 L47，L48 为相邻注释行） | tcl + SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl | \"正确答案\"注释本身也是错的 | | P3 | UITE-416 哨兵：rpt 生成后 grep UITE-416/SEL- 命中即报警/置空 | 流水线（建议并入 get_sd_busskew.pl 或 run 脚本） | 落实 09-16 教训；现有 0/1000/−99x 只防空报告 | | P4 | b 侧数据行按 launch clock 分组（SD_CLK_INV_DPLC_SHORT 单列）或 -from [get_clocks ...] 过滤 | tcl L109-113/187-191 + perl | 消除混模包络；本审计已手算过滤值 1.056549 佐证在窗 | | P5 | 窗口规格收口：a 侧是否套 [−0.9:+4.1]、窗口是否随 5G/3G 重定 | ymzhu + jjlu | 阻塞 margin_a 定性；见 1.4 | | P6 | 补 io 约束：SDA_OE set_output_delay（值待定）、SCL_I set_input_delay | postcts.sdc / ip_cons | 消除 phy csv io 行覆盖缺口 | | P7 | latest 目录混代清理（io rpt 10-22）；isprx tcl 服务器/磁盘版本对齐（-input_pins/-sort_by slack） | run 目录管理 | 数值不受影响，卫生问题 | | P8 | start_2nd_a* 补 _reg 后缀（L132/L198） | tcl | 减少无效对象 UITE-416 噪声 | | P10 | perl 健壮性包：路径拼接缺分隔符（L30）、_sd_ 文件名过滤无后缀限定（L22）、close(INFLE) 拼写（L80）、merge 无行数/字段校验（L89-153）、缺文件哨兵盲区（rpt 未生成时 0 字节 txt 不触发 0/1000/−99x）、L55-60 /clock.*rise edge/ 死正则（实际格式 rising edge-triggered，clock_start 恒 0 = 数据行绝对到达语义，grep 实测证实） | get_sd_busskew.pl / merge_sd_busskew.pl | 第二轮 QWEN 对抗审查新挖 8 条；不影响本审计结论（现值均在 16 文件齐全时产出），应随 P1 一并修 | | P9 | 跟办真违例：wc_cbest port→FF hold 族 ~50ps（多 bit）；1028 后 r 侧 dplc margin_b_min 余量 0.083 监控 | 签核 | 见 2.2 / 1.3 | ---"
   },
   {
    "id": "7-交叉验证状态与未验证项",
    "level": 2,
    "title": "7. 交叉验证状态与未验证项",
    "text": "- 已验证链：本人直查（rpt 头 UITE-416/首条数据路径、md5、首 slack、RTL 三处、margin 公式数值反推）+ 4 个 GLM 取证 subagent 独立枚举（dplc_clk_b 74 条逐条分类、rx0 边沿全字段、2M23 分解、文档窗口出处），关键数字三方一致（6 位小数）。 - QWEN 双路冗余盲复核已执行完成（10-28 晚，修订版 run dwfrun-d61663e8）：3 任务 × A/B 两路共 6 个 new-provider/Qwen subagent（$disabled 档位绕开网关 thinking→effort 不支持 high 的 400；首版单路即被此挡，根因已定位）。29 个对账字段 27 项三方向一致（双路一致且与主审计一致）：sd 全部 14 项（真 DPLC 时钟四值 4.492146/5.470022/3.927408/5.104511、数据包络四值、真值 margin 四项、csv 现值两项）与 rx 全部 8 项（含 wc_cbest 违例 −0.051536）全过；非模型 grep 闸门（UITE-416 ×1、Startpoint 74/74）亦过。 - 3 项未确认均在 2M23 任务、均已裁决为口径问题而非数据冲突：① DIV2 周期 A=15.12 vs B=10.08——read_cons.log:535 -edges {2 4 6}（边沿 2.52/7.56/12.60）原文定谳 10.08，且双路一致的路径边沿 12.6/2.52 独立佐证，A 路判误读；② 边沿差 A=10.08 vs B=−10.08 纯符号约定（launch−capture vs capture−launch），幅值双路一致；③ 占比 A/B 均算 边沿差/slack=±1.3928，暴露主审计原 71% 措辞分母不严谨（应为数据到达 14.152589；按 slack 为 139%）——已本文 §3.3/图③/ch19/日报四处同步改为精确表述。复核产物：对账表 markdown（workflow artifact「QWEN 双路盲复核对账表」）。 - 九角重算已于第二轮完成（单路，见 §2.3 / §7.1）；P1 修复后整表重跑仍为建议验收动作。"
   },
   {
    "id": "71-第二轮八路-QWEN-复审10-28-深夜run-dwfrun-b024ed5a",
    "level": 3,
    "title": "7.1 第二轮：八路 QWEN 复审（10-28 深夜，run dwfrun-b024ed5a）",
    "text": "八路八视角补全覆盖缺口（九角真值×2 路、1008 代真值、2M23 时钟族、脚本对抗、RTL↔探针、约束覆盖、文档事实核查）： - 九角真值逐角在窗（9/9 全过）：见 §2.3 十角总表——「全角在窗」从单点推断升级为逐角实测。 - 1008 代 6/6 对账一致；RTL↔26 探针全对（除已知 L157）PASS。 - 15.12 之谜定谳：上轮 A 路的 15.12 非幻觉——2M23 时钟族中真存在 RX0_CLK_DIV1P5_1P 周期恰为 15.120000（另 RX1_OD_CLK=8.55、多个 DIV1P5=7.56）；A 路是抓错了时钟名而非凭空编造。DIV2=10.08 不受影响（双路路径边沿 + SDC 原文三重支持）。 - 双向纠错（均由本人 grep 仲裁）：① 2M23 data rpt 的 UITE 警告实际 5 条/份（GLM 说 3、QWEN 说 0，均错；§5 已改）；② QWEN 称 r 侧 clk 报告 14 条——grep 实测 12 条（l/r 同），否决，原文维持 12。 - 脚本新挖 8 处隐患（已入 P10）：含两个哨兵盲区（缺文件不告警、多行 txt 静默错位）与死正则证据（L55-60 永不匹配 → 数据行绝对到达是结构性事实）。 - 约束全清单入档：除 dout_lane[19:0] 外 56 个输入名/155 脚无 input delay；全部 129 个输出名零 set_output_delay（4 个 SD 时钟口仅靠 max_delay 14 代 check）；max_delay 全表 14×4+8×2+12.7×5；uncertainty 仅 3 根钟（生成钟传播）；另发现 dout_lane 有 set_multicycle_path -setup 0/-hold 0 附加段（read_cons L1110-1112，用于 POCV/APR）——与 rx0 单周期关系分析自洽。 - 本文档 5 处行号/口径修正已落实（tcl 归属、UITE=5、≈262.5、L47、十角表）；复核产物：workflow artifact「QWEN 八路复审结果」。 - 1008 代真值来自 script/_syn_1008v4/... 提取包，其 read_cons/report_timing.log 与 1028 代 SDC 差异（DPLC_CLK_LONG 变体已清）不影响 b 侧结论。"
   },
   {
    "id": "8-证据索引主要",
    "level": 2,
    "title": "8. 证据索引（主要）",
    "text": "| 事实 | 位置 | |---|---| | UITE-416 + 首条污染路径 7.238948/slack 6.761052 | pt/wc_cworst_125/latest/rpt/skew/report_timing_sd_l_dplc_clk_b.rpt L14/L16-59 | | 真 DPLC 时钟 l 4.492146/5.470022、r 3.927408/5.104511 | 同上 L3186/L1858；..._r_dplc_clk_b.rpt L3096/L1664 | | DPLC_CLK_SHORT 定义在 CLKMUX2X2/O | .../log/read_cons.log:480；set_max_delay 14 L535-541；互斥组 L518/520 | | 探针错误 pin 与其余 6 个正确探针 | common/report_timing_skew_sd.tcl L157/158 vs L106/122/135/145/168/169 | | CLKA 无 DPLC mux | HDL/HK1V11_digital_top/seperated_code/DTCTL.v L791-796/823-828；CLKB mux L815/847 | | 数据探针=真实驱动寄存器 | DTCTL.v L667-706（DB0/2/4_pre@PIX_CLK、DB1/3/5@SD_CLK_INV）、L716-742（start_*） | | margin 公式/解析 | common/get_sd_busskew.pl L39/L55-76/L117-133 | | 窗口标签与出处 | common/merge_sd_busskew.pl L61-77、L269；commit e6df4922 | | rx0 max/min 全字段 | rpt/skew/report_timing_rx0_00_max.rpt L20-260、_min.rpt L20-152；read_cons L419/L1005-1023 | | wc_cbest −0.051536 族 | pt/wc_cbest_125/latest/rpt/skew/report_timing_rx0_00_min.rpt L152 起 | | 2M23 DIV2 与分解 | HV2M23/.../latest_1p/rpt/skew/report_timing_rx0_00_min.rpt L20-164；read_cons L471/L535/L821 | | io 空报告 | 1V11 rpt/skew/report_timing_io_{max,min}.rpt（736B）；2M23 io_max L20-84、read_cons L987/989 | | 2M23 截断 bug | HV2M23/.../common/report_timing_skew_sd.tcl L29/71/122/161；rpt startpoint 统计 | | 旧结论待更正 | script/_skew_最终核验.md S1-S3；docs/HK1V11_skew_explainer_20261019.md L207-213；网站 ch19 | ---"
   },
   {
    "id": "9-交叉引用",
    "level": 2,
    "title": "9. 交叉引用",
    "text": "- 原理与报表链：ch18 · Clock Skew 从原理到实战 - 10-15 代审计与本章更正段出处：ch19 · 10-15 skew 全量审计（章首含 10-28 更正） - 工作副本（HK1V11 仓库）：docs/HK1V11_skew_probe_audit_20261028.md · 图与生成器 docs/skew_probe_audit_1028/"
   }
  ]
 },
 {
  "page": "index.html",
  "pageTitle": "HK1V11 综合 / 签核流程实践记录",
  "sections": []
 },
 {
  "page": "learning-path.html",
  "pageTitle": "学习路径 · 新读者按序上手",
  "sections": [
   {
    "id": "1-环境与配置读-ch01",
    "level": 2,
    "title": "1. 环境与配置（读 ch01）",
    "text": "- 解决什么问题：跑任何一步之前的地基——design.set 三处口径（综合 / prePT / postPT）在哪、clk_period.tcl 是 1V11 特有的时钟周期源头、filelist 怎么管。 - 核对点：能说出\"换 corner / 换库要改哪几个文件\"。"
   },
   {
    "id": "2-RTL-检查读-ch02",
    "level": 2,
    "title": "2. RTL 检查（读 ch02）",
    "text": "- 解决什么问题：CKF 连接性检查与 nLint 在 1V11 流程中的位置——哪些 error 必须修、哪些 warning 可以 waive。 - 核对点：知道\"检查不过就不能进综合\"的卡口在哪。"
   },
   {
    "id": "3-综合读-ch03",
    "level": 2,
    "title": "3. 综合（读 ch03）",
    "text": "- 解决什么问题：DC 约束的 dc_shell / pt_shell 双分支写法（为什么同一条约束要写两种形态）、dont_use 纪律、compile 产物。 - 核对点：理解\"约束改了没生效\"的第一嫌疑是生效链，不是语法（ch10 案例 1 的伏笔）。"
   },
   {
    "id": "4-LEC-验证读-ch04",
    "level": 2,
    "title": "4. LEC 验证（读 ch04）",
    "text": "- 解决什么问题：必须做 LEC 的三个节点；怎么区分\"真 pass\"和\"根本没跑起来\"。 - 核对点：拿到 LEC log 知道先看哪一行。"
   },
   {
    "id": "5-POSTPT读-ch06本站方法论总纲",
    "level": 2,
    "title": "5. POSTPT（读 ch06，本站方法论总纲）",
    "text": "- 解决什么问题：约束链三文件（ip_cons → write_sdc → postcts.sdc）、10 corner 怎么跑、skew 报告链怎么读——全站引用最多的一章。 - 核对点：能默画约束生效链；知道 SEL-004/005 计数是回归自检的唯一可靠指标。"
   },
   {
    "id": "6-TO-SIGNOFF读-ch09",
    "level": 2,
    "title": "6. TO SIGNOFF（读 ch09）",
    "text": "- 解决什么问题：summary/latest 下五个 csv 各看什么、违例分组怎么读、交付前最后清单。 - 核对点：能独立判读 report_setup / report_hold / report_sd_busskew 三张表。"
   },
   {
    "id": "7-违例分组处置读-ch14",
    "level": 2,
    "title": "7. 违例分组处置（读 ch14）",
    "text": "- 解决什么问题：拿到几百条违例清单后怎么办——逐组归因、新旧约束对照、精确 file:line 索引的工作法（0922 收窄 482 条全程实录 + 1008 三笔修复判定）。 - 核对点：会说清\"收窄暴露 / 真实违例 / 从未约束\"三分类。"
   },
   {
    "id": "8-进阶按兴趣选读",
    "level": 2,
    "title": "8. 进阶（按兴趣选读）",
    "text": "- ch11 违例归因实战——逐路径精读的方法论（怎么从 max.rpt 抽数、五模型交叉核对怎么组织）； - ch12 时序约束入门教学——每条约束\"为什么这么设 / 为什么不能那样设\"，零基础友好； - ch18 Clock Skew 从原理到实战——skew 零基础教程，含 set_sense 关键命令闭环与自测五问； - 配套读物：ch10 排障实录（21 段真实案例当故事书读）、ch13 工具链地图（查目录结构/脚本归属时用）。 --- 读完自检：做一遍 ch18 §5 的小白自测五问——能答出 4 问以上，说明主线已通。"
   },
   {
    "id": "9-交叉引用",
    "level": 2,
    "title": "9. 交叉引用",
    "text": "- 流程基线（HV2M23 模板站，含脚本字典/FAQ/检查清单）：Synthesis & Integration Flow 指南 - 流程骨架细节：ch01 ~ ch09 - 排障实录案例库：ch10"
   }
  ]
 }
]
// ymzhu 2026-11-30 09:53
