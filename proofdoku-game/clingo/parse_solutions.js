
//build array of arguments
var args = process.argv.slice(2);

//read in file in first argument (JSON)
fs = require('fs');
var results = JSON.parse(fs.readFileSync(args[0], 'utf8'));
var board = [];
for(var i=0; i<81; i++){
	board[i] = 0;
}

var flags = results["Call"][0]["Witnesses"];
var the_flags = flags[flags.length-1]["Value"];
//console.log(the_flags);
for(var i in the_flags){
	// Assumption: string looks like "flags(R,C)" with single digit numbers
	var row = the_flags[i].substring(5,6);
	var col = the_flags[i].substring(7,8);
	
	//board[(row-1)*9+(col-1)] = 8;
}

//console.log(board);

var more = results["Models"]["More"];
//traverse(results, "Value");

//TODO: find where it says Models: More: yes or no
//TODO: build a board representation [list of 81 ints] using the information in fill(R,C,V)
