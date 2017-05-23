import logging
import os
import webapp2
import json
import urllib

from google.appengine.api import urlfetch
from google.appengine.api import memcache

class Clingo(webapp2.RequestHandler):

    gcf_endpoint = "https://us-central1-proofdoku-game.cloudfunctions.net/clingo"

    def options(self):
        self.response.headers.add_header('Access-Control-Allow-Origin',  '*')
        self.response.headers.add_header('Access-Control-Allow-Headers', 'Content-Type')
        self.response.headers.add_header('Access-Control-Allow-Methods', 'OPTIONS, POST')

    def post(self):

        self.response.headers.add_header('Access-Control-Allow-Origin',  '*')

        tag = self.request.params.get('tag',None)
        args = self.request.params['args']
        program = self.request.body
        key = json.dumps(dict(args=args,program=program))

        cache_result = memcache.get(key)

        if cache_result is None:

            url = self.gcf_endpoint + "?" + urllib.urlencode(dict(args=args,tag=tag))
            headers = {'Content-Type': 'text/gringo'}
            fetch_result = urlfetch.fetch(
                    url=url,
                    payload=program,
                    headers=headers,
                    method=urlfetch.POST,
                    deadline=60).content
            memcache.set(key, fetch_result)
            self.response.write(fetch_result)

        else:

            self.response.write(cache_result)

app = webapp2.WSGIApplication([('/clingo', Clingo)])
