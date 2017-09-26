import logging
import os
import webapp2

import cloudstorage
from google.appengine.api import app_identity

def nyt_scrape():

    import urllib2
    import cookielib
    import base64
    import json
    import pprint
    import re

    endpoint = "https://www.nytimes.com/crosswords/game/sudoku/easy"

    urllib2.install_opener(
        urllib2.build_opener(
            urllib2.HTTPCookieProcessor(
                cookielib.CookieJar())))

    url = urllib2.urlopen(endpoint)
    page = url.read()
    url.close()

    b64literal = re.search(r"window\.preload = \"([a-zA-Z0-9]+={0,2})\";", page).group(1)
    text = base64.b64decode(b64literal)
    return text

def usa_scrape():

    import time
    import json
    import urllib2

    endpoint = "https://www.usatoday.com/services/games/sudoku/{}/?callback=gamedata".format(time.strftime("%y/%m/%d"))

    url = urllib2.urlopen(endpoint)
    text = url.read()
    url.close()

    assert text.startswith("gamedata(")
    data = json.loads(text.lstrip("gamedata(").rstrip(")"))


    layout = data['Layout']
    lines = [t[1] for t in sorted(layout.items())]
    board = map(int,''.join(lines).replace('-','0'))

    date = data['Date']
    difficulty = int(data['Difficulty'])

    return json.dumps(dict(board=board,date=date,difficulty=difficulty))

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

            contents = SCRAPER_MAPPING[site]()
            self.response.write(contents)

            gcs_file = cloudstorage.open(path,'w', content_type='application/json')
            gcs_file.write(contents)
            gcs_file.close()
            
        except Exception, e:
            logging.exception(e)
            self.response.write('\n\nException! (see log)\n')

        self.response.write('\n\nDone.\n')

app = webapp2.WSGIApplication([('/tasks/scrape/(\w+)', PuzzleScrape)])
