#!/usr/bin/env python3
"""Piloter un notebook Google Colab ouvert dans Chrome, depuis le terminal.

  colab.py pont                        démarre le pont local (à laisser tourner en arrière-plan)
  colab.py adresse [lien du notebook]  donne l’adresse à ouvrir dans Chrome pour relier l’onglet
  colab.py etat                        dit si un onglet est relié
  colab.py lancer <fichier.py>         exécute un fichier dans le notebook et rend sa sortie
  colab.py lancer -c '<code>'          pareil, avec du code court ; « ! » et « % » marchent comme dans une cellule
  colab.py envoyer <local> <distant>   dépose un fichier sur la machine Colab
  colab.py recevoir <distant> <local>  rapporte un fichier, contrôlé par son empreinte

Le pont parle le protocole du serveur officiel (googlecolab/colab-mcp). Il n’écoute que sur 127.0.0.1, avec un jeton tiré au sort,
et n’accepte que les pages de colab.research.google.com."""
import asyncio, base64, hashlib, json, os, secrets, sys, time, uuid
from pathlib import Path

BOITE = Path(os.environ.get("COLAB_PONT", Path.home() / ".cache/colab-pont"))
VIDE = "https://colab.research.google.com/notebooks/empty.ipynb"
MORCEAU = 3_000_000  # octets par cellule : au-delà, l’onglet devient lent
ORIGINES = ["https://colab.research.google.com", "https://colab.google.com"]


def fin(message):
    print(message, file=sys.stderr)
    sys.exit(1)


# --- le pont -------------------------------------------------------------------------------------------------------------------
async def pont():
    import websockets
    jeton, attentes, numero, occupe = secrets.token_urlsafe(16), {}, 0, asyncio.Lock()

    async def garde(connexion, requete):
        permis = f"access_token={jeton}" in requete.path or requete.headers.get("Authorization") == f"Bearer {jeton}"
        return None if permis else connexion.respond(403, "refus\n")

    async def demander(ws, methode, params=None, delai=6 * 3600):
        nonlocal numero
        numero += 1
        attente = attentes[numero] = asyncio.get_running_loop().create_future()
        await ws.send(json.dumps({"jsonrpc": "2.0", "id": numero, "method": methode, "params": params or {}}))
        return await asyncio.wait_for(attente, delai)

    async def lire(ws):
        try:
            async for brut in ws:
                d = json.loads(brut)
                if "id" in d and ("result" in d or "error" in d):
                    attente = attentes.pop(d["id"], None)
                    if attente and not attente.done():
                        attente.set_result(d)
                elif d.get("method") == "ping":
                    await ws.send(json.dumps({"jsonrpc": "2.0", "id": d["id"], "result": {}}))
        finally:
            # Onglet fermé ou rechargé : personne ne doit attendre une réponse qui ne viendra plus.
            for attente in attentes.values():
                if not attente.done():
                    attente.set_result({"error": "onglet détaché pendant le travail"})
            attentes.clear()

    async def session(ws):
        if occupe.locked():
            return await ws.close(1013, "un autre onglet est déjà relié")
        async with occupe:
            lecteur = asyncio.create_task(lire(ws))
            await demander(ws, "initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "pont-colab", "version": "1"}}, 60)
            await ws.send(json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}))
            outils = await demander(ws, "tools/list", {}, 60)
            (BOITE / "relie").write_text(" ".join(o["name"] for o in outils["result"]["tools"]), "utf-8")
            print("RELIÉ", flush=True)
            try:
                while not lecteur.done():
                    for ordre in sorted(BOITE.glob("*.ordre")):
                        d = json.loads(ordre.read_text("utf-8"))
                        ordre.unlink()
                        reponse = await demander(ws, "tools/call", {"name": d["outil"], "arguments": d["args"]})
                        ecrire(ordre.with_suffix(".reponse"), json.dumps(reponse, ensure_ascii=False))
                    await asyncio.sleep(0.1)
            finally:
                (BOITE / "relie").unlink(missing_ok=True)
                print("DÉTACHÉ", flush=True)

    BOITE.mkdir(parents=True, exist_ok=True)
    BOITE.chmod(0o700)
    for reste in BOITE.iterdir():
        reste.unlink()
    async with websockets.serve(session, "127.0.0.1", 0, subprotocols=["mcp"], origins=ORIGINES, process_request=garde, max_size=256 * 2**20, ping_interval=None) as serveur:
        port = serveur.sockets[0].getsockname()[1]
        ecrire(BOITE / "adresse", f"mcpProxyToken={jeton}&mcpProxyPort={port}")
        print("PONT OUVERT", port, flush=True)
        try:
            await asyncio.Future()
        finally:
            for reste in BOITE.iterdir():
                reste.unlink()


def ecrire(chemin, texte):
    """Le fichier n’apparaît qu’entier : l’autre côté ne lit jamais une moitié d’ordre."""
    brouillon = chemin.with_suffix(".brouillon")
    brouillon.touch(0o600)
    brouillon.write_text(texte, "utf-8")
    brouillon.replace(chemin)


# --- les ordres ----------------------------------------------------------------------------------------------------------------
def appeler(outil, **args):
    if not (BOITE / "relie").exists():
        fin("Aucun onglet relié. Ouvrir dans Chrome l’adresse donnée par « colab.py adresse », puis cliquer « Connect ».")
    ordre = BOITE / f"{time.time_ns()}-{uuid.uuid4().hex[:4]}.ordre"
    ecrire(ordre, json.dumps({"outil": outil, "args": args}))
    reponse = ordre.with_suffix(".reponse")
    while not reponse.exists():
        if not (BOITE / "adresse").exists():
            fin("Le pont s’est arrêté.")
        time.sleep(0.1)
    d = json.loads(reponse.read_text("utf-8"))
    reponse.unlink()
    if "error" in d or d["result"].get("isError"):
        fin(f"Colab a refusé : {json.dumps(d, ensure_ascii=False)[:600]}")
    return "\n".join(c.get("text", "") for c in d["result"]["content"])


def executer(code):
    """Une cellule neuve en tête du notebook, effacée ensuite. Rend (texte, réussi)."""
    cellule = json.loads(appeler("add_code_cell", cellIndex=0, language="python", code=code))
    cellule = cellule["newCellId"] if isinstance(cellule, dict) else cellule
    try:
        sorties = json.loads(appeler("run_code_cell", cellId=cellule)).get("outputs", [])
    finally:
        appeler("delete_cell", cellId=cellule)
    texte, reussi = [], True
    for s in sorties:
        if s["output_type"] == "error":
            reussi = False
            texte.append("\n".join(s.get("traceback") or [s.get("ename", ""), s.get("evalue", "")]))
        else:
            t = s.get("text") or (s.get("data") or {}).get("text/plain") or ""
            texte.append(t if isinstance(t, str) else "".join(t))
    return "".join(texte), reussi


def exiger(code):
    texte, reussi = executer(code)
    if not reussi:
        fin(texte)
    return texte


def envoyer(local, distant):
    donnees = Path(local).read_bytes()
    exiger(f"import pathlib\npathlib.Path({distant!r}).parent.mkdir(parents=True, exist_ok=True)\nopen({distant!r}, 'wb').close()")
    for i in range(0, len(donnees), MORCEAU):
        exiger(f"import base64\nwith open({distant!r}, 'ab') as f: f.write(base64.b64decode('{base64.b64encode(donnees[i:i + MORCEAU]).decode()}'))")
        print(f"{min(i + MORCEAU, len(donnees)) / 1e6:.1f} / {len(donnees) / 1e6:.1f} Mo", file=sys.stderr)
    recu = exiger(f"import hashlib\nprint(hashlib.sha256(open({distant!r}, 'rb').read()).hexdigest())").strip()
    if recu != hashlib.sha256(donnees).hexdigest():
        fin("Fichier abîmé pendant l’envoi : recommencer.")


def recevoir(distant, local):
    taille, empreinte = exiger(f"import hashlib\nd = open({distant!r}, 'rb').read()\nprint(len(d), hashlib.sha256(d).hexdigest())").split()
    donnees = b""
    while len(donnees) < int(taille):
        donnees += base64.b64decode(exiger(f"import base64\nf = open({distant!r}, 'rb'); f.seek({len(donnees)})\nprint(base64.b64encode(f.read({MORCEAU})).decode())"))
        print(f"{len(donnees) / 1e6:.1f} / {int(taille) / 1e6:.1f} Mo", file=sys.stderr)
    if hashlib.sha256(donnees).hexdigest() != empreinte:
        fin("Fichier abîmé pendant le retour : recommencer.")
    Path(local).write_bytes(donnees)


def main(args):
    match args:
        case ["pont"]:
            try:
                asyncio.run(pont())
            except KeyboardInterrupt:
                pass
        case ["adresse", *lien]:
            if not (BOITE / "adresse").exists():
                fin("Le pont ne tourne pas : lancer « colab.py pont » en arrière-plan.")
            print((lien[0].split("#")[0] if lien else VIDE) + "#" + (BOITE / "adresse").read_text("utf-8"))
        case ["etat"]:
            print("relié" if (BOITE / "relie").exists() else "pont ouvert, aucun onglet relié" if (BOITE / "adresse").exists() else "pont fermé")
        case ["lancer", "-c", code]:
            texte, reussi = executer(code)
            print(texte)
            sys.exit(not reussi)
        case ["lancer", fichier]:
            texte, reussi = executer(Path(fichier).read_text("utf-8"))
            print(texte)
            sys.exit(not reussi)
        case ["envoyer", local, distant]:
            envoyer(local, distant)
        case ["recevoir", distant, local]:
            recevoir(distant, local)
        case _:
            fin(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
