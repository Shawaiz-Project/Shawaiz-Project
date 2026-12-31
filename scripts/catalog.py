"""Run python scripts/catalog.py to refresh both static views from projects.json."""
import json
from html import escape as esc
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
projects = json.loads((ROOT / 'projects.json').read_text())
categories = {
    "AI": ("Machine learning & AI", "#73f1d4"),
    "Web": ("Web development", "#86c2ff"),
    "Research": ("Research", "#c1a0ff"),
    "Data": ("Data science & analytics", "#ff9bc7"),
    "Apps": ("Mobile & business apps", "#ffbb82"),
    "Tools": ("Tools & automation", "#88e5ff"),
    "Learn": ("Learning & resources", "#d2e889"),
}
skills = [
    ("Data analysis", "Clean and compare tabular data", "Python · SQL · pandas · NumPy · Excel", "SmartMine"),
    ("Machine learning", "Evaluate models and explain predictions", "scikit-learn · XGBoost · PyTorch", "House Price Prediction"),
    ("Retrieval & language", "Trace model answers to source documents", "LLMs · RAG · NLP · AI agents", "EvoRAG"),
    ("Computer vision", "Classify images and extract text", "OpenCV · OCR · MATLAB", "Shanakht"),
    ("Web engineering", "Connect user interfaces to backend services", "React · TypeScript · Flask · Django", "Uploadly"),
    ("MLOps & automation", "Check data quality and automate delivery", "Docker · GitHub Actions · n8n · APIs", "Data Failure Risk Equation"),
]
email = 'mailto:shawaiz.datascience.soft.eng@gmail.com'
assert all(p['category'] in categories for p in projects)
assert len({p['title'] for p in projects}) == len(projects)


def insert(file, key, content):
    path = ROOT / file
    start, end = f'<!-- {key} -->', f'<!-- /{key} -->'
    before, rest = path.read_text().split(start)
    _, after = rest.split(end)
    path.write_text(before + start + '\n' + content + '\n' + end + after)


def links(p, markdown=False):
    targets = []
    if p['demo']:
        targets.append(('Demo', p['demo']))
    if p['repo']:
        assert p['access'] != 'Private'
        targets.append(('GitHub', p['repo']))
    if not targets:
        targets.append(('Ask me', email + '?subject=' + quote(p['title'], safe='')))
    if markdown:
        return ' · '.join(f'[{name}]({url})' for name, url in targets)
    return ' '.join(f'<a aria-label="{name} · {esc(p["title"])}" href="{esc(url)}">{name} ↗</a>' for name, url in targets)


def table_row(p):
    title, desc, stack = map(esc, (p['title'], p['description'], p['stack']))
    image = esc(p['image'])
    assert (ROOT / p['image']).is_file()
    label = esc(p['preview'])
    return f'''<tr data-access="{p['access']}" data-owner="{p['owner']}">
<td><button class="visual" aria-label="Enlarge {title}"><img src="{image}" loading="lazy" alt="{label} for {title}"></button><small class="source-kind">{label}</small></td>
<th scope="row"><strong>{title}</strong><small>{p['access']} {("· " + p['owner']) if p["owner"] else ""}</small></th>
<td class="desc">{desc}<small>{stack}</small></td>
<td class="urls">{links(p)}</td></tr>'''


def md_row(p):
    return f'| <img src="{p["image"]}" width="112" alt="{esc(p["title"])}"><br><sub>{esc(p["preview"])}</sub> | **{p["title"]}**<br>{p["access"]} {p["owner"]} | {p["description"]} | {links(p, True)} |'


web, md = [], []
for index, (cat, (name, color)) in enumerate(categories.items()):
    group = [p for p in projects if p['category'] == cat]
    web.append(f'''<div class="group" data-group="{cat}" style="--accent:{color}">
<table><caption>{esc(name)} <output>{len(group)}</output></caption>
<thead><tr><th>Preview</th><th>Project</th><th>Overview &amp; technology</th><th>Links</th></tr></thead>
<tbody>''')
    web.extend(map(table_row, group))
    web.append('</tbody></table></div>')
    md.extend([f'<details{" open" if index == 0 else ""}>', f'<summary><b>{esc(name)} · {len(group)}</b></summary>', '',
               '| Preview | Project | Short description | Links |', '|---|---|---|---|'])
    md.extend(map(md_row, group))
    md.extend(['', '</details>', ''])
insert('index.html', 'projects', '\n'.join(web))
insert('README.md', 'projects', '\n'.join(md))
tiles = []
md = ['| Area | Technology | Applied work |', '|---|---|---|']
for i, (name, desc, tools, project) in enumerate(skills):
    p = next(p for p in projects if p['title'] == project)
    color = list(categories.values())[i][1]
    tiles.append(f'''<article style="--accent:{color}"><small>0{i+1} / {esc(project)}</small>
<h3>{esc(name)}</h3><p>{desc}.</p><div>{''.join(f'<em>{esc(tool)}</em>' for tool in tools.split(' · '))}</div>
<a href="#work" data-example="{esc(project)}">View project ↓</a></article>''')
    md.append(f'| **{name}** | {tools} | {desc} · {project} |')
insert('index.html', 'skills', '\n'.join(tiles))
insert('README.md', 'skills', '\n'.join(md))
