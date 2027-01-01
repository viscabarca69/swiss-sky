# reihe.sh "<flüge>" <ausgabe> – Flüge in Dreiergruppen
: > $2; set -- "$1" "$2"; a=($1); for ((i=0;i<${#a[@]};i+=3)); do rm -f /tmp/voll.txt; QQ="${a[*]:i:3}" bash /tmp/voll.sh > /dev/null 2>&1; cat /tmp/voll.txt >> $2; done; echo ALLE >> $2
