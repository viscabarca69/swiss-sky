# a320code.js: Regler und Programme zusammen, verkleinert
cd /home/claude/ck; cat > /tmp/entry_a320.js <<'X'
export {PN,INI,NS,make} from '/home/claude/ck/a320sys.js';
export {boot} from '/home/claude/ck/a320nas.js';
X
/home/claude/tw/node_modules/.bin/esbuild /tmp/entry_a320.js --bundle --minify --format=esm --target=es2022 --legal-comments=none --banner:js="/* Bordsysteme der A320-Familie, aus Nasal und JSBSim-XML übersetzt: A320-family (GPL v2) © Josh Davidson, Jonathan Redpath, merspieler, Matthew Maring, Thorsten Herrmann, Semir Gebran und andere. Quelle und Werkzeuge: LICENSE-FLIGHTGEAR.txt, tools/cockpit/ */" --outfile=/home/claude/swiss-sky/js/ck/a320code.js
