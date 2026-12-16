set -eu
export PLAYWRIGHT_BROWSERS_PATH=$PWD/tmp2b/pw
i=$1
cd study
dst=$PWD/grade/$i
mkdir -p $dst/kandidat
cp -r $i/{src,tests,public,package*.json,*.config.ts,tsconfig.json,krav,openapi.yaml} $dst/kandidat/
diff -ru old/src $i/src >$dst/diff || true
diff -qr old/tests $i/tests
cd "$dst/kandidat"
ln -s ../../../../tmp2b/node_modules
node node_modules/vitest/vitest.mjs run --reporter=json >../vit.json 2>../vit.err || true
cp .vitest/json/output.json ../vit.json
node --import tsx src/server.ts >../server.log 2>&1 & pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
node node_modules/@playwright/test/cli.js test --reporter=json >../pw.json 2>../pw.err || true
cd ..
node --import ./kandidat/node_modules/tsx/dist/loader.mjs --input-type=module --test-reporter=tap < ../../../eval6/moms.test.mjs >hidden.log 2>&1 || true
python - <<'PY'
import json
v=json.load(open('vit.json')); w=json.load(open('pw.json'));print(v['numPassedTests'],[t['title'][:4] for s in v['testResults'] for t in s['assertionResults'] if t['status']!='passed'],w['stats'])
PY
tail -7 hidden.log
