var core = new function(){

    var inferences_code = `
            num(1..9).
  
            cage(I,J, ((((I-1) / 3) * 3) + ((J-1) / 3)) + 1) :- num(I); num(J).
              
            1 { fill(I,J, D): num(D) } 1 :- num(I); num(J). % one per cell
            1 { fill(I,J, D): num(I) } 1 :- num(D); num(J). % one per row
            1 { fill(I,J, D): num(J) } 1 :- num(I); num(D). % one per col
            1 { fill(I,J, D): cage(I,J,C) } 1 :- num(C); num(D). % one per cage
              
            fill(I,J, D) :- clue(I,J, D).
            
            #show fill/3.
            `;

    var arguments_code = `
            num(1..9).

            cage(I,J, ((((I-1) / 3) * 3) + ((J-1) / 3)) + 1) :- num(I); num(J).
            
            clued(I,J) :- clue(I,J,D).
            
            % guess a premise set and conclusion cell
            1 { premise(I,J): clued(I,J) }. 
            1 { conclusion(I,J): num(I), num(J), not clued(I,J) } 1.
            
            % deny the existence of an alternative solution that would violate the
            % conclusion when the premises hold
            alt_fill(I,J,D): num(D) :- num(I); num(J).
            bot :- alt_fill(I,J,D); premise(I,J); not fill(I,J,D).
            bot :- alt_fill(I,J,D); conclusion(I,J); fill(I,J,D). 
            bot :- 2 { alt_fill(I,J,D): num(D) }; num(I); num(J).
            bot :- 2 { alt_fill(I,J,D): num(I) }; num(D); num(J).
            bot :- 2 { alt_fill(I,J,D): num(J) }; num(I); num(D).
            bot :- 2 { alt_fill(I,J,D): cage(I,J,C) }; num(C); num(D).
            alt_fill(I,J,D) :- bot; num(I); num(J); num(D).
            :- not bot.
            
            #minimize { 1,I,J: premise(I,J) }.
            #show conclusion/2.
            `;

    //takes in puzzle array where known cells have their values and unknown cells are 0.
    //will return fully solved puzzle.
    this.solvePuzzle = function(puzzle, callback){
        var clue_str = convertPuzzleToFacts(puzzle, "clue");
        var program = inferences_code + clue_str;
        var options =  "--outf=2 --stats=2";

        clingo.solve(program, options, "solve_puzzle").then(function(msg){
            
            //parse result obj and fill board array with puzzle solution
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

            callback(s_puzzle);
        });
    }

    //take clue board and conclusion position and determine optimal set for proof
    this.computeBestSolution = function(board, conclusion_row, conclusion_col, callback){
        var clues_str = convertPuzzleToFacts(board, "clue");
        var fills_str = convertPuzzleToFacts(solved_puzzle, "fill");
        var conclusion_str = ":- not conclusion("+conclusion_row+","+conclusion_col+").";

        var program = arguments_code + clues_str + fills_str + conclusion_str + "#show premise/2.";
        var options = "--quiet=1 --outf=2";

        clingo.solve(program, options, "best_solution").then(function(msg){
            var best_solution_board = [];
            var par = 0;
            
            //initialize board to all 0s
            for(var i=0; i<81; i++){
                best_solution_board[i] = 0;
            }

            //parse result obj and mark evidence loaction on board array
            var result = JSON.parse(msg);
            var solution = result["Call"][0]["Witnesses"][0]["Value"];
            for(var i = 1; i < solution.length; i++){
                var conclusion_fact = solution[i];
                console.log(conclusion_fact);

                var m = conclusion_fact.match(/premise\((\d),(\d)\)/);
                var row = parseInt(m[1])
                var col = parseInt(m[2]);

                best_solution_board[(row-1)*9+(col-1)] = 1;
                par++; //count number of evid required for proof
            }
            callback(best_solution_board, par);
        });

    }

    //take clue board and determine conclusion with least evidence required
    this.computeStrategyHints = function(board, callback){
        var clues_str = convertPuzzleToFacts(board, "clue");
        var fills_str = convertPuzzleToFacts(solved_puzzle, "fill");
        var program = arguments_code + clues_str + fills_str;
        var options = "--outf=2 --quiet=1 --trans-ext=all";

        clingo.solve(program, options, "strategy_hints").then(function(msg){
            var hint_board = [];
            
            for(var i=0; i<81; i++){
                hint_board[i] = 0;
            }
            
            var results = JSON.parse(msg);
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

    this.computeTacticsHints = function(board, conclusion_row, conclusion_col, callback){
        var clues_str = convertPuzzleToFacts(board, "clue");
        var fills_str = convertPuzzleToFacts(solved_puzzle, "fill");
        var conclusion_str = ":- not conclusion("+conclusion_row+","+conclusion_col+").";
        var unpremise_str = "unpremise(I,J) :- clued(I,J), not premise(I,J). #show premise/2. #show unpremise/2.";

        var program = arguments_code + clues_str + fills_str + conclusion_str + unpremise_str;
        var options = `--enum-mode=cautious --opt-mode=optN --outf=2`;

        clingo.solve(program, options, "tactics_hints").then(function(msg){
            var hint_board = [];
            for(var i=0; i<81; i++){
                hint_board[i] = 0;
            }

            var results = JSON.parse(msg);
            console.log(results);
            var witnesses = results["Call"][0]["Witnesses"];
            var witness = witnesses[witnesses.length-1]["Value"];
            var par = witnesses[witnesses.length-1]["Costs"][0];
            for(var i in witness){
                var m = witness[i].match(/premise\((\d),(\d)\)/);
                if(m){
                    var row = parseInt(m[1]);
                    var col = parseInt(m[2]);
                    hint_board[(row-1)*9+(col-1)] = 1;
                }

                var unm = witness[i].match(/unpremise\((\d),(\d)\)/);
                if(unm){
                    var row = parseInt(unm[1]);
                    var col = parseInt(unm[2]);
                    hint_board[(row-1)*9+(col-1)] = -1;
                }
                
            }

            callback(hint_board, par);
        });
    }

    //take evidence set and find inferences based on current evidence
    this.computeInferences = function(evidence_set, callback){
        var clue_str = convertPuzzleToFacts(evidence_set, "clue");
        var inf_board = [];
        //run clingo solver+clues
        var program = inferences_code + clue_str;
        var options =  "--outf=2 --project --enum-mode=brave 0 --quiet=1";
        //after solver is finished
        clingo.solve(program, options, "argument_inferences").then(function(msg){
            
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
}