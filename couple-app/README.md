# Ma Vie — app privée du couple (PWA)

App iPhone (ajoutée à l'écran d'accueil) pour Cleyton et Garence : quêtes, carte des souvenirs,
budget, agenda, XP du couple et trophées. Style « monde ouvert », Paris au crépuscule.

- **En ligne :** https://duo-paris-cg.netlify.app (Netlify, projet `duo-paris-cg`)
- **Back :** Supabase, projet `duo-couple` (`cqdlxnitxkfpskatkoud`, région Paris)
- `web/` : l'app (HTML/JS sans build). `mockup/` : la maquette validée.
- `supabase/functions/notify` : envoi des notifications Web Push + rappels d'agenda (cron toutes les 5 min).
- `supabase/migrations` : schéma, règles d'accès (RLS), stockage photos, cron.

## Sécurité
- Seules les adresses de la table `members` peuvent créer un compte (déclencheur sur `auth.users`)
  et lire/écrire les données (RLS sur toutes les tables, bucket `photos` privé).
- Les clés VAPID privées et le secret du cron sont dans `private.config`, hors API.

## Réglages à faire une fois (tableau de bord)
1. **Supabase › SQL** : renseigner les e-mails
   `update members set email = '...' where slot = 'c';` puis `... where slot = 'g';`
2. **Supabase › Authentication › URL Configuration** : Site URL = `https://duo-paris-cg.netlify.app`,
   ajouter la même adresse dans Redirect URLs.
3. **Supabase › Authentication › Emails › Magic Link** : ajouter le code dans le modèle, par ex.
   `<h2>Ton code Duo : {{ .Token }}</h2><p>Ou <a href="{{ .ConfirmationURL }}">connecte-toi ici</a>.</p>`
   (sur iPhone, l'app installée ne partage pas la session de Safari : il faut taper le code).
4. **Netlify › Project configuration › Access & security › Visitor access** : désactiver
   « Netlify team login » pour que Garence (et l'app installée) puissent ouvrir le site.

## Déployer une nouvelle version
Depuis `web/` : `netlify deploy --prod --dir . --site 4529aaa7-08aa-46fa-b135-e7e8ca4fa5f7`.
Pensez à changer `VERSION` dans `sw.js` quand vous modifiez la liste des fichiers.

## Ma Vie (personnalisation)
- Compteur « Jour X ensemble » depuis le 11/11/2025 ; chaque 11 du mois, mission « Mensiversaire » créée automatiquement + notification.
- Catégories : Resto (lieu, plat, note /5 → épinglé sur la carte), Salle, Ciné, Abbaye, Apéro, Libre.
- Carte : Paris + Abbaye des Vaux de Cernay, restos testés.
- Badges : Critique gastronomique, Duo de choc, Cinéphiles, Bulles d’or, Collègues & amoureux, Fou rire (secret).
