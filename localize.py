from pathlib import Path
from html import escape, unescape
import re
import os
site_origin=os.environ.get("SITE_ORIGIN","").rstrip("/")
root=Path('dist')
T=dict(line.split('\t',1) for line in Path('translations.tsv').read_text().splitlines() if line.strip())
home=[
'こんにちは、Ayushです。21歳で、AI・機械学習エンジニアを目指しながら、独立したセキュリティ研究にも取り組んでいます。物事の仕組みを理解することが好きです。現在はIntegral Universityで人工知能と機械学習を学び、知能システムの開発やオープンソースへの貢献に関心を深めています。',
'勉強以外の時間は、コードを書いたり、AIモデルを試したり、新しい技術を探求したり、アニメや読書を楽しんだり、日本語を学んだりしています。2022年からセキュリティ研究を続け、<strong>150件以上の責任ある脆弱性報告</strong>を行い、Siemens、Philips、Hootsuiteなどから<strong>Hall of Fameの表彰やバグバウンティの報酬</strong>を受けています。プロジェクトの多くは<a href="https://github.com/Ayush09X">GitHub</a>で公開しています。',
'技術以外にも、心理学や哲学、人間の行動を理解することに興味があります。現在は大学の勉強、個人プロジェクト、オープンソースへの貢献、そして好奇心を刺激するさまざまなことに取り組んでいます。',
'AI・機械学習のインターンシップ、研究機会、共同開発に関心があります。<a href="/resume/">履歴書</a>や<a href="/projects/">プロジェクト</a>をご覧いただくか、<a href="https://www.linkedin.com/in/ayush-singh-215526204/">LinkedInでつながってください</a>。',
'新しい視点を得られる会話が好きです。最近面白いことを発見したら、ぜひ聞かせてください。'
]
def translate(m):
    raw=m.group(1); val=unescape(raw.strip())
    if val in T:
        return '>'+raw[:len(raw)-len(raw.lstrip())]+escape(T[val],quote=False)+raw[len(raw.rstrip()):]+'<'
    if val.endswith(' | Ayush Singh') and val.split(' | ')[0] in T:
        return '>'+T[val.split(' | ')[0]]+' | Ayush Singh<'
    return m.group(0)
for p in sorted(root.rglob('index.html')):
    rel=p.relative_to(root)
    if rel.parts[0]=='ja':continue
    route='/' if len(rel.parts)==1 else '/'+str(rel.parent)+'/'
    s=p.read_text()
    if route=='/':
        i=iter(home)
        pattern=r'(<div class="prose">)(.*?)(</div>)'
        s=re.sub(pattern,lambda m:m.group(1)+re.sub(r'<p>.*?</p>',lambda mm:'<p>'+next(i)+'</p>',m.group(2),flags=re.S)+m.group(3),s,count=1,flags=re.S)
    s=s.replace('<html lang="en"','<html lang="ja"',1)
    s=s.replace(f'<link rel="canonical" href="{site_origin}{route}">',f'<link rel="canonical" href="{site_origin}/ja{route}">',1)
    s=re.sub(r'>([^<>]+)<',translate,s)
    # Replace language controls after localizing navigational links.
    s=re.sub(r'<div class="language-switch".*?</div>','__LANGUAGE_SWITCH__',s,count=1)
    s=re.sub(r'href="(/(?:[^"?#]*?/)?)(?=")',lambda m:'href="/ja'+m.group(1),s)
    lang=f'<div class="language-switch" aria-label="言語"><a href="{route}?lang=en" lang="en">EN</a><span aria-hidden="true">/</span><a href="/ja{route}?lang=ja" lang="ja" aria-current="true">日本語</a></div>'
    s=s.replace('__LANGUAGE_SWITCH__',lang)
    for a in ['Main navigation','Switch to light theme','Local time in Lucknow','Filter projects','Language']:
        s=s.replace('aria-label="'+a+'"','aria-label="'+T[a]+'"')
    s=re.sub(r'<meta name="description" content="[^"]+"','<meta name="description" content="Ayush Singh — AI・機械学習エンジニア志望、インド・ラクナウ在住。"',s,count=1)
    dest=root/'ja'/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(s)
print('Japanese pages generated.')
