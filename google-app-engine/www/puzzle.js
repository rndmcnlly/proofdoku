var puzzles = {
	"easy": [[1,0,0,3,2,9,6,0,0, 0,8,9,1,6,0,0,7,0, 6,0,2,0,0,0,4,0,9, 0,7,8,0,1,6,0,0,0, 4,0,0,7,0,0,1,6,0, 3,0,0,0,0,0,0,5,8, 9,0,3,0,0,1,8,0,6, 0,2,1,0,9,0,0,4,0, 0,0,4,2,8,3,0,0,0]],
	"medium": [[0,0,0,6,3,0,0,8,0, 1,8,0,0,0,0,2,0,0, 0,0,0,0,0,0,9,7,0, 7,1,0,0,0,0,8,4,0, 0,0,5,0,0,3,0,0,0, 0,0,0,0,0,0,0,2,5, 0,4,1,5,0,0,0,0,0, 2,9,0,0,4,0,0,1,0, 0,0,0,0,8,0,0,0,0]],
	"hard": [[0,6,0,0,0,0,0,3,2, 8,0,9,0,0,0,0,7,5, 0,0,0,6,0,0,8,0,0, 0,3,0,2,0,0,0,0,0, 4,0,6,0,1,0,0,0,0, 0,1,0,4,0,7,0,0,0, 2,0,3,0,7,0,0,5,8, 0,0,0,3,0,0,0,0,0, 7,0,0,0,0,0,0,9,0]]
}

function loadPuzzles(){
	for(var i=0; i<puzzles.easy.length; i++){
		var a = $("<li>");
		a.addClass("puzzle_selector");
		a.attr("id", "easy");
		a.attr("index", i);
		a.text("easy "+(i+1));
		$(".puzzle_list").append(a);
	}

	for(var i=0; i<puzzles.medium.length; i++){
		var a = $("<li>");
		a.addClass("puzzle_selector");
		a.attr("id", "medium");
		a.attr("index", i);
		a.text("medium "+(i+1));
		$(".puzzle_list").append(a);
	}

	for(var i=0; i<puzzles.hard.length; i++){
		var a = $("<li>");
		a.addClass("puzzle_selector");
		a.attr("id", "hard");
		a.attr("index", i);
		a.text("hard "+(i+1));
		$(".puzzle_list").append(a);
	}
	$(".puzzle_list").hide();
}
