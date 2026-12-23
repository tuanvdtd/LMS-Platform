#!/usr/bin/env bash
# Cài runtime cho Piston — một lần mỗi môi trường (package nằm trong volume), chạy lại được: package đã có thì bỏ qua.
# Chạy trên chính máy có container Piston. Version phải khớp LANGUAGES ở code-runner.ts.
set -euo pipefail
cd "$(dirname "$0")"
URL="${PISTON_URL:-http://127.0.0.1:2000}"
for pkg in "node 20.11.1" "python 3.12.0" "gcc 10.2.0" "java 15.0.2" "mono 6.12.0"; do
  set -- $pkg
  # /runtimes trả `{"language":..,"version":..,"aliases":[..],"runtime":"node"}`; tên package khớp `runtime` (node, gcc) hoặc `language` (python).
  installed=$(curl -fsS "$URL/api/v2/runtimes")
  if grep -Fq -e "\"language\":\"$1\",\"version\":\"$2\"" <<<"$installed" ||
    grep -Eq "\"version\":\"${2//./\\.}\"[^}]*\"runtime\":\"$1\"" <<<"$installed"; then
    echo "$1 $2: đã có"
    continue
  fi
  curl -fsS -X POST "$URL/api/v2/packages" -H 'Content-Type: application/json' -d "{\"language\":\"$1\",\"version\":\"$2\"}"
  echo
done

# Sandbox không có locale → Java và Mono in tiếng Việt thành "?". Piston chỉ đọc .env của package một lần nên phải restart.
docker compose -f docker-compose.yml exec -T piston sh -c '
  cd /piston/packages
  for f in java/15.0.2/.env mono/6.12.0/.env; do grep -q "^LANG=" $f || sed -i "\$a LANG=C.UTF-8" $f; done'
# Biên dịch sẵn bits/stdc++.h: mỗi test C++ biên dịch lại một lần, header này chiếm phần lớn thời gian (~1 s còn ~0,3 s).
# Cờ phải giống script compile của gói gcc thì g++ mới dùng file .gch.
docker compose -f docker-compose.yml exec -T piston bash -c '
  cd /piston/packages/gcc/10.2.0
  h=include/c++/10.2.0/x86_64-pc-linux-gnu/bits/stdc++.h
  [ -f $h.gch ] || PATH=$PWD/bin:$PATH g++ -std=c++17 -x c++-header $h -o $h.gch'
docker compose -f docker-compose.yml restart piston
until curl -fsS "$URL/api/v2/runtimes" 2>/dev/null; do sleep 1; done
