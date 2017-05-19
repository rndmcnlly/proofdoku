var session = (function(core, analytics){
	"use strict";


	function Phase(updateFunc, clickFunc, n){
	    this.update = updateFunc;
	    this.click = clickFunc;
	    this.name = n;
	}

	var phases = {
	    "start": new Phase(startUpdate, function(){}, "start"),
	    "strategy": new Phase(strategyUpdate, strategyClick, "strategy"),
	    "tactics": new Phase(tacticsUpdate, tacticsClick, "tactics"),
	    "victory": new Phase(victoryUpdate, function(){}, "victory")
	};
	var currentPhase = phases.start;

	var puzzle = [];

	function buildBoardRepresentation(clazz){
	    var board_set = [];
	    $(".cell").each(function(){
	        var it = $(this);
	        if(it.hasClass(clazz)){
	            board_set.push(parseInt(it.text()));
	        }else{
	            board_set.push(0);
	        }
	    });
	    return board_set;
	}


	function doStartGame(puzzle){
		return core.solvePuzzle(puzzle).then( solved_puzzle => {
			currentPhase = phases.strategy;
	        console.log("puzzle solved")
	        currentPhase.update();
	    });
	}

	function getPhase(){
		return currentPhase;
	}

	function getHints(){
		return null;
	}

	return{
		getHints: getHints,
		getPhase: getPhase,
		doStartGame: doStartGame
	};

}(core, analytics));