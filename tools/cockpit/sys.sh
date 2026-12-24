cd /home/claude/fgq/a320lego
L=""; for s in core fbw fcs leap-1a26-engine-fadec fuel fwc fwc-phases spoilers electrical hydraulic pneumatic aircond ignition lights indicators engine-fire adr apu oxygen fmgc misc audio draims cockpit; do L="$L Systems/a320-$s.xml"; done
python3 -I /home/claude/wip/jsb2js.py ${1:-/tmp/a320sys.js} A320-main.xml,A320neo-CFM-set.xml $L $2 Systems/core-rules.xml Systems/ecam-proprules.xml Systems/upper-ecam.xml Systems/lower-ecam.xml Systems/pfd.xml Systems/sound-common.xml
