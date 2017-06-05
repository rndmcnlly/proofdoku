var NwBuilder = require('nw-builder');
var nw = new NwBuilder({
    files: [
        '../app-engine/www/*',
        'clingo-binaries/*'
    ],
    //platforms: ['osx64', 'win64'],
    platforms: ['win64'],
});

nw.on('log',  console.log);

nw.build();