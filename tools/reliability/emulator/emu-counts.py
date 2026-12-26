# 用法：python3 emu-counts.py <uid> [<uid>...]   只讀 127.0.0.1:8080 的 Firestore 模擬器（demo-reltest），不碰正式專案
# 印出：主文件完成章數／章節紀錄筆數／統計天數／profile 天數／默想文件數／有正文的章節紀錄數
import sys, json, urllib.request
BASE = 'http://127.0.0.1:8080/v1/projects/demo-reltest/databases/(default)/documents'
def get(path):
    req = urllib.request.Request(BASE + path, headers={'Authorization': 'Bearer owner'})
    try:
        with urllib.request.urlopen(req) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 404: return None
        raise
def num(doc, f):
    v = ((doc or {}).get('fields') or {}).get(f) or {}
    return int(v.get('integerValue') or v.get('doubleValue') or 0)
for uid in sys.argv[1:]:
    main = get(f'/users/{uid}') or {}
    comp = len(((main.get('fields') or {}).get('completed') or {}).get('mapValue', {}).get('fields') or {})
    chs = (get(f'/users/{uid}/chapters?pageSize=300') or {}).get('documents') or []
    refl = 0; withText = 0
    for c in chs:
        key = c['name'].split('/')[-1]
        refl += len((get(f'/users/{uid}/chapters/{key}/reflections?pageSize=50') or {}).get('documents') or [])
        if 'reflectionText' in (c.get('fields') or {}): withText += 1
    st = get(f'/users/{uid}/stats/data'); pr = get(f'/users/{uid}/profile/data')
    print(json.dumps({'uid': uid[:6], 'main': comp, 'records': len(chs), 'stats': num(st, 'totalDays'), 'statsRefl': num(st, 'reflectionCount'),
                      'profile': num(pr, 'totalDays'), 'reflDocs': refl, 'recordsWithText': withText, 'name': ((main.get('fields') or {}).get('name') or {}).get('stringValue')}, ensure_ascii=False))
