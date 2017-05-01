import logging
import os
import webapp2

import cloudstorage
from google.appengine.api import app_identity
from scraper import scrape

class NytPuzzleScrape(webapp2.RequestHandler):
    def get(self):

        bucket_name = app_identity.get_default_gcs_bucket_name()

        filename = '/' + bucket_name + '/nyt-daily.json'

        self.response.headers['Content-type'] = 'text/plain'
        self.response.write('Writing to ' + filename + '...\n\n')

        try:

            gcs_file = cloudstorage.open(
                filename,
                'w',
                content_type='application/json',
            )

            contents = scrape()
            self.response.write(contents)

            gcs_file.write(contents)
            gcs_file.close()
            
        except Exception, e:
            logging.exception(e)
            self.response.write('\n\nException! (see log)\n')

        self.response.write('\n\nDone.\n')

app = webapp2.WSGIApplication([('/tasks/nyt_puzzle_scrape', NytPuzzleScrape)])
