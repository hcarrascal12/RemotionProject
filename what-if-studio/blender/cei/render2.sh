#!/bin/bash
# version 2: 13 planos, retomable
cd "$(dirname "$0")"; mkdir -p r2
R() { v/bin/python scene2.py $1 "$2" 67 $3 r2 >> r2/log.txt 2>&1; echo "$1 done $(date +%T)" >> r2/progress.txt; }
H=$(python3 -c "print(','.join(map(str,sorted(set(range(0,74,2))|set(range(20,62))|{73}))))")
R 12 all 6; R 1 all 6; R 2 all 6; R 5 all 6; R 9 all 6; R 10 all 6; R 11 all 6; R 7 "$H" 7; R 3 all 6; R 4 all 6; R 8 all 6; R 6 half 7; R 13 half 7
echo ALL >> r2/progress.txt
