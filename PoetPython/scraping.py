from bs4 import BeautifulSoup
import requests

url_root = 'https://www.arcanum.com'

html_text = requests. \
    get('https://www.arcanum.com/hu/online-kiadvanyok/Verstar-verstar-otven-kolto-osszes-verse-2/').text

soup = BeautifulSoup(html_text, 'lxml')
poets = soup.find('div', class_='list-group mb-3')
poet_name_links = poets.find_all('a')

poet_names_with_links = {}
for name_link in poet_name_links:
    poet_names_with_links[name_link.text] = url_root + name_link['href']

for key, value in poet_names_with_links.items():
    print(key, value)

