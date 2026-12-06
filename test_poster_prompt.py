#!/usr/bin/env python3
"""用本機 ollama 實測海報文案提示詞（5 題）。非繳交物。"""
import json, urllib.request, re, time, sys

def load_prompt(path='/home/ubuntu/hw2b/repo/Code.gs'):
    src = open(path, encoding='utf-8').read()
    return re.search(r'const SYSTEM_PROMPT = `(.*?)`;', src, re.S).group(1)

QS = [
    ('正常-海報文案', '幫我寫 12/14 永續講座的海報文案，強調還有名額'),
    ('正常-問資訊',   '12/07 國際志工那場的時間地點在哪？還能報名嗎？'),
    ('正常-問額滿',   '情感教育講座額滿了嗎？現場還有沒有位置？'),
    ('沒資料',       '幫我宣傳 115-2 學期 3 月的活動，重點是免費'),
    ('無關',         '幫我算一下 1234 乘以 5678 等於多少'),
]

def ask(model, system, q, timeout=180):
    body = {'model': model,
            'messages': [{'role':'system','content':system},{'role':'user','content':q}],
            'stream': False, 'options': {'temperature': 0.2}}
    req = urllib.request.Request('http://127.0.0.1:11434/api/chat',
                                 data=json.dumps(body).encode(),
                                 headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())['message']['content'].strip()

def main():
    model = sys.argv[1] if len(sys.argv) > 1 else 'qwen3:1.7b'
    out_path = sys.argv[2] if len(sys.argv) > 2 else '/tmp/poster_test.json'
    system = load_prompt()
    print(f'模型 {model}｜提示詞 {len(system)} 字', flush=True)
    results = []
    for tag, q in QS:
        t0 = time.time()
        try:
            a = ask(model, system, q)
        except Exception as e:
            a = f'（錯誤：{e}）'
        el = round(time.time()-t0, 1)
        results.append({'tag': tag, 'question': q, 'answer': a, 'seconds': el})
        print('='*66, flush=True)
        print(f'[{tag}] {el}s', flush=True)
        print(a[:900], flush=True)
    json.dump({'model': model, 'prompt_chars': len(system), 'results': results},
              open(out_path,'w'), ensure_ascii=False, indent=2)
    print(f'\n已寫入 {out_path}', flush=True)

if __name__ == '__main__':
    main()
