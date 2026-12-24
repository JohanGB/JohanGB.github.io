"""Datos de las piezas interactivas y de las gráficas de resultados.

    python herramientas/datos_probar.py CARPETA_CON_LOS_REPOSITORIOS

Escribe assets/datos/<proyecto>.json (los lee assets/js/probar.js) y datos/resultados.json (los usa el generador).
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import yaml

R = Path(sys.argv[1]).resolve()
RAIZ = Path(__file__).resolve().parents[1]
SAL = RAIZ / "assets" / "datos"


def guardar(n, d):
    SAL.mkdir(parents=True, exist_ok=True)
    s = json.dumps(d, ensure_ascii=False, separators=(",", ":"), default=float)
    (SAL / f"{n}.json").write_text(s + "\n", encoding="utf-8", newline="\n")
    print(n, len(s))


def vektor():
    d = json.loads((R / "laboratorio-escenarios/web/datos.json").read_text(encoding="utf-8"))
    h = ["1", "5", "21", "63", "252"]
    guardar("vektor-fx", {"sello": d["sello"], "monedas": {
        k: {"nivel": x["nivel"], "origen": x["origen"], "historia": [v for _, v in d["historia"][k]][-130:],
            "rangos": [[x["horizontes"][i][q] for q in ("p2_5", "p25", "p75", "p97_5")] for i in h],
            "mediana": x["horizontes"]["1"].get("mediana"),
            "respaldado": [d["evidencia"][k][i]["estado"] == "respaldado" for i in h]} for k, x in d["rango"].items()}})
    return {k: [[v["cobertura"], v["ventanas"]] for v in x.values()] for k, x in d["evidencia"].items()}


def nowmarket():
    s = (R / "nowmarket/docs/demo/mercado.html").read_text(encoding="utf-8")
    d, _ = json.JSONDecoder().raw_decode(s[s.index("const D = ") + 10:])
    # Los 18 productos de la canasta, que son los que tienen pronóstico
    ingles = {"Aguacate papelillo": "Avocado (papelillo)", "Arroz de primera": "Rice", "Banano criollo": "Banana", "Cebolla cabezona blanca": "White onion",
              "Cebolla junca Aquitania": "Spring onion", "Fríjol cargamanto rojo": "Red beans (cargamanto)", "Huevo rojo A": "Egg", "Lenteja importada": "Lentils",
              "Mora de Castilla": "Blackberry", "Naranja Valencia": "Valencia orange", "Panela cuadrada morena": "Panela", "Papa criolla limpia": "Yellow potato (criolla)",
              "Papa parda pastusa": "Pastusa potato", "Plátano hartón verde": "Green plantain", "Queso campesino": "Fresh cheese", "Tomate chonto": "Tomato (chonto)",
              "Yuca llanera": "Cassava", "Zanahoria": "Carrot"}
    quiero = {x["nombre"]: ingles[x["nombre"]] for x in d["productos"] if x["pron"]}
    p = {x["nombre"]: x for x in d["productos"]}
    prods = [{"es": n, "en": e, "unidad": p[n]["unidad"], "ini": p[n]["serie"]["ini"] + max(0, len(p[n]["serie"]["v"]) - 60), "v": p[n]["serie"]["v"][-60:],
              "mediana": p[n]["mediana"], "estado": p[n]["estado"], "var12": round(p[n]["var12"], 4),
              "temporada": p[n]["perfil"]["efecto"] if p[n]["perfil"] else None,
              "pron": [[round(x["q10"]), round(x["q50"]), round(x["q90"])] for x in p[n]["pron"]]} for n, e in quiero.items()]
    ini = p["Papa parda pastusa"]["serie"]
    guardar("mercado-al-dia", {"mes": d["mes"], "productos": prods})
    assert ini["ini"] + len(ini["v"]) - 1 == int(d["mes"][:4]) * 12 + int(d["mes"][5:]) - 1, "el índice de mes no es año*12+mes-1"
    return [[round(100 * x["mae_pct"], 1), round(100 * x["cobertura"], 1)] for x in d["modelos"]["prueba"]]


def leaveby():
    base = R / "leaveby/data/publicado/validaciones/2026/12"
    d = pd.read_parquet(base / "validaciones_troncal_20261216.parquet")
    d = d[d.desglose == "total"]
    n = d.estacion_parada.str.replace(r"^\(\d+\)\s*", "", regex=True)
    franjas = [f"{h:02d}:{q:02d}" for h in range(4, 22) for q in (0, 15, 30, 45)]
    m = d.assign(n=n).pivot_table(index="n", columns="franja", values="validaciones", aggfunc="sum").fillna(0).reindex(columns=franjas, fill_value=0)
    m = m[m.sum(axis=1) >= 1000].sort_index()
    guardar("leaveby", {"dia": "2026-12-16", "franjas": franjas, "estaciones": {k: v.astype(int).tolist() for k, v in m.iterrows()}})
    r = []
    for f in sorted(base.glob("validaciones_troncal_*.parquet")):
        x = pd.read_parquet(f, columns=["desglose", "validaciones"])
        dia = re.search(r"(\d{8})", f.name).group(1)
        r.append([f"{dia[:4]}-{dia[4:6]}-{dia[6:]}", int(x[x.desglose == "total"].validaciones.sum())])
    return r


def nomina():
    y = yaml.safe_load((R / "nomina-clara/src/nomina_clara/reglas/parametros.yaml").read_text(encoding="utf-8"))
    y = y.get("reglas", y)
    serie = lambda k: [[str(v["desde"]), v["valor"]] for v in y[k]]
    dom = next(k for k in y if k.startswith("recargo_dominical"))
    jor = next(k for k in y if k.startswith("jornada") and "semanal" in k)
    guardar("nomina-clara", {"noche_desde": serie("inicio_nocturno"), "nocturno": serie("recargo_nocturno"), "dominical": serie(dom), "jornada": serie(jor), "factor": 5})
    return [{"regla": k, "desde": str(v["desde"]), "ok": v.get("estado") == "verificado"} for k, vs in y.items() if isinstance(vs, list) for v in vs if isinstance(v, dict) and "estado" in v]


def escotogenico():
    import uproot
    t = uproot.open(R / "proyect-scotogenic-model/Results/Scan's Files/Results_Chains_Final.root")["ScanTree"]
    nom = [b.name for b in t.branches]
    a = {n: t.branches[nom.index(n)].array(library="np").ravel() for n in ("MDM", "Omega_h2", "MX01", "MP01", "MEtI")}
    cual = np.argmin(np.abs(np.column_stack([a["MX01"], a["MP01"], a["MEtI"]]) - a["MDM"][:, None]), axis=1)
    dentro = np.abs(a["Omega_h2"] - 0.1199) <= 0.0012
    borde = np.arange(100, 901, 50)
    h = lambda q: np.histogram(a["MDM"][q], borde)[0].tolist()
    d = {"bordes": borde.tolist(), "todos": [h(cual == c) for c in range(3)], "dentro": [h((cual == c) & dentro) for c in range(3)]}
    guardar("escotogenico", d)
    return d


if __name__ == "__main__":
    r = {"vektor": vektor(), "nowmarket": nowmarket(), "leaveby": leaveby(), "nomina": nomina(), "escotogenico": escotogenico()}
    (RAIZ / "datos/resultados.json").write_text(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
