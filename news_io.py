import hashlib
import json
import logging
from pathlib import Path
from tempfile import NamedTemporaryFile

PUBLIC = Path(__file__).resolve().parent / "public"


def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = NamedTemporaryFile(dir=path.parent, delete=False)
    try:
        with tmp:
            tmp.write(data)
        Path(tmp.name).replace(path)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def publish(name, articles):
    if not articles:
        raise ValueError("Пустая лента")
    atomic_write(PUBLIC / name, json.dumps(articles, ensure_ascii=False, indent=4).encode())


def download(session, url, prefix):
    if not url:
        return ""
    try:
        response = session.get(url, timeout=15)
        response.raise_for_status()
        data = response.content
        if data.startswith(b"\xff\xd8\xff"):
            ext = "jpg"
        elif data.startswith(b"\x89PNG\r\n\x1a\n"):
            ext = "png"
        elif data.startswith((b"GIF87a", b"GIF89a")):
            ext = "gif"
        elif data.startswith(b"RIFF") and data[8:12] == b"WEBP":
            ext = "webp"
        else:
            raise ValueError("Неизвестный формат изображения")
        name = f"{prefix}_{hashlib.sha256(data).hexdigest()[:24]}.{ext}"
        path = PUBLIC / "news_images" / name
        if not path.exists():
            atomic_write(path, data)
        return f"/news_images/{name}"
    except (OSError, ValueError) as error:
        logging.warning("Ошибка загрузки изображения: %s", error)
        return ""
