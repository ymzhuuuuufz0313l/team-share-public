# -*- coding: utf-8 -*-
"""ingest_ng_unlock_figs.py - byte-exact ingestion, drift check and archive-on-replace
for the four finalized NG Unlock PNG figures (content date 2026-12-18).

Scope: copy + verify + manifest + archive only. This tool never redraws, re-encodes
or resizes a PNG. The figures are Visio-native (.vsdx) + Pillow 2x previews produced
upstream in HK1V11 internal share 20261218/08 and /09; they have no SVG source and
therefore live in images/png/ by the "no-SVG master figure" exemption. They are not
animated and must not be placed in images/anim/.

Usage (run from anywhere; default output is the real site root):
    python images/tools/ingest_ng_unlock_figs.py            # idempotent ingest
    python images/tools/ingest_ng_unlock_figs.py --check    # verify only, exit 0/1
    python images/tools/ingest_ng_unlock_figs.py --out DIR  # dry run into DIR
    python images/tools/ingest_ng_unlock_figs.py --src DIR  # other upstream root
    python images/tools/ingest_ng_unlock_figs.py --allow-drift
        (only needed when images/png/<name>.png no longer matches the manifest;
         the drifted file is archived first, never overwritten in place)
    python images/tools/ingest_ng_unlock_figs.py --content-date YYYY-MM-DD [--status S]
        (required when the upstream PNG itself changed: old manifest version is
         archived under images/archive/<old content date>/ with a version tag,
         new bytes take the main name and the manifest is updated)

Exit codes: 0 ok / skipped, 1 check or source failure, 2 refused (drift or bad input).
"""
import argparse
import datetime
import hashlib
import json
import struct
import sys
from pathlib import Path

IMAGES_DIR = Path(__file__).resolve().parents[1]
SITE_ROOT = IMAGES_DIR.parent
sys.path.insert(0, str(IMAGES_DIR))
from _siteio import archive_snapshot, is_dry_run, out_path, read_text_lf, write_text_lf  # noqa: E402

MANIFEST_REL = "images/data/ng_unlock_figures.json"
PNG_DIR_REL = "images/png"
DEFAULT_SRC = Path(r"E:\project\HK1V11\内部分享\20261218")
SITE_NAME = "hk1v11-lc-cpuwr-history"
PNG_MAGIC = b"\x89PNG\r\n\x1a\n"

# Version tag used when a current figure is archived on replacement.
ARCHIVE_TAGS = {
    "rtl_current_oneshot": "rtl1216v1r0",
    "proposal_20261218_not_adopted": "proposal20261218r0",
}

# Frozen first-release register. The first ingest (no manifest yet) refuses any
# source byte that differs from these constants; later replacements go through
# the manifest + archive path below.
FIGURES = [
    {
        "logical_name": "ng_unlock_oneshot_flow",
        "site_path": "images/png/ng_unlock_oneshot_flow.png",
        "source_item": "08.NG解锁旧方案_设计思路图解",
        "source_file": "old_flow.png",
        "content_date": "2026-12-18",
        "status": "rtl_current_oneshot",
        "role": "现行 RTL 1216v1 旧方案（one-shot）流程图",
        "width": 3600,
        "height": 2912,
        "bytes": 1058888,
        "md5": "22c2b85d37fb43d517ab4912e104b273",
        "sha256": "f672fa8a99143eb5d4a5cf9f8b8fe3f1e7e56565c6d5350e221aec34ed67de0b",
        "note": "现行正式 RTL 1216v1（2026-12-16）仍是旧 one-shot 方案；本图对应现行行为，逻辑示意非仿真。上游 Visio 源 old_flow.vsdx；无 SVG 源、无动画版，原字节入站。",
    },
    {
        "logical_name": "ng_unlock_oneshot_timing",
        "site_path": "images/png/ng_unlock_oneshot_timing.png",
        "source_item": "08.NG解锁旧方案_设计思路图解",
        "source_file": "old_timing.png",
        "content_date": "2026-12-18",
        "status": "rtl_current_oneshot",
        "role": "现行 RTL 1216v1 旧方案（one-shot）帧级时序图",
        "width": 3600,
        "height": 2296,
        "bytes": 517010,
        "md5": "a4fbeb63be11e170d8a2a4bb56ca3735",
        "sha256": "d7fb754dd912e0a074859fcd0de257ee4a933b6e1f4c20e96e01d5c26cfd40ec",
        "note": "现行正式 RTL 1216v1（2026-12-16）仍是旧 one-shot 方案；本图对应现行行为，逻辑示意非仿真。上游 Visio 源 old_timing.vsdx；无 SVG 源、无动画版，原字节入站。",
    },
    {
        "logical_name": "ng_unlock_errsignal_flow",
        "site_path": "images/png/ng_unlock_errsignal_flow.png",
        "source_item": "09.NG解锁新方案_设计思路图解",
        "source_file": "new_flow.png",
        "content_date": "2026-12-18",
        "status": "proposal_20261218_not_adopted",
        "role": "2026-12-18 提案（未上线）设计思路与代码流程图",
        "width": 4080,
        "height": 3080,
        "bytes": 1601869,
        "md5": "d80498dad3e82a318adb4643057ade92",
        "sha256": "437496416dee4240daf41885470dbe61befe7d99d52c8356b72373b1f8c595ad",
        "note": "2026-12-18 提案，未上线：仅 07 提案副本实现检测侧；reset owner 电路为建议示意、非已实现 RTL。上游 Visio 源 new_flow.vsdx；无 SVG 源、无动画版，原字节入站。",
    },
    {
        "logical_name": "ng_unlock_errsignal_timing",
        "site_path": "images/png/ng_unlock_errsignal_timing.png",
        "source_item": "09.NG解锁新方案_设计思路图解",
        "source_file": "new_timing.png",
        "content_date": "2026-12-18",
        "status": "proposal_20261218_not_adopted",
        "role": "2026-12-18 提案（未上线）逻辑时序图（逻辑示意、非仿真、非等周期）",
        "width": 4080,
        "height": 2800,
        "bytes": 885292,
        "md5": "5eb39d14435be029593fb9e73df8e18a",
        "sha256": "fa98a45f6041e397770bd54414bf110243bb9a2290e10cd7e5c9c34f3eae5afc",
        "note": "2026-12-18 提案，未上线：reset owner 电路为建议示意；时序为逻辑示意、非仿真、非等周期（横轴事件压缩）。上游 Visio 源 new_timing.vsdx；无 SVG 源、无动画版，原字节入站。",
    },
]

MANIFEST_FIELDS = (
    "logical_name", "site_path", "source_item", "source_file", "content_date",
    "status", "role", "width", "height", "bytes", "md5", "sha256", "note",
)


def md5_hex(data):
    return hashlib.md5(data).hexdigest()


def sha256_hex(data):
    return hashlib.sha256(data).hexdigest()


def png_size(data):
    """Return (width, height) from the IHDR chunk; raise ValueError if not PNG."""
    if len(data) < 24 or data[:8] != PNG_MAGIC or data[12:16] != b"IHDR":
        raise ValueError("not a PNG with an IHDR chunk")
    return struct.unpack(">II", data[16:24])


def write_bytes_if_changed(path, data):
    """Single write exit for binaries: idempotent, never rewrites equal bytes."""
    path = Path(path)
    if path.is_file() and path.read_bytes() == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return True


def record_from(spec):
    return {k: spec[k] for k in MANIFEST_FIELDS}


def manifest_text(records):
    doc = {
        "schema": "ng_unlock_figures/v1",
        "site": SITE_NAME,
        "generated_by": "images/tools/ingest_ng_unlock_figs.py",
        "upstream_rel": "内部分享/20261218",
        "content_date": "2026-12-18",
        "note": "NG Unlock 四张定稿 PNG 的来源/字节/口径清单（不入网页）。现行两张=正式 RTL 1216v1 旧 one-shot；提案两张=2026-12-18 提案、未上线。首次入站无归档；将来换版按 images/archive/<旧版内容日>/ 归档。",
        "figures": records,
    }
    return json.dumps(doc, ensure_ascii=False, indent=2) + "\n"


def archive_tag(rec):
    return ARCHIVE_TAGS.get(rec.get("status"), "r0_" + rec["md5"][:8])


def contents_tuple(rec):
    return (rec["md5"], rec["sha256"], rec["bytes"], rec["width"], rec["height"])


def rec_from_bytes(spec, data, content_date=None, status=None, note=None):
    w, h = png_size(data)
    r = record_from(spec)
    r.update({
        "width": w, "height": h, "bytes": len(data),
        "md5": md5_hex(data), "sha256": sha256_hex(data),
    })
    if content_date:
        r["content_date"] = content_date
    if status:
        r["status"] = status
    if note:
        r["note"] = note
    return r


def cmd_check():
    mpath = SITE_ROOT / MANIFEST_REL
    if not mpath.is_file():
        print("[check] FAIL manifest missing: %s" % mpath)
        return 1
    try:
        man = json.loads(read_text_lf(mpath))
    except Exception as exc:  # noqa: BLE001
        print("[check] FAIL manifest unreadable: %s" % exc)
        return 1
    figs = man.get("figures") or []
    if not figs:
        print("[check] FAIL manifest has zero figures")
        return 1
    bad = 0
    seen = set()
    for rec in figs:
        name = rec.get("logical_name", "?")
        missing = [k for k in MANIFEST_FIELDS if k not in rec]
        if missing:
            print("[check] FAIL %s: manifest fields missing %s" % (name, missing))
            bad += 1
            continue
        if name in seen:
            print("[check] FAIL duplicate logical_name %s" % name)
            bad += 1
        seen.add(name)
        p = SITE_ROOT / rec["site_path"]
        if not p.is_file():
            print("[check] FAIL %s: site file missing %s" % (name, rec["site_path"]))
            bad += 1
            continue
        data = p.read_bytes()
        try:
            w, h = png_size(data)
        except ValueError as exc:
            print("[check] FAIL %s: %s" % (name, exc))
            bad += 1
            continue
        actual = (md5_hex(data), sha256_hex(data), len(data), w, h)
        expect = contents_tuple(rec)
        if actual != expect:
            print("[check] FAIL %s: bytes/meta drift site=%s manifest=%s" % (name, actual, expect))
            bad += 1
            continue
        print("[check] OK   %-28s %dx%d %d bytes md5=%s" % (name, w, h, len(data), rec["md5"]))
    # Directory hygiene: images/png holds exactly the manifest set; no stray PNG elsewhere.
    png_dir = SITE_ROOT / PNG_DIR_REL
    on_disk = sorted(p.name for p in png_dir.glob("*.png")) if png_dir.is_dir() else []
    registered = sorted(Path(r["site_path"]).name for r in figs if r.get("site_path"))
    for extra in sorted(set(on_disk) - set(registered)):
        print("[check] FAIL unregistered PNG in images/png: %s" % extra)
        bad += 1
    top_png = sorted(p.name for p in (SITE_ROOT / "images").glob("*.png"))
    if top_png:
        print("[check] FAIL PNG at images/ top level: %s" % top_png)
        bad += 1
    anim_png = sorted(p.name for p in (SITE_ROOT / "images" / "anim").glob("*.png"))
    if anim_png:
        print("[check] FAIL PNG inside images/anim: %s" % anim_png)
        bad += 1
    if bad:
        print("[check] FAIL (%d issues, %d figures scanned)" % (bad, len(figs)))
        return 1
    print("[check] PASS (%d figures, bytes == manifest, images/png == manifest set)" % len(figs))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description="Byte-exact ingest / drift check for NG Unlock PNG figures")
    ap.add_argument("--src", default=str(DEFAULT_SRC), help="upstream root (contains 08./09. item folders)")
    ap.add_argument("--check", action="store_true", help="verify manifest <-> site bytes only; write nothing")
    ap.add_argument("--out", default=None, help="dry-run output root (handled by _siteio.out_path)")
    ap.add_argument("--allow-drift", action="store_true", help="archive a drifted current PNG before writing")
    ap.add_argument("--content-date", default=None, help="YYYY-MM-DD for a changed upstream PNG (new version)")
    ap.add_argument("--status", default=None, help="status string for a changed upstream PNG (new version)")
    args = ap.parse_args(argv)

    if args.check:
        return cmd_check()

    src_root = Path(args.src)
    mpath = SITE_ROOT / MANIFEST_REL
    manifest = json.loads(read_text_lf(mpath)) if mpath.is_file() else None
    old_by_name = {r["logical_name"]: r for r in manifest["figures"]} if manifest else {}

    if args.content_date and len(args.content_date) != 10:
        print("[ingest] REFUSED --content-date must be YYYY-MM-DD")
        return 2

    plans = []
    errors = 0
    for spec in FIGURES:
        name = spec["logical_name"]
        srcp = src_root / spec["source_item"] / spec["source_file"]
        if not srcp.is_file():
            print("[ingest] ERROR source missing: %s" % srcp)
            errors += 1
            continue
        sb = srcp.read_bytes()
        try:
            sw, sh = png_size(sb)
        except ValueError as exc:
            print("[ingest] ERROR source %s: %s" % (srcp, exc))
            errors += 1
            continue
        smd5, ssha = md5_hex(sb), sha256_hex(sb)
        stuple = (smd5, ssha, len(sb), sw, sh)
        target = out_path(spec["site_path"])
        tb = target.read_bytes() if target.is_file() else None
        plan = {"spec": spec, "src": srcp, "sb": sb, "target": target, "action": None,
                "archive": None, "old": None, "rec": None}

        if manifest is None:
            # First ingest: frozen constants are the acceptance gate.
            if stuple != contents_tuple(spec):
                print("[ingest] REFUSED %s: upstream bytes differ from frozen first-release register "
                      "(source %s, expected md5 %s)" % (name, smd5, spec["md5"]))
                errors += 1
                continue
            rec = record_from(spec)
            if tb is None:
                plan["action"] = "ADD"
                plan["rec"] = rec
            elif tb == sb:
                plan["action"] = "SKIP"
                plan["rec"] = rec
            elif args.allow_drift:
                plan["action"] = "ADD"
                plan["archive"] = (rec, "drift_" + md5_hex(tb)[:8])
                plan["rec"] = rec
            else:
                print("[ingest] DRIFT %s: %s already exists with different bytes and no manifest "
                      "(rerun with --allow-drift to archive it first)" % (name, spec["site_path"]))
                errors += 1
                continue
            plans.append(plan)
            continue

        old = old_by_name.get(name)
        if old is None:
            print("[ingest] REFUSED %s: manifest exists but has no record for it" % name)
            errors += 1
            continue
        plan["old"] = old
        cur_md5 = md5_hex(tb) if tb is not None else None
        drift_current = tb is not None and cur_md5 != old["md5"]
        upstream_same = stuple == contents_tuple(old)

        if upstream_same:
            if tb is None:
                plan["action"] = "RESTORE"
                plan["rec"] = old
            elif drift_current:
                if not args.allow_drift:
                    print("[ingest] DRIFT %s: site md5 %s != manifest md5 %s "
                          "(refusing to touch; rerun with --allow-drift to archive it first)"
                          % (name, cur_md5, old["md5"]))
                    errors += 1
                    continue
                plan["action"] = "REPLACE_DRIFT"
                plan["archive"] = (old, "drift_" + cur_md5[:8])
                plan["rec"] = old
            else:
                plan["action"] = "SKIP"
                plan["rec"] = old
        else:
            # Upstream changed: this is a version replacement, archive old current first.
            if not args.content_date:
                print("[ingest] REFUSED %s: upstream PNG changed (md5 %s -> %s); pass --content-date YYYY-MM-DD "
                      "[--status S] to archive the old version and ingest the new one"
                      % (name, old["md5"], smd5))
                errors += 1
                continue
            if drift_current and not args.allow_drift:
                print("[ingest] DRIFT %s: site md5 %s != manifest md5 %s" % (name, cur_md5, old["md5"]))
                errors += 1
                continue
            new_status = args.status or old["status"]
            stamp = datetime.date.today().isoformat()
            new_note = ("Re-ingested %s from %s/%s; previous version archived under images/archive/%s/. %s"
                        % (stamp, spec["source_item"], spec["source_file"],
                           old["content_date"].replace("-", ""), spec["note"]))
            rec = rec_from_bytes(spec, sb, content_date=args.content_date, status=new_status, note=new_note)
            plan["action"] = "NEW_VERSION"
            plan["rec"] = rec
            if tb is not None:
                if drift_current:
                    plan["archive"] = (old, "drift_" + cur_md5[:8])
                else:
                    plan["archive"] = (old, archive_tag(old))
        plans.append(plan)

    if errors:
        print("[ingest] ABORT: %d issue(s); nothing written" % errors)
        return 2

    dry = is_dry_run()
    new_records = []
    changed = 0
    for plan in plans:
        spec, old = plan["spec"], plan["old"]
        name = spec["logical_name"]
        action = plan["action"]
        if plan["archive"] is not None:
            arec, atag = plan["archive"]
            adate = arec["content_date"].replace("-", "")
            dst = archive_snapshot(arec["site_path"], atag, date=adate)
            if dry:
                print("[ingest] PLAN  %-28s archive dry-run -> images/archive/%s/%s_%s.png"
                      % (name, adate, Path(arec["site_path"]).stem, atag))
            elif dst is not None:
                print("[ingest] ARCHIVE %-26s -> %s" % (name, dst.relative_to(SITE_ROOT).as_posix()))
        if action in ("ADD", "RESTORE", "REPLACE_DRIFT", "NEW_VERSION"):
            wrote = write_bytes_if_changed(plan["target"], plan["sb"])
            changed += 1 if wrote else 0
            print("[ingest] %-6s %-27s -> %s%s"
                  % ("DRY" if dry else action, name, spec["site_path"], "" if wrote else " (unchanged)"))
        elif action == "SKIP":
            print("[ingest] SKIP   %-27s bytes already exact" % name)
        new_records.append(plan["rec"])

    mtext = manifest_text(new_records)
    mtpath = out_path(MANIFEST_REL)
    old_mtext = read_text_lf(mtpath) if mtpath.is_file() else None
    if old_mtext == mtext:
        print("[ingest] SKIP   manifest unchanged")
    else:
        write_text_lf(mtpath, mtext)
        print("[ingest] %s manifest -> %s" % ("DRY" if dry else "WRITE", MANIFEST_REL))

    actions = [p["action"] for p in plans]
    if all(a == "SKIP" for a in actions) and old_mtext == mtext:
        print("[ingest] RESULT: SKIPPED (idempotent; 4/4 figures byte-exact)")
    else:
        print("[ingest] RESULT: %s (%d written%s)"
              % ("DRY-RUN" if dry else "OK", changed, ", dry-run output" if dry else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())

# ymzhu 2026-12-21 18:05
