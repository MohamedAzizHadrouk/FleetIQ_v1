# Redesign « Gestion Clients » — journal des modifications

Branche : `redesign/gestion-clients` · Écran : `/backoffice/clients` (profil Admin TUNAV)
Toutes les données affichées sont fictives (store React de l'application).

---

## Résumé

| Version | Contenu |
|---|---|
| v1 | Nouvel écran React : liste unique, indicateurs-filtres, fiche en panneau latéral, états, mobile, Poppins |
| v2 | Retour de la vue **BI** (répartition par propriétaire) dans le nouvel écran |
| v3 | Filtre **Revendeur** en cascade + **filtres avancés** (Pack, Échéance, Dernière connexion, Équipements) |
| v4 | Vue BI enrichie : **Échéances des 6 prochains mois**, **Activité des utilisateurs**, **Répartition par pack**, **Clients prioritaires** |

---

## v1 — Nouvel écran Gestion Clients

### Liste des clients
- **Une seule liste de tous les clients** (fin des tableaux imbriqués dans les lignes Tunav / revendeurs).
- Colonnes : Client (nom, type, e-mail) · Propriétaire · Équipements connectés · Échéance · Statut · Dernière connexion · Actions.
- **Tri** par Client, Équipements connectés et Échéance (clic sur l'en-tête).
- **Toute la ligne est cliquable** : elle ouvre la fiche client.
- **Actions visibles** sur chaque ligne : Modifier, Paiement (libellé + info-bulle ; icône seule sur écran moyen).
- Pagination 10 / 25 / 50 avec « 1–10 sur N ».

### Couleurs et statuts
- Statut d'abonnement limité à **Actif** / **Bloqué**, toujours avec pictogramme et info-bulle explicative.
- « Non actif » remplacé par une information claire : la **dernière connexion** (colonne + fiche).
- Équipements connectés : **chiffres en couleur neutre**, seule la barre porte l'état (vert = tous connectés, orange = partiel, rouge = aucun).
- Échéance : date + étiquette uniquement quand il faut agir (**J-x** orange sous 30 jours, **Expiré · blocage J-x** rouge).

### Indicateurs = filtres rapides
- 5 cartes cliquables : Tous les clients · Actifs · Bloqués · Échéance ≤ 30 j · Équipements hors ligne.
- Le **périmètre** est affiché au-dessus (« Périmètre : … ») et les chiffres **suivent la recherche et les filtres**.
- Clic sur une carte = filtre la liste ; nouveau clic = retour à « Tous ».

### Recherche et filtres
- Recherche instantanée sur nom, e-mail, téléphone, ville, propriétaire (sans tenir compte des accents) ; raccourci clavier **/**.
- Filtres Propriétaire et Type.
- **Puces des filtres actifs** (retrait un par un) + bouton **Réinitialiser** + nombre de résultats.

### Fiche client (panneau latéral)
- S'ouvre à droite : la liste reste visible derrière.
- En-tête : identité, statut, type, propriétaire + **actions principales** (Modifier, Paiement / blocage, Équipements).
- Synthèse : Échéance, Équipements connectés, Dernière connexion, Client depuis.
- Encadré **À traiter** (motifs et action conseillée, calculés par `computeClients`).
- Onglets : **Ses clients** (revendeur uniquement, clic = ouvre la fiche du client) · Équipements (état de chaque boîtier) · Informations (Contact, Abonnement et configuration, Compte).
- Clavier : focus sur « Fermer » à l'ouverture, **Échap** ferme, le focus revient à la ligne.

### États de l'interface
- **Chargement** : squelette aux dimensions du tableau.
- **Erreur** : message + bouton **Réessayer** (filtres conservés).
- **Liste vide** : message + bouton **Ajouter un client**.
- **Aucun résultat** : message + bouton **Réinitialiser les filtres**.
- **Confirmation** : notification (toast) après ajout, modification, paiement ou blocage. Le message existait dans le code (`saveNotice`) mais n'était jamais affiché.

### Petits écrans
- < 768 px : liste en **cartes**, filtres repliés derrière un bouton « Filtres », indicateurs en défilement horizontal, fiche en plein écran.
- 1024 px : plus de défilement horizontal (colonnes secondaires regroupées).

### Design system
- Composants réutilisés : `Button`, `Input`, `Select`, `StatusTag`, `Toast`, fenêtres `Modal` existantes (Ajouter, Modifier, Paiement, Équipements).
- Jetons TUNAV (couleurs, rayons, hauteurs de contrôle, ombres).
- **Poppins** chargée via `@fontsource/poppins` et appliquée à cet écran.
  ⚠️ `src/index.css` impose la police système en graisse 400 sur toute l'application (`--fiq-ui-font`). Pour passer toute l'application en Poppins, il suffit de changer cette variable — à valider avec l'équipe.

### Démo
- Ancien écran (comparaison) : `/backoffice/clients?ancien=1`
- États forcés : `?etat=chargement` · `?etat=erreur` · `?etat=vide`
- Ouvrir une fiche directement : `?client=<id>`

---

## v2 — Vue BI

- Interrupteur **BI** dans l'en-tête (état mémorisé dans le navigateur).
- **Propriétaires** : étiquettes Tous / Tunav (direct) / chaque revendeur avec leur nombre de clients ; un clic filtre toute la page (indicateurs, graphiques, liste).
- **Répartition des clients** : anneau + légende (nombre et %).
- **Équipements par propriétaire** : histogramme (clic = filtre).
- **Connectés · Bloqués · Échéances ≤ 30 j** : tableau par propriétaire, teinte plus soutenue = valeur à surveiller.
- Bascule **Graphiques / Tableau**.

---

## v3 — Filtres demandés

### Filtre Revendeur en cascade (demande de l'équipe)
- Type = **Revendeurs** → un second menu **Revendeur** apparaît à la place de Propriétaire : « Tous les revendeurs » ou « Réseau FleetPro Sfax », « Réseau MyCom »…
- Choisir un revendeur affiche **son réseau** : le compte revendeur (épinglé en tête) + tous ses clients. Les indicateurs suivent.
- Puce « Réseau : FleetPro Sfax » ; la retirer revient à la liste des revendeurs.
- Changer de type remet le filtre dépendant à zéro (plus de combinaison contradictoire comme « Propriétaire : Tunav (direct) + Revendeurs »).
- Un clic sur un propriétaire dans la vue BI sort automatiquement du mode Revendeurs.

### Filtres avancés (« Plus de filtres »)
Bouton avec compteur ; le panneau reste ouvert tant qu'un filtre avancé est actif.

| Filtre | Valeurs | Utilité |
|---|---|---|
| Pack | Tous / FleetIQ Pro / Secure / Vision / Mechanic… | Cibler une offre |
| Échéance | Expiré (avant blocage) · ≤ 15 j · ≤ 30 j · ≤ 60 j · > 60 j | Préparer les relances de renouvellement |
| Dernière connexion | Connecté ces 7 derniers jours · Aucune connexion depuis 30 j · Jamais connecté | Repérer les clients qui n'utilisent pas la plateforme |
| Équipements | Tous connectés · Au moins un hors ligne · Au moins un jamais connecté · Sans équipement | Préparer les interventions SAV / installations |

Chaque filtre actif apparaît en puce et se combine avec la recherche, le type / revendeur et les indicateurs.

---

## v4 — Vue BI enrichie

Quatre blocs ajoutés sous les graphiques ; ils suivent le propriétaire choisi et chaque clic agit sur la liste.

| Bloc | Question à laquelle il répond | Clic |
|---|---|---|
| Échéances des 6 prochains mois | Combien de clients (et d’équipements) à renouveler, et quand ? Mois en cours en orange. | Filtre la liste sur le mois (puce « Échéance en … ») |
| Activité des utilisateurs | Les clients utilisent-ils la plateforme ? Tranches : ≤ 7 j · 8–30 j · > 30 j · jamais | Filtre « Dernière connexion » |
| Répartition par pack | Quelles offres portent le parc ? Équipements et clients par pack | Filtre « Pack » |
| Clients prioritaires | Qui traiter en premier ? Compteurs critiques / à risque + 6 clients, motif et action conseillée | Ouvre la fiche client |

- « Clients prioritaires » s’appuie sur les motifs déjà calculés par `computeClients` (blocage proche, équipements jamais connectés, inactivité…). Les clients encore actifs passent devant les clients déjà bloqués : ce sont ceux qu’on peut encore retenir.
- Le filtre « Dernière connexion » utilise désormais 4 tranches sans chevauchement : ≤ 7 j, 8–30 j, > 30 j, jamais connecté.

---

## Fichiers

| Fichier | Statut | Rôle |
|---|---|---|
| `src/backoffice/components/clients/redesign/ClientsRedesign.tsx` | nouveau | Page : en-tête, BI, indicateurs, recherche, filtres, tableau, cartes mobiles, pagination |
| `src/backoffice/components/clients/redesign/ClientsBiPanel.tsx` | nouveau (v2) | Vue BI |
| `src/backoffice/components/clients/redesign/ClientsBiInsights.tsx` | nouveau (v4) | Blocs BI : échéances, activité, packs, prioritaires |
| `src/backoffice/components/clients/redesign/ClientDrawer.tsx` | nouveau | Fiche client en panneau latéral |
| `src/backoffice/components/clients/redesign/ClientsStates.tsx` | nouveau | Chargement, erreur, vide |
| `src/backoffice/components/clients/redesign/cells.tsx` | nouveau | Cellules Statut / Équipements / Échéance, utilitaires |
| `src/backoffice/pages/ClientsPage.tsx` | modifié | Affiche le nouvel écran (`?ancien=1` = ancien), branche les fenêtres existantes, affiche le toast, paramètres de démo |
| `src/index.tsx` | modifié | Chargement de Poppins |
| `package.json`, `package-lock.json` | modifiés | Ajout de `@fontsource/poppins` |
| `docs/CHANGELOG-redesign-gestion-clients.md` | nouveau | Ce document |

Aucune autre page ni aucune donnée n'a été modifiée.

---

## Points à valider avec l'équipe
1. Police : Poppins sur toute l'application (changer `--fiq-ui-font`) ou seulement sur cet écran ?
2. Fenêtre d'échéance des indicateurs : 30 jours fixe, ou réglable (15 / 30 / 60) ?
3. Filtres dans l'URL (liens partageables vers une liste filtrée) : à ajouter ?
