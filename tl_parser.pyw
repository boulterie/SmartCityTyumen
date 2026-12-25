import requests
import xml.etree.ElementTree as ET
from news_io import download, publish
import logging
import sys
import time
from bs4 import BeautifulSoup

# Настройка логов
logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s')

def download_image(session, url, news_id):
    """Скачивает картинку и возвращает путь к локальному файлу"""
    return download(session, url, "news")

def get_article_details(session, url, news_id):
    """Извлекает текст и скачивает картинку"""
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    
    try:
        time.sleep(1)
        response = session.get(url, headers=headers, timeout=15)
        if response.status_code != 200:
            return "", ""

        soup = BeautifulSoup(response.content, 'html.parser')

        # --- ПОИСК ТЕКСТА ---
        # Пробуем разные варианты контейнеров, которые бывают на t-l.ru
        content = None
        for selector in ['div.text', 'div.article-text', 'div.news-text', 'article']:
            content = soup.select_one(selector)
            if content: break
        
        if content:
            # Чистим текст от скриптов и рекламы внутри
            for s in content(['script', 'style', 'aside']): s.decompose()
            full_text = content.get_text(separator='\n', strip=True)
        else:
            # Запасной вариант: берем все P из основного блока
            paragraphs = soup.find_all('p')
            full_text = "\n".join([p.get_text() for p in paragraphs if len(p.get_text()) > 50])

        if not full_text.strip():
            full_text = ""

        # --- ПОИСК И СКАЧИВАНИЕ КАРТИНКИ ---
        image_url = ""
        og_image = soup.find("meta", property="og:image")
        if og_image:
            image_url = og_image["content"]
        
        if not image_url:
            img_tag = content.find('img') if content else None
            if img_tag: image_url = img_tag.get('src', '')

        if image_url and not image_url.startswith('http'):
            image_url = "https://t-l.ru" + image_url

        # Скачиваем картинку себе
        local_image_path = download_image(session, image_url, news_id)

        return full_text, local_image_path

    except Exception as e:
        logging.error(f"Ошибка парсинга {url}: {e}")
        return "", ""

def parse_tl_full():
    rss_url = "https://t-l.ru/rss.xml"
    session = requests.Session()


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
            date = (item.findtext('pubDate') or '').strip()

            logging.info(f"Парсим [{i}]: {title[:50]}...")
            text, local_img = get_article_details(session, link, i)

            if not text:
                text = BeautifulSoup(item.findtext('description') or '', 'html.parser').get_text(' ', strip=True)
            enclosure = item.find('enclosure')
            if not local_img and enclosure is not None:
                local_img = download_image(session, enclosure.get('url'), i)
            if not text:
                text = title
            results.append({
                "id": i,
                "title": title,
                "link": link,
                "date": date,
                "description": text[:200] + "...",
                "full_text": text,
                "imageUrl": local_img, # Теперь здесь путь типа /news_images/news_1.jpg
                "tag": "Город"
            })
            
        return results
    except Exception as e:
        logging.error(f"Ошибка RSS: {e}")
        return []

if __name__ == "__main__":
    data = parse_tl_full()
    if not data:
        sys.exit(1)
    publish("news_data.json", data)

