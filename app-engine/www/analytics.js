var analytics = new function() {

	this.backend = function(obj) {
		console.log('analytics', obj);
	}

	this.send = function(obj){
		this.backend(obj);
	}

	this.set_backend = function(backend) {
		this.backend = backend;
	}
}