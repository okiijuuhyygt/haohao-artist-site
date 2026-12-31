#!/usr/bin/env python3
"""content.json 的 about（後台「我是則皞」）→ index.html 裡 bio:start～bio:end 那一段＋meta description。
2027-01-01 耗耗核可。畫面本來就由 JS 讀 content.json；這支顧的是「不跑 JS 的搜尋引擎／AI 讀到的那份」。

用法：python3 .github/scripts/sync-bio.py [--check]   （--check 只比對，不寫；不同就 exit 3）
- 只換標記內那段與 meta description，其他位元組不動；一樣就不寫。
- JSON 壞、欄位型別不對、開著卻沒內文、標記或 description 不是剛好一個 → exit 1，什麼都不寫。
- 後台關掉「顯示」→ 那段文字從 HTML 拿掉並 hidden，description 只留身分那行。"""
import html, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PAGE = os.path.join(ROOT, 'index.html')
IDENT = '陳則皞（Hao），台灣創作歌手、音樂製作人'
QUOTE = '也許聽完後會耳蟲一下子，也許是我說的話，可以暫解一點孤獨感。'   # 自介裡還有這句才引用，沒有就只留身分那行
START, END = '<!-- bio:start -->\n', '  <!-- bio:end -->\n'
META = re.compile(r'<meta name="description" content="[^"\n]*">')

def stop(msg):
    print('::error::自介同步停下來，index.html 沒有動：' + msg); sys.exit(1)

def build(about):
    if not isinstance(about, dict): stop('content.json 沒有 about')
    get = {}
    for k in ('title', 'body', 'signature'):
        v = about.get(k, '')
        if not isinstance(v, str): stop(f'about.{k} 不是文字')
        get[k] = v.replace('\r\n', '\n')
    show = about.get('enabled') in (True, 'true')          # 跟頁面 JS 的 on() 同一條規則
    if show and not get['body'].strip(): stop('「顯示」開著，但內文是空的')
    if not show: get = dict.fromkeys(get, '')
    esc = lambda s: html.escape(s, quote=False)
    paras = [p for p in re.split(r'\n{2,}', get['body']) if p.strip()]
    ps = ''.join('      <p>' + esc(p).replace('\n', '<br>') + '</p>\n' for p in paras)
    block = (f'  <section class="about blk" id="about"{"" if show else " hidden"}>\n'
             f'    <p class="about__id">{IDENT}</p>\n'
             f'    <h2 id="aboutTitle">{esc(get["title"])}</h2>\n'
             f'    <div id="aboutBody">\n{ps}    </div>\n'
             f'    <p class="about__sig" id="aboutSig">{esc(get["signature"])}</p>\n'
             f'  </section>\n')
    desc = IDENT + ('。' + QUOTE if QUOTE in get['body'] else '')
    return block, f'<meta name="description" content="{html.escape(desc)}">'

def main():
    try:
        with open(os.path.join(ROOT, 'content.json'), encoding='utf-8') as f: data = json.load(f)
    except (OSError, ValueError) as e: stop(f'content.json 讀不起來（{type(e).__name__}）')
    block, meta = build(data.get('about') if isinstance(data, dict) else None)
    with open(PAGE, encoding='utf-8', newline='') as f: old = f.read()
    if old.count(START) != 1 or old.count(END) != 1 or old.index(START) > old.index(END): stop('index.html 的 bio 標記不是剛好一組')
    if len(META.findall(old)) != 1: stop('index.html 的 meta description 不是剛好一個')
    a, b = old.index(START) + len(START), old.index(END)
    new = META.sub(lambda m: meta, old[:a] + block + old[b:], count=1)
    if new == old: print('自介一樣，不用改'); return
    if '--check' in sys.argv: print('自介不同步'); sys.exit(3)
    with open(PAGE + '.tmp', 'w', encoding='utf-8', newline='') as f: f.write(new)
    os.replace(PAGE + '.tmp', PAGE)
    print('已更新 index.html 的自介')

if __name__ == '__main__': main()
