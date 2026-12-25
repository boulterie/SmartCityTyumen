import requests
import xml.etree.ElementTree as ET
from news_io import download, publish
import logging
import sys
import time
from bs4 import BeautifulSoup

logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s')

def download_it_image(session, url, news_id):
    return download(session, url, "it")

def get_full_text_from_url(session, url):
    """Попытка достать полный текст со страницы статьи"""
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'}
    try:
        time.sleep(1)
        res = session.get(url, headers=headers, timeout=10)
        if res.status_code != 200: return None
        
        soup = BeautifulSoup(res.content, 'html.parser')
        # Ищем по всем возможным тегам контента Хабра
        article = soup.find('div', {'class': ['article-formatted-body', 'tm-article-body', 'post-content-body']})
        if not article:
            article = soup.find('div', id='post-content-body')
            
        return article.get_text(separator='\n', strip=True) if article else None
    except:
        return None

def parse_habr():
    rss_url = "https://habr.com/ru/rss/articles/"
    session = requests.Session()
 

    logging.info("--- ЗАПУСК ОБНОВЛЕННОГО IT-ПАРСЕРА ---")
    try:
        res = session.get(rss_url, timeout=20)
        res.raise_for_status()
        root = ET.fromstring(res.content)
        items = root.findall('.//item')
        
        results = []
        for i, item in enumerate(items[:36], 1):
            title = (item.findtext('title') or '').strip()
            link = (item.findtext('link') or '').strip()
            if not title or not link.startswith(('https://', 'http://')):
                continue
            pub_date = item.find('pubDate').text if item.find('pubDate') is not None else ""
            
            # --- РАБОТАЕМ С ОПИСАНИЕМ ИЗ RSS ---
            description_html = item.findtext('description') or ''
            rss_soup = BeautifulSoup(description_html, 'html.parser')
            
            # 1. Ищем картинку прямо в описании
            img_tag = rss_soup.find('img')
            rss_img_url = img_tag.get('src', '') if img_tag else ""
            
            # 2. Ищем текст превью в описании
            rss_text = rss_soup.get_text(' ', strip=True).replace('Читать далее', '')

            logging.info(f"Парсим IT [{i}]: {title[:50]}...")
            
            # 3. Пытаемся зайти на сайт за полным текстом
            full_text = get_full_text_from_url(session, link)
            
            # Если полный текст не нашли, берем текст из RSS
            final_text = full_text if full_text else rss_text
            
            # 4. Скачиваем картинку
            local_img = download_it_image(session, rss_img_url, i)

            results.append({
                "id": i + 100,
                "title": title,
                "link": link,
                "date": pub_date,
                "description": rss_text[:200] + "...",
                "full_text": final_text,
                "imageUrl": local_img,
                "tag": "Технологии"
            })
            
        return results
    except Exception as e:
        logging.error(f"Критическая ошибка: {e}")
        return []

if __name__ == "__main__":
    it_data = parse_habr()
    if not it_data:
        sys.exit(1)
    publish("it_news_data.json", it_data)
