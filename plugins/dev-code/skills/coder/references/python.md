# Python

## Pièges
- Valeur par défaut modifiable (`def f(x=[])`) : partagée entre les appels. `None`, puis création à l’intérieur.
- `except:` nu attrape aussi Ctrl-C. Nomme l’exception, garde la cause avec `raise … from e`.
- Argent en `float` : `Decimal` créé depuis du texte, ou des centimes.
- `datetime.now()` sans fuseau : `datetime.now(UTC)`.
- `open()` sans `with` laisse le fichier ouvert. Précise `encoding="utf-8"`, sinon Windows choisit autre chose.
- Une fermeture dans une boucle voit la dernière valeur : `lambda x=x: …`.
- `zip` coupe en silence : `strict=True`.
- `assert` disparaît avec `-O` : pas pour vérifier une entrée.

## Ce qui expose
`pickle`, `yaml.load` et `eval` sur ce qui vient de dehors ; `shell=True` avec une valeur ; requête SQL en f-string ; chemin construit avec un nom reçu (résous-le, puis vérifie qu’il reste dans le dossier) ; `requests` sans `timeout`.

## Style
- Types sur les fonctions publiques : `list[str]`, `X | None`. `dataclass(frozen=True, slots=True)` pour une valeur, Pydantic à la frontière.
- `pathlib`, `logging` plutôt que `print` dans un service, générateur pour un gros fichier.
- Asynchrone : aucun appel bloquant dans une coroutine ; `asyncio.to_thread` ou un client asynchrone. `TaskGroup` plutôt que des tâches lâchées.
- FastAPI : `Depends` pour la session et les droits, un modèle de sortie distinct du modèle de base pour ne pas laisser fuir un champ.
- Django : `select_related` et `prefetch_related` contre les requêtes en cascade.

## Essais
`pytest`, avec `fixture` et `parametrize`. `tmp_path` et `monkeypatch` plutôt que des bricolages. Remplace l’objet **là où il est utilisé**, avec `autospec=True`. `pytest.raises(…, match=…)`.

## Contrôles
`ruff check .` et `ruff format --check .` remplacent black, isort et flake8, sauf si le projet les a encore. `mypy .` ou `pyright`. `pytest -q`. `pip-audit` pour les failles connues. Avec uv : `uv run` devant chacun.
