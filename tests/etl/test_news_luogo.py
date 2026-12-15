"""Test sul riconoscimento del luogo nel titolo (cronaca infortuni).

Bug trovato il 14 dicembre 2026: `estrai_luogo` cercava i toponimi come
sottostringa semplice. "Roma" sta dentro "retromarcia", quindi
"Camion fa retromarcia, operaio investito a Cene" veniva assegnato a
Roma/Lazio. La stessa regola perdeva "nel Bresciano" e "il Veneziano" quando
il confine di parola escludeva l'aggettivo.

Qui si fissa il comportamento: parola intera, aggettivi geografici elencati,
comune noto con l'iniziale maiuscola quando il nome è una parola comune.
"""

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "etl"))

import aggiorna_news_infortuni as etl  # noqa: E402


class LuogoNelTitolo(unittest.TestCase):
    def test_retromarcia_non_e_roma(self):
        prov, reg = etl.estrai_luogo("Camion fa retromarcia, operaio investito a Cene: è grave")
        self.assertNotEqual(prov, "Roma")
        self.assertNotEqual(reg, "Lazio")

    def test_cene_e_bergamo(self):
        prov, reg = etl.estrai_luogo("Cene, operaio di 23 anni investito dal mezzo della raccolta rifiuti")
        self.assertEqual((prov, reg), ("Bergamo", "Lombardia"))

    def test_cene_minuscolo_non_e_comune(self):
        prov, reg = etl.estrai_luogo("Torna la cene aziendale di fine anno")
        self.assertIsNone(prov)

    def test_roma_come_parola(self):
        prov, reg = etl.estrai_luogo("Morto operaio a Roma in cantiere")
        self.assertEqual((prov, reg), ("Roma", "Lazio"))

    def test_fiano_romano_non_e_roma(self):
        prov, reg = etl.estrai_luogo("Crolla un palazzo a Fiano Romano")
        self.assertEqual((prov, reg), ("Roma", "Lazio"))

    def test_aggettivi_geografici(self):
        self.assertEqual(etl.estrai_luogo("Infortuni sul lavoro, nel Bresciano 26 morti in dieci mesi"), ("Brescia", "Lombardia"))
        self.assertEqual(etl.estrai_luogo("Due morti sul lavoro in Veneto: camionista schiacciato dal Tir nel Veneziano"), ("Venezia", "Veneto"))
        self.assertEqual(etl.estrai_luogo("Investito nel cantiere, muore operaio di 21 anni nel Casertano"), ("Caserta", "Campania"))

    def test_comuni_composti(self):
        self.assertEqual(etl.estrai_luogo("Incidente a Reggio Emilia"), ("Reggio Emilia", "Emilia-Romagna"))
        self.assertEqual(etl.estrai_luogo("Tragedia a Milano, operaio muore"), ("Milano", "Lombardia"))

    def test_trentino(self):
        # "nel Trentino" non e' un comune: resta il riferimento regionale,
        # senza inventare una provincia.
        self.assertEqual(
            etl.estrai_luogo("Operaio morto nel Trentino, caduto da un'impalcatura"),
            (None, "Trentino-Alto Adige"),
        )

    def test_vco(self):
        self.assertEqual(etl.estrai_luogo("Morti sul lavoro, una vittima nel Vco nei primi dieci mesi del 2026")[0], "Verbano-Cusio-Ossola")


if __name__ == "__main__":
    unittest.main()
