var child_process = require('child_process');

exports.clingo = function(request, response) {

  response.header('Access-Control-Allow-Origin', '*');
  response.header('Access-Control-Allow-Headers', 'Content-Type');
  response.header('Access-Control-Max-Age', '3600');

    console.log(request.query.tag);

	var command = "./clingo " + request.query.args;
	var clingo = child_process.spawn( command, [], {stdio: ['pipe', 'pipe', 'ignore'], shell: true});

    clingo.stdin.write(request.rawBody);
    clingo.stdin.end();
	clingo.stdout.pipe(response);
}
