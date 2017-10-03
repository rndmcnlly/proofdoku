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
    if($("#puzzle_name").text() == "tutorial 1") isTutorial = true;
    
    if(isTutorial && tutorial_part <= 1){
        $("#hint_button").hide();
        var tutorial_boards = tutorial(tutorial_part);
        known = tutorial_boards[0];
        hints = tutorial_boards[1];
    }else if(isTutorial){
        $("#hint_button").show();
        $(".description").append("<p>This board is almost finished. Try proving these last two on your own. You can click the hint button if you get stuck.</p>")
        $(".description").append("<p>You can click the hint button if you get stuck.</p>")
    }else{
        $(".description").empty();
    }

    //Check for vicotry
    if(phase == "victory"){
        if(isTutorial){
            $(".description").append("<p>Congratulations on finishing the tutorial!</p>")
            $(".description").append("<p>Now try one of the other puzzles by clicking the button below.</p>")
        }else{
            $(".description").append("<p>QED.</p>")
            $(".description").append("<p>You finished this puzzle witha score of "+$(".scores").text()+".</p>")
        }
    }

    $(".cell").each((i,e) => {
        $(e).removeClass("known evidence conclusion hint proven proven-optimal hint-sparkle")
        if (known[i]) {
            $(e).text(known[i]);
            $(e).addClass("known");
        } else {
            $(e).text("");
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
                    if(isTutorial && tutorial_part <= 1){
                         $(".description").append("<p>Notice that this time the boarder is also green. This means you found the optimal proof.</p>")
                    }
                }
            }
        }

        if(hints[i] != 0 && phase == "strategy"){
            $(e).addClass("hint");
        }else if(hints[i]>0 && phase == "tactics"){
            $(e).addClass("hint");
        }
        if(isTutorial && tutorial_part <= 1) $(".hint").addClass("hint-sparkle");


        if (evidence[i]) {
            $(e).addClass("evidence");
            $(e).removeClass("hint-sparkle hint")
        }
    });

}
function tutorial(part){
    console.log("Tutorial part: "+part)
    var known_board = [];
    var hint_board = [ 0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0, 0,0,0, 0,0,0,
                    0,0,0, 0,1,0, 0,0,0,
                    0,0,0, 0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0];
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

        if(session.getPhase() == "strategy"){
            $(".description").append("<p>Welcome to proofdoku.</p>");
            $(".description").append("<p>Proofdoku uses the same rules as sudoku: every row, column, and 3x3 block must contain the numbers 1-9.</p>");
            $(".description").append("<p>In proofdoku, you click cells to create proofs for a selected conclusion, rather than typing in each number.</p>");
            $(".description").append("<p>First you must select an unknown cell to prove, try selecting the cell in the center of the board.</p>");

        } else if(session.getPhase() == "tactics"){
            $(".description").append("<p>Great! This cell is now the conclusion to your proof.</p>")
            $(".description").append("<p>The 3x3 block contains every number except a 3, so we know this cell must contain a 3.</p>")
            $(".description").append("<p>You need to select cells that prove this case. Try selecting all the surrounding cells in the block.</p>");
            hint_board = known_board;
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

        if(session.getPhase() == "strategy"){
            session.setCell(40, 0);
            session.clearEvidence(40);
            $(".description").append("<p>Nice. Let's try proving that same cell again.</p>")
            $(".description").append("<p>Click the center cell.</p>")

        } else if(session.getPhase() == "tactics"){
            $(".description").append("<p>The goal of proodoku is to prove cells using as little evidence as possible. That last proof took 8 pieces of evidence, try to do it with less this time.")
            $(".description").append("<p></p>")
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

        return [known_board, hint_board];
    }
}
$(document).ready(() => {
    var version = "0.0.1";
    var clicks_allowed = false;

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

    $("#board").append(table); //append table
    
    $(".sk-cube-grid").hide();
    $("#hint_button").hide();
    $("#return_button").hide();
    $("#share_button").hide();

    var new_puzzle = []
    if(window.location.hash){
        var hash = window.location.hash.substring(1);
        var ind = 0;
        for(var i=0; i<hash.length; i++){
            if(!isNaN(parseInt(hash[i]))){
                new_puzzle[ind] = parseInt(hash[i]);
                ind++;
            }else if(hash[i] == "."){
                new_puzzle[ind] = 0;
                ind++;
            }
        }
        if(new_puzzle.length != 81){
            alert("Invalid puzzle");
            var baseUrl = window.location.href.split('#')[0];
            window.location.replace(baseUrl);
            console.log(new_puzzle);
        }else{
            clicks_allowed = true;
            $(".menu_buttons").hide();
            $(".scores").show();
            $("#puzzle_name").text("new puzzle");
            $("#board").append("<p>copy the url to share this puzzle</p>");
	    loadIntoTable(new_puzzle);
	    session.doStart(new_puzzle,0,0).then(updateDisplay);
        }
    }else{
        loadPuzzles();
        $(".scores").hide();
    }


    //start button is clicked
    $("#start_button").click(async function() {
        analytics.send({hitType: 'event', eventCategory: 'Page', eventAction: 'start', eventLabel: selected_puzzle_name});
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

                loadIntoTable(puzzle);
            }
        }
        clicks_allowed = false;
        $(".sk-cube-grid").show();
        await session.doStart(puzzle, user_score, user_par);
        $(".sk-cube-grid").hide();
        clicks_allowed = true;
        updateDisplay();
        $("#hint_button").show();
        $("#return_button").show();
        $("#share_button").show();
        $(".scores").show();

        $(".menu_buttons").hide("slow");
    });

    //select puzzle is clicked
    $("#puzzle_button").click(function() {
        $(".puzzle_list").toggle(300);
    });

    //individual puzzle is clicked
    var selected_puzzle = puzzles["easy"][0];
    var selected_puzzle_name = "easy 1";
    $(document.body).on("click", ".puzzle_selector", selectPuzzle);
    function selectPuzzle() {
        selected_puzzle = $(this).data("puzzle");
        $("#puzzle_name").text($(this).text());
        selected_puzzle_name = $(this).text();
        loadIntoTable(selected_puzzle);
    }

    //hint button is clicked
    $("#hint_button").click(function() {
        if(clicks_allowed){
            $(".sk-cube-grid").show();
            clicks_allowed = false;
            $(this).addClass("clicked");
            var click_finished = () => {
                    clicks_allowed = true;
                    $(this).removeClass("clicked");
                    $(".sk-cube-grid").hide()
            };
            session.doHint()
                .then(click_finished, click_finished)
                .then(updateDisplay)
		.then(() => {
        		$(".hint").addClass("hint-sparkle")
		});
        }
    });

    //return to puzzles button is clicked
    $("#return_button").click(function(){
        session.doReset();
        clicks_allowed = false;
        updateDisplay();
        $("#description").empty();
        $("#return_button").hide();
        $("#hint_button").hide();
        $("#share_button").hide();
        $(".scores").hide();

        $(".menu_buttons").show("slow");
    });

    $("#share_button").click(function() {
        var baseUrl = document.location.href;
        console.log(baseUrl);
        var current_state = JSON.stringify(session.getKnown());
        current_state = current_state.replace(/,/g, "");
        current_state = current_state.slice(1, -1);
        console.log(current_state);
        analytics.send({hitType: 'event', eventCategory: 'Page', eventAction: 'share'});
        window.open(baseUrl + "#" +current_state);
    })

    //cell in table is clicked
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

    if(localStorage.getItem("version") != version){
        console.log("new version, removing cache");
        localStorage.clear();
        localStorage.setItem("version", version);
    }
    });

(function(i,s,o,g,r,a,m){i['GoogleAnalyticsObject']=r;i[r]=i[r]||function(){
(i[r].q=i[r].q||[]).push(arguments)},i[r].l=1*new Date();a=s.createElement(o),
m=s.getElementsByTagName(o)[0];a.async=1;a.src=g;m.parentNode.insertBefore(a,m)
})(window,document,'script','https://www.google-analytics.com/analytics.js','ga');

ga('create', 'UA-96905084-1', 'auto');
ga('send', 'pageview');
window.onerror = function (message, file, line, col, error) {
  ga('send', 'exception', {
      'exDescription': message,
      'exFatal': false
  });
  return false;
};
analytics.set_backend(function (obj) {
    console.log('analytics', obj);
    ga('send', obj);
});
