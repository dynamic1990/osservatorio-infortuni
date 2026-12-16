"""Test della riparazione delle stringhe doppiamente codificate.

Il caso reale: otto file public/data/*.json contenevano 465 stringhe con UTF-8
letto come Latin-1. Qui si verificano le tre forme trovate nel corpus e la
proprietà che conta: su un testo già corretto la funzione non tocca niente.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "etl"))

from ripara_encoding_informo import ripara_testo  # noqa: E402


class RiparaEncodingTest(unittest.TestCase):
    def test_puntini_di_sospensione(self):
        self.assertEqual(ripara_testo("Altro (var. energia) \u00e2\u20ac\u00a6"), "Altro (var. energia) \u2026")

    def test_accento_minuscolo_con_spazio(self):
        self.assertEqual(
            ripara_testo("delle attivit\u00c3 industriali"),
            "delle attivit\u00e0 industriali",
        )

    def test_accento_maiuscolo_dedotto_dal_contesto(self):
        self.assertEqual(
            ripara_testo("A VELOCIT\u00c3 SOSTENUTA"),
            "A VELOCIT\u00c0 SOSTENUTA",
        )

    def test_accento_con_byte_di_continuazione(self):
        self.assertEqual(
            ripara_testo("elettriche si \u00c3\u00a8 appreso"),
            "elettriche si \u00e8 appreso",
        )

    def test_testo_corretto_non_cambia(self):
        for testo in (
            "attivit\u00e0 dell'Infortunato",
            "Altro (var. energia) \u2026",
            "Caduta dall'alto, vittima deceduta",
            "",
        ):
            self.assertEqual(ripara_testo(testo), testo)

    def test_idempotente(self):
        rotto = "attivit\u00c3 industriali \u00e2\u20ac\u00a6"
        una = ripara_testo(rotto)
        self.assertEqual(ripara_testo(una), una)


if __name__ == "__main__":
    unittest.main()
