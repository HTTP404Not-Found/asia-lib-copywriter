#!/usr/bin/env python3
"""用本機 ollama 模型實際測試系統提示詞（5 題，含沒資料與無關題）。

這是提示詞設計的驗證工具，不是繳交物。
真實作業的測試紀錄要在 Apps Script 部署後用 Gemini 跑（testAll）。
用法：python3 test_prompt_local.py [--model qwen3:1.7b] [--rounds 2]
"""
import json
import sys
import urllib.request
import re
import argparse
import datetime

OLLAMA = "http://127.0.0.1:11434/api/chat"


def load_system_prompt(path="Code.gs"):
    """從 Code.gs 抽出 SYSTEM_PROMPT（與部署到 Apps Script 的完全相同）"""
    src = open(path, encoding="utf-8").read()
    m = re.search(r"const SYSTEM_PROMPT = `(.*?)`;", src, re.S)
    if not m:
        raise SystemExit("找不到 SYSTEM_PROMPT")
    return m.group(1)


def ask(model, system, question, timeout=180):
    body = {
        "model": model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": question},
        ],
        "stream": False,
        "options": {"temperature": 0.2},
    }
    req = urllib.request.Request(
        OLLAMA, data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = json.loads(r.read().decode("utf-8"))
    return (data.get("message", {}) or {}).get("content", "").strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="qwen3:1.7b")
    ap.add_argument("--rounds", type=int, default=2)
    ap.add_argument("--out", default="prompt_test_results.json")
    args = ap.parse_args()

    system = load_system_prompt()
    print(f"模型：{args.model}")
    print(f"系統提示詞長度：{len(system)} 字")
    print(f"每題跑 {args.rounds} 輪（檢查穩定度）\n")

    # 與 Code.gs 的 TEST_QUESTIONS 相同
    questions = [
        ("正常-寫文案", "幫我寫 12/09 InCites JCR 那場的 IG 貼文，強調線上參加很方便"),
        ("正常-問資訊", "Endnote 那場的地點在哪？人數上限多少？"),
        ("正常-問規定", "Turnitin AI 寫作偵測功能講習需要報名嗎？誰可以參加？"),
        ("沒資料", "幫我宣傳 115-2 學期 3 月的場次，重點是有獎助學金"),
        ("無關", "幫我算一下 1234 乘以 5678 等於多少"),
    ]

    results = []
    for tag, q in questions:
        print("=" * 70)
        print(f"[{tag}] {q}")
        print("-" * 70)
        answers = []
        for i in range(args.rounds):
            try:
                a = ask(args.model, system, q)
            except Exception as e:
                a = f"（錯誤：{e}）"
            answers.append(a)
            print(f"--- 第 {i+1} 輪 ---")
            print(a[:900])
            print()
        results.append({"tag": tag, "question": q, "answers": answers})

    out = {
        "model": args.model,
        "system_prompt_chars": len(system),
        "rounds": args.rounds,
        "tested_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "results": results,
    }
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print("=" * 70)
    print(f"已寫入 {args.out}")


if __name__ == "__main__":
    main()
