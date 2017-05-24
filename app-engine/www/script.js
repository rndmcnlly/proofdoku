"use strict";

//Object for encapsulating game phases
function Phase(updateFunc, clickFunc, n){
    this.update = updateFunc;
    this.click = clickFunc;
    this.name = n;
}

var ignore = () => {}

var phases = {
    "start": new Phase(startUpdate, ignore, "start"),
    "strategy": new Phase(strategyUpdate, strategyClick, "strategy"),
    "tactics": new Phase(tacticsUpdate, tacticsClick, "tactics"),
    "victory": new Phase(victoryUpdate, ignore, "victory")
};
var currentPhase = phases.start;

var evid_count = 0;
var cellPar = 0;
var total_evid_count = 0;
var totalPar = 0;

var puzzle = puzzles.easy[0];
var puzzle_string;


//this should begin empty and be filled by solvePuzzle     
var solved_puzzle = null;
var all_evidence = [];

var solution_board;

$(document).ready(() => {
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
            var baseUrl = window.location.href.split('#')[0];
            window.location.replace(baseUrl);
            console.log(usr_puzzle);
        }else{
            puzzle = usr_puzzle;
            console.log(usr_puzzle);
            init(); //generate the table and fill
            $(".cell").each(currentPhase.update);
            onStartClick();
            $("#return_to_puzzles").hide();
            $("#share_puzzle").hide();
            $("#hint_button").hide();
            $("#center").append("<p>copy the url to share this puzzle</p>");
        }
    }
    else{
        init(); //generate the table and fill
        $(".cell").each(currentPhase.update);
    }
    

    //$(".start_button").click(onStartClick);
    $(document.body).on("click", ".cell", onCellClick);
    $(document.body).on("click", ".puzzle_selector", onSelect);

    loadPuzzles();
    //$(document.body).on("click", ".puzzle_selector", onSelect);

    //$(".puzzle_button").click(onPuzzleButton);
    //$(".puzzle_selector").click(onSelect);
    //$("return_to_puzzles").click(onReturn);
    //$("#share_puzzle").click(exportPuzzle);
    //$("#hint_button").click(getHint);
});


function recomputeStrategyHints() {
    $("#t").addClass("noClick");
    var board = buildBoardRepresentation("known"); //an array of all "known" cells
    
    core.computeStrategyHints(board, solved_puzzle).then(hints_board => {

        //add hint class to cells from hints[]
        $(".cell").each(function(_,cell){
            var i = parseInt($(cell).attr("data-index"))
            if(hints_board[i]==1 && currentPhase == phases.strategy){
                $(cell).addClass("is_strategy_hint");
            }else{
                $(cell).removeClass("hint_sparkle");
                $(cell).removeClass("is_strategy_hint");
            }
        });

        $("#t").removeClass("noClick");
        console.log("computed strat hints")
    });
}

function recomputeTacticsHints() {
    $("#t").addClass("noClick");
    var board = buildBoardRepresentation("known"); //an array of all "known" cells
    var index = $(".conclusion").attr("data-index");
    
    core.computeTacticsHints(board, solved_puzzle, index).then(([hints_board, par]) => {

        $(".cell").each((_,cell) => {
            var i = parseInt($(cell).attr("data-index"))

            //if premise
            if(hints_board[i] == 1 && currentPhase == phases.tactics){
                $(cell).addClass("is_tactics_hint");
            }else{
                $(cell).removeClass("hint_sparkle");
                $(cell).removeClass("is_tactics_hint");
            }

            //if unpremise
            if(hints_board[i] == -1 && currentPhase == phases.tactics){
                $(cell).addClass("invalid_evidence")
            }else{
                $(cell).removeClass("invalid_evidence")
            }
        });

        cellPar = par;
        updateScore();
        $("#t").removeClass("noClick");
        console.log("Computed tactics hints par: "+ par)
        console.log("Tactics hints: "+hints_board);

    });
}

function recomputeInferences() {    
    $("#t").addClass("noClick");
    $(".sk-cube-grid").show();

    var evidence_set = buildBoardRepresentation("evidence")

    core.computeInferences(evidence_set).then(inf_board => {
        
        var conclusion = $(".conclusion").first();
        var ind = parseInt(conclusion.attr("data-index"));

        //check if conclusion cell has 1 possibility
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

        //set cell ambiguity for highlighting
        $(".cell").each(function (_,cell) {
            $(cell).attr("data-ambiguity", inf_board[$(cell).attr("data-index")].length);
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
            
            tr.append(td);  //append the cells
        }
    table.append(tr);   //append the rows
    }
    table.attr("id", "t"); //assign table id "t"

    $("#center").append(table); //append table

    $(".sk-cube-grid").hide();
    $("#return_to_puzzles").hide();
    $("#share_puzzle").hide();
    $("#hint_button").hide();
    $(".cheat").hide();
    $(".continue").hide();

    $(".description").text("Welcome to proofdoku. Press start to begin.");
}

//--ON CLICK FUNCTIONS-------------------
function onStartClick(){
    $(this).blur();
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
            $(".cell").each((_,cell) => {
                $(cell).text("");
                $(cell).removeClass("known");
                if(puzzle[i]>0){
                    $(cell).text(puzzle[i]);
                    $(cell).addClass("known");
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

    core.solvePuzzle(puzzle).then(s_puzzle => {
        solved_puzzle = s_puzzle;
        console.log("puzzle solved")
        currentPhase.update();
    });
    
    $(".evidenceScore").text("evidence: " + evid_count);
    $("#return_to_puzzles").show("slow");
    $("#share_puzzle").show("slow");
    $("#hint_button").show("slow");
    $(".continue").hide();

    analytics.send({hitType: 'event', eventCategory: 'Game', eventAction: 'start'});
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
    $("#puzzle_name").text(clickedPuzzle.text());
    var i = 0;
    $(".cell").each((_,cell) => {
        $(cell).text("");
        $(cell).removeClass("known");
        if(puzzle[i]>0){
            $(cell).text(puzzle[i]);
            $(cell).addClass("known");
        }
        i++;
    });
}

function onReturn(){
    currentPhase = phases.start;
    puzzle = puzzles["easy"][0];
    console.log(puzzle);
    $("#t").remove();
    init();
    var i = 0;
    $(".cell").each((_,cell) => {
        $(cell).text("");
        $(cell).removeClass("known");
        if(puzzles["easy"][0][i]>0){
            $(cell).text(puzzles["easy"][0][i]);
            $(cell).addClass("known");
        }
        i++;
    });
    $("#return_to_puzzles").hide();
    $("#share_puzzle").hide();
    $("#hint_button").hide();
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
        cellPar = 0;
        recomputeTacticsHints();
        analytics.send({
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
            analytics.send({hitType: 'event', eventCategory: 'Conclusion', eventAction: 'prove'});

            //save board state to local storage
            var current_state = JSON.stringify(buildBoardRepresentation("known"));
            localStorage.setItem(puzzle_string, current_state);
            console.log(localStorage.getItem(puzzle_string));
        }else{
            analytics.send({hitType: 'event', eventCategory: 'Conclusion', eventAction: 'unselect'});
        }

        cellPar = 0;
        t.removeClass("conclusion");
        currentPhase = phases.strategy;
        //console.log(all_evidence[parseInt(t.attr("data-index"))])
    }
    
    if(t.hasClass("known")){
        evid_count = 0;
        //toggle evidence selection
        if(t.hasClass("evidence")){
            t.removeClass("evidence");

            analytics.send({
                hitType: 'event',
                eventCategory: 'Evidence',
                eventAction: 'remove'
            });
        }else{
            t.addClass("evidence");

            analytics.send({
                hitType: 'event',
                eventCategory: 'Evidence',
                eventAction: 'add'
            });
        }
        all_evidence[parseInt($(".conclusion").attr("data-index"))] = buildBoardRepresentation("evidence");
    }
}

//--PHASE UPDATE FUNCTIONS-------------------

//***TODO: call this function at end of strategyUpdate if tutorial board is chosen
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

    $(".cell").each((_,cell) => {
        var index = parseInt($(cell).attr("data-index"))
        if(part2_board[index] == 0){
            $(cell).css("color", "blue");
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
    $(".description").text("Select a conclusion cell to prove.");
    recomputeStrategyHints();
    var won = true;
    evid_count = 0;
    cellPar = 0;
    $(".cell").each((_,cell) => {
        var i = parseInt($(cell).attr("data-index"))

        $(cell).text(solved_puzzle[i]);
        if(!$(cell).hasClass("known")){ //check if all cells have been proven
            won = false
        }
        $(cell).removeClass("evidence");
    });

    if(won){ //all cells were proven (known)
        currentPhase = phases.victory;
        currentPhase.update();
        analytics.send({
            hitType: 'event',
            eventCategory: 'Game',
            eventAction: 'finish'
        });
    }
    //tutorial();
}

//Tactics update
function tacticsUpdate(){
    $(".description").text("Select evidence to prove conclusion.");
    var index = parseInt($(".conclusion").attr("data-index"));

    $(".cell").each((_,cell) => {
        var t = $(cell);
        if(!t.hasClass("known") && !t.hasClass("conclusion")){
            t.text("");
        }
        if(all_evidence[index] != null){
            if(all_evidence[index][parseInt(t.attr("data-index"))] != 0){
                t.addClass("evidence");
                evid_count++;
            }
        }
        t.removeClass("hint_sparkle");

    });
    recomputeInferences();
}

//Victory update
function victoryUpdate(){
    $(".cell").each((_,cell) => {
        var index = parseInt($(cell).attr("data-index"))
        if(puzzle[index]==0){
            $(cell).css("color", "red");
        }
    })
    console.log(puzzle)
    console.log("YOU WON!!");
    $("#t").addClass("victory")
    $(".description").text("QED")
}

function updateScore(par){
    $(".tScore").text("total: " + total_evid_count +"/"+ totalPar);
    $(".evidenceScore").text("evidence: " + evid_count + "/" + cellPar);
}

//OTHER------------------


//BROKEN :(
function cheat(){
    console.log(solution_board)

    $(".cell").each((_,cell) => {
        if($(cell).hasClass("is_tactics_hint")){
            $(cell).addClass("evidence");
        }
    });
    currentPhase.update();
    analytics.send({hitType: 'event', eventCategory: 'Cheat', eventAction: 'cheat'});
}

function prove(){
    var t = $(".proven");
    total_evid_count += evid_count;
    t.removeClass("proven proven-optimal conclusion")
    t.addClass("known")
    cellPar = 0;
    
    currentPhase = phases.strategy;
    $("#t").removeClass()
    $("#t").addClass(currentPhase.name)
    currentPhase.update();
    analytics.send({hitType: 'event', eventCategory: 'Cheat', eventAction: 'prove'});
}

function showCheat(){
    $(".cheat").toggle();
}

function exportPuzzle(){
    $("#share_puzzle").blur();
    var baseUrl = document.location.href;
    console.log(baseUrl);
    var current_state = JSON.stringify(buildBoardRepresentation("known"));
    current_state = current_state.replace(/,/g, "");
    current_state = current_state.slice(1, -1);
    console.log(current_state);
    window.open(baseUrl + "#" +current_state);
}

function getHint(){
    if(currentPhase == phases.strategy){
        $(".is_strategy_hint").addClass("hint_sparkle");
    }else if(currentPhase == phases.tactics){
        $(".is_tactics_hint").addClass("hint_sparkle");
    }
}

//Creates an array of all cells with particular class
//everything else filled with 0.
function buildBoardRepresentation(clazz){
    var board_set = [];
    $(".cell").each((_,cell) => {
        var it = $(cell);
        if(it.hasClass(clazz)){
            board_set.push(parseInt(it.text()));
        }else{
            board_set.push(0);
        }
    });
    return board_set;
}