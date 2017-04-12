
var output = '';
var error = '';
var Module = {
  print: function (text) { output += text + "\n"; },
  printErr: function (text) { error += text + "\n"; },
};

importScripts('clingo.js');

onmessage = function (e) {
  var program = e.data.program;
  var options = e.data.options;
  var retval = Module.ccall('run', 'number', ['string', 'string'], [program, options]);
  postMessage({'retval': retval, 'output': output, 'error': error});
  output = '';
  error = '';
};