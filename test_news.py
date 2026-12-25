import runpy
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch, Mock
import news_io


class NewsTests(unittest.TestCase):
    def test_bad_item_does_not_break_feed(self):
        for file, function in [('it_parser.pyw', 'parse_habr'), ('tl_parser.pyw', 'parse_tl_full')]:
            parse = runpy.run_path(file)[function]
            with patch('requests.Session') as session:
                rss = b'<rss><item/><item><title>A</title><link>https://example.org/a</link><description>Summary</description></item></rss>'
                session.return_value.get.side_effect = [Mock(content=rss), Mock(status_code=503)]
                rows = parse()
                self.assertEqual([r['title'] for r in rows], ['A'])
                self.assertEqual(rows[0]['full_text'], 'Summary')

    def test_preserve_previous_files(self):
        with TemporaryDirectory() as folder, patch.object(news_io, 'PUBLIC', Path(folder)):
            news_io.publish('feed.json', [1])
            with self.assertRaises(ValueError):
                news_io.publish('feed.json', [])
            self.assertEqual((Path(folder) / 'feed.json').read_text().strip(), '[\n    1\n]')
            session = Mock()
            session.get.return_value.content = b'<html>Error</html>'
            self.assertEqual(news_io.download(session, 'https://example.org', 'it'), '')
            self.assertFalse((Path(folder) / 'news_images').exists())
