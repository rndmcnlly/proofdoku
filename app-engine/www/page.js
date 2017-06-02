"use strict";

function snooze(ms) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
}

async function demo() {
    let canned_board = [1, 0, 0, 3, 2, 9, 6, 0, 0, 0, 8, 9, 1, 6, 0, 0, 7, 0, 6, 0, 2, 0, 0, 0, 4, 0, 9, 0, 7, 8, 0, 1, 6, 0, 0, 0, 4, 0, 0, 7, 0, 0, 1, 6, 0, 3, 0, 0, 0, 0, 0, 0, 5, 8, 9, 0, 3, 0, 0, 1, 8, 0, 6, 0, 2, 1, 0, 9, 0, 0, 4, 0, 0, 0, 4, 2, 8, 3, 0, 0, 0];

    await snooze(1000);

    await session.doStart(canned_board);
    updateDisplay();

    await session.doClick(46);
    updateDisplay();

    await session.doClick(42);
    updateDisplay();
    await session.doClick(31);
    updateDisplay();
    await session.doClick(0);
    updateDisplay();
    await session.doClick(65);
    updateDisplay();

    await snooze(1000);
    await session.doClick(46);
    updateDisplay();
}

var tutorial_part = 0;
function updateDisplay() {
    $("#t").removeClass("start strategy tactics victory");
    $(".description").empty();
    var phase = session.getPhase();
    $("#t").addClass(phase);
    //console.log(phase);

    var known = session.getKnown();
    var evidence = session.getEvidence();
    var conclusion = session.getConclusion();
    var hints = session.getHints();
    var ambiguity = session.getAmbiguity();

    var isTutorial = false;

    var scores = session.getScores();
    console.log(scores);
    $(".scores").text(scores.count+"/"+scores.par);

    //Check if tutorial board
    if(session.getOriginalBoard().toString() == puzzles["tutorial"][0].toString() && tutorial_part <= 1){
        isTutorial = true;
        var tutorial_boards = tutorial(tutorial_part);
        known = tutorial_boards[0];
        hints = tutorial_boards[1];
        //tutorial_part++;
    }

    $(".cell").each((i,e) => {
        $(e).removeClass("known evidence conclusion hint proven proven-optimal hint-sparkle")
        if (known[i]) {
            $(e).text(known[i]);
            $(e).addClass("known");
        } else {
            $(e).text("");
        }

        if (evidence[i]) {
            $(e).addClass("evidence");
        }

        $(e).attr("data-ambiguity", ambiguity[i]);

        if (i == conclusion) {
            $(e).addClass("conclusion");

            if (ambiguity[i] == 1){
                $(e).addClass("proven");
                //$(e).text(known[i])
                if(isTutorial){
                    tutorial_part++;
                    $(".description").append("<p>Now click on your flashing conclusion to lock in the proof.</p>")
                }

                if (scores.count == scores.par){
                    $(e).addClass("proven-optimal");
                }
            }
        }

        if(hints[i] != 0 && phase == "strategy"){
            $(e).addClass("hint");
        }else if(hints[i]>0 && phase == "tactics"){
            $(e).addClass("hint");
        }

        //if(isTutorial) $(".hint").addClass("hint-sparkle");
    });

}
function tutorial(part){
    console.log("Tutorial part: "+part)
    var known_board = [];
    var hint_board = [];
    if(part == 0){
        known_board = [ 0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0, 5,1,6, 0,0,0,
                    0,0,0, 7,0,8, 0,0,0,
                    0,0,0, 9,4,2,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0];

        hint_board = [ 0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0, 0,0,0, 0,0,0,
                    0,0,0, 0,1,0, 0,0,0,
                    0,0,0, 0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0];
        if(session.getPhase() == "strategy"){
            $(".description").append("<p>Welcome to proofdoku.</p>");
            $(".description").append("<p>Proofdoku uses the same rules as sudoku: every row, column, and 3x3 block must contain the numbers 1-9.</p>");
            $(".description").append("<p>In proofdoku, you click cells to create proofs for a selected conclusion, rather than typing in each number.</p>");
            $(".description").append("<p>First you must select an unknown cell to prove, try selecting the cell in the center of the board.</p>");

        } else if(session.getPhase() == "tactics"){
            $(".description").append("<p>Great! This cell is now the conclusion to your proof.</p>")
            $(".description").append("<p>The 3x3 block contains every number except a 3, so we know this cell must contain a 3.</p>")
            $(".description").append("<p>You need to select cells that prove this case. Try selecting all the surrounding cells in the block.</p>");
        }

        return [known_board, hint_board]

    }else if (part == 1){
        known_board = [ 0,0,0, 3,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 5,0,0, 0,3,0,
                0,0,0, 0,0,0, 0,0,0,
                3,0,0, 0,0,2, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,3, 0,0,0];

        hint_board = [ 0,0,0, 1,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,1,0,
                0,0,0, 0,0,0, 0,0,0,
                1,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,1, 0,0,0];
        if(session.getPhase() == "strategy"){
            session.setCell(40, 0);
            session.clearEvidence(40);
            $(".description").append("<p>Nice. Let's try proving that same cell again.</p>")
            $(".description").append("<p>Click the center cell.</p>")

        } else if(session.getPhase() == "tactics"){
            $(".description").append("<p>The goal of proodoku is to prove cells using as little evidence as possible. That last proof took 8 pieces of evidence, try to do it with less this time.")
            $(".description").append("<p></p>")
        }

        return [known_board, hint_board];
    }else if (part == 2){
        known_board = [1,4,0, 3,2,9, 6,8,5,
        0,8,9, 1,6,4, 2,7,3,
        6,3,2, 8,5,7, 4,1,9,
        2,7,8, 5,1,6, 9,3,4,
        4,9,5, 7,3,8, 1,6,2,
        3,1,6, 9,4,2, 7,5,8,
        9,5,3, 4,7,1, 8,2,6,
        8,2,1, 6,9,5, 3,4,7,
        7,6,4, 2,8,3, 5,9,1];

        hint_board = [ 0,0,0, 1,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,1,0,
                0,0,0, 0,0,0, 0,0,0,
                1,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,0, 0,0,0,
                0,0,0, 0,0,1, 0,0,0]
    }
}
$(document).ready(() => {
    var version = "0.0.1";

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

            td.attr("data-index", i*9+j);

            tr.append(td);  //append the cells
        }
        table.append(tr);   //append the rows
    }
    table.attr("id","t");

    $("#center").append(table); //append table
    loadPuzzles();

    //start button is clicked
    $("#start_button").click(async function(){
        clicks_allowed = true;
        let puzzle = selected_puzzle;
        var user_score = 0;
        var user_par = 0;
        console.log(user_par+", "+user_score);

        var puzzle_string = JSON.stringify(puzzle);
        if(localStorage.getItem(puzzle_string) != null && localStorage.getItem(puzzle_string) != puzzle_string){
            if(confirm("Would you like to continue where you left off?")){
                var new_puzzle = localStorage.getItem(puzzle_string);
                new_puzzle = JSON.parse(new_puzzle);
                puzzle = new_puzzle.puzzle;
                user_score = new_puzzle.score;
                user_par = new_puzzle.par;
                console.log(user_par+", "+user_score);

                $(".cell").each((i,cell) => {
                    $(cell).text("");
                    $(cell).removeClass("known");
                    if(puzzle[i]>0){
                        $(cell).text(puzzle[i]);
                        $(cell).addClass("known");
                    }
                });
            }
        }

        await session.doStart(puzzle, user_score, user_par);
        updateDisplay();
        $("#hint_button").show();
        $("#return_button").show();
        $(".scores").show();

        $(".menu_buttons").hide("slow");
    });

    //select puzzle is clicked
    $("#puzzle_button").click(function(){
        $(".puzzle_list").toggle(300);
    });

    //individual puzzle is clicked
    var selected_puzzle = puzzles["easy"][0];
    $(document.body).on("click", ".puzzle_selector", selectPuzzle);
    function selectPuzzle(){
        selected_puzzle = $(this).data("puzzle");
        $("#puzzle_name").text($(this).text());
        $(".cell").each((i,cell) => {
            $(cell).text("");
            $(cell).removeClass("known");
            if(selected_puzzle[i]>0){
                $(cell).text(selected_puzzle[i]);
                $(cell).addClass("known");
            }
        });
    }

    //hint button is clicked
    $("#hint_button").click(function() {
        $(".hint").addClass("hint-sparkle")
    });

    //return to puzzles button is clicked
    $("#return_button").click(function(){
        session.doReset();
        clicks_allowed = false;
        updateDisplay();
        $("#return_button").hide();
        $("#hint_button").hide();
        $(".scores").hide();
        $(".menu_buttons").show("slow");
    });

    //cell in table is clicked
    var clicks_allowed = false;
    $(".cell").click(function() {
        if(clicks_allowed){
            $(".sk-cube-grid").show()
            clicks_allowed = false;
            var i = $(this).attr("data-index");
            $(this).addClass("clicked");
            console.log("phase: "+session.getPhase()+ "\n"+ $(this).attr('class')+ " i="+i);
            var click_finished = () => {
                    clicks_allowed = true;
                    $(this).removeClass("clicked");
                    $(".sk-cube-grid").hide()
            };
            session.doClick(i)
                .then(click_finished, click_finished)
                .then(updateDisplay);
        }

        if(session.getPhase() == "strategy"){
            var puzzle_state = {
                puzzle: session.getKnown(),
                score: session.getScores().par,
                par: session.getScores().par,
            }
            localStorage.setItem(JSON.stringify(selected_puzzle), JSON.stringify(puzzle_state));
            console.log(localStorage.getItem(JSON.stringify(selected_puzzle)));
        }
    });

    $(".sk-cube-grid").hide();
    $("#hint_button").hide();
    $("#return_button").hide();
    $(".scores").hide();

    if(localStorage.getItem("version") != version){
        console.log("new version, removing cache");
        localStorage.clear();
        localStorage.setItem("version", version);
    }
    });