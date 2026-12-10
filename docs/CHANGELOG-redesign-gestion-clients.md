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
| v11 | Clients bloqués en tableau compact paginé, retrait du « Total réseau » |
| v10 | Vue BI : tous les clients bloqués avec pagination, retrait de « Répartition par pack » |
| v9 | Vue BI : **Synthèse par propriétaire** (clients, équipements, total réseau) + bloc **Clients bloqués** |
| v8 | Packs réservés aux **clients directs Tunav** + badges de pack premium |
| v7 | Statut **Non actif** (indicateur, filtre, étiquette) + colonne **Pack** |
| v6 | Barre de filtres épurée : icônes Filtres / Réinitialiser, badge de résultats, menus synchronisés avec les indicateurs, actions en icônes |
| v5 | Retours équipe : filtre **Statut**, colonne **Nb de clients**, action **Voir la fiche** (œil) |
| v4 | Vue BI enrichie : **Échéances des 6 prochains mois**, **Activité des utilisateurs**, **Répartition par pack**, **Clients prioritaires** (les deux derniers remplacés en v9 / v10) |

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

## v5 — Retours de l'équipe (éléments de l'ancien écran rétablis)

| Élément | Comportement dans le nouvel écran |
|---|---|
| Filtre **Statut** | Tous les statuts / Actifs (non bloqués) / Bloqués. Synchronisé avec les indicateurs Actifs et Bloqués : choisir « Bloqués » sélectionne aussi la carte Bloqués, et inversement (une seule source de vérité). |
| Colonne **Nb de clients** | Pour un revendeur : « 16 clients » ; un clic affiche son réseau (Type = Revendeurs + Réseau du revendeur). Pour un client final : « — ». Sur mobile, le nombre apparaît sous le nom du revendeur. |
| Action **Voir la fiche** (œil) | Premier bouton des actions de chaque ligne, à côté de Modifier et Paiement ; ouvre la fiche en panneau latéral. |

Ajustements de mise en page pour garder le tableau sans défilement horizontal à 1024, 1280 et 1440 px : la colonne Propriétaire passe sous le nom du client en dessous de 1536 px, libellés d'en-tête raccourcis sur écran moyen, indicateurs sur 3 colonnes en dessous de 1280 px.

---

## v6 — Barre de filtres épurée (retours équipe)

**Filtres et réinitialisation**
- « Plus de filtres » devient un **bouton icône Filtres** (curseurs) : il ouvre / ferme la ligne Pack · Échéance · Dernière connexion · Équipements (et, sur mobile, tous les filtres).
- Quand un filtre ou une recherche est actif, un **badge bleu sur l'icône affiche le nombre de résultats**.
- **Réinitialiser** devient un **bouton icône** placé à côté, **visible uniquement quand un filtre est appliqué**.
- La ligne de puces (« Échéance ≤ 30 j × », « 17 résultats ») est supprimée : l'état des filtres se lit directement dans les menus et les indicateurs. Le nombre de résultats reste annoncé aux lecteurs d'écran.

**Indicateurs et menus synchronisés (une seule source de vérité)**
| Indicateur | Menu correspondant |
|---|---|
| Actifs / Bloqués | Statut : Actifs (non bloqués) / Bloqués |
| Échéance ≤ 30 j | Échéance : Dans 30 jours ou moins |
| Équipements hors ligne | Équipements : Au moins un hors ligne |

- Cliquer un indicateur règle le menu (et ouvre la ligne des filtres pour le montrer) ; changer le menu sélectionne l'indicateur. « Tous les clients » efface ces trois filtres.
- Plusieurs indicateurs peuvent être actifs ensemble (ex. Bloqués + Échéance ≤ 30 j).
- Chaque indicateur compte avec tous les autres filtres sauf le sien, pour rester lisible quand on en combine plusieurs.
- « Dans 15 / 30 / 60 jours ou moins » inclut les abonnements expirés encore en délai de grâce (les plus urgents), comme l'indicateur.
- Le mois choisi dans la vue BI s'affiche dans le menu Échéance (« En février 2027 »).

**Actions de ligne** : Voir · Modifier · Paiement en **icônes seules** à toutes les tailles d'écran (info-bulle et libellé pour lecteur d'écran conservés).

---

## v7 — Statut « Non actif » et colonne Pack (retours équipe)

**Trois statuts, chacun défini**
| Statut | Règle | Étiquette |
|---|---|---|
| Actif | abonnement en cours **et** connexion ces 3 derniers jours | verte |
| Non actif | abonnement en cours **mais** aucune connexion depuis plus de 3 jours (ou jamais connecté) | orange |
| Bloqué | accès suspendu (paiement ou abonnement expiré) | rouge |

- Seuil de 3 jours = règle de l'écran précédent (`ACTIVITY_DAYS`), centralisé dans `INACTIVITY_DAYS` (`cells.tsx`) pour l'ajuster facilement.
- Nouvel indicateur **Non actifs** (6 indicateurs : Tous · Actifs · Non actifs · Bloqués · Échéance ≤ 30 j · Équip. hors ligne).
- Filtre **Statut** : Tous / Actifs / Non actifs / Bloqués, synchronisé avec les indicateurs.
- L'étiquette porte une info-bulle qui explique la règle ; la fiche client utilise le même statut.

**Colonne Pack**
- Colonne contextuelle : **Pack** pour un client final (ex. « Pro », « Mechanic » ; « +1 » s'il en a plusieurs, liste complète en info-bulle), **nombre de clients** pour un revendeur.
- En-tête selon le Type choisi : « Pack » (Clients finaux), « Nb de clients » (Revendeurs), « Pack / Clients » (Tous).
- En dessous de 1280 px, le pack (ou le nombre de clients) passe sous le nom du client ; sur mobile il apparaît dans la carte.

---

## v8 — Packs : clients directs Tunav uniquement, badges premium

**Règle métier** : les packs FleetIQ ne concernent que les **clients directs Tunav**. Les revendeurs et leurs clients n'ont pas de pack Tunav.
- Colonne Pack : « — » pour un revendeur ou un client de revendeur (info-bulle explicative), « Sans pack » seulement pour un client direct sans offre.
- Quand le périmètre est un revendeur (Propriétaire = FleetPro Sfax, etc.), la colonne Pack / Clients est masquée : elle n'aurait que des tirets.
- Filtre Pack : options et résultats limités aux clients directs Tunav.
- Vue BI « Répartition par pack » : clients directs Tunav uniquement.
- Fiche client : pack(s) affiché(s) dans l'en-tête pour un client direct ; pas de pack pour les équipements des revendeurs.

**Badges premium** : chaque offre a son identité, réutilisée partout (tableau, fiche, vue BI).
| Offre | Pictogramme | Couleur |
|---|---|---|
| Pro | couronne | dégradé Bleu Royal → Bleu Ciel |
| Secure | bouclier | anthracite |
| Vision | œil | violet → Bleu Ciel |
| Mechanic | clé | ambre |
Une offre inconnue garde un badge neutre (pictogramme colis). Les barres de la vue BI reprennent la couleur de l'offre.

---

## v9 — Vue BI : synthèse par propriétaire et clients bloqués (retours équipe)

**Synthèse par propriétaire** (ancien tableau « Connectés · Bloqués · Échéances »)
| Colonne | Contenu |
|---|---|
| Propriétaire | pastille de couleur + type (« Clients directs et revendeurs » pour Tunav, « Revendeur ») |
| Clients | nombre + part du réseau (%) |
| Équipements | nombre + nombre connectés |
| Connectés | % avec teinte et mini-barre de progression |
| Bloqués | nombre · % (teinte rouge) |
| Échéances ≤ 30 j | nombre (teinte ambre) |
- Ligne **Total réseau** en pied de tableau.
- Clic sur une ligne = filtre la page sur ce propriétaire (inchangé).

**Clients bloqués** (remplace « Clients prioritaires »)
- Résumé : nombre de bloqués directs Tunav / chez des revendeurs, équipements concernés.
- Liste des 6 plus récents : initiales, **nom du client**, échéance et équipements, **propriétaire** en étiquette (« Tunav · direct » en bleu, ou nom du revendeur avec sa couleur de la vue BI).
- Clic sur un client = ouvre sa fiche (avec l'action Débloquer / paiement).
- **Voir tous les bloqués dans la liste** : règle le filtre Statut sur Bloqués et fait défiler jusqu'au tableau.
- État vide : « Aucun client bloqué dans ce périmètre ».

---

## v10 — Clients bloqués complets, sans « Répartition par pack » (retours équipe)

- **Clients bloqués** : tous les clients bloqués du périmètre sont listés (plus seulement les 6 plus récents), sur toute la largeur de la vue BI, en 2 colonnes sur grand écran.
- **Pagination** dès qu'il y a plus de 8 clients bloqués : « 1–8 sur 14 », boutons précédent / suivant, « 1 / 2 ». Retour automatique à la page 1 quand on change de propriétaire.
- Tout se consulte dans le bloc : plus de lien vers le tableau ; un clic sur un client ouvre directement sa fiche.
- Bloc **Répartition par pack** retiré de la vue BI (les packs restent visibles dans la colonne Pack et le filtre Pack de la liste).

---

## v11 — Clients bloqués en tableau, synthèse sans total (retours équipe)

**Clients bloqués** : la liste en deux colonnes est remplacée par un **tableau compact**, plus lisible et plus facile à parcourir.
| Colonne | Contenu |
|---|---|
| Client | initiales (rouge) + nom + type (client final / revendeur) |
| Propriétaire | étiquette « Tunav · direct » ou nom du revendeur |
| Échéance | date |
| Équipements | nombre (— pour un revendeur) |
| › | la ligne entière ouvre la fiche (souris ou clavier : Entrée) |
- **Pagination** par 5 lignes, affichée seulement quand il y a plus de 5 clients bloqués (« 1–5 sur 6 », précédent / suivant).
- « 6 au total » retiré : le nombre est déjà dans l'étiquette rouge en haut à droite.

**Synthèse par propriétaire** : ligne **Total réseau** retirée.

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
