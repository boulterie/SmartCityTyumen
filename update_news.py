from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import logging
import runpy
import sys
import time
from news_io import PUBLIC, publish, atomic_write

# Optional local installation: python -m pip install -r requirements.txt -t .news-deps
dependencies = PUBLIC.parent / '.news-deps'
if dependencies.is_dir():
    sys.path.insert(0, str(dependencies))

FEEDS = [
    ('tl_parser.pyw', 'parse_tl_full', 'news_data.json'),
    ('it_parser.pyw', 'parse_habr', 'it_news_data.json'),
]


def refresh(feed):
    script, function, filename = feed
    try:
        rows = runpy.run_path(str(PUBLIC.parent / script))[function]()
        publish(filename, rows)
        preview = PUBLIC.parent / 'dist'
        if '--preview' in sys.argv and preview.is_dir():
            for row in rows:
                if row['imageUrl']:
                    path = row['imageUrl'].lstrip('/')
                    if not (preview / path).exists():
                        atomic_write(preview / path, (PUBLIC / path).read_bytes())
            atomic_write(preview / filename, (PUBLIC / filename).read_bytes())
        print(f'{filename}: {len(rows)}', flush=True)
        return True
    except Exception:
        logging.exception('Ошибка обновления %s', filename)
        return False


if __name__ == '__main__':
    while True:
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(refresh, FEEDS))
        if '--watch' not in sys.argv:
            sys.exit(0 if all(results) else 1)
        time.sleep(1800)
