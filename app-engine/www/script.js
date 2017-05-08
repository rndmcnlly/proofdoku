
/**TODO
 * remove conclusion class on lock in
 * fix the way update works so states update without cell clicks
 * update scores on lock in and phase swap
 * change phases to obj like in game engines narrative program
 */


//Object for encapsulating game phases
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

var evid_count = 0;
var cellPar = 0;
var total_evid_count = 0;
var totalPar = 0;

var cache = {
    recent_keys: [],
    items: {},
    max_items: 100
};

var inferences_code;
var hints_code;

var puzzle = puzzles.easy[0];
var puzzle_string;
var currentCategory = "easy";
var currentIndex = 0;

//this should begin empty and be filled by solvePuzzle     
var solved_puzzle = null;

var all_evidence = [];

var solution_board;

$(document).ready(function() {
    inferences_code = $("#inferences").text(); //get inferences clingo code
    hints_code = $("#hints").text(); //get hints clingo code
    loadPuzzles();
    if(window.location.hash){
        var hash = window.location.hash.substring(1);
        var usr_puzzle = new Array();
        var ind = 0;
        for(var i=0; i<hash.length; i++){
            if(!isNaN(parseInt(hash[i]))){
                usr_puzzle[ind] = parseInt(hash[i]);
                ind++;
            }else if(hash[i] == "."){
                usr_puzzle[ind] = 0;
                ind++;
            }
        }
        if(usr_puzzle.length != 81){
            alert("Invalid puzzle");
            console.log(usr_puzzle);
        }else{
            puzzle = usr_puzzle;
            console.log(usr_puzzle);
        }
    }
    init(); //generate the table and fill
    $(".cell").each(currentPhase.update);

    $(".start_button").click(onStartClick);
    $(document.body).on("click", ".cell", onCellClick);
    $(document.body).on("click", ".puzzle_selector", onSelect);

    $(".puzzle_button").click(onPuzzleButton);
    //$(".puzzle_selector").click(onSelect);
    $(".return_to_puzzles").click(onReturn);
});

//Google cloud function that runs clingo functions on remote server
function clingo(program, args, tag) {

    console.assert(tag !== undefined);

    var key = JSON.stringify({tag: tag, program: program, args: args});

    if(!(key in cache.items)) {

        ga('send', {hitType: 'event', eventCategory: 'Cache', eventAction: 'miss', eventLabel: tag});
        var endpoint = "https://us-central1-proofdoku-game.cloudfunctions.net/clingo";
        var url = endpoint + "?tag=" + tag + "&args=" + encodeURIComponent(args);
        var fill_start = performance.now();
        cache.items[key] = $.ajax({
            type: 'POST',
            url: url,
            data: program,
            processData: false,
            contentType: 'text/gringo',
            dataType: 'text'
        }).done(function() {
            var fill_end = performance.now();
            var duration = fill_end - fill_start;
            ga('send', {hitType: 'event', eventCategory: 'Cache', eventAction: 'fill', eventLabel: tag, eventValue: duration});
        });

        cache.recent_keys.unshift(key); // put this key at the front of the list

        if (cache.recent_keys.length > cache.max_items) {
            var victim_key = cache.recent_keys.pop(); // least recently used at end of list
            var victim_tag = JSON.parse(victim_key).tag
            ga('send', {hitType: 'event', eventCategory: 'Cache', eventAction: 'evict', eventLabel: victim_tag});
            delete cache.items[victim_key];
        }

    } else {

        ga('send', {hitType: 'event', eventCategory: 'Cache', eventAction: 'hit', eventLabel: tag});
        // move this item to the front of the LRU list
        var index = cache.recent_keys.indexOf(key)
        cache.recent_keys.splice(index, 1);
        cache.recent_keys.unshift(key);

    }

    return cache.items[key];
}

//takes in puzzle array where known cells have their values and unknown cells are 0.
//will return fully solved puzzle.
function solvePuzzle(puzzle, callback){
    var clue_str = convertPuzzleToFacts(puzzle, "clue");
    var program = inferences_code + clue_str;
    var options =  "--outf=2 --stats=2";
    //when solver is finished

    clingo(program, options, "solve_puzzle").then(function(msg){
        var s_puzzle=[];
        var results = JSON.parse(msg);
        
        var facts = results["Call"][0]["Witnesses"][0]["Value"];
        for(var i in facts){
            var m = facts[i].match(/fill\((\d),(\d),(\d)\)/);
            var row = parseInt(m[1]);
            var col = parseInt(m[2]);
            var value = parseInt(m[3]);
            s_puzzle[(row-1)*9+(col-1)] = value;
        }

        //console.log(s_puzzle);
        callback(s_puzzle);
    });
}

function computeBestSolution(board, conclusion_row, conclusion_col, callback){
    var clues_str = convertPuzzleToFacts(board, "clue");
    var fills_str = convertPuzzleToFacts(solved_puzzle, "fill");
    var conclusion_str = ":- not conclusion("+conclusion_row+","+conclusion_col+").";

    var program = hints_code + clues_str + fills_str + conclusion_str + "#show premise/2.";
    var options = "--quiet=1 --outf=2";

    clingo(program, options, "best_solution").then(function(msg){
        var best_solution_board = [];
        var par = 0;
        
        for(var i=0; i<81; i++){
            best_solution_board[i] = 0;
        }
        var result = JSON.parse(msg);
        var solution = result["Call"][0]["Witnesses"][0]["Value"];
        for(var i = 1; i < solution.length; i++){
            var conclusion_fact = solution[i];
            console.log(conclusion_fact);

            var m = conclusion_fact.match(/premise\((\d),(\d)\)/);
            var row = parseInt(m[1])
            var col = parseInt(m[2]);

            best_solution_board[(row-1)*9+(col-1)] = 1;
            par++;
        }
        callback(best_solution_board, par);

    });

}

function recomputeBestSolution(){
    var board = buildBoardRepresentation("known");
    var row = $(".conclusion").attr("data-row");
    var col = $(".conclusion").attr("data-col");

    computeBestSolution(board, row, col, function(best_solution, par){
        solution_board = best_solution;
        cellPar = par;
        console.log("computed best solution "+ cellPar);
        updateScore();
    });

}

function computeHints(board, callback){
    var clues_str = convertPuzzleToFacts(board, "clue");
    var fills_str = convertPuzzleToFacts(solved_puzzle, "fill");
    var program = hints_code + clues_str + fills_str;
    var options = "--outf=2 --quiet=1 --trans-ext=all";

    clingo(program, options, "strategy_hints").then(function(msg){
        var hint_board = [];
        
        for(var i=0; i<81; i++){
            hint_board[i] = 0;
        }
        
        var results = JSON.parse(msg);
        console.log(results);
        var witnesses = results["Call"][0]["Witnesses"];
        for(i in witnesses){
            var witness = witnesses[i];
            var conclusion_fact = witness["Value"][0];
            var m = conclusion_fact.match(/conclusion\((\d),(\d)\)/);
            var row = parseInt(m[1]);
            var col = parseInt(m[2]);

            hint_board[(row-1)*9+(col-1)] = 1;
        }
        //here we parse result to find cells with least required evidence
        callback(hint_board);
    });

}

function recomputeHints() {
    var board = buildBoardRepresentation("known"); //an array of all "known" cells
    $("#t").addClass("noClick");
    
    computeHints(board, function(hints) {
        //console.log(hints);
        var i = 0;
        $(".cell").each(function(){
            if(hints[i]==1 && currentPhase == phases.strategy){
                $(this).addClass("hint");
            }else{
                $(this).removeClass("hint");
            }
            i++;
        });
        $("#t").removeClass("noClick");
        console.log("computed hints")
    });
}

function computeInferences(evidence_set, conclusion, callback){
    var clue_str = convertPuzzleToFacts(evidence_set, "clue");
    var inf_board = [];
    //run clingo solver+clues
    var program = inferences_code + clue_str;
    var options =  "--outf=2 --project --enum-mode=brave 0 --quiet=1";
    //after solver is finished
    clingo(program, options, "argument_inferences").then(function(msg){
        
        var results = JSON.parse(msg);
        
        //build empty inference board (2d array with 81 arrays)
        for(var i=0; i<81; i++){
            inf_board[i] = new Array();
        }
        
        //fill an array of arrays with all the possibilities
        var witnesses = results["Call"][0]["Witnesses"];
        var witness = witnesses[witnesses.length-1]["Value"];
        for(var i in witness){
            var m = witness[i].match(/fill\((\d),(\d),(\d)\)/);
            var row = parseInt(m[1]);
            var col = parseInt(m[2]);
            var value = parseInt(m[3]);
            inf_board[(row-1)*9+(col-1)].push(value);
        }
        callback(inf_board);

    });
}

function recomputeInferences() {    
    $("#t").addClass("noClick");
    $(".sk-cube-grid").show();

    var conclusion = $(".conclusion").first();

    var evidence_set = buildBoardRepresentation("evidence")

    //we call computeInferences
    computeInferences(evidence_set, conclusion, function(inf_board) {
        
        //check if conclusion cell has 1 possibility
        var ind = parseInt(conclusion.attr("data-index"));
        if(inf_board[ind].length == 1){
            console.log("*PROVED*");
            conclusion.addClass("proven");
            if(evid_count <= cellPar){
                conclusion.addClass("proven-optimal");
            }else{
                conclusion.removeClass("proven-optimal");
            }
        }else{
            conclusion.removeClass("proven");
            conclusion.removeClass("proven-optimal");
        }

        //set cell ambiguity
        $(".cell").each(function () {
            var cell = $(this);
            cell.attr("data-ambiguity", inf_board[cell.attr("data-index")].length);
        });
        
        $("#t").removeClass("noClick");
        $(".sk-cube-grid").hide();
        console.log("computed inferences");
    });
}

function init(){     
    //generate table
    var table = $("<table>");
    for (var i = 0; i < 9; i++) {
        var tr = $("<tr>"); //9 rows
        if((i+1)%3 == 0){
            tr.addClass("bottom_border");
        }
    
        for (var j = 0; j < 9; j++) {
            var td = $("<td>"); //9 cols
            td.addClass("cell");
            if((j+1)%3 == 0){
                td.addClass("right_border");
            }
            
            //set  row/col/data-index values
            td.attr("data-row", i+1);   
            td.attr("data-col", j+1);
            td.attr("data-index", i*9+j);
            
            if(puzzle[i*9+j]!=0){
                td.text(puzzle[i*9+j]);
            }
            
            tr.append(td);  //append the cells
        }
    table.append(tr);   //append the rows
    }
    table.attr("id", "t"); //assign table id "t"

    $(".center").append(table); //append table

    $(".sk-cube-grid").hide();
    $(".return_to_puzzles").hide();
    $(".cheat").hide();
    $(".continue").hide();

    $(".description").text("Welcome to proofdoku. Press start to begin.");
}

//--ON CLICK FUNCTIONS-------------------
function onStartClick(){
    $(".ultimate_wrapper").hide("slow");
    $(".puzzle_list").hide();
    puzzle_string = JSON.stringify(puzzle);
    if(localStorage.getItem(puzzle_string) === null) {
        startGame();
    } else {
        var last_state = JSON.parse(localStorage.getItem(puzzle_string));
        continuePuzzle(last_state, puzzle_string);
    }
}

function continuePuzzle(last_state, start_state){
    // TODO(mason): use last_state to decide if we should prompt the player or not
    if(JSON.stringify(last_state) != start_state){
        if(confirm("Would you like to continue where you left off?")){
            puzzle = last_state;

            var i = 0;
            $(".cell").each(function(){
                $(this).text("");
                $(this).removeClass("known");
                if(puzzle[i]>0){
                    $(this).text(puzzle[i]);
                    $(this).addClass("known");
                }
                i++;
            });
        }
    }
    startGame();
}

function startGame(){
    currentPhase = phases.strategy;
    $("#t").addClass(currentPhase.name);

    solvePuzzle(puzzle, function(s_puzzle){
        solved_puzzle = s_puzzle;
        console.log("puzzle solved")
        currentPhase.update();
    });
    
    $(".evidenceScore").text("evidence: " + evid_count);
    $(".return_to_puzzles").show("slow");
    $(".continue").hide();

    ga('send', {hitType: 'event', eventCategory: 'Game', eventAction: 'start'});
}

function onPuzzleButton(){
    if($(".puzzle_list").is(":visible")){
        $(".puzzle_list").hide();
    }else{
        $(".puzzle_list").show();
    }
}

function onSelect(){
    var clickedPuzzle = $(this);
    console.log(clickedPuzzle);
    puzzle = clickedPuzzle.data("puzzle");
    console.log(puzzle);
    currentCategory = clickedPuzzle.attr("category");
    currentIndex = clickedPuzzle.attr("index");
    $("#puzzle_name").text(clickedPuzzle.text());
    var i = 0;
    $(".cell").each(function(){
        $(this).text("");
        $(this).removeClass("known");
        if(puzzle[i]>0){
            $(this).text(puzzle[i]);
            $(this).addClass("known");
        }
        i++;
    });
}

function onReturn(){
    currentPhase = phases.start;
    puzzle = puzzles["easy"][0];
    console.log(puzzle);
    var i = 0;
    $("#t").remove();
    init();
    $(".return_to_puzzles").hide();
    $(".ultimate_wrapper").show();
    $(".cell").each(currentPhase.update);
}

function onCellClick(){
    var row;
    var col;
    var cell = $(this); //t is the clicked cell

    
    //get row and col number
    row = cell.attr("data-row");
    col = cell.attr("data-col");
    
    console.log("phase: "+currentPhase.name+ "\n"+ cell.attr('class')+ " : ("+row+", "+col+")");

    if(!$("#t").hasClass("noClick")){
        currentPhase.click(cell);
        $("#t").removeClass()
        $("#t").addClass(currentPhase.name)
        currentPhase.update();
    }
    updateScore();
}

function strategyClick(t){
    if(!t.hasClass("known")){
        t.addClass("conclusion");
        currentPhase = phases.tactics;
        //evid_count = 0;
        callPar = 0;
        recomputeBestSolution();
        ga('send', {
            hitType: 'event',
            eventCategory: 'Conclusion',
            eventAction: 'select'
        });
    }
}
function tacticsClick(t){
    //remove conclusion and go back to strat phase
    if(t.hasClass("conclusion")){

        if(t.hasClass("proven")){ //the player has provoided sufficient evidence
            total_evid_count += evid_count;
            totalPar += cellPar
            evid_count = 0; //reset evid
            t.removeClass("proven")
            t.removeClass("proven-optimal");
            t.addClass("known")
            ga('send', {hitType: 'event', eventCategory: 'Conclusion', eventAction: 'prove'});

            var current_state = JSON.stringify(buildBoardRepresentation("known"));
            localStorage.setItem(puzzle_string, current_state);
            console.log(localStorage.getItem(puzzle_string));
        }else{
            ga('send', {hitType: 'event', eventCategory: 'Conclusion', eventAction: 'unselect'});
        }

        callPar = 0;
        t.removeClass("conclusion");
        currentPhase = phases.strategy;
        //console.log(all_evidence[parseInt(t.attr("data-index"))])
    }
    
    if(t.hasClass("known")){
        evid_count = 0;
        //toggle evidence selection
        if(t.hasClass("evidence")){
            t.removeClass("evidence");

            ga('send', {
                hitType: 'event',
                eventCategory: 'Evidence',
                eventAction: 'remove'
            });
        }else{
            t.addClass("evidence");

            ga('send', {
                hitType: 'event',
                eventCategory: 'Evidence',
                eventAction: 'add'
            });
        }
        all_evidence[parseInt($(".conclusion").attr("data-index"))] = buildBoardRepresentation("evidence");
    }
}

//--PHASE UPDATE FUNCTIONS-------------------

//call this function at end of strategyUpdate if tutorial board is chosen
function tutorial(){
    $(".description").text("Welcome to the tutorial");
    part1_board = [ 0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,1,1,1,0,0,0,
                    0,0,0,1,0,1,0,0,0,
                    0,0,0,1,1,1,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0]

    part2_board = [ 0,0,0, 1,0,0, 0,0,0,
                    0,0,0, 0,0,0, 0,0,0,
                    0,0,0, 0,0,0, 0,0,0,
                    0,0,0, 1,0,0, 0,1,0,
                    0,0,0, 0,0,0, 0,0,0,
                    1,0,0, 0,0,1, 0,0,0,
                    0,0,0, 0,0,0, 0,0,0,
                    0,0,0, 0,0,0, 0,0,0,
                    0,0,0, 0,0,1, 0,0,0]

    $(".cell").each(function(){
        var cell = $(this);
        var index = parseInt(cell.attr("data-index"))
        if(part1_board[index] == 0){
            cell.css("color", "blue");
        }
    })
}

//Start update
function startUpdate(){
    console.log("update start");
    var ind = parseInt($(this).attr("data-index"));
    if(puzzle[ind] != 0){
        $(this).addClass("known");
    }
}

//Strategy update
function strategyUpdate(){
    recomputeHints();

    // $("#t").removeClass()
    // $("#t").addClass("strategy")
    $(".description").text("Select a conclusion cell to prove.");
    var i = 0;
    var won = true;
    evid_count = 0;
    cellPar = 0;
    $(".cell").each(function(){
        var t = $(this);
        t.text(solved_puzzle[i]);

        if(!$(this).hasClass("known")){
            won = false
        }

        t.removeClass("evidence");
        i++;
    });

    if(won){
        currentPhase = phases.victory;
        currentPhase.update();
        ga('send', {
            hitType: 'event',
            eventCategory: 'Game',
            eventAction: 'finish'
        });
    }
    //tutorial();
}

//Tactics update
function tacticsUpdate(){
    // $("#t").removeClass()
    // $("#t").addClass("tactics")

    $(".description").text("Select evidence to prove conclusion.");
    var index = parseInt($(".conclusion").attr("data-index"));
    //evid_count = 0;
    $(".cell").each(function(){
        var t = $(this);
        if(!t.hasClass("known") && !t.hasClass("conclusion")){
            t.text("");
        }
        if(all_evidence[index] != null){
            if(all_evidence[index][parseInt($(this).attr("data-index"))] != 0){
                $(this).addClass("evidence");
                evid_count++;
            }
        }
        t.removeClass("hint")

    });
    recomputeInferences();

    //update evid_count
    //$(".evidenceScore").text("evidence: " + evid_count);
    //$(".parScore").text("par " + cellPar);
}

//Victory update
function victoryUpdate(){
    $(".cell").each(function(){
        var index = parseInt($(this).attr("data-index"))
        if(puzzle[index]==0){
            $(this).css("color", "red");
        }
    })
    console.log(puzzle)
    console.log("YOU WON!!");
    $("#t").addClass("victory")
    $(".description").text("QED")
}

function updateScore(par){
    $(".tScore").text("total: " + total_evid_count +"/"+ totalPar);
    //$(".tParScore").text("total par: "+ totalPar);
    $(".evidenceScore").text("evidence: " + evid_count + "/" + cellPar);
}

//---CONVERSION FUNCTIONS--------------------------------
// takes array of 81 integers of unsolved puzzle and builds
// clingo fact strings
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

function cheat(){
    console.log(solution_board)
    var i = 0;
    $(".cell").each(function(){
        if(solution_board[i] > 0){
            $(this).addClass("evidence");
        }
        i++;
    });
    currentPhase.update();
    ga('send', {hitType: 'event', eventCategory: 'Cheat', eventAction: 'cheat'});
}

function prove(){
    var t = $(".proven");
    total_evid_count += evid_count;
    t.removeClass("proven proven-optimal conclusion")
    t.addClass("known")
    callPar = 0;
    
    currentPhase = phases.strategy;
    $("#t").removeClass()
    $("#t").addClass(currentPhase.name)
    currentPhase.update();
    ga('send', {hitType: 'event', eventCategory: 'Cheat', eventAction: 'prove'});
}

function showCheat(){
    $(".cheat").toggle();
}
