# Cse-abbaye

Site du CSE de l’Abbaye des Vaux de Cernay (V2), en ligne sur https://hotelabbayecse.netlify.app.

Site statique, sans étape de build :

- `index.html` : toutes les pages (français et anglais ; l’essentiel en portugais et en espagnol), styles et scripts
- `img/` : images et PDF ; `films/` : animations ; `icones/` et `manifest.json` : icônes de l’application
- `og.jpg` : image d’aperçu lors du partage du lien
- `_headers` : en-têtes Netlify (cache, `noindex`)

Les fichiers de `img/` et `films/` sont mis en cache un an : pour en remplacer un, lui donner un nouveau nom et mettre à jour `index.html`.

Aperçu local : `python3 -m http.server 8000`, puis http://localhost:8000.
