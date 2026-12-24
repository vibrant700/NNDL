"""Build the static Pi-12C training trace explorer data. Run with Python 3.9+ and Pillow.

The training partitions generated feedback for candidate versions v1 to v3. Each
partition was processed by its parent policy, not by the resulting candidate.
The 96-image gate evaluated each candidate only after feedback was aggregated.
"""

from concurrent.futures import ThreadPoolExecutor
import json
import math
from pathlib import Path
import re

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'docs'
OUTPUT = SITE / 'data/pi'
PLATE = ROOT / 'task3/artifacts/plate6'
PI = PLATE / 'pi'
FIELDS = ('total_weight_g', 'total_calories_kcal', 'protein_g', 'fat_g', 'carbohydrate_g')


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def lines(path):
    with path.open(encoding='utf-8-sig') as f:
        return [json.loads(line) for line in f if line.strip()]


def vector(values):
    return [values[k] for k in FIELDS]


def check(condition, message):
    if not condition:
        raise ValueError(message)


def build_data():
    labels = {r['dish_id']: vector(r['target']) for r in lines(ROOT / 'annotations_v2/train.jsonl')}
    w2 = {r['dish_id']: vector(r['prediction']) for r in lines(PLATE / 'runs/10/train.jsonl')}
    events = {e['id']: e for e in lines(PI / 'workspace/tree.jsonl')}
    used, rows, rounds = set(), [], []
    for n in range(4):
        version = f'v{n}'
        run, workspace = PI / 'runs' / version, PI / 'workspace' / version
        event = events[version]
        gate = read(run / 'gate.metrics.json')
        check(gate == event['metrics'] and gate['count'] == 96, f'{version}: gate mismatch')
        record = dict(round=n, version=version, parent=event['parent_id'], action=event['action'],
                      reason=event['reason'], selected=event['selected'], gate_n=gate['count'],
                      gate_pmae=gate['mean_pmae'], failures=gate['failures'],
                      alpha=read(workspace / 'calibration.json')['alpha'])
        if not n:
            baseline = record
            continue

        info = read(run / 'feedback.json')
        metrics = read(run / 'train.metrics.json')
        train = lines(run / 'train.jsonl')
        check(len(train) == info['n_train'] == metrics['count'], f'{version}: wrong training count')
        check(record['parent'] == info['parent'] and record['alpha'] == info['alpha'],
              f'{version}: feedback does not match the recorded candidate')
        check(info['added_rule'] == (workspace / 'SKILL.md').read_text(encoding='utf-8').strip(),
              f'{version}: skill differs from recorded feedback')
        for row in train:
            key = row['dish_id']
            check(re.fullmatch('dish_[0-9]+', key) and key not in used, f'Invalid or duplicate ID: {key}')
            check(row['expert'] == w2[key], f'{key}: unexpected expert prediction')
            used.add(key)
            # Keep failed attempts and repeated calls in their original order.
            row['eligible'] = any('blend' in s['result'] and not s['result']['blocked']
                                  for s in row['trace'])
            row.update(round=n, image=f'data/pi/img/{key}.webp', target=labels[key])
            rows.append(row)

        # Catch annotation version drift, even when both files contain identical IDs.
        for j, field in enumerate(FIELDS):
            error = sum(abs(r['prediction'][j] - r['target'][j]) for r in train)
            expected = 100 * error / sum(r['target'][j] for r in train)
            check(math.isclose(expected, metrics['pmae'][field]), f'{version}: {field} PMAE mismatch')
        check(sum(t['eligible'] for t in train) == info['eligible'], f'{version}: eligibility mismatch')
        rounds.append({**record, **info, 'train_pmae': metrics['mean_pmae'],
                       'train_failures': metrics['failures']})
    check(used == labels.keys() == w2.keys(), 'Incomplete or mismatched training set')
    return dict(fields=FIELDS, baseline=baseline, rounds=rounds, rows=rows,
                selected=events['freeze']['selected'])


def thumbnail(row):
    source = ROOT / 'images/train' / (row['dish_id'] + '.png')
    destination = SITE / row['image']
    with Image.open(source) as image:
        small = image.convert('RGB').resize((320, 240), Image.Resampling.LANCZOS)
        small.save(destination, format='WEBP', quality=72, method=4)
    return destination.stat().st_size


def main():
    data = build_data()
    raw = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
    check(not re.search(r'https?://|[A-Za-z]:\\\\|/root/|[\w.-]+@[\w.-]+|PRIVATE KEY', raw),
          'Unexpected private or external reference in trace data')
    (OUTPUT / 'img').mkdir(parents=True, exist_ok=True)
    script = OUTPUT / 'traces.js'
    script.write_text('window.PI_DATA=' + raw.replace('<', r'\u003c') + ';\n', encoding='utf-8')
    with ThreadPoolExecutor(max_workers=6) as pool:
        size = script.stat().st_size + sum(pool.map(thumbnail, data['rows']))
    print(f"{len(data['rows'])} training dishes in {len(data['rounds'])} rounds, {size/1e6:.2f} MB")


if __name__ == '__main__':
    main()
