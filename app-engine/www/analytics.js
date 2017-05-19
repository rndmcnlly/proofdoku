var analytics = (function() {
    "use strict";

    var backend = function (obj) { /*console.log('analytics', obj);*/ }

    function send(obj) {
        backend(obj);
    }

    function set_backend(b) {
        backend = b;
    }
    
    return {
        send: send,
        set_backend: set_backend
    };

}());
