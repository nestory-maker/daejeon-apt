#!/usr/bin/env python3
"""국토교통부 실거래가 CSV를 사이트 자료에 누적 반영한다.

  python3 -I tools/update_csv.py <CSV 폴더> [--write]

- CSV 머리글의 '계약일자' 기간 안의 거래만 그 CSV 내용으로 바꾸고(해제·정정 반영),
  그 기간 밖의 예전 거래는 절대 지우지 않는다.
- 한 번 반영한 CSV는 csv-log.json에 남겨 다시 넣지 않는다.
- 같은 기간의 기존 건수보다 5% 넘게 줄면 잘못 받은 CSV로 보고 멈춘다.
- --write 없이 실행하면 아무 파일도 바꾸지 않고 결과만 보여 준다.
"""
import collections, csv, glob, io, json, os, re, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GU = ['서구', '유성구', '동구', '중구', '대덕구']
# 아파트 전월세에서 '신규' 계약만 싣는 구 (동구는 처음부터 갱신 계약도 함께 실려 있어 그대로 둔다)
RENT_NEW_ONLY = {'서구', '유성구', '중구'}
KINDS = {'아파트(매매)': 'as', '아파트(전월세)': 'ar', '연립다세대(매매)': 'vs', '연립다세대(전월세)': 'vr',
         '단독다가구(매매)': 'ds', '단독다가구(전월세)': 'dr', '오피스텔(매매)': 'os', '오피스텔(전월세)': 'or',
         '분양입주권(매매)': 'bs', '상업업무용(매매)': 'ss'}
P = lambda f: os.path.join(ROOT, f)


def stop(m):
    sys.exit('중단: ' + m)


def num(s, n=2):
    s = (s or '').replace(',', '').strip()
    if s in ('', '-'):
        return None
    v = round(float(s), 2)
    if n == 1:
        v = round(float(s) * 10) / 10
    return int(v) if v == int(v) else v


def n0(s):
    return num(s) or 0


def norm_kind(s):
    return re.sub(r'[\s/·]', '', s)


def read(path):
    b = open(path, 'rb').read()
    try:
        s = b.decode('utf-8-sig')
    except UnicodeDecodeError:
        s = b.decode('cp949')
    L = list(csv.reader(io.StringIO(s)))
    h = next((i for i, r in enumerate(L) if r and r[0] == 'NO'), None)
    nm = os.path.basename(path)
    if h is None:
        stop(nm + ': 표 머리글이 없습니다')
    meta = {}
    for r in L[:h]:
        if r and ' : ' in r[0]:
            k, v = r[0].split(' : ', 1)
            meta[k.strip()] = v.strip()
    m = re.match(r'(\d{4})-(\d\d)-(\d\d) ~ (\d{4})-(\d\d)-(\d\d)', meta.get('계약일자', ''))
    if not m:
        stop(nm + ': 계약일자 기간을 읽을 수 없습니다')
    g = m.groups()
    kind = KINDS.get(norm_kind(meta.get('실거래구분', '')))
    if not kind:
        stop(nm + ': 모르는 실거래구분 ' + meta.get('실거래구분', ''))
    for k in ('읍면동', '면적', '금액선택'):
        if meta.get(k, '전체') != '전체':
            stop(f'{nm}: {k} 조건이 "전체"가 아닙니다 ({meta[k]})')
    gu = meta.get('시군구')
    if gu not in GU:
        stop(f'{nm}: 시군구를 알 수 없습니다 ({gu})')
    H = L[h]
    rows = []
    for r in L[h + 1:]:
        if not any(r):
            continue
        if len(r) != len(H):
            stop(nm + ': 칸 수가 맞지 않는 줄이 있습니다')
        d = {k: v.strip() for k, v in zip(H, r)}
        a = d['시군구'].split()
        if a[1] != gu:
            stop(f'{nm}: {gu} 자료에 {a[1]} 거래가 섞여 있습니다')
        d['gu'], d['dong'] = gu, ' '.join(a[2:])
        d['date'] = int(d['계약년월'] + d['계약일'].zfill(2))
        c = d.get('해제사유발생일', '-')
        d['cx'] = int(c) if c.isdigit() else 0
        d['tr'] = {'중개거래': '중개', '직거래': '직거'}.get(d.get('거래유형'), d.get('거래유형'))
        rows.append(d)
    lo, hi = int(''.join(g[:3])), int(''.join(g[3:]))
    if any(not lo <= d['date'] <= hi for d in rows):
        stop(nm + ': 기간 밖 거래가 있습니다')
    st = re.search(r'(\d{14})', nm)
    return dict(name=nm, kind=kind, gu=gu, lo=lo, hi=hi, rows=rows, stamp=st.group(1) if st else '0' * 14)


report = []


def merge(old, new, c, date, label):
    """old: 그 구의 기존 거래, new: CSV 거래 → 기간 안만 교체"""
    keep = [r for r in old if not c['lo'] <= date(r) <= c['hi']]
    was = len(old) - len(keep)
    if len(new) < was * .95:
        stop(f'{label}: 같은 기간 거래가 {was}건 → {len(new)}건으로 줄어듭니다. CSV를 다시 확인해 주세요.')
    report.append(f"{label}: 기간 안 {was} → {len(new)}건, 예전 거래 {len(keep)}건 유지, 합계 {len(keep) + len(new)}건")
    return sorted(new + keep, key=lambda r: -date(r))


KD = {'신규': 1, '갱신': 2}


def rent_tail(d):
    t = [d['계약기간'] or '-', KD.get(d['계약구분'], 0), 1 if d['갱신요구권 사용'] == '사용' else 0]
    return t, num(d['종전계약 보증금(만원)']), num(d['종전계약 월세(만원)'])


def yr(d):
    return num(d['건축년도'])


class Apt:
    def __init__(s):
        t = open(P('data.js'), encoding='utf-8').read()
        s.G = json.loads(t[len('window.G_DATA='):].rstrip().rstrip(';'))
        s.R = json.load(open(P('rent.json'), encoding='utf-8'))
        s.tail = t[len(t.rstrip()):]

    def gu(s, g):
        x = next((x for x in s.G if x['name'] == g), None)
        if not x:
            x = {'name': g, 'dongs': []}
            s.G.append(x)
            s.G.sort(key=lambda x: GU.index(x['name']))
        return x

    def dong(s, g, d):
        D = s.gu(g)['dongs']
        x = next((x for x in D if x['name'] == d), None)
        if not x:
            x = {'name': d, 'cs': []}
            D.append(x)
            D.sort(key=lambda x: x['name'])
        return x

    def prepare(s, files):
        """단지 이름 정하기. 같은 동에 이름이 같고 지번이 다른 단지는 이름(지번)으로 나눈다."""
        lots = collections.defaultdict(set)
        for c in files:
            for d in c['rows']:
                lots[c['gu'], d['dong'], d['단지명']].add(d['번지'])
        s.known = collections.defaultdict(dict)
        for g in s.G:
            for d in g['dongs']:
                for c in d['cs']:
                    s.known[g['name'], d['name']][c['name']] = c['addr'].split(' · ')[0]
        for n in s.R['new']:
            s.known[n['g'], n['d']][n['n']] = n['a'].split(' · ')[0]
        s.lots = lots

    def name(s, c, d):
        k, lot, nm = s.known[c['gu'], d['dong']], d['번지'], d['단지명']
        alt = f'{nm}({lot})'
        if alt in k:
            return alt
        if k.get(nm) == lot:
            return nm
        same = [n for n, l in k.items() if l == lot and n.startswith(nm + '(')]
        if same:
            return same[0]
        if nm in k and not re.match(r'(산)?\d', k[nm]):
            return nm
        if nm in k or len(s.lots[c['gu'], d['dong'], nm]) > 1:
            k[alt] = lot
            return alt
        k[nm] = lot
        return nm

    def addr(s, d):
        return ' · '.join(x for x in (d['번지'], d['도로명'], d['건축년도'] and d['건축년도'] + '년') if x and x != '-')

    def sale(s, c):
        by = collections.defaultdict(list)
        for d in c['rows']:
            n = s.name(c, d)
            D = s.dong(c['gu'], d['dong'])
            if not any(x['name'] == n for x in D['cs']):
                D['cs'].append({'name': n, 'label': n, 'addr': s.addr(d), 't': []})
                D['cs'].sort(key=lambda x: x['name'])
                s.R['new'] = [x for x in s.R['new'] if (x['g'], x['d'], x['n']) != (c['gu'], d['dong'], n)]
            by[d['dong'], n].append([str(d['date']), num(d['전용면적(㎡)'], 1), num(d['거래금액(만원)']), n0(d['층']), d['거래유형'], 1 if d['cx'] else 0])
        cs = [(D['name'], x) for D in s.gu(c['gu'])['dongs'] for x in D['cs']]
        dt = lambda r: int(r[1][0])
        new = [(k, r) for k, v in by.items() for r in v]
        out = merge([((a, x['name']), r) for a, x in cs for r in x['t']], new, c, dt, c['gu'] + ' 아파트 매매')
        g = collections.defaultdict(list)
        for k, r in out:
            g[k].append(r)
        for a, x in cs:
            x['t'] = g[a, x['name']]

    def rent(s, c):
        M = s.R['m'].setdefault(c['gu'], {})
        new = []
        for d in c['rows']:
            if c['gu'] in RENT_NEW_ONLY and d['계약구분'] != '신규':
                continue
            n = s.name(c, d)
            D = s.dong(c['gu'], d['dong'])
            if not any(x['name'] == n for x in D['cs']) and not any((x['g'], x['d'], x['n']) == (c['gu'], d['dong'], n) for x in s.R['new']):
                s.R['new'].append({'g': c['gu'], 'd': d['dong'], 'n': n, 'a': s.addr(d)})
            w = n0(d['월세금(만원)'])
            r = [d['date'], num(d['전용면적(㎡)']), n0(d['보증금(만원)']), d['층'], d['계약기간'], 0]
            new.append(((d['dong'], n, 'w'), r + [w]) if w else ((d['dong'], n, 'j'), r))
        old = [((a, n, k), r) for a, x in M.items() for n, e in x.items() for k in 'jw' for r in e[k]]
        out = merge(old, new, c, lambda r: r[1][0], c['gu'] + ' 아파트 전월세')
        for x in M.values():
            for e in x.values():
                e['j'], e['w'] = [], []
        for (a, n, k), r in out:
            M.setdefault(a, {}).setdefault(n, {'j': [], 'w': []})[k].append(r)

    def save(s):
        open(P('data.js'), 'w', encoding='utf-8').write('window.G_DATA=' + dump(s.G) + ';' + s.tail)
        open(P('rent.json'), 'w', encoding='utf-8').write(dump(s.R))

    def count(s):
        a = sum(len(c['t']) for g in s.G for d in g['dongs'] for c in d['cs'])
        return a, sum(len(e[k]) for g in s.R['m'].values() for d in g.values() for e in d.values() for k in 'jw')


def dump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


class House:
    """연립다세대·오피스텔·분양입주권·단독다가구·상가"""
    def __init__(s, f):
        s.f = f
        s.D = json.load(open(P(f), encoding='utf-8'))
        for k, t in (('places', 0), ('roads', 0), ('terms', 0)):
            if k in s.D:
                setattr(s, k, {v: i for i, v in enumerate(s.D[k])})

    def idx(s, k, v):
        m = getattr(s, k)
        if v not in m:
            m[v] = len(s.D[k])
            s.D[k].append(v)
        return m[v]

    def period(s, c):
        f = lambda n: f'{n // 10000}.{n // 100 % 100:02}.{n % 100:02}'
        D, g = s.D, c['gu']
        hi = min(f(c['hi']), f(max([d['date'] for d in c['rows']] or [c['lo']])))
        D.setdefault('tos', {})
        D.setdefault('froms', {x: D['from'] for x in D['tos']})
        D['froms'][g] = min(D['froms'].get(g, '9'), f(c['lo']))
        D['tos'][g] = max(D['tos'].get(g, ''), hi)
        D['from'], D['to'] = min(D['froms'].values()), max(D['tos'].values())

    def put(s, key, c, new, dcol, label):
        g = (lambda r: s.D['places'][r[0]].split('|')[0]) if 'places' in s.D else (lambda r: r[0])
        mine = [r for r in s.D[key] if g(r) == c['gu']]
        rest = [r for r in s.D[key] if g(r) != c['gu']]
        out = merge(mine, new, c, lambda r: r[dcol], c['gu'] + ' ' + label)
        s.D[key] = sorted(out + rest, key=lambda r: -r[dcol])
        s.period(c)

    def names(s, c, col):
        m = collections.defaultdict(collections.Counter)
        for d in c['rows']:
            if d[col] and d[col][0] != '(':
                m[f"{d['gu']}|{d['dong']}|{d['번지']}"][d[col]] += 1
        for k, v in m.items():
            s.D['names'].setdefault(k, v.most_common(1)[0][0])

    def rent(s, c, col, label, full):
        s.names(c, col)
        new = []
        for d in c['rows']:
            t, a, b = rent_tail(d)
            r = [d['gu'], d['dong'], d['번지'], num(d['전용면적(㎡)']), d['date'], n0(d['보증금(만원)']), n0(d['월세금(만원)']), num(d['층']), yr(d)] + t
            new.append(r + [a, b] if full or a is not None else r)
        s.put('rent', c, new, 4, label + ' 전월세')

    def sale(s, c, col, label):
        s.names(c, col)
        bulk = collections.Counter((d['date'], d['dong'], d['번지']) for d in c['rows'] if corp(d))
        new = []
        for d in c['rows']:
            b = 1 if c['kind'] == 'os' and corp(d) and bulk[d['date'], d['dong'], d['번지']] >= 10 else 0
            r = [d['gu'], d['dong'], d['번지'], num(d['전용면적(㎡)']), d['date'], num(d['거래금액(만원)']), num(d['층']), num(d.get('건축년도', '')), b, d['cx'], d['tr']]
            if c['kind'] == 'vs':
                r.append(num(d['대지권면적(㎡)']))
            if c['kind'] == 'bs':
                r += [None, d['분/입주권']]
            new.append(r)
        s.put('sale', c, new, 4, label + ' 매매')

    def road(s, c):
        new = []
        for d in c['rows']:
            p, r = s.idx('places', d['gu'] + '|' + d['dong']), s.idx('roads', d['도로명'] if d['도로명'] != '-' else '')
            if c['kind'] == 'ds':
                new.append([p, r, num(d['연면적(㎡)']), d['date'], num(d['거래금액(만원)']), yr(d), d['cx'], d['tr'], num(d['대지면적(㎡)']), d['주택유형']])
            else:
                t, a, b = rent_tail(d)
                x = [p, r, num(d['계약면적(㎡)']), d['date'], n0(d['보증금(만원)']), n0(d['월세금(만원)']), yr(d), s.idx('terms', t[0]), t[1], t[2]]
                new.append(x + [a, b] if a is not None else x)
        s.put('sale' if c['kind'] == 'ds' else 'rent', c, new, 3, '단독다가구 ' + ('매매' if c['kind'] == 'ds' else '전월세'))

    def shop(s, c):
        new = [[d['gu'], d['dong'], 0 if d['유형'] == '집합' else 1, d['지번'], d['도로명'] if d['도로명'] != '-' else '', d['용도지역'], d['건축물주용도'],
                num(d['전용/연면적(㎡)']), num(d['대지면적(㎡)']), num(d['거래금액(만원)']), num(d['층']), d['date'], 1 if d['지분구분'] not in ('', '-') else 0, yr(d), d['cx'], d['tr']] for d in c['rows']]
        s.put('rows', c, new, 11, '상업업무용 매매')

    def save(s):
        open(P(s.f), 'w', encoding='utf-8').write(dump(s.D))


def corp(d):
    return d.get('매도') not in ('개인', '-', '', None) and d.get('매수') not in ('개인', '-', '', None)


def main():
    a = [x for x in sys.argv[1:] if x != '--write']
    write = '--write' in sys.argv
    force = '--all' in a
    a = [x for x in a if x != '--all']
    paths = sorted(glob.glob(os.path.join(a[0], '**', '*.csv'), recursive=True))
    log = json.load(open(P('csv-log.json'), encoding='utf-8')) if os.path.exists(P('csv-log.json')) else []
    done = {x['file'] for x in log}
    files = [read(p) for p in paths]
    files = sorted((c for c in files if force or f"{c['gu']}/{c['name']}" not in done), key=lambda c: c['stamp'])
    if not files:
        print('새 CSV 없음')
        return
    last = {}
    for x in log:
        last[x['gu'], x['kind']] = max(last.get((x['gu'], x['kind']), ''), re.sub(r'\D', '', x['file'].rsplit('_', 1)[-1]))
    for c in files:
        if c['stamp'] < last.get((c['gu'], c['kind']), '') and not force:
            stop(f"{c['name']}: 이미 반영한 CSV보다 먼저 받은 파일입니다")
    apt = Apt()
    H = {f: House(f + '.json') for f in ('villa', 'officetel', 'dagagu', 'sangga', 'bunyang')}
    before = apt.count(), {f: sum(len(h.D.get(k, [])) for k in ('sale', 'rent', 'rows')) for f, h in H.items()}
    apt.prepare([c for c in files if c['kind'] in ('as', 'ar')])
    for c in files:
        k = c['kind']
        if k == 'as': apt.sale(c)
        elif k == 'ar': apt.rent(c)
        elif k == 'vs': H['villa'].sale(c, '건물명', '연립다세대')
        elif k == 'vr': H['villa'].rent(c, '건물명', '연립다세대', False)
        elif k == 'os': H['officetel'].sale(c, '단지명', '오피스텔')
        elif k == 'or': H['officetel'].rent(c, '단지명', '오피스텔', True)
        elif k == 'bs': H['bunyang'].sale(c, '단지명', '분양입주권')
        elif k in ('ds', 'dr'): H['dagagu'].road(c)
        elif k == 'ss': H['sangga'].shop(c)
    # 상가 화면의 건물 이름: 같은 지번의 아파트·오피스텔 이름
    S, al = H['sangga'].D, {}
    for (g, d), m in apt.known.items():
        for n, l in m.items():
            al.setdefault(f'{g}|{d}|{l}', n)
    for r in S['rows']:
        if r[2] == 0:
            k = '|'.join((r[0], r[1], r[3]))
            if k in al: S['names'].setdefault(k, al[k])
            if k in H['officetel'].D['names']: S['ofi'].setdefault(k, H['officetel'].D['names'][k])
    print('\n'.join(report))
    after = apt.count(), {f: sum(len(h.D.get(k, [])) for k in ('sale', 'rent', 'rows')) for f, h in H.items()}
    print('\n전체 건수 이전:', before, '\n전체 건수 이후:', after)
    if not write:
        print('\n(확인만 했습니다. 저장하려면 --write)')
        return
    apt.save()
    for h in H.values():
        h.save()
    for c in files:
        log.append({'file': f"{c['gu']}/{c['name']}", 'gu': c['gu'], 'kind': c['kind'], 'from': c['lo'], 'to': c['hi'], 'rows': len(c['rows'])})
    open(P('csv-log.json'), 'w', encoding='utf-8').write('[\n' + ',\n'.join(dump(x) for x in log) + '\n]\n')
    v = time.strftime('%Y%m%d%H%M', time.gmtime(time.time() + 9 * 3600))
    t = open(P('index.html'), encoding='utf-8', newline='').read()
    t = re.sub(r'(data\.js|rent\.json)\?v=\w+', lambda m: m.group(1) + '?v=' + v, t)
    open(P('index.html'), 'w', encoding='utf-8', newline='').write(t)
    print('\n저장했습니다. 버전', v)


if __name__ == '__main__':
    main()
