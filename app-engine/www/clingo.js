var clingo = (function(analytics){
    "use strict";

    var endpoint = "https://us-central1-proofdoku-game.cloudfunctions.net/clingo";

    var cache = {
        recent_keys: [],
        items: {},
        max_items: 100
    };

    function solve_uncached_xhr(program, args, tag) {
        return new Promise(resolve => {
           var url = endpoint + "?tag=" + tag + "&args=" + encodeURIComponent(args);
           var xhr = new XMLHttpRequest();
           xhr.open("POST", url);
           xhr.setRequestHeader("Content-Type", "text/gringo");
           xhr.send(program);
           xhr.addEventListener("load", e => resolve(e.target.responseText));
        });
    }

    function solve_unchached_spawn(program, args, tag) {
        var os = require('os');
        if (os.platform() == 'darwin') {
            var binary = "clingo-binaries/clingo-osx64";
        } else if(os.platform() == 'win32') {
            var binary = "clingo-binaries/clingo-win64";
        } else {
            console.log("unhandled platform: " + os.platform());
        }
        return new Promise(resolve => {
            var child_process = require('child_process');
            var proc = child_process.spawn(binary + " " + args, [], {shell: true, stdio: ['pipe', 'pipe', 'ignore']})
            proc.stdin.write(program);
            proc.stdin.end();
            var buffer = "";
            proc.stdout.on('data', data => {buffer += data;});
            proc.stdout.on('close', () => resolve(buffer)); 
        });
    }

    var solve_uncached = (typeof require === "function") ? solve_unchached_spawn : solve_uncached_xhr;

    function solve_cached(program, args, tag) {

        var key = JSON.stringify({tag: tag, program: program, args: args});

        if(!(key in cache.items)) {

            analytics.send({hitType: 'event', eventCategory: 'Cache', eventAction: 'miss', eventLabel: tag});
            var fill_start = performance.now();
            var result = solve_uncached(program, args, tag);

            result.then(() => {
                var fill_end = performance.now();
                var duration = fill_end - fill_start;
                analytics.send({hitType: 'event', eventCategory: 'Cache', eventAction: 'fill', eventLabel: tag, eventValue: duration});
            });

            cache.items[key] = result;

            cache.recent_keys.unshift(key); // put this key at the front of the list

            if (cache.recent_keys.length > cache.max_items) {
                var victim_key = cache.recent_keys.pop(); // least recently used at end of list
                var victim_tag = JSON.parse(victim_key).tag
                analytics.send({hitType: 'event', eventCategory: 'Cache', eventAction: 'evict', eventLabel: victim_tag});
                delete cache.items[victim_key];
            }

        } else {

            analytics.send({hitType: 'event', eventCategory: 'Cache', eventAction: 'hit', eventLabel: tag});
            // move this item to the front of the LRU list
            var index = cache.recent_keys.indexOf(key)
            cache.recent_keys.splice(index, 1);
            cache.recent_keys.unshift(key);

        }

        return cache.items[key];
    }

    return {solve: solve_cached};

}(analytics));
