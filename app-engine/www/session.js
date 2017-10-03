var session = (function(core, analytics){
	"use strict";

	var current_phase;
	var original_board;
	var solved_board;
	var known_board;
	var hint_board;
	var ambiguity;
	var evidence;
	var all_evidence = [];
	var conclusion;
	var cell_par;
	var total_par = 0;
	var total_evid = 0;

	var i81 = [];
	for (var i = 0; i < 81; i++) {
		i81.push(i);
	}

	function doStart(board, score, par) {
        analytics.send({hitType: 'event', eventCategory: 'Session', eventAction: 'doStart'});
		return new Promise(function(resolve) {
			core.solvePuzzle(board).then( solution => {
				current_phase = "strategy";
				original_board = board.slice(0);
				solved_board = solution;
				cell_par = 0;
				total_par = par;
				total_evid = score;
				known_board = board.slice(0)
				ambiguity = i81.map(i => 0);
				evidence = i81.map(i => 0);
				hint_board = i81.map(i => 0);
				conclusion = null;
				for (var i = 0; i < 81; i++) {
					all_evidence[i] = i81.map(i => 0);
				}
				resolve();
			});
		});
	}

	function doHint() {
        analytics.send({hitType: 'event', eventCategory: 'Session', eventAction: 'doHint', eventLabel: current_phase});
		if (current_phase == "strategy") {
			return core.computeStrategyHints(known_board, solved_board).then(_hint_board => {
				hint_board = _hint_board;
			});	
		} else {

			return core.computeTacticsHints(known_board, solved_board, evidence, conclusion).then(([_hint_board, par]) => {
				hint_board = _hint_board;
				cell_par = par;
			});
		}
	}

	function doClick(i) {
        analytics.send({hitType: 'event', eventCategory: 'Session', eventAction: 'doClick', eventLabel: current_phase});
		/*****STRATEGY PHASE****/
		if (current_phase == "strategy") { 

			if (known_board[i] == 0) { //selecting unknown/unproven cell for conclusion
				conclusion = i;
				evidence = all_evidence[conclusion]; //load previous evidence
				var inferences_ready = core.computeInferences(evidence).then( amb => {
					ambiguity = amb.map(a => a.length);
					current_phase = "tactics";
				});
				var hint_ready = core.computeTacticsHints(known_board, solved_board, evidence, conclusion).then(([_hint_board, par]) => {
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
					
					var unique = ambiguity[i] == 1;
					if (unique) {
						known_board[i] = solved_board[i];
						total_par += cell_par;
						total_evid += nonZeroCount(evidence);
						if (known_board.indexOf(0) == -1) { //everyhing is known/proven
							current_phase = "victory";
						} else {
							current_phase = "strategy";
						}
						
					} else {
						current_phase = "strategy";
					}

					evidence = i81.map(i => 0);
					ambiguity = i81.map(i => 0);
					hint_board = i81.map(i => 0);
					return Promise.resolve();
				} else {
					return Promise.reject("can't use unknown cell as evidence");
				}
				
			} else { //selecting known cell, toggle evidence
				if (evidence[i] > 0) {
					evidence[i] = 0;
				} else {
					evidence[i] = known_board[i];
				}
				hint_board = i81.map(i => 0);
				return core.computeInferences(evidence).then( amb => {
					ambiguity = amb.map(a => a.length);
				});
			}

		/*****VICTORY PHASE****/
		} else if (current_phase == "victory") {

			return doStart(original_board).then(updateDisplay);

		} else {

			//throw new Error();

		}
	}

	function doReset(){
        analytics.send({hitType: 'event', eventCategory: 'Session', eventAction: 'doReset'});
		current_phase = "start";

	}

	function getScores(){
		if(current_phase == "strategy"){
			return{
				par: total_par,
				count: total_evid
			}
		}else if(current_phase ==  "tactics"){
			return{
				par: cell_par,
				count: nonZeroCount(evidence)
			}
		}else{
			return{
				par: 0,
				count: 0
			}
		}
	}

	function setCell(i, v){
		known_board[i] = v;
	}
	function clearEvidence(conclusion_index){
		all_evidence[conclusion_index] = i81.map(i => 0);
	}

	function sum(arr){
		var s = 0;
		arr.forEach( v=> {s+=v});
		return s;
	}

	function nonZeroCount(arr){
		var s = 0;
		arr.forEach(function(v){
			if(v != 0) s++;
		});
		return s;
	}

	return{
		getPhase: () => current_phase,
		getKnown: () => known_board,
		getEvidence: () => evidence,
		getConclusion: () => conclusion,
		getAmbiguity: () => ambiguity,
		getHints: () => hint_board,
		getOriginalBoard: () => original_board,

		getScores: getScores,

		setCell: setCell,
		clearEvidence: clearEvidence,

		doStart: doStart,
		doHint: doHint,
		doClick: doClick,
		doReset: doReset,
	};

}(core, analytics));
