

def scrape():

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

if __name__ == '__main__':
    print scrape()
