var puzzles = {
	"easy": [[1,0,0,3,2,9,6,0,0, 0,8,9,1,6,0,0,7,0, 6,0,2,0,0,0,4,0,9, 0,7,8,0,1,6,0,0,0, 4,0,0,7,0,0,1,6,0, 3,0,0,0,0,0,0,5,8, 9,0,3,0,0,1,8,0,6, 0,2,1,0,9,0,0,4,0, 0,0,4,2,8,3,0,0,0]],
	"medium": [[0,5,0,0,9,6,0,0,0, 8,2,0,3,0,0,5,0,0, 9,0,0,8,4,0,0,0,0, 0,4,8,0,0,0,0,0,3, 0,0,0,0,7,0,0,0,0, 3,0,0,0,0,0,4,7,0, 0,0,0,0,2,8,0,0,7, 0,0,9,0,0,4,0,3,8, 0,0,0,0,9,3,0,2,0]],
	"hard": [[0,6,0,0,0,0,0,3,2, 8,0,9,0,0,0,0,7,5, 0,0,0,6,0,0,8,0,0, 0,3,0,2,0,0,0,0,0, 4,0,6,0,1,0,0,0,0, 0,1,0,4,0,7,0,0,0, 2,0,3,0,7,0,0,5,8, 0,0,0,3,0,0,0,0,0, 7,0,0,0,0,0,0,9,0]]
}

function loadPuzzles(){
	var div = $("<div>");
	for(var i=0; i<puzzles.easy.length; i++){
		var a = $("<a>");
		a.addClass("puzzle_option");
		a.attr("id", "easy");
		a.attr("index", i);
		a.text("easy "+i);
		div.append(a);
	}

	for(var i=0; i<puzzles.medium.length; i++){
		var a = $("<a>");
		a.addClass("puzzle_option");
		a.attr("id", "medium");
		a.attr("index", i);
		a.text("medium "+i);
		div.append(a);
	}

	for(var i=0; i<puzzles.hard.length; i++){
		var a = $("<a>");
		a.addClass("puzzleoption");
		a.attr("id", "hard");
		a.attr("index", i);
		a.text("hard "+i);
		div.append(a);
	}
	div.addClass("dropdown-content");
	div.attr("id", "myDropdown");
	$(".ultimate_wrapper").append(div);
	console.log("ran load puzzles");
}
