#!/bin/bash
# resumible: los cuadros ya hechos se saltan
cd "$(dirname "$0")"; export LT=0
L() { python3 -c "
n,full=$1,$2
s=set(range(0,n,2))|{n-1}
for a,b in full: s|=set(range(a,b+1))
print(','.join(map(str,sorted(s))))"; }
run() { v/bin/python scene.py $1 "$2" 67 8 r >> r/log_$1.txt 2>&1; echo "$1 done $(date +%T)" >> r/progress.txt; }
run E "$(L 127 '[(0,126)]')"
run D "$(L 82 '[(0,60)]')"
run B "$(L 118 '[(58,98)]')"
run C "$(L 122 '[]')"
run F "$(L 139 '[]')"
run A "$(L 132 '[]')"
echo ALL >> r/progress.txt
