var clingo = (function(jQuery, analytics){

    var cache = {
        recent_keys: [],
        items: {},
        max_items: 100
    };

    //Google cloud function that runs clingo functions on remote server
    function solve(program, args, tag) {

        console.assert(tag !== undefined);

        var key = JSON.stringify({tag: tag, program: program, args: args});

        if(!(key in cache.items)) {

            analytics.send({hitType: 'event', eventCategory: 'Cache', eventAction: 'miss', eventLabel: tag});
            var endpoint = "https://us-central1-proofdoku-game.cloudfunctions.net/clingo";
            var url = endpoint + "?tag=" + tag + "&args=" + encodeURIComponent(args);
            var fill_start = performance.now();
            cache.items[key] = jQuery.ajax({
                type: 'POST',
                url: url,
                data: program,
                processData: false,
                contentType: 'text/gringo',
                dataType: 'text'
            }).done(function() {
                var fill_end = performance.now();
                var duration = fill_end - fill_start;
                analytics.send({hitType: 'event', eventCategory: 'Cache', eventAction: 'fill', eventLabel: tag, eventValue: duration});
            });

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

    return {solve: solve}

}(jQuery, analytics));
