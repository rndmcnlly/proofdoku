
var args = process.argv.slice(2);

//read in file in first argument (JSON)
fs = require('fs');
var filedata =  fs.readFileSync(args[0], 'utf8');

var board = JSON.parse(filedata); 

for (var i = 0; i < 81; i++){
	var v = board[i];
	if(v > 0){
		var r = 1 + Math.floor(i/9);
		var c = 1 + Math.floor(i%9);
		console.log("clue("+r+","+c+","+v+").\n");
	}
}
