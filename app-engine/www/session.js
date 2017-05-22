var session = (function(core, analytics){
	"use strict";

	var current_phase;
	var original_board;
	var solved_board;
	var known_board;
	var hint_board;
	var ambiguity;
	var evidence;
	var all_evidence;
	var conclusion;
	var cell_par;
	var total_par = 0;

	var i81 = [];
	for (var i = 0; i < 81; i++) {
		i81.push(i);
	}


	function doStart(board) {
		return core.solvePuzzle(board).then( solution => {
			current_phase = "strategy";
			original_board = board.slice(0);
			solved_board = solution;
			cell_par = 0;
			total_par = 0;
			known_board = board.slice(0)
			ambiguity = i81.map(i => 0);
			evidence = i81.map(i => 0);
			hint_board = i81.map(i => 0);
			conclusion = null;
		});
	}

	function doClick(i) {
		/*****STRATEGY PHASE****/
		if (current_phase == "strategy") { 

			if (known_board[i] == 0) { //selecting unknown/unproven cell for conclusion
				conclusion = i;
				var inferences_ready = core.computeInferences(evidence).then( amb => {
					ambiguity = amb.map(a => a.length);
					current_phase = "tactics";
				});
				var hint_ready = core.computeTacticsHints(known_board, solved_board, conclusion).then(([_hint_board, par]) => {
					hint_board = _hint_board;
					cell_par = par;
				});

				return Promise.all([inferences_ready, hint_ready]);
 			} else {
				return Promise.reject("can't use known cell as conclusion");
			}

		/*****TACTICS PHASE****/
		} else if (current_phase == "tactics") {

			if (known_board[i] == 0) { //selecting unknown/unproven cell
				if (conclusion == i) { //selecting conclusion
					conclusion = null;
					evidence = i81.map(i => 0);
					var unique = ambiguity[i] == 1;
					ambiguity = i81.map(i => 0);

					if (unique) {
						known_board[i] = solved_board[i];
						total_par += cell_par;
						if (known_board.indexOf(0) == -1) { //everyhing is known/proven
							current_phase = "victory";
						} else {
							current_phase = "strategy";
						}
						
					} else {
						current_phase = "strategy";
					}

					return core.computeStrategyHints(known_board, solved_board).then(_hint_board => {
						hint_board = _hint_board;
					});
				} else {
					return Promise.reject("can't use unknown cell as evidence");
				}
				
			} else { //selecting known cell, toggle evidence
				if (evidence[i] > 0) {
					evidence[i] = 0;
				} else {
					evidence[i] = known_board[i];
				}
				return core.computeInferences(evidence).then( amb => {
					ambiguity = amb.map(a => a.length);
				});
			}

		/*****VICTORY PHASE****/
		} else if (current_phase == "victory") {

			return doStart(original_board).then(updateDisplay);

		} else {

			throw new Error();

		}
	}
	function getScores(){
		if(current_phase == "strategy"){
			return{
				par: total_par,
				count: 0
			}
		}else if(current_phase ==  "tactics"){
			return{
				par: cell_par,
				count: ssum(evidence)
			}
		}
	}

	function sum(arr){
		var s = 0;
		arr.forEach( v=> {s+=v});
		return s;
	}

	function ssum(arr){
		var s = 0;
		arr.forEach(function(e){
			if(e != 0) s++;
		});
		return s
	}

	return{
		getPhase: () => current_phase,
		getKnown: () => known_board,
		getEvidence: () => evidence,
		getConclusion: () => conclusion,
		getAmbiguity: () => ambiguity,
		getHints: () => hint_board,

		getScores: getScores,

		doStart: doStart,
		doClick: doClick,
	};

}(core, analytics));