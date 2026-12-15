"""Copertura dell'archivio cronaca: giorni di calendario, estremi inclusi."""

import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "etl"))
import aggiorna_news_infortuni as etl  # noqa: E402


class TestCopertura(unittest.TestCase):
    def test_giorni_di_calendario(self):
        # 15/09/2026 12:00 -> 14/12/2026 07:05: 91 giorni, non 90.
        date_arch = [
            datetime(2026, 9, 15, 12, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 14, 7, 5, tzinfo=timezone.utc),
        ]
        self.assertEqual(etl.giorni_copertura(date_arch), 91)

    def test_vuoto(self):
        self.assertEqual(etl.giorni_copertura([]), 0)

    def test_stesso_giorno(self):
        date_arch = [
            datetime(2026, 12, 14, 0, 30, tzinfo=timezone.utc),
            datetime(2026, 12, 14, 23, 30, tzinfo=timezone.utc),
        ]
        self.assertEqual(etl.giorni_copertura(date_arch), 1)


if __name__ == "__main__":
    unittest.main()
