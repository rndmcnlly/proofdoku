var puzzles = {
	"tutorial": [
		[1,4,0, 3,2,9, 6,8,5,
		0,8,9, 1,6,4, 2,7,3,
		6,3,2, 8,5,7, 4,1,9,
		2,7,8, 5,1,6, 9,3,4,
		4,9,5, 7,0,8, 1,6,2,
		3,1,6, 9,4,2, 7,5,8,
		9,5,3, 4,7,1, 8,2,6,
		8,2,1, 6,9,5, 3,4,7,
		7,6,4, 2,8,3, 5,9,1]
	], 
	"easy": [
		[1,0,0,3,2,9,6,0,0, 0,8,9,1,6,0,0,7,0, 6,0,2,0,0,0,4,0,9, 0,7,8,0,1,6,0,0,0, 4,0,0,7,0,0,1,6,0, 3,0,0,0,0,0,0,5,8, 9,0,3,0,0,1,8,0,6, 0,2,1,0,9,0,0,4,0, 0,0,4,2,8,3,0,0,0],
	],
	"medium": [
		[0,0,0,6,3,0,0,8,0, 1,8,0,0,0,0,2,0,0, 0,0,0,0,0,0,9,7,0, 7,1,0,0,0,0,8,4,0, 0,0,5,0,0,3,0,0,0, 0,0,0,0,0,0,0,2,5, 0,4,1,5,0,0,0,0,0, 2,9,0,0,4,0,0,1,0, 0,0,0,0,8,0,0,0,0]
	],
	"hard": [
		[0,6,0,0,0,0,0,3,2, 8,0,9,0,0,0,0,7,5, 0,0,0,6,0,0,8,0,0, 0,3,0,2,0,0,0,0,0, 4,0,6,0,1,0,0,0,0, 0,1,0,4,0,7,0,0,0, 2,0,3,0,7,0,0,5,8, 0,0,0,3,0,0,0,0,0, 7,0,0,0,0,0,0,9,0],
	]
}

function loadPuzzles(){

	$.getJSON("https://storage.googleapis.com/proofdoku-game.appspot.com/nyt.json", function(data) {
		var nytEasy = data.easy.puzzle_data.puzzle;
		var nytMedium = data.medium.puzzle_data.puzzle;
		var nytHard = data.hard.puzzle_data.puzzle;

		var e = $("<li>");
		b = $("<button>");
		b.addClass("puzzle_selector");
		b.text("nyt easy");
		b.data("puzzle", nytEasy);
		e.append(b);
		$(".puzzle_list").append(e);

		var m = $("<li>");
		b = $("<button>");
		b.addClass("puzzle_selector");
		b.text("nyt medium");
		b.data("puzzle", nytMedium);
		m.append(b);
		$(".puzzle_list").append(m);

		var h = $("<li>");
		b = $("<button>");
		b.addClass("puzzle_selector");
		b.text("nyt hard");
		b.data("puzzle", nytHard);
		h.append(b);
		$(".puzzle_list").append(h);
	}).fail();

	$.getJSON("https://storage.googleapis.com/proofdoku-game.appspot.com/usa.json",function(data){
		var usa_puzzle = data.board;

		var u = $("<li>");
		b = $("<button>");
		b.addClass("puzzle_selector");
		b.text("USA Today");
		b.data("puzzle", usa_puzzle);
		u.append(b);
		$(".puzzle_list").append(u);
	}).fail();

	for(var puzzle_catagory in puzzles){
		for(var i = 1; i <= puzzles[puzzle_catagory].length; i++){
			var a = $("<li>");
			var b = $("<button>");
			b.addClass("puzzle_selector");
			b.text(puzzle_catagory+" "+(i));
			b.data("puzzle", puzzles[puzzle_catagory][i-1]);
			a.append(b);
			$(".puzzle_list").append(a);
		}
	}
	
	loadIntoTable(puzzles["easy"][0]);

	$(".puzzle_list").hide();
}

function loadIntoTable(puzzle){
	return new Promise(function(resolve){
		$(".cell").each((i,cell) => {
			$(cell).text("");
			$(cell).removeClass("known");
			if(puzzle[i]>0){
			    $(cell).text(puzzle[i]);
			    $(cell).addClass("known");
			}
		});
		resolve();
	});
}
//This is an almost completed puzzle array for testing:
//[1, 4, 0, 3, 2, 9, 6, 8, 0, 0, 8, 9, 1, 6, 4, 2, 7, 3, 6, 3, 2, 8, 5, 7, 4, 1, 9, 2, 7, 8, 5, 1, 6, 9, 3, 4, 4, 9, 5, 7, 3, 8, 1, 6, 2, 3, 1, 6, 9, 4, 2, 7, 5, 8, 9, 5, 3, 4, 7, 1, 8, 2, 6, 8, 2, 1, 6, 9, 5, 3, 4, 7, 7, 6, 4, 2, 8, 3, 5, 9, 1]