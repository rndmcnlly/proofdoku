var puzzles = {
	"easy": [
		[1,0,0,3,2,9,6,0,0, 0,8,9,1,6,0,0,7,0, 6,0,2,0,0,0,4,0,9, 0,7,8,0,1,6,0,0,0, 4,0,0,7,0,0,1,6,0, 3,0,0,0,0,0,0,5,8, 9,0,3,0,0,1,8,0,6, 0,2,1,0,9,0,0,4,0, 0,0,4,2,8,3,0,0,0],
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
	"medium": [
		[0,0,0,6,3,0,0,8,0, 1,8,0,0,0,0,2,0,0, 0,0,0,0,0,0,9,7,0, 7,1,0,0,0,0,8,4,0, 0,0,5,0,0,3,0,0,0, 0,0,0,0,0,0,0,2,5, 0,4,1,5,0,0,0,0,0, 2,9,0,0,4,0,0,1,0, 0,0,0,0,8,0,0,0,0]
		],
	"hard": [
		[0,6,0,0,0,0,0,3,2, 8,0,9,0,0,0,0,7,5, 0,0,0,6,0,0,8,0,0, 0,3,0,2,0,0,0,0,0, 4,0,6,0,1,0,0,0,0, 0,1,0,4,0,7,0,0,0, 2,0,3,0,7,0,0,5,8, 0,0,0,3,0,0,0,0,0, 7,0,0,0,0,0,0,9,0],
		]
}

function loadPuzzles(){

	for(var puzzle_catagory in puzzles){
		for(var i = 1; i <= puzzles[puzzle_catagory].length; i++){
			var a = $("<li>");
			a.addClass("puzzle_selector");
			a.addClass("outline_pop");
			a.attr("category", puzzle_catagory);
			a.attr("index", i);
			a.text(puzzle_catagory+" "+(i));
			a.data("puzzle", puzzles[puzzle_catagory][i-1]);
			$(".puzzle_list").append(a);
		}
	}

	$.getJSON("https://storage.googleapis.com/proofdoku-game.appspot.com/nyt.json", function(data) {
		var nytEasy = data.easy.puzzle_data.puzzle;
		var nytMedium = data.medium.puzzle_data.puzzle;
		var nytHard = data.hard.puzzle_data.puzzle;

		var e = $("<li>");
		e.addClass("puzzle_selector");
		e.addClass("outline_pop");
		e.text("nyt easy");
		e.data("puzzle", nytEasy);
		$(".puzzle_list").append(e);

		var m = $("<li>");
		m.addClass("puzzle_selector");
		m.addClass("outline_pop");
		m.text("nyt medium");
		m.data("puzzle", nytMedium);
		$(".puzzle_list").append(m);

		var h = $("<li>");
		h.addClass("puzzle_selector");
		h.addClass("outline_pop");
		h.text("nyt hard");
		h.data("puzzle", nytHard);
		$(".puzzle_list").append(h);
	});

	$.getJSON("https://storage.googleapis.com/proofdoku-game.appspot.com/usa.json", function(data){
		var usa_puzzle = data.board;

		var u = $("<li>");
		u.addClass("puzzle_selector");
		u.addClass("outline_pop");
		u.text("USA Today");
		u.data("puzzle", usa_puzzle);
		$(".puzzle_list").append(u);
	})

	$(".puzzle_list").hide();
}


//This is an almost completed puzzle array for testing:
//[1, 4, 0, 3, 2, 9, 6, 8, 0, 0, 8, 9, 1, 6, 4, 2, 7, 3, 6, 3, 2, 8, 5, 7, 4, 1, 9, 2, 7, 8, 5, 1, 6, 9, 3, 4, 4, 9, 5, 7, 3, 8, 1, 6, 2, 3, 1, 6, 9, 4, 2, 7, 5, 8, 9, 5, 3, 4, 7, 1, 8, 2, 6, 8, 2, 1, 6, 9, 5, 3, 4, 7, 7, 6, 4, 2, 8, 3, 5, 9, 1]