#!/usr/bin/env python3
"""v3 播放清單的粉絲票數：GitHub Actions（v3-votes.yml）每小時跑一次，寫 v3/votes.json，前台排行讀它、後台顯示票數與聽過人數（v3-play-<n>：開始播一首就送一次，GoatCounter 同人只算一次）。

2026-12-06 耗耗：「做一個可以跟粉絲互動的，有投票的選項就好，喜歡這樣。一開始會先是我自己的排行榜，後面就會變成是他們的排行榜」
→ 前台每首的 ♡＝投票：第一次按下去送 GoatCounter 事件 v3-like-<n>（n＝songs.json 的 n，音檔編號）。
  GoatCounter 只記訪客（同一人同一個 path 一段時間內算一次）→ 天然一人一票，不另外做帳號。
  收回 ♡ 只是從他自己的清單拿掉，票不扣（GoatCounter 不能扣，扣了反而會算錯）。
token：repo secret GOATCOUNTER_TOKEN（唯讀），沿用 visitor-stats 那支的 api()／重試，不印。
"""
import json, os, re, sys
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(__file__))
import importlib.util
spec = importlib.util.spec_from_file_location("vs", os.path.join(os.path.dirname(__file__), "visitor-stats.py"))
vs = importlib.util.module_from_spec(spec); spec.loader.exec_module(vs)

START = datetime(2026, 12, 6, 0, tzinfo=vs.TW)   # v3 上線那天


def main():
    now = datetime.now(vs.TW)
    fmt = lambda d: d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:00:00Z")
    votes, plays, seen = {}, {}, []
    while True:
        p = {"start": fmt(START), "end": fmt(now), "limit": 100}
        if seen:
            p["exclude_paths"] = ",".join(map(str, seen))
        d = vs.api("/stats/hits", p)
        page = d.get("hits", [])
        for h in page:
            m = re.fullmatch(r"v3-(like|play)-(\d+)", h.get("path", ""))
            if h.get("event") and m:
                d_ = votes if m.group(1) == "like" else plays
                d_[m.group(2)] = d_.get(m.group(2), 0) + h.get("count", 0)
        seen += [h["path_id"] for h in page]
        if not d.get("more") or not page:
            break
    print(json.dumps({"updated_at": now.strftime("%Y-%m-%d %H:%M"), "votes": votes, "plays": plays}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
