cd /home/claude/ck; python3 /home/claude/wip/ckbuild.py $1nas.js $2 $1.fn.json || exit 1
sed 's/@@FN@@//' $1nas.js > /tmp/x.mjs
N=$(../tw/node_modules/.bin/eslint --no-eslintrc -c e.json --no-inline-config --no-ignore /tmp/x.mjs --ext mjs -f unix | grep -o "'[^']*' is not defined" | sort -u | sed "s/'//g;s/ is not defined//" | tr '\n' ',' )
sed -i "s/@@FN@@/$N/" $1nas.js; echo "FN: $N"; node --check --input-type=module < $1nas.js 2>&1 | head -8
