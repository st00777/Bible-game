#!/bin/bash
# 用法：set-rules.sh <規則檔>   只改本機 Firestore 模擬器（demo-reltest）的規則
python3 - "$1" <<'PY'
import sys, json, urllib.request
body = json.dumps({'rules': {'files': [{'name': 'firestore.rules', 'content': open(sys.argv[1]).read()}]}}).encode()
req = urllib.request.Request('http://127.0.0.1:8080/emulator/v1/projects/demo-reltest:securityRules', data=body, method='PUT', headers={'Content-Type': 'application/json'})
print(urllib.request.urlopen(req).status)
PY
