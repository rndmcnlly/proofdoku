num(1..9).
  
cage(I,J, ((((I-1) / 3) * 3) + ((J-1) / 3)) + 1) :- num(I); num(J).
  
1 { fill(I,J, D): num(D) } 1 :- num(I); num(J). % one per cell
1 { fill(I,J, D): num(I) } 1 :- num(D); num(J). % one per row
1 { fill(I,J, D): num(J) } 1 :- num(I); num(D). % one per col
1 { fill(I,J, D): cage(I,J,C) } 1 :- num(C); num(D). % one per cage
  
fill(I,J, D) :- clue(I,J, D).
%flag(I,J) :- fill(I,J,V); conclusion_value(V).
#show fill/3.

