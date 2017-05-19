var session = (function(core, analytics){
	"use strict";

	var current_phase;
	var original_board;
	var solved_board;
	var known_board;
	var ambiguity;
	var evidence;
	var conclusion;

	var i81 = [];
	for (var i = 0; i < 81; i++) {
		i81.push(i);
	}


	function doStart(board) {
		return core.solvePuzzle(board).then( solution => {
			current_phase = "strategy";
			original_board = board.slice(0);
			solved_board = solution;
			known_board = board.slice(0)
			ambiguity = i81.map(i => 0);
			evidence = i81.map(i => 0);
			conclusion = null;
		});
	}

	function doClick(i) {
		if (current_phase == "strategy") {

			if (known_board[i] == 0) {
				conclusion = i;
				return core.computeInferences(evidence).then( amb => {
					ambiguity = amb.map(a => a.length);
					current_phase = "tactics";
				});
 			} else {
				return Promise.reject("can't use known cell as conclusion");
			}

		} else if (current_phase == "tactics") {

			if (known_board[i] == 0) {
				if (conclusion == i) {
					conclusion = null;
					evidence = i81.map(i => 0);
					var unique = ambiguity[i] == 1;
					ambiguity = i81.map(i => 0);
					if (unique) {
						known_board[i] = solved_board[i];
						if (known_board.indexOf(0) == -1) {
							current_phase = "victory";
						} else {
							current_phase = "strategy";
						}
						return Promise.resolve();
					} else {
						current_phase = "strategy";
						return Promise.resolve();
					}
				} else {
					return Promise.reject("can't use unknown cell as evidence");
				}
				
			} else {
				if (evidence[i] > 0) {
					evidence[i] = 0;
				} else {
					evidence[i] = known_board[i];
				}
				return core.computeInferences(evidence).then( amb => {
					ambiguity = amb.map(a => a.length);
				});
			}

		} else if (current_phase == "victory") {

			return doStart(original_board).then(updateDisplay);

		} else {

			throw new Error();

		}
	}


	return{
		getPhase: () => current_phase,
		getKnown: () => known_board,
		getEvidence: () => evidence,
		getConclusion: () => conclusion,
		getAmbiguity: () => ambiguity,

		doStart: doStart,
		doClick: doClick,
	};

}(core, analytics));