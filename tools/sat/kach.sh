# kach.sh – Kachelserver (echte Satellitenbilder) starten, falls er nicht läuft
curl -s -m 3 -o /dev/null http://127.0.0.1:8990/18/1/1.jpeg || { (MALLOC_ARENA_MAX=2 PYTHONPATH=/home/claude/kachellib setsid nohup /usr/bin/python3.12 /home/claude/kacheln/kacheln.py 8990 >> /tmp/kach.txt 2>&1 < /dev/null &); sleep 2; }; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8990/18/1/1.jpeg
