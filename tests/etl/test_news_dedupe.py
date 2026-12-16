"""Test della deduplicazione eventi dell'ETL notizie infortuni.

Verifica la regola d'oro della cronaca: lo stesso infortunio raccontato da
più testate deve produrre UN solo evento nei KPI, mentre eventi diversi
(anche nella stessa regione o nello stesso giorno) devono restare distinti.
Senza rete: usa solo le funzioni pure del modulo.
"""

import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "etl"))
import aggiorna_news_infortuni as etl  # noqa: E402


def item(titolo, data="2026-10-10 08:00:00 +0000", fonte="Testata", tipo="evento", **kw):
    base = {
        "titolo": titolo,
        "fonte": fonte,
        "link": f"https://example.com/{abs(hash(titolo + fonte)):012x}",
        "data": data,
        "categoria": "mortale" if any(k in titolo.lower() for k in ("mort", "muore", "decedut")) else "grave",
        "tipo": tipo,
        "workAccidentScore": 80,
    }
    base.update(kw)
    return base


class TestVictimKeys(unittest.TestCase):
    def test_victim_names(self):
        a = item("Caivano, Salvatore Calignano è morto dopo una caduta da un capannone")
        b = item("Salvatore Calignano, morto sul lavoro a Caivano")
        self.assertTrue(etl.victim_names(a) & etl.victim_names(b))

    def test_victim_age(self):
        a = item("Operaio di 52 anni muore schiacciato a Caivano")
        b = item("Caivano, muore un 52enne schiacciato dal muro")
        self.assertEqual(etl.victim_age(a["titolo"]) & etl.victim_age(b["titolo"]), {52})

    def test_eta_fuori_range_scartata(self):
        self.assertEqual(etl.victim_age("Operaio di 0 anni"), set())
        self.assertEqual(etl.victim_age("Operaio di 200 anni"), set())

    def test_toponimi_non_sono_nomi_di_persona(self):
        # Regressione 2026-12-15: "Termini Imerese", "Vibo Valentia" e gli
        # altri comuni in forma Nome Cognome venivano letti come vittime.
        comuni = [
            "Vibo Valentia", "Reggio Emilia", "San Severo", "Ascoli Piceno",
            "Termini Imerese", "Civita Castellana", "Porto Sant'Elpidio",
        ]
        for comune in comuni:
            with self.subTest(comune=comune):
                self.assertEqual(etl.victim_names(item(f"Operaio di 49 anni muore a {comune}")), set())


class TestSameEvent(unittest.TestCase):
    def test_stesso_nome_vittima(self):
        a = item("Caivano, Salvatore Calignano è morto dopo una caduta da un capannone", data="2026-10-10 08:00:00 +0000")
        b = item("Salvatore Calignano, morto sul lavoro a Caivano: arresti domiciliari", data="2026-10-11 09:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))

    def test_stessa_eta_e_luogo(self):
        a = item("Operaio di 52 anni muore schiacciato a Caivano", data="2026-10-10 08:00:00 +0000")
        b = item("Caivano, muore un 52enne schiacciato dal muro", data="2026-10-10 14:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))

    def test_parafrasi_stesso_luogo(self):
        a = item("Muore operaio schiacciato a Caivano", data="2026-10-10 10:00:00 +0000")
        b = item("Caivano, operaio schiacciato dal muro: muore in ospedale", data="2026-10-10 16:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))

    def test_due_eta_diverse_stesso_comune_restano_distinti(self):
        # Regressione 2026-12-15: la regola "stesso nome = stesso evento"
        # scattava prima della guardia sulle eta' e fondeva due morti diversi
        # in comuni che sembrano nomi di persona. Deve valere per tutti e sei.
        comuni = [
            "Vibo Valentia", "Reggio Emilia", "San Severo",
            "Ascoli Piceno", "Termini Imerese", "Civita Castellana",
        ]
        for comune in comuni:
            with self.subTest(comune=comune):
                a = item(f"Operaio di 49 anni muore schiacciato a {comune}", data="2026-10-10 08:00:00 +0000")
                b = item(f"Operaio di 52 anni muore schiacciato a {comune}", data="2026-10-10 09:00:00 +0000")
                self.assertFalse(etl.is_same_event(a, b))

    def test_stessa_eta_stesso_comune_si_uniscono(self):
        # La guardia non deve impedire il caso vero: stessa eta', stesso
        # comune, stessa dinamica nella stessa finestra.
        a = item("Operaio di 49 anni muore schiacciato a Vibo Valentia", data="2026-10-10 08:00:00 +0000")
        b = item("Vibo Valentia, operaio 49enne muore schiacciato in cantiere", data="2026-10-10 09:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))

    def test_zevio_e_faenza_restano_distinti(self):
        # Regressione: due eventi con dinamica simile in comuni diversi
        # (stessa regione) NON devono accorparsi.
        z = item("Tragedia sul lavoro a Zevio, muore schiacciato da macchinario", data="2026-10-08 08:00:00 +0000")
        f = item("Operaio morto a 43 anni schiacciato dal carico di una gru a Faenza", data="2026-10-08 10:00:00 +0000")
        self.assertFalse(etl.is_same_event(z, f))

    def test_metropoli_non_accorpa_senza_ancora(self):
        # Due eventi diversi a Roma nello stesso giorno NON sono lo stesso
        # fatto: senza aggancio forte (nome, età, dinamica rara) restano separati.
        a = item("Operaio morto a Roma in un cantiere", data="2026-10-10 08:00:00 +0000")
        b = item("Tragedia sul lavoro a Roma: operaio travolto da un mezzo", data="2026-10-10 09:00:00 +0000")
        self.assertFalse(etl.is_same_event(a, b))

    def test_report_non_si_mescola_con_evento(self):
        # Un bilancio di periodo non è la cronaca di un singolo fatto:
        # mescolarli farebbe sparire l'evento vero dai KPI.
        report = item("Emergenza sicurezza sul lavoro: a Roma e nel Lazio +8,1% di infortuni nel 2026", tipo="report")
        evento = item("Esplosione in un'officina a Roma: morto un operaio", tipo="evento")
        self.assertFalse(etl.is_same_event(report, evento))

    def test_dinamica_rara_stesso_luogo(self):
        a = item("Operaio morto alla Fincantieri di Ancona investito da una fiammata", data="2026-10-09 08:00:00 +0000")
        b = item("Ancona, esplosione nel cantiere navale: un operaio morto, gravi ustioni", data="2026-10-10 08:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))

    def test_stessa_grande_opera_stesso_luogo(self):
        # Firenze AV: "muore nel cantiere dell'Alta velocità" vs "cade un
        # pilone nella stazione Foster della Tav": stessa opera, stesso
        # capoluogo, stesso giorno -> stesso evento anche con dinamica diversa.
        a = item("Firenze, operaio muore nel cantiere dell'Alta velocità", data="2026-10-15 15:00:00 +0000")
        b = item("Firenze, cade un pilone nel cantiere della stazione Foster della Tav: un morto", data="2026-10-15 16:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))

    def test_grande_opera_diversa_resta_distinta(self):
        # Stesso capoluogo ma cantieri diversi (Tav vs viadotto): non è lo
        # stesso fatto, non si accorpa.
        a = item("Firenze, operaio muore nel cantiere dell'Alta velocità", data="2026-10-15 15:00:00 +0000")
        b = item("Firenze, operaio muore nel cantiere del viadotto A1", data="2026-10-15 16:00:00 +0000")
        self.assertFalse(etl.is_same_event(a, b))

    def test_opere_identificative(self):
        self.assertEqual(etl.opere_identificative("Operaio muore nel cantiere dell'Alta Velocità"), {"tav"})
        self.assertEqual(etl.opere_identificative("Crollo nel cantiere della Tav, un morto"), {"tav"})
        self.assertEqual(etl.opere_identificative("Incidente nel cantiere del viadotto"), {"viadotto"})
        self.assertEqual(etl.opere_identificative("Operaio muore in un cantiere a Roma"), set())

    def test_muore_vs_cade_pilone_metropoli(self):
        # Regressione: senza grande opera condivisa, il solo comune di una
        # metropoli non basta ad accorpare eventi con dinamica diversa.
        a = item("Roma, operaio muore in un cantiere", data="2026-10-15 15:00:00 +0000")
        b = item("Roma, cade un pilone in un cantiere: un morto", data="2026-10-15 16:00:00 +0000")
        self.assertFalse(etl.is_same_event(a, b))

    def test_cantiere_citylife_stesso_evento(self):
        # Regressione 2026-12-10: il cantiere CityLife/Citywave era citato
        # solo per nome proprio, senza "Milano" nel titolo, quindi dieci
        # articoli sullo stesso morto restavano dieci eventi nei KPI.
        # Il nome del grande cantiere è un luogo: va trattato come tale.
        a = item("Crolla l'impalcatura, muore tra i grattacieli di CityLife a Milano", data="2026-12-09 16:00:00 +0000")
        b = item("Operaio muore nel cantiere Citywave di CityLife, caduto da 5 metri", data="2026-12-09 17:00:00 +0000")
        c = item("Cade dall'impalcatura, operaio muore nel cantiere di Citilyfe", data="2026-12-09 18:00:00 +0000")
        self.assertTrue(etl.is_same_event(a, b))
        self.assertTrue(etl.is_same_event(a, c))


class TestDedupeEventi(unittest.TestCase):
    def test_tre_schede_stesso_infortunio(self):
        # Lo stesso fatto raccontato da tre testate: una riga, due fonti.
        items = [
            item("Operaio di 49 anni muore travolto da una frana a Pollina", data="2026-11-18 12:00:00 +0000", fonte="Testata A"),
            item("Pollina, operaio 49enne muore in cava: travolto dal materiale", data="2026-11-18 14:00:00 +0000", fonte="Testata B"),
            item("Tragedia sul lavoro a Pollina, muore un operaio di 49 anni", data="2026-11-18 16:00:00 +0000", fonte="Testata C"),
        ]
        out = etl.dedupe_eventi(items)
        self.assertEqual(len(out), 1)
        self.assertEqual(len(out[0]["fonti"]), 2)

    def test_pollina_cava_un_solo_evento(self):
        # Regressione 2026-12-15: Pollina non e' in COMUNI_NOTI, quindi i
        # quattordici articoli sulla stessa cava restavano quattordici eventi.
        items = [
            item("Tragedia sul lavoro a Pollina operaio muore travolto da una frana in una cava", data="2026-11-18 15:51:30 +0000", fonte="Testata A"),
            item("Operaio 49enne muore in cava a Pollina, travolto da un crollo di terra", data="2026-11-18 13:34:04 +0000", fonte="Testata B"),
            item("Tragedia a Pollina, morto operaio travolto da una frana in una cava", data="2026-11-18 13:17:53 +0000", fonte="Testata C"),
            item("Un morto sul lavoro a Pollina. L'operaio travolto dalla terra in una cava", data="2026-11-18 13:01:16 +0000", fonte="Testata D"),
            item("Operaio morto a Pollina, disposta autopsia, l'operaio caduto da un costone", data="2026-11-19 08:00:00 +0000", fonte="Testata E"),
        ]
        out = etl.dedupe_eventi(items)
        self.assertEqual(len(out), 1)
        self.assertEqual(len(out[0]["fonti"]), 4)

    def test_due_morti_diversi_stesso_paese_restano_distinti(self):
        # Stessa localita' e stesso giorno, ma due vittime diverse: 49 e 52
        # anni. Non devono finire nello stesso evento.
        a = item("Tragedia sul lavoro a Pollina, operaio di 49 anni muore in cava", data="2026-11-18 12:00:00 +0000")
        b = item("Tragedia sul lavoro a Pollina, operaio di 52 anni muore in cava", data="2026-11-18 13:00:00 +0000")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 2)

    def test_gruppo_un_solo_capo(self):
        items = [
            item("Caivano, Salvatore Calignano è morto dopo una caduta da un capannone", data="2026-10-10 08:00:00 +0000", fonte="Testata A"),
            item("Salvatore Calignano, morto sul lavoro a Caivano", data="2026-10-11 09:00:00 +0000", fonte="Testata B"),
            item("Operaio morto a Caivano, arrestato il datore di lavoro", data="2026-10-11 12:00:00 +0000", fonte="Testata C"),
        ]
        out = etl.dedupe_eventi(items)
        self.assertEqual(len(out), 1)
        self.assertEqual(len(out[0]["fonti"]), 2)

    def test_baveno_un_solo_evento(self):
        # Regressione 2026-12-15 (bloccante Audit): un solo incidente del
        # 24 ottobre a Baveno usciva in due gruppi, con la stessa testata in
        # entrambi. Cause: il toponimo in maiuscolo sfuggiva a localita_non_nota
        # e l'unione non era transitiva.
        items = [
            item("Incidente mortale sul lavoro a Baveno, sequestrata l'autocisterna: si indaga sulle cause",
                 data="2026-10-25 07:00:00 +0000", fonte="La Stampa"),
            item("Incidente mortale sul lavoro a Baveno, la vittima è un 48enne residente nel milanese",
                 data="2026-10-24 14:41:00 +0000", fonte="VCO Azzurra TV"),
            item("Incidente mortale sul lavoro a Baveno, la vittima è un 48enne residente nel milanese",
                 data="2026-10-24 14:41:00 +0000", fonte="VCO Azzurra TV"),
            item("Tragedia sul lavoro a Baveno: 48enne schiacciato e ucciso da un camion",
                 data="2026-10-24 12:33:47 +0000", fonte="malpensa24"),
            item("Schiacciato tra un camion e un muro | muore sul lavoro un 48enne a Baveno",
                 data="2026-10-24 10:29:37 +0000", fonte="Zazoom Social News"),
            item("INCIDENTE MORTALE SUL LAVORO A BAVENO",
                 data="2026-10-24 09:15:10 +0000", fonte="Verbania Milleventi"),
            item("BAVENO – Incidente mortale sul lavoro, deceduto un 48enne",
                 data="2026-10-24 08:17:03 +0000", fonte="VercelliOggi.it"),
            item("Baveno, operaio di 48 anni muore schiacciato tra un camion e un muro: tragedia sul lavoro",
                 data="2026-10-24 09:00:01 +0000", fonte="Torino Cronaca"),
            item("Un uomo di 48 anni vittima di un incidente mortale sul lavoro a Baveno",
                 data="2026-10-24 07:52:21 +0000", fonte="Eco Risveglio"),
            item("Tragedia a Baveno: uomo di 48 anni muore sul lavoro",
                 data="2026-10-24 07:26:00 +0000", fonte="VCO Azzurra TV"),
            item("Schiacciato tra il camion e il muro, muore sul lavoro a Baveno",
                 data="2026-10-24 07:26:00 +0000", fonte="RaiNews"),
            item("Muore schiacciato tra il camion e il muro: tragico incidente sul lavoro a Baveno",
                 data="2026-10-24 07:23:11 +0000", fonte="NovaraToday"),
        ]
        out = etl.dedupe_eventi(items)
        self.assertEqual(len(out), 1, [x["titolo"] for x in out])
        # 12 articoli, 10 testate distinte (VCO Azzurra TV compare tre volte):
        # il capo e' una testata, le fonti sono le altre nove.
        self.assertEqual(len(out[0]["fonti"]), 9)
        testate = [f["fonte"] for f in out[0]["fonti"]] + [out[0]["fonte"]]
        self.assertEqual(len(testate), len(set(testate)))

    def test_baveno_maiuscolo_non_perde_il_luogo(self):
        # La forma di testata "BAVENO - ..." vale come localita'. Il solo
        # maiuscolo dentro il titolo non basta: vale se il corpus usa lo
        # stesso toponimo almeno un'altra volta (regola chiesta dall'Audit).
        a = item("INCIDENTE MORTALE SUL LAVORO A BAVENO", data="2026-10-24 09:15:10 +0000")
        b = item("BAVENO – Incidente mortale sul lavoro, deceduto un 48enne", data="2026-10-24 08:17:03 +0000")
        self.assertEqual(etl.localita_non_nota(a), set())
        self.assertEqual(etl.localita_non_nota(b), {"baveno"})
        # Nel corpus i due titoli contano due occorrenze: il toponimo torna
        # valido e l'evento resta uno.
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 1)

    def test_unione_transitiva_stesso_evento(self):
        # A e B non si somigliano, ma entrambi somigliano a C: con il solo
        # passo greedy restavano due eventi (Moretta, 18 novembre).
        a = item("Incidente mortale sul lavoro a Moretta: deceduto 46enne",
                 data="2026-11-18 16:57:05 +0000", fonte="Ideawebtv.it")
        b = item("Incidente mentre lavora vicino alla cisterna del latte: operaio muore in una cascina a Moretta",
                 data="2026-11-18 15:54:00 +0000", fonte="La Stampa")
        c = item("Moretta, esplode la cisterna del latte: un operaio di 46 anni è morto",
                 data="2026-11-18 08:00:00 +0000", fonte="Quotidiano Piemontese")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertTrue(etl.is_same_event(a, c))
        self.assertTrue(etl.is_same_event(b, c))
        self.assertEqual(len(etl.dedupe_eventi([a, b, c])), 1)

    def test_due_fatti_diversi_stesso_comune_fuori_elenco(self):
        # Stesso comune non in elenco, stesso giorno, nessuna eta' citata:
        # due dinamiche diverse non devono fondersi (richiesta Audit).
        a = item("Trecate, operaio muore cadendo dal tetto di un capannone",
                 data="2026-10-24 08:00:00 +0000", fonte="Notizia Oggi")
        b = item("Trecate, camion investe e uccide un operaio in cantiere",
                 data="2026-10-24 09:00:00 +0000", fonte="Ticino Notizie")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 2)

    def test_due_morti_diverse_stesso_comune_fuori_elenco(self):
        # Stesse condizioni ma eta' diverse: restano due eventi anche a
        # livello di gruppo (la guardia vale sui gruppi, non solo sui singoli).
        a = item("Fabriano, operaio di 49 anni muore schiacciato nella pressa",
                 data="2026-10-24 08:00:00 +0000", fonte="Corriere Adriatico")
        b = item("Fabriano, operaio di 52 anni muore schiacciato in un cantiere",
                 data="2026-10-24 09:00:00 +0000", fonte="RaiNews")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 2)

    def test_titolo_che_copre_due_regioni_non_fa_da_ponte(self):
        # ANSA: "Crolla un solaio a Treviso. Travolto dalla terra in una cava
        # nel Palermitano" sono due fatti: non deve unire Pollina e Treviso.
        ponte = item("Crolla un solaio, morto un operaio a Treviso. Travolto dalla terra in una cava, incidente nel Palermitano",
                     data="2026-11-18 10:00:00 +0000", fonte="ANSA")
        pollina = item("Tragedia sul lavoro a Pollina, operaio di 49 anni travolto da una frana in una cava",
                       data="2026-11-18 13:00:00 +0000", fonte="QdS")
        treviso = item("Treviso, crolla un solaio durante la ristrutturazione: morto operaio di 53 anni",
                       data="2026-11-18 11:00:00 +0000", fonte="Tgcom24")
        self.assertFalse(etl.is_same_event(ponte, pollina))
        self.assertFalse(etl.is_same_event(ponte, treviso))
        out = etl.dedupe_eventi([ponte, pollina, treviso])
        raggruppati = {x["titolo"]: len(x.get("fonti") or []) for x in out}
        self.assertEqual(len(out), 3, raggruppati)

    def test_due_cadute_diverse_pollina_restano_distinte(self):
        # Bloccante Audit 15/12: due fatti diversi nello stesso comune non in
        # elenco si fondevano per la sola similarita' dei titoli. Stessa
        # dinamica generica (caduta), 28 ore di distanza: due eventi.
        a = item("Operaio cade da un'impalcatura a Pollina", data="2026-10-24 08:00:00 +0000", fonte="Testata A")
        b = item("Cade dal tetto di una villetta a Pollina", data="2026-10-25 12:00:00 +0000", fonte="Testata B")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 2)

    def test_due_schiacciamenti_gottolengo_restano_distinti(self):
        # Stessa dinamica generica (schiacciamento), stesso giorno, titoli
        # quasi identici: due incidenti diversi nello stesso paese.
        a = item("Operaio schiacciato da un macchinario a Gottolengo", data="2026-10-24 08:00:00 +0000", fonte="Testata A")
        b = item("Schiacciato da un macchinario in azienda a Gottolengo", data="2026-10-24 18:00:00 +0000", fonte="Testata B")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 2)

    def test_maiuscolo_generico_non_e_un_toponimo(self):
        # "in Manovra" non e' un luogo: prima univa Bergamo e Milano.
        a = item("Operaio muore a Bergamo durante una manovra in azienda", data="2026-10-24 08:00:00 +0000")
        b = item("Operaio muore a Milano durante una manovra in azienda", data="2026-10-24 09:00:00 +0000")
        self.assertEqual(etl.localita_non_nota(a), set())
        self.assertEqual(etl.localita_non_nota(b), set())
        self.assertFalse(etl.is_same_event(a, b))

    def test_parole_del_dominio_non_sono_luoghi(self):
        # Token presi come toponimi sulle schede reali (verifica Audit).
        titoli = [
            "Operaio muore sulla Transpolesana",
            "Operaio muore nel Naviglio",
            "Operaio muore in Salento",
            "Operaio muore in Regione",
            "Operaio muore in Inail",
            "Operaio muore a Samuele",
        ]
        for titolo in titoli:
            with self.subTest(titolo=titolo):
                self.assertEqual(etl.localita_non_nota(item(titolo)), set())

    def test_una_testata_conta_una_volta(self):
        # La stessa testata con tre articoli sullo stesso evento resta una
        # fonte sola: il sito promette "N testate", non "N articoli".
        items = [
            item("Tragedia sul lavoro a Casarano: titolare muore schiacciato da un cancello", data="2026-10-24 09:00:00 +0000", fonte="Zazoom"),
            item("Casarano, titolare di ditta edile muore schiacciato da un cancello", data="2026-10-24 10:00:00 +0000", fonte="Zazoom"),
            item("Casarano, imprenditore edile schiacciato da un cancello: e' morto", data="2026-10-24 11:00:00 +0000", fonte="La Gazzetta"),
        ]
        out = etl.dedupe_eventi(items)
        self.assertEqual(len(out), 1)
        self.assertEqual(len(out[0]["fonti"]), 1)
        testate = [f["fonte"] for f in out[0]["fonti"]] + [out[0]["fonte"]]
        self.assertEqual(sorted(testate), ["La Gazzetta", "Zazoom"])

    def test_titolo_multi_vittima_non_e_incompatibile(self):
        # Due operai morti insieme: due eta' nello stesso titolo non sono
        # due vittime diverse da tenere separate.
        a = item("Esplosione in cantiere a Bologna: morti due operai di 40 e 51 anni", data="2026-10-24 08:00:00 +0000")
        b = item("Bologna, esplosione nel cantiere: e' morto l'operaio di 40 anni", data="2026-10-24 09:00:00 +0000")
        self.assertFalse(etl.vittime_incompatibili(a, b))

    def test_nome_contro_eta_stesso_evento_trecate(self):
        # Dal 16/12: un articolo porta il nome della vittima, l'altro l'eta'
        # della stessa persona. Pretendere un ancoraggio identico teneva
        # separato "addio ad Antonio Fasciani" dal pezzo con il 57enne.
        a = item(
            "Trecate, è morto l’operaio schiacciato dalla gru: addio ad Antonio Fasciani",
            data="2026-11-05 08:00:00 +0000",
            fonte="Notizia Oggi",
        )
        b = item(
            "Trecate, 57enne muore schiacciato dal braccio di una gru",
            data="2026-11-04 15:28:00 +0000",
            fonte="Corriere di Novara",
        )
        self.assertTrue(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 1)

    def test_nome_contro_eta_senza_oggetto_comune_non_unisce(self):
        # Casi dell'Audit del 16/12: nome su un titolo ed eta' sull'altro non
        # bastano se i due articoli parlano di oggetti diversi (o di un
        # ferito contro un morto). Erano i falsi positivi della 0027.
        a = item("Pollina, cade da un'impalcatura: muore Giuseppe Verdi",
                 data="2026-10-24 08:00:00 +0000", fonte="Testata A")
        b = item("Pollina, un 40enne cade dal tetto: ferito in ospedale",
                 data="2026-10-25 12:00:00 +0000", fonte="Testata B")
        self.assertFalse(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 2)

        c = item("Gottolengo, schiacciato da una pressa: muore Giuseppe Verdi",
                 data="2026-10-24 08:00:00 +0000", fonte="Testata A")
        d = item("Gottolengo, un 51enne schiacciato da un escavatore",
                 data="2026-10-24 18:00:00 +0000", fonte="Testata B")
        self.assertFalse(etl.is_same_event(c, d))
        self.assertEqual(len(etl.dedupe_eventi([c, d])), 2)

    def test_nome_contro_eta_con_lo_stesso_ruolo_unisce(self):
        # Rizzo, Mazara: due articoli sullo stesso operaio, uno con il nome e
        # uno con l'eta', uniti dal ruolo comune.
        a = item("È Leonardo Rizzo, padre di tre figli, l'operaio morto oggi nel cantiere edile a Mazara",
                 data="2026-11-06 10:00:00 +0000", fonte="Testata A")
        b = item("Operaio muore in un cantiere a Mazara del Vallo, malore fatale a 51 anni",
                 data="2026-11-05 09:00:00 +0000", fonte="Testata B")
        self.assertTrue(etl.is_same_event(a, b))

    def test_esito_incompatibile_separa_mazara_lampedusa_licata(self):
        # Rilievo alto dell'Audit del 16/12: con luogo noto (provincia di
        # Palermo) tre fatti distinti finivano nello stesso gruppo. Il
        # decesso non deve unirsi a un ferimento solo per l'ancoraggio
        # "impalcatura".
        palermo = item(
            "Incidente sul lavoro a Palermo, operaio 40enne cade da impalcatura e muore 23/01/2026",
            data="2026-11-15 13:20:22 +0000",
            fonte="L'eco del sud",
        )
        lampedusa = item(
            "Lampedusa, precipita da un'impalcatura dell'aeroporto: operaio grave trasferito a Palermo",
            data="2026-11-14 08:00:00 +0000",
            fonte="Quotidiano di Palermo",
        )
        licata = item(
            "Licata, grave infortunio sul lavoro in un’azienda: operaio perde parte di un dito, trasferito a Palermo per un intervento",
            data="2026-11-18 07:45:40 +0000",
            fonte="ScrivoLibero.it",
        )
        mazara = item(
            "Mazara del Vallo, operaio di 40 anni muore in cantiere edile",
            data="2026-11-12 16:43:05 +0000",
            fonte="LiveSicilia",
        )
        self.assertTrue(etl.esito_incompatibile(palermo, lampedusa))
        self.assertTrue(etl.esito_incompatibile(mazara, lampedusa))
        self.assertTrue(etl.esito_incompatibile(mazara, licata))
        for first, second in (
            (palermo, lampedusa),
            (palermo, licata),
            (palermo, mazara),
            (lampedusa, licata),
            (mazara, lampedusa),
            (mazara, licata),
        ):
            with self.subTest(prima=first["titolo"][:30], dopo=second["titolo"][:30]):
                self.assertFalse(etl.is_same_event(first, second))
        out = etl.dedupe_eventi([palermo, lampedusa, licata, mazara])
        self.assertEqual(len(out), 4)

    def test_stesso_esito_con_luogo_noto_si_unisce(self):
        # La guardia sull'esito non deve rompere il caso vero: due articoli
        # sullo stesso decesso nello stesso paese restano un evento.
        a = item("Operaio muore cadendo da un'impalcatura a Palermo",
                 data="2026-11-14 08:00:00 +0000", fonte="Testata A")
        b = item("Palermo, cade da un'impalcatura: morto un operaio",
                 data="2026-11-14 10:00:00 +0000", fonte="Testata B")
        self.assertTrue(etl.is_same_event(a, b))

    def test_titolo_quasi_identico_unisce_senza_ancoraggi(self):
        # Compromesso del 16/12: con Dice >= 0,70 due articoli dello stesso
        # comune sono lo stesso evento anche senza nome o eta'. Il tetto
        # resta sotto la guardia sulle dinamiche generiche.
        a = item("Moimacco, imprenditore edile muore in azienda durante il turno",
                 data="2026-10-24 08:00:00 +0000", fonte="Testata A")
        b = item("Moimacco, imprenditore edile muore durante il turno in azienda",
                 data="2026-10-24 09:00:00 +0000", fonte="Testata B")
        self.assertGreaterEqual(etl.title_similarity(a["titolo"], b["titolo"]), 0.70)
        self.assertTrue(etl.is_same_event(a, b))
        self.assertEqual(len(etl.dedupe_eventi([a, b])), 1)

    def test_eventi_distinti_restano_distinti(self):
        items = [
            item("Operaio morto a Roma in un cantiere", data="2026-10-10 08:00:00 +0000"),
            item("Tragedia sul lavoro a Zevio, muore schiacciato da macchinario", data="2026-10-10 09:00:00 +0000"),
        ]
        out = etl.dedupe_eventi(items)
        self.assertEqual(len(out), 2)


class TestSintesi(unittest.TestCase):
    """Sintesi breve 'cosa è successo' estratta dal titolo."""

    def test_caduta_con_esito_mortale(self):
        self.assertEqual(
            etl.estrai_sintesi("Caivano, Salvatore Calignano è morto dopo una caduta da un capannone"),
            "Caduto dall'alto, vittima deceduta",
        )

    def test_folgorazione_senza_esito(self):
        self.assertEqual(
            etl.estrai_sintesi("Operaio folgorato a Milano in cantiere"),
            "Folgorato da corrente elettrica",
        )

    def test_schiacciamento_con_esito_mortale(self):
        self.assertEqual(
            etl.estrai_sintesi("L'escavatore si ribalta e lo travolge: muore schiacciato in azienda"),
            "Schiacciato da un carico/macchinario, vittima deceduta",
        )

    def test_fuoco_con_esito_mortale(self):
        self.assertEqual(
            etl.estrai_sintesi("Esplosione in un'officina a Roma: morto un operaio, indagini in corso"),
            "Colpito da fuoco/esplosione, vittima deceduta",
        )

    def test_investimento(self):
        self.assertEqual(
            etl.estrai_sintesi("Bracciante investito in bicicletta sulla strada per il lavoro"),
            "Investito da un veicolo/mezzo",
        )

    def test_malore_con_esito_mortale(self):
        self.assertEqual(
            etl.estrai_sintesi("Operaio colto da malore in cantiere, muore in ospedale"),
            "Colto da malore, vittima deceduta",
        )

    def test_followup_arresto_non_descrive_dinamica(self):
        # Il titolo riporta la frase del datore, non la dinamica reale
        self.assertEqual(
            etl.estrai_sintesi("Morte Salvatore Calignano, datore di lavoro agli arresti: \"Di' che ti hanno investito\""),
            "Infortunio con vittima deceduta",
        )

    def test_titolo_generico(self):
        self.assertEqual(
            etl.estrai_sintesi("Incidente sul lavoro a Treviso, operaio grave in ospedale"),
            "Infortunio con conseguenze gravi",
        )

    def test_trauma_fisico(self):
        self.assertEqual(
            etl.estrai_sintesi("Infortunio sul lavoro a Castelfiorentino, grave trauma ad una mano"),
            "Trauma/lesione fisica",
        )


class TestClassifyTipo(unittest.TestCase):
    """Riconoscimento report/bilanci di periodo (quadri statistici)."""

    def test_titolo_rete8_classificato_report(self):
        titolo = "Lavoro Abruzzo: meno morti ma più infortuni. Terza regione in Italia per malattie professionali"
        self.assertEqual(etl.classify_tipo(titolo, "Rete8"), "report")

    def test_bilancio_numeri_periodo_report(self):
        # "18 morti ... in un anno", "15 morti in sette mesi": quadro statistico,
        # non cronaca di un singolo fatto imminente.
        self.assertEqual(
            etl.classify_tipo("A Bari e provincia il lavoro fa ancora paura: 18 morti e oltre 10mila infortuni in un anno", "Borderline24.com"),
            "report",
        )
        self.assertEqual(
            etl.classify_tipo("Un infortunio ogni mezz'ora e 15 morti sul lavoro in sette mesi", "Corriere Brescia"),
            "report",
        )

    def test_esplosione_evento_non_report(self):
        self.assertEqual(
            etl.classify_tipo("Esplosione in un'officina a Roma: morto un operaio, indagini in corso"),
            "evento",
        )


class TestClassifyCategoria(unittest.TestCase):
    """Categoria: fatto di cronaca (mortale/grave) o analisi (approfondimento).

    Il tag riflette la natura dell'articolo, non la data di pubblicazione:
    un fatto mortale resta mortale anche dopo 48h; un approfondimento sul
    tema (appello, cerimonia, processo, dati di periodo) è 'analisi' anche
    se il titolo cita 'morti' o 'infortuni'."""

    def test_evento_mortale(self):
        self.assertEqual(etl.classify_categoria("Operaio muore schiacciato in cantiere", "evento"), "mortale")

    def test_evento_grave(self):
        self.assertEqual(etl.classify_categoria("Operaio grave dopo caduta da impalcatura", "evento"), "grave")

    def test_amputazione_resta_grave(self):
        # Amputazione (zazoom 09/10): fatto grave, indipendentemente dall'età.
        self.assertEqual(
            etl.classify_categoria("Grave incidente sul lavoro giovane operaio ferito a una mano, amputate le falangi di tre dita", "evento"),
            "grave",
        )

    def test_appello_istituzioni_analisi(self):
        # Carlino Reggio Emilia 12/10: cerimonia Anmil e
        # appello alle istituzioni, nessun fatto raccontato: analisi, non
        # mortale, anche se il titolo dice "morti sul lavoro".
        self.assertEqual(
            etl.classify_categoria("Infortuni e morti sul lavoro. L'appello alle istituzioni: \"La sicurezza è un diritto\"", "evento"),
            "analisi",
        )

    def test_processo_analisi_anche_con_dinamica(self):
        # Follow-up giudiziario inequivocabile: non racconta un fatto nuovo.
        cat = etl.classify_categoria(
            "In otto rischiano il processo per l'operaio morto folgorato sul cantiere della Regionale 8",
            "evento",
        )
        self.assertEqual(cat, "analisi")

    def test_fatto_con_sciopero_resta_mortale(self):
        # "Travolto e ucciso" è la dinamica del fatto: lo sciopero Cgil e
        # 'basta morti' sono il contesto, non trasformano l'articolo in
        # un approfondimento.
        self.assertEqual(
            etl.classify_categoria("Operaio travolto e ucciso in A14, scatta lo sciopero proclamato dalla Cgil: \"Basta morti sul lavoro\"", "evento"),
            "mortale",
        )

    def test_indagine_con_dinamica_resta_mortale(self):
        # "Esplosione ... morto un operaio, indagini in corso": la dinamica
        # racconta il fatto, l'indagine è il seguito.
        self.assertEqual(
            etl.classify_categoria("Esplosione in un'officina a Roma: morto un operaio, indagini in corso", "evento"),
            "mortale",
        )

    def test_report_sempre_analisi(self):
        self.assertEqual(
            etl.classify_categoria("Lavoro Abruzzo: meno morti ma più infortuni", "report"),
            "analisi",
        )

    def test_bilancio_numeri_periodo_report(self):
        # Nel flusso reale classify_tipo riconosce il report (numeri+periodo),
        # quindi la categoria è analisi.
        titolo = "A Bari e provincia il lavoro fa ancora paura: 18 morti e oltre 10mila infortuni in un anno"
        tipo = etl.classify_tipo(titolo, "Borderline24.com")
        self.assertEqual(tipo, "report")
        self.assertEqual(etl.classify_categoria(titolo, tipo), "analisi")

    def test_701_morti_nel_2026_anmil_analisi(self):
        # SoldiOnline 14/10: "701 morti nel 2026, la proposta Anmil che cambia
        # le regole". È un approfondimento statistico/proposta, non un fatto di
        # cronaca: numero + periodo (nel 2026) → report, categoria analisi.
        titolo = "Incidenti sul lavoro: 701 morti nel 2026, la proposta Anmil che cambia le regole"
        tipo = etl.classify_tipo(titolo, "SoldiOnline")
        self.assertEqual(tipo, "report")
        self.assertEqual(etl.classify_categoria(titolo, tipo), "analisi")


if __name__ == "__main__":
    unittest.main()