var session = (function(core, analytics){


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


	function doStartGame(puzzle, callback){
		currentPhase = phases.strategy;
		var solved_puzzle = []
		core.solvePuzzle(puzzle, function(s_puzzle){
	        solved_puzzle = s_puzzle;
	        console.log("puzzle solved")
	        currentPhase.update();
	    });

		callback(solved_puzzle);
	}

	function getPhase(){
		return currentPhase;
	}

	function getHints(){
	}

	function 

	return{
		getHints: getHints,
		getPhase: getPhase,
		doStartGame: doStartGame
	};

}(core, analytics));