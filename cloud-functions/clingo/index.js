var child_process = require('child_process');

// Hardened 2026-12-10. This function used to paste request.query.args into a
// shell command and run any program body, including embedded Lua via #script:
// unauthenticated remote code execution. Now clingo runs without a shell, only
// with the flags the game sends (app-engine/www/core.js), and without
// #script or #include directives, which the game never uses.
var ALLOWED_ARGS = [
  '--outf=2', '--stats=2', '--quiet=1', '--trans-ext=all',
  '--opt-mode=optN', '--enum-mode=brave', '--project', '0',
];
var FORBIDDEN_PROGRAM = /#\s*(script|include)/i;

exports.clingo = function(request, response) {

  response.set('Access-Control-Allow-Origin', '*');
  response.set('Access-Control-Allow-Headers', 'Content-Type');
  response.set('Access-Control-Max-Age', '3600');

  if (request.method === 'OPTIONS') {
    response.status(204).send('');
    return;
  }

  console.log(request.query.tag);

  var args = String(request.query.args || '').split(/\s+/).filter(Boolean);
  var program = request.rawBody ? request.rawBody.toString() : '';

  if (!args.every(a => ALLOWED_ARGS.indexOf(a) !== -1)) {
    response.status(400).send('Unsupported clingo argument\n');
    return;
  }
  if (FORBIDDEN_PROGRAM.test(program)) {
    response.status(400).send('#script and #include are not supported\n');
    return;
  }

  var clingo = child_process.spawn('./clingo', args, {stdio: ['pipe', 'pipe', 'ignore']});
  clingo.on('error', () => response.status(500).end());
  clingo.stdin.on('error', () => {});
  clingo.stdin.end(program);
  clingo.stdout.pipe(response);
};
