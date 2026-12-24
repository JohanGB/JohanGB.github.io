"""Reúne en datos/historias.json las cifras de las gráficas de cada historia.

    python herramientas/datos_historias.py CARPETA_CON_LOS_REPOSITORIOS

Todo sale de archivos publicados en cada repositorio o de correr su propio código. No hay cifras escritas a mano:
las que van en los textos de historias/*.mjs están en el README del proyecto respectivo.
Necesita numpy, pandas, pyarrow, uproot, pyyaml, lxml y opencv.
"""
import datetime as dt
import json
import random
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import pandas as pd

R = Path(sys.argv[1]).resolve()
SALIDA = Path(__file__).resolve().parents[1] / "datos" / "historias.json"


def version(repo):
    return subprocess.run(["git", "-C", str(R / repo), "log", "-1", "--format=%h"], capture_output=True, text=True).stdout.strip()


def futbol():
    q = pd.read_csv(R / "futbol/runs/prueba_final/pronosticos.csv.gz")
    q = q[q.mercado == "1x2"]
    g = q.assign(t=np.minimum((q.modelo * 10).astype(int), 9)).groupby("t").agg(
        dijo=("modelo", "mean"), paso=("ocurrio", "mean"), n=("ocurrio", "size"))
    r = json.loads((R / "futbol/runs/prueba_final/resultado.json").read_text(encoding="utf-8"))
    return {"calibracion": [[round(a, 4), round(b, 4), int(n)] for a, b, n in g.itertuples(index=False)],
            "partidos": r["partidos"], "mercados": {k: {"mejora": round(m["mejora_pct"], 2), "p": m["p_holm"]}
                                                    for k, m in r["mercados"].items()}}


def vektor():
    d = json.loads((R / "laboratorio-escenarios/web/datos.json").read_text(encoding="utf-8"))
    usd = d["rango"]["USD"]
    return {"sello": d["sello"], "nivel": usd["nivel"], "origen": usd["origen"], "historia": d["historia"]["USD"],
            "rangos": {h: [x["p2_5"], x["p25"], x["p75"], x["p97_5"]] for h, x in usd["horizontes"].items()},
            "semaforo": {k: [v["estado"] == "respaldado" for v in x.values()] for k, x in d["evidencia"].items()},
            "horizontes": list(d["evidencia"]["USD"])}


def nowmarket():
    s = (R / "nowmarket/docs/demo/mercado.html").read_text(encoding="utf-8")
    d, _ = json.JSONDecoder().raw_decode(s[s.index("const D = ") + 10:])
    p = {x["nombre"]: x for x in d["productos"]}
    elegidos = ["Cebolla junca Aquitania", "Zanahoria", "Remolacha", "Papa parda pastusa", "Habichuela", "Mango Tommy"]
    c = json.loads((R / "nowmarket/models/registro/seleccion.json").read_text(encoding="utf-8"))["seleccion"]["1"]
    return {"mes": d["mes"], "total": len(d["productos"]),
            "estados": pd.Series([x["estado"] for x in d["productos"]]).value_counts().to_dict(),
            "productos": [{k: p[n][k] for k in ("nombre", "precio", "mediana", "var12", "estado")} for n in elegidos],
            "candidatos": [{"modelo": x["modelo"], "mejora": x["mejora"], "ic90": x["ic90"]} for x in c["candidatos"]]}


def billive():
    sys.path.insert(0, str(R / "billive/src"))
    from factura_viva.pipeline import procesar
    from factura_viva.sinteticos import proyecto_demo
    raiz = proyecto_demo(Path(tempfile.mkdtemp()), False)
    procesar(raiz, pedir_clave=lambda n: None)
    sal = raiz / "data/procesado"
    leer = lambda n: pd.read_csv(sal / n, sep=None, engine="python", encoding="utf-8-sig").replace({np.nan: None}).to_dict("records")
    una = lambda n, *c: [{k: x[k] for k in c} for x in leer(n) if x.get("numero") == "SUP1001"]
    return {"factura": una("facturas.csv", "numero", "fecha", "emisor_nombre", "valor_bruto", "impuestos", "total_pagar",
                           "medio_pago", "renta_estado")[0],
            "lineas": una("lineas.csv", "descripcion", "cantidad", "valor_sin_impuestos", "categoria"),
            "chequeos": [x for x in leer("chequeos_facturas.csv") if "SUP1001" in str(x)], "renta": leer("renta_resumen.csv")}


def leaveby():
    d = pd.read_parquet(R / "leaveby/data/publicado/validaciones/2026/12/validaciones_troncal_20261216.parquet")
    d = d[d.desglose == "total"]
    nombre = d.estacion_parada.str.replace(r"^\(\d+\)\s*", "", regex=True)
    m = d.assign(n=nombre).pivot_table(index="n", columns="franja", values="validaciones", aggfunc="sum").fillna(0)
    franjas = [f"{h:02d}:{q:02d}" for h in range(4, 22) for q in (0, 15, 30, 45)]
    m = m.reindex(columns=franjas, fill_value=0)
    m = m[m.sum(axis=1) > 0]
    # Orden por la hora media de entrada: arriba, las estaciones de donde se sale temprano
    media = (m * np.arange(len(franjas))).sum(axis=1) / m.sum(axis=1)
    m = m.loc[media.sort_values().index]
    f = m.div(m.max(axis=1), axis=0)
    return {"dia": "2026-12-16", "franjas": franjas, "estaciones": list(m.index), "total": int(m.to_numpy().sum()),
            "suma": m.sum().astype(int).tolist(), "matriz": (f * 99).round().astype(int).to_numpy().tolist()}


def nomina():
    sys.path.insert(0, str(R / "nomina-clara/src"))
    from nomina_clara.turnos import Turno, liquidar_turnos, total_recargos
    SAL = 1_750_905
    casos = []
    for dia in (dt.date(2025, 6, 8), dt.date(2025, 12, 28), dt.date(2026, 8, 2), dt.date(2027, 8, 1)):
        ini = dt.datetime.combine(dia, dt.time(14))
        lineas = liquidar_turnos([Turno(ini, ini + dt.timedelta(hours=8))], SAL)
        casos.append({"dia": dia.isoformat(), "total": float(total_recargos(lineas)),
                      "lineas": [{"concepto": x.concepto, "horas": x.minutos / 60, "recargo": float(x.recargo),
                                  "valor": float(x.valor)} for x in lineas]})
    return {"salario": SAL, "turno": "domingo de 2 p. m. a 10 p. m.", "casos": casos}


def mirada():
    sys.path[:0] = [str(R / "visual-follower"), str(R / "visual-follower/tools")]
    import simulate as s
    cfg = s.Config()
    tr = s.Truth(noise_px=0.25, bias_mm=0.0, bias_shape="wave", pursuit_error=0.012)
    rng = np.random.default_rng(3)
    model, naive, _ = s.calibrate(tr, cfg, rng)
    tabla = s.evaluate(model, naive, tr, cfg, rng)
    n, uv = 160, None
    uv = np.tile([0.5, 0.5], (n, 1))
    r, t = s.head_state(n, rng, yaw=20)
    px = s.render(uv, r, t, tr, rng)
    por, ok = s.geometric_feature(px, cfg)
    e = np.array(s.SCREEN_PX, float)
    return {"tabla": [[a, round(b), round(c)] for a, b, c, _ in tabla],
            "clasico": ((naive.predict(s.naive_feature(px))) * e).round().astype(int).tolist(),
            "geometria": ((model.predict(por[ok])) * e).round().astype(int).tolist()}


def quietwatch():
    sys.path.insert(0, str(R / "quietwatch"))
    from anomalies import is_leaking
    from config import Config
    from tools import calibrate as c
    random.seed(20261103)
    casos = {n: hacer() for n, _, hacer in c.scenarios(1)}
    r = {k: {"serie": [round(float(v), 1) for v in casos[n]], "alerta": bool(is_leaking(casos[n], Config()))}
         for k, n in (("fuga", "fuga 4 MB/min + ruido"), ("cache", "caché que se aplana"))}
    return r


def escotogenico():
    import uproot
    t = uproot.open(R / "proyect-scotogenic-model/Results/Scan's Files/Results_Chains_Final.root")["ScanTree"]
    nombres = [b.name for b in t.branches]
    a = {n: t.branches[nombres.index(n)].array(library="np").ravel() for n in ("MDM", "Omega_h2", "MX01", "MP01", "MEtI")}
    # El candidato es la partícula cuya masa coincide con la de la materia oscura
    cual = np.argmin(np.abs(np.column_stack([a["MX01"], a["MP01"], a["MEtI"]]) - a["MDM"][:, None]), axis=1)
    o = a["Omega_h2"]
    rng = np.random.default_rng(7)
    i = np.sort(rng.choice(len(o), 5200, replace=False))
    return {"escenarios": len(o), "muestra": len(i), "por_candidato": np.bincount(cual, minlength=3).tolist(),
            "dentro_1_sigma": float(np.mean(np.abs(o - 0.1199) <= 0.0012)),
            "puntos": [[round(float(m)), round(float(w), 4), int(c)] for m, w, c in zip(a["MDM"][i], o[i], cual[i])]}


if __name__ == "__main__":
    solo = sys.argv[2:] or None
    d = json.loads(SALIDA.read_text(encoding="utf-8")) if SALIDA.exists() else {}
    repos = {"futbol": "futbol", "vektor": "laboratorio-escenarios", "nowmarket": "nowmarket", "billive": "billive",
             "leaveby": "leaveby", "nomina": "nomina-clara", "mirada": "visual-follower", "quietwatch": "quietwatch",
             "escotogenico": "proyect-scotogenic-model"}
    for k, repo in repos.items():
        if solo is None or k in solo:
            d[k] = globals()[k]() | {"commit": version(repo)}
            print(k, len(json.dumps(d[k])))
    SALIDA.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":"), default=float) + "\n", encoding="utf-8", newline="\n")
