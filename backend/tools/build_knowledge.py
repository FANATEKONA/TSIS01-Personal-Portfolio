"""Generate Worker facts and browser summaries from approved public records."""
from argparse import ArgumentParser
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]
site = root / 'site'
locales = ('kk', 'ru', 'en')
void = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


class Element:
    def __init__(self, tag, attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []

    def nodes(self):
        for item in self.children:
            if isinstance(item, Element):
                yield item
                yield from item.nodes()

    def text(self):
        text = ' '.join(child if isinstance(child, str) else child.text() for child in self.children)
        return ' '.join(text.split())

    def by(self, attr, value):
        found = (node for node in self.nodes() if node.attrs.get(attr) == value)
        return next(found)

    def css(self, name):
        return next(node for node in self.nodes() if name in node.attrs.get('class', '').split())


class Document(HTMLParser):
    def __init__(self, file):
        super().__init__(convert_charrefs=True)
        self.stack = [Element('document')]
        self.feed(file.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        node = Element(tag, attrs)
        self.stack[-1].children.append(node)
        if tag not in void:
            self.stack.append(node)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        self.stack[-1].children.append(data)


raw = subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {inventory} from './site/assets/js/skills/advanced/inventory.js'; "
    "import {labels} from './site/assets/js/skills/advanced/copy.js'; "
    "import {projects} from './site/assets/js/project-data.js'; "
    "console.log(JSON.stringify({inventory,labels,projects}));",
], cwd=root).decode('utf-8')
catalog = json.loads(raw)
roadmap = json.loads((root / 'design/roadmap/roadmap.json').read_text(encoding='utf-8'))
inventory = catalog['inventory']
branches = inventory['branches']
skills = inventory['skills']
assert len({row['id'] for row in skills}) == len(skills) == 91
assert Counter(row['branch'] for row in skills) == dict(zip(
    ('languages', 'engineering', 'web', 'math', 'ml', 'deep', 'tools', 'autonomy'),
    (5, 12, 12, 6, 18, 16, 11, 11), strict=True))
assert Counter(row['level'] for row in skills) == dict(zip(
    ('advanced', 'intermediate', 'foundation', 'learning', 'planned'), (14, 27, 9, 20, 21), strict=True))
assert len({row['id'] for row in catalog['projects']}) == 10
assert [row['id'] for row in catalog['projects'] if row['group'] == 'featured'] == ['roadsense', 'fighttrack', 'portfolio']
assert [row['id'] for row in catalog['projects'] if row['status'] == 'planned'] == ['ghostai', 'almafare']
assert len(roadmap['stages']) == 4
assert [row['id'] for row in roadmap['stages'] if row['status'] == 'current'] == ['ml-engineering']


def approved_details(card, fields):
    section = card.css('showcase-detail')
    details = {}
    blocks = [child for child in section.children if isinstance(child, Element)]
    for (key, tag), block in zip(fields, blocks):
        content = next(node for node in block.nodes() if node.tag == tag)
        details[key] = [node.text() for node in content.nodes() if node.tag == 'li'] if tag in ('ul', 'ol') else content.text()
    assert len(details) == len(fields), f'Missing approved details for {card.attrs["id"]}'
    return details


def project_record(item, card):
    assert card.attrs['data-status'] == item['status']
    name = next(node for node in card.nodes() if node.tag == 'h4').text()
    assert name == item['name']
    record = {
        'id': item['id'], 'name': name, 'group': item['group'], 'status': item['status'],
        'statusLabel': card.css('project-status').text(), 'technologies': item['technologies'],
        'summary': next(node for node in card.nodes() if 'data-project-summary' in node.attrs).text(),
    }
    if 'type' in item:
        record['type'] = item['type']
    match item['id']:
        case 'roadsense':
            record.update(approved_details(card, [('implemented', 'p'), ('contribution', 'p'), ('planned', 'p')]))
            record['ownerReportedResult'] = {
                'approximatePercent': item['metric']['value'],
                'scope': 'road objects detected in photographs and videos',
                'qualification': 'Owner-reported. No independently verified accuracy, formal mAP, or training dataset is published. The YOLO model is pretrained.',
            }
        case 'fighttrack':
            record['contribution'] = approved_details(card, [('teamFunction', 'p'), ('contribution', 'p')])['contribution']
            record['role'] = 'Full-Stack Developer'
        case 'portfolio':
            record.update(approved_details(card, [('implemented', 'ul'), ('engineering', 'ul')]))
            record['implementationNotes'] = 'The ASCII Runner uses native MP4/WebM. The updated version is local and has not been publicly deployed.'
            record['verifiedEngineering'] = {
                'aStarConfigurationsComparedWithIndependentBFS': item['metrics']['pathfinding'],
                'generalAcceptance': item['metrics']['websiteAcceptance'],
                'terminalAcceptance': item['metrics']['terminalAcceptance'],
                'showcaseAcceptance': 10, 'roadmapAcceptance': 8, 'skillTreeFinalAcceptance': 12,
                'skillTreeInitialAcceptance': '10/12. The two navigation and usability failures were addressed before final acceptance.',
            }
        case 'qazaqapp':
            record['statusNote'] = 'The canonical entry lists this as completed. The status was retained from the approved portfolio and remains unconfirmed outside that record.'
        case 'ghostai':
            record.update(approved_details(card, [('plannedStages', 'ol'), ('expected', 'p')]))
            record['priority'] = 'Main future project'
            record['ownerEstimatedDifficulty'] = {'score': item['estimatedDifficulty'], 'outOf': 10}
            record['stageNote'] = 'Planned. No existing dataset, trained model, driving agent or training results are documented. Difficulty is not completion.'
        case 'almafare':
            record.update(approved_details(card, [('plannedStages', 'ol'), ('expected', 'p'), ('candidateInputs', 'ul')]))
            record['independentTestTarget'] = {
                'atLeastPercentOfPredictions': item['targets']['withinErrorRate'],
                'maximumRelativeErrorPercentForASuccessfulPrediction': item['targets']['relativeError'],
                'qualification': 'A future regression target on independent test data, not achieved accuracy, classification accuracy or a guarantee for every prediction. Candidate feature availability and model selection are unconfirmed.',
            }
    return record


snapshot = {}
summaries = {}
for locale in locales:
    page = Document(site / locale / 'index.html').stack[0]
    profile = page.by('id', 'profile')
    award = profile.css('award-facts')
    about = {'name': page.by('id', 'title-home').text(), 'role': page.css('role').text(),
             'education': profile.css('university').text(),
             'achievement': [award.css(name).text() for name in ('award-event', 'award-place', 'award-role')]}
    github = page.by('id', 'contact').by('href', 'https://github.com/FANATEKONA').attrs['href']
    records = [project_record(row, page.by('data-project-id', row['id'])) for row in catalog['projects']]
    names = {record['id']: record['name'] for record in records}
    stages = []
    for row in roadmap['stages']:
        local = roadmap['locales'][locale]
        detail = local[row['id']]
        stages.append({**row, **{key: detail[key] for key in ('title', 'description', 'objectives', 'outcomes')},
                       'statusLabel': local['ui'][row['status']],
                       'projects': [names[key] for key in row['projects']]})
    skill_copy = catalog['labels'][locale]
    localized_branches = [
        {'id': row['id'], 'name': row['title'][locale], 'count': sum(skill['branch'] == row['id'] for skill in skills)}
        for row in branches
    ]
    levels = {key: {'name': name, 'count': sum(row['level'] == key for row in skills),
                    'definition': skill_copy['definitions'][key]} for key, name in skill_copy['levels'].items()}
    snapshot[locale] = {
        'about': about, 'projects': records, 'skills': {
            'levels': levels, 'branches': localized_branches,
            'items': [{key: row[key] for key in ('id', 'branch', 'level', 'links')} |
                      {'name': row['name'][locale], 'description': row['description'][locale]}
                      for row in skills],
        },
        'roadmap': stages, 'contact': {'GitHub': github},
    }
    summaries[locale] = {
        'about': {key: about[key] for key in ('name', 'role', 'education')},
        'projects': [{key: row[key] for key in ('name', 'group', 'status', 'statusLabel')} for row in records],
        'skills': {'count': len(skills), 'branches': localized_branches,
                   'levels': [{'name': item['name'], 'count': item['count']} for item in levels.values()]},
        'roadmap': [{key: row[key] for key in ('title', 'period', 'status', 'statusLabel')} for row in stages],
    }

parser = ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
exports = [
    ('backend/src/portfolio.generated.mjs', {
        'portfolio': snapshot,
        'skillLookup': [{key: row[key] for key in ('id', 'name', 'aliases')} for row in skills],
    }),
    ('site/assets/js/terminal/knowledge-summary.generated.js', {'summaries': summaries}),
]
for path, values in exports:
    output = root / path
    source = '// Generated by backend/tools/build_knowledge.py. Edit the approved inputs instead.\n'
    for name, data in values.items():
        source += f'export const {name} = {json.dumps(data, ensure_ascii=False, indent=2)};\n'
    if args.check:
        assert output.read_text(encoding='utf-8') == source, f'Outdated generated file: {path}'
    else:
        output.write_text(source, encoding='utf-8', newline='\n')
print('Public knowledge: 3 locales, 10 projects, 91 skills, 8 directions, 5 levels and 4 roadmap stages.')
