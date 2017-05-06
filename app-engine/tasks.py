import logging
import os
import webapp2

import cloudstorage
from google.appengine.api import app_identity

from scraper import nyt_scrape, usa_scrape

SCRAPER_MAPPING = {
    'usa': usa_scrape,
    'nyt': nyt_scrape,
}

class PuzzleScrape(webapp2.RequestHandler):

    def get(self, site):

        assert site in SCRAPER_MAPPING

        bucket_name = app_identity.get_default_gcs_bucket_name()

        path = '/' + bucket_name + '/' + site + '.json'

        self.response.headers['Content-type'] = 'text/plain'
        self.response.write('Writing to ' + path + '...\n\n')

        try:

            gcs_file = cloudstorage.open(
                path,
                'w',
                content_type='application/json',
            )

            contents = SCRAPER_MAPPING[site]()
            self.response.write(contents)

            gcs_file.write(contents)
            gcs_file.close()
            
        except Exception, e:
            logging.exception(e)
            self.response.write('\n\nException! (see log)\n')

        self.response.write('\n\nDone.\n')

app = webapp2.WSGIApplication([('/tasks/scrape/(\w+)', PuzzleScrape)])
