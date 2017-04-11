//phase 1 = 'strategy' picking cell to work on
//phase 2 = 'tactics' picking evidence

/**TODO
 * remove conclusion class on lock in
 * fix the way update works so states update without cell clicks
 * update scores on lock in and phase swap
 * change phases to obj like in game engines narrative program
 */
var phases = {
	"start": 0,
	"select_puzzle": 1,
	"strategy": 2,
	"tactics": 3,
	"victory": 4
};
var phase = phases.start;
var score = 0;
var cellPar = 0;
var totalScore = 0;
var totalPar = 0;
var inferences_code;
var hints_code;

var puzzle = [1,0,0,3,2,9,6,0,0, 0,8,9,1,6,0,0,7,0, 6,0,2,0,0,0,4,0,9, 0,7,8,0,1,6,0,0,0, 4,0,0,7,0,0,1,6,0, 3,0,0,0,0,0,0,5,8, 9,0,3,0,0,1,8,0,6, 0,2,1,0,9,0,0,4,0, 0,0,4,2,8,3,0,0,0];
				
//this should begin empty and be filled by solvePuzzle	   
var solved_puzzle = null;

var updateArray = [
	new Phase(startUpdate, function(){}),
	new Phase(puzzleSelectUpdate, function(){}),
	new Phase(strategyUpdate, strategyClick),
	new Phase(tacticsUpdate, tacticsClick),
	new Phase(victoryUpdate, function(){})
];

//change onMessage handler for getHints
//or make a second one

$(document).ready(function() {
	inferences_code = $("#inferences").text(); //get inferences clingo code
	hints_code = $("#hints").text(); //get hints clingo code

	//fails with 'Uncaught abort(30) at Error'
	//solved_puzzle = solvePuzzle(puzzle);
	
	init();	//generate the table and fill
	updateArray[phase].update();
	$(".start_button").click(onStart);
	$(".cell").click(onCellClick);
	$(".lockin_button").click(onLockin);
});
function clingo(program, args) {
	var endpoint = "https://us-central1-proofdoku-game.cloudfunctions.net/clingo";
	var url = endpoint + "?args=" + encodeURIComponent(args);
	
	return $.ajax({
	  type: 'POST',
	  url: url,
	  data: program,
	  processData: false,
	  contentType: 'text/gringo',
	  dataType: 'text'
	});

}
//takes in puzzle array where known cells have their values and unknown cells are 0.
//will return fully solved puzzle.
function solvePuzzle(puzzle, callback){
	var clue_str = convertPuzzleToFacts(puzzle, "clue");
	console.log("running");
	var program = inferences_code + clue_str;
	var options =  "--outf=2 --stats=2 2";
	//when solver is finished

	clingo(program, options).then(function(msg){
		//console.log(msg.data);
		var s_puzzle=[];
		var results = JSON.parse(msg);
		
		console.log(JSON.stringify(results));
		
		var facts = results["Call"][0]["Witnesses"][0]["Value"];
		for(var i in facts){
			// Assumption: string looks like "fill(R,C,V)" with single digit numbers
			var row = parseInt(facts[i].substring(5,6));
			var col = parseInt(facts[i].substring(7,8));
			var value = parseInt(facts[i].substring(9,10));
			s_puzzle[(row-1)*9+(col-1)] = value;
		}
		console.log(s_puzzle);
		callback(s_puzzle);
	});
	
}

function computeHints(board, callback){
	var clues_str = convertPuzzleToFacts(puzzle, "clue");
	var fills_str = convertPuzzleToFacts(solved_puzzle, "fill");
	var program = hints_code + clues_str + fills_str;
	var options = "--project --opt-mode=optN --outf=2 --quiet=1";

	clingo(program, options).then(function(msg){
		var hint_board = [];
		
		for(var i=0; i<81; i++){
			hint_board[i] = 0;
		}
		
		var results = JSON.parse(msg);
		//console.log(msg.data.output);
		var witnesses = results["Call"][0]["Witnesses"];
		for(i in witnesses){
			var witness = witnesses[i];
			var conclusion_fact = witness["Value"][0];
			var row = parseInt(conclusion_fact.substring(11,12));
			var col = parseInt(conclusion_fact.substring(13,14));
			hint_board[(row-1)*9+(col-1)] = 1;
		}
		//here we parse result to find cells with least required evidence
		callback(hint_board);
	});

}

function recomputeHints() {
	var board = buildBoardRepresentation("known"); //an array of all "known" cells
	$("#t").addClass("hintsInvalid");
	
	computeHints(board, function(hints) {
		console.log(hints);
		var i = 0;
		$(".cell").each(function(){
			if(hints[i]==1){
				$(this).addClass("hint");
			}else{
				$(this).removeClass("hint");
			}
			i++;
		});
		$("#t").removeClass("hintsInvalid");
	});
}

function computeInferences(evidence_set, conclusion, callback){
	var clue_str = convertPuzzleToFacts(evidence_set, "clue");
	var inf_board = [];
	//run clingo solver+clues
	var program = inferences_code + clue_str;
	var options =  "--outf=2 --project --enum-mode=brave 0";
	//after solver is finished
	clingo(program, options).then(function(msg){
		
		var results = JSON.parse(msg);
		
		//build empty inference board (2d array with 81 arrays)
		for(var i=0; i<81; i++){
			inf_board[i] = new Array();
		}
		console.log("infering");
		//fill an array of arrays with all the possibilities
		var witnesses = results["Call"][0]["Witnesses"];
		var witness = witnesses[witnesses.length-1]["Value"];
		for(var i in witness){
			// Assumption: string looks like "fill(R,C,V)" with single digit numbers
			var row = parseInt(witness[i].substring(5,7));
			var col = parseInt(witness[i].substring(7,8));
			var value = parseInt(witness[i].substring(9,10));
			inf_board[(row-1)*9+(col-1)].push(value);
		}
		
		callback(inf_board);
	});
	
	//setTimeout(function() {callback(inf_board);}, 1000);
}

function recomputeInferences() {
	var evidence_set = buildBoardRepresentation("evidence"); //array of all evidence selected
	
	$("#t").addClass("inferencesInvalid");
	//clear previous inferences
	$(".inferred").each(function () {
		$(this).removeClass("inferred");
	});
	
	var conclusion = $(".conclusion").first();
	
	//we call computeInferences
	computeInferences(evidence_set, conclusion, function(inf_board) {
		
		//check if conclusion cell has 1 possibility
		var ind = parseInt(conclusion.attr("index"));
		if(inf_board[ind].length == 1){
			console.log("PROVED");
			$(".lockin_button").show("slow");
		}else{
			$(".lockin_button").hide("slow");
		}
		//console.log(parseInt(conclusion.text()));
		
		//go through array to conclusion position. If the number of possibilities is 1(array.length=1), arg is valid
		for(var i = 0; i<inf_board.length; i++){
			if(inf_board[i].indexOf(parseInt(conclusion.text())) != -1){
				//remove class "inferred" from cells that cannot contain conclusion
				$(".cell").each(function(){
					if($(this).attr("index") == i.toString()){
						$(this).removeClass("inferred");
					};
				});
			}
		}
		
		//$(".cell").each(addClass("inferred"));
		// todo: make lockin visible if result["valid"] is true
		// todo: add "inferred" class to all cells for which conclusion value is in the possibilities array
		
		$("#t").removeClass("inferencesInvalid");
	});
}

//Object for encapsulating game phases
function Phase(updateFunc, clickFunc){
	this.update = updateFunc;
	this.click = clickFunc;
}

function init(){     
	//generate table
	var table = $("<table>");
	for (var i = 0; i < 9; i++) {
		var tr = $("<tr>");	//9 rows
		
		for (var j = 0; j < 9; j++) {
     		var td = $("<td>"); //9 cols
     		td.addClass("cell");
     		
     		//set  row/col/index values
			td.attr("data-row", i+1);	
			td.attr("data-col", j+1);
			td.attr("index", i*9+j);
			
			if(puzzle[i*9+j]!=0){
				td.text(puzzle[i*9+j]);
			}
			
			tr.append(td);	//append the cells
		}
    table.append(tr);	//append the rows
	}
	
	table.attr("id", "t"); //assign table id "t"
	
	$(".center").append(table);	//append table
	$(".lockin_button").hide(); //initial hide lockin button
	//recomputeParScores();

	// updateArray[phase].update();
}

//--ON CLICK FUNCTIONS-------------------
function onStart(){
	phase = phases.strategy;
	solvePuzzle(puzzle, function(s_puzzle){
		solved_puzzle = s_puzzle;
		updateArray[phase].update();
	});
	$(".start_button").hide("slow");
}

function onLockin(){
	totalScore += score;
	score = 0;
	phase = phases.strategy;
	$(".conclusion").addClass("known").removeClass("conclusion");
	$(".lockin_button").hide("slow");
	updateArray[phase].update();
}

function onCellClick(){
	var row;
	var col;
	var t = $(this); //t is the clicked cell
	
	//get row and col number
	row = t.attr("data-row");
	col = t.attr("data-col");
	
	console.log("phase: "+phase+" cell: ("+row+", "+col+")");
	
	updateArray[phase].click(t);
	updateArray[phase].update();
}

function strategyClick(t){
	if(!t.hasClass("known")){
		t.addClass("conclusion");
		//cellPar = t.attr("data-par");
		phase = phases.tactics;
	}
}
function tacticsClick(t){
	//remove conclusion and go back to strat phase
	if(t.hasClass("conclusion")){
		t.removeClass("conclusion");
		score = 0;
		callPar = 0;
		phase = phases.strategy;
	}
	
	if(t.hasClass("known")){
	  	//toggle evidence selection
	  	if(t.hasClass("evidence")){
	  		t.removeClass("evidence");
	  		score--;
	  	}else{
	  		t.addClass("evidence");
	  		score++;
		}
		recomputeInferences();
	}
}

//--PHASE UPDATE FUNCTIONS-------------------
//Start update
function startUpdate(){
	var i = 0;
	$(".cell").each(function(){
		var t= $(this);
		if(puzzle[i] != 0){
			t.addClass("known");
		}
		i++;
	});
	//update score
	$(".evidenceScore").text("evidence: " + score);
}
//Puzzle-Select update
function puzzleSelectUpdate(){

}
//Strategy update
function strategyUpdate(){
	recomputeHints();
	var i = 0;
	score=0;
	$(".cell").each(function(){
		var t = $(this);
		t.text(solved_puzzle[i]);
		if(!t.hasClass("known")){
			//t.attr("data-par", 1);
		}
		t.removeClass("evidence");
		t.removeClass("inferred");
		i++;
	});
	//update score
	$(".tScore").text("total score: " + totalScore);
	$(".tParScore").text("total par: "+ totalPar);
	$(".evidenceScore").text("evidence: " + score);
}	
//Tactics update
function tacticsUpdate(){
	var i = 0;
	$(".cell").each(function(){
		var t = $(this);
		t.addClass("inferred") //start with all cells inferred, removed in recomputeInferences
		if(!t.hasClass("known") && !t.hasClass("conclusion")){
			t.text("");
		}
		t.removeClass("hint")
		i++;
	});
	//update score
	$(".evidenceScore").text("evidence: " + score);
}
//Victory update
function victoryUpdate(){

}

//---CONVERSION FUNCTIONS--------------------------------
//takes array of 81 integers of unsolved puzzle and builds string for clingo
//in format clue
function convertPuzzleToFacts(puzzle, fact){
	var facts = [];
	for (var i = 0; i < 81; i++){
		var v = puzzle[i];
		if(v > 0){
			var r = 1 + Math.floor(i/9);
			var c = 1 + Math.floor(i%9);
			facts.push(fact+"("+r+","+c+","+v+").\n");
		}
	}
	return facts.join('');
}

//takes an 81 int array of the solved puzzle and builds the string for clingo
//in format fill(R,C,V) where row, column, and value.
function convertSolvedtoFills(solved_puzzle){
	var fills = [];
	for (var i = 0; i < 81; i++){
		var v = solved_puzzle[i];
		var r = 1 + Math.floor(i/9);
		var c = 1 + Math.floor(i%9);
		fills.push("fill("+r+","+c+","+v+").\n");
	}
	return fills.join('');
}

//Creates an array of all cells with particular class
//everything else filled with 0.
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
