"""Independently verify the saved balance CSVs against the JSON aggregates."""
import csv
import gzip
import hashlib
import json
import math
from collections import Counter, defaultdict
from pathlib import Path
import sys

source = Path(sys.argv[1] if len(sys.argv) > 1 else 'scripts/data/balance-20261209.json')
data = json.loads(source.read_text())
counts, stats, cases = Counter(), defaultdict(Counter), defaultdict(dict)
first_wins = target_games = 0
for item in data['rawFiles']:
    file = source.parent / item['file']
    content = file.read_bytes()
    assert len(content) == item['bytes']
    assert hashlib.sha256(content).hexdigest() == item['sha256'], file
    rows = 0
    with gzip.open(file, 'rt') as f:
        for row in csv.DictReader(f):
            rows += 1
            assert len(row) == 23 and None not in row
            counts[row['status']] += 1
            seat, winner = int(row['focusSeat']), int(row['winner'])
            assert seat in [0, 1] and winner in [0, 1]
            for i in [0, 1]:
                team = json.loads(row[f'team{i}'])
                assert len(team) == len(set(team)) == 3
                assert row[f'leader{i}'] in team
                p = json.loads(row[f'metrics{i}'])
                assert p['score'] == int(row[f'score{i}'])
                assert p['volSongs'] >= 0 and p['fanSongs'] >= 0
            if row['sample'] != 'role':
                assert row['variant'] == 'league'
                continue
            key = row['focus'], row['role'], row['variant']
            m = stats[key]
            m['games'] += 1
            m['wins'] += winner == seat
            m['firstGames' if seat == 0 else 'secondGames'] += 1
            m['firstWins' if seat == 0 else 'secondWins'] += winner == seat
            m['turnSum'] += int(row['turns'])
            m['scoreSum'] += int(row[f'score{seat}'])
            case = cases[row['focus'], row['role'], row['context']]
            index = row['variant'], seat
            assert index not in case
            case[index] = int(winner == seat)
            if row['variant'] == 'target':
                first_wins += winner == 0
                target_games += 1
    assert rows == item['games'], (file, rows, item['games'])
assert sum(counts.values()) == data['totalGames']
assert dict(counts) == {k: v for k, v in data['status'].items() if v}
assert target_games == data['targetFinished'] and first_wins == data['targetFirstWins']
for entry in data['roleSummaries']:
    for variant in ['target', 'control']:
        m = stats[entry['id'], entry['role'], variant]
        for key, value in m.items():
            assert entry[variant][key] == value, (entry['id'], variant, key)
        assert m['firstGames'] == m['secondGames'] == data['contexts']
    outcomes, deltas = [], []
    for context in range(data['contexts']):
        c = cases[entry['id'], entry['role'], str(context)]
        assert len(c) == 4
        own = (c['target', 0] + c['target', 1]) / 2
        other = (c['control', 0] + c['control', 1]) / 2
        outcomes.append(own)
        deltas.append(own - other)
    for values, key in [(outcomes, 'winClusterCI'), (deltas, 'pairedDifferenceCI')]:
        n = len(values)
        mean = sum(values) / n
        se = math.sqrt(sum((x-mean)**2 for x in values)/(n-1)/n)
        expected = {'estimate': mean*100, 'low': (mean-1.96*se)*100, 'high': (mean+1.96*se)*100}
        for field, value in expected.items():
            assert abs(value - entry[key][field]) < 1e-9
print(f"Verified {sum(counts.values()):,} raw matches, all hashes/counts/scores, both seats, replacement pairs and 80 clustered confidence intervals.")
