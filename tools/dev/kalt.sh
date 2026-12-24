# kalt.sh "<flugzeuge>" – Kaltstart-Test in der laufenden REPL
cd /home/claude/tw; for p in $1; do echo "== $p"; ZT=280 ./re.sh "$(sed "s/@P/$p/g" kalt.js)" | tr -s ' \n' ' '; echo; done; echo FERTIG
