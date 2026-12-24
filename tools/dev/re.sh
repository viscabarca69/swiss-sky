# re.sh start | re.sh 'JS' | re.sh /prof/6 | re.sh /shot | re.sh stop
P=${PT:-8996}
case "$1" in
start) . ~/env.sh; bash re.sh stop; sleep 1; cd /home/claude/tw; nohup node repl.mjs $P > /tmp/repl.txt 2>&1 & echo $! > /tmp/repl.pid; for i in $(seq 1 240); do grep -q bereit /tmp/repl.txt && break; sleep 1; done; cat /tmp/repl.txt;;
stop) pkill -f 'node repl.mjs'; sleep 1; pkill -9 -f 'node repl.mjs'; pkill -9 -f 'chromium-1243/real'; rm -f /tmp/repl.pid;;
/*) curl -s -m ${ZT:-110} localhost:$P$1;;
*) curl -s -m ${ZT:-110} --data-binary "$1" localhost:$P/;;
esac
