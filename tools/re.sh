# re.sh start | re.sh 'JS' | re.sh /prof/6 | re.sh /shot | re.sh stop
P=${PT:-8996}
case "$1" in
start) . ~/env.sh; [ -f /tmp/repl.pid ] && { kill $(cat /tmp/repl.pid) 2>/dev/null; sleep 3; }; cd /home/claude/tw; nohup node repl.mjs $P > /tmp/repl.txt 2>&1 & echo $! > /tmp/repl.pid; for i in $(seq 1 110); do grep -q bereit /tmp/repl.txt && break; sleep 1; done; cat /tmp/repl.txt;;
stop) kill $(cat /tmp/repl.pid);;
/*) curl -s -m ${ZT:-110} localhost:$P$1;;
*) curl -s -m ${ZT:-110} --data-binary "$1" localhost:$P/;;
esac
