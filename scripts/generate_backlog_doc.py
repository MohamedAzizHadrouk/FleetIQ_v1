from pathlib import Path
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from backlog_ui_details import UI_DETAILS

OUT = Path(__file__).resolve().parents[1] / 'Backlog_FleetIQ_interfaces_detail_UI_UX_v2.docx'

# Chaque entrée est une feature suivie des besoins visibles dans l'interface.
BACKLOG = [
 ('Administration', [
  ('Gestion des comptes', [
   ('Consulter les comptes', 'consulter la liste paginée des comptes, leur identité et leur périmètre d’accès afin de contrôler les utilisateurs de la flotte'),
   ('Consulter les indicateurs des comptes', 'voir le nombre total de comptes, les comptes actifs ce mois et les nouveaux comptes des trente derniers jours afin de suivre les accès'),
   ('Rechercher et filtrer les comptes', 'rechercher un compte par login ou nom et filtrer par département afin de retrouver rapidement un utilisateur'),
   ('Créer un compte', 'saisir le login, le prénom, le nom et un mot de passe confirmé afin d’enregistrer un nouvel utilisateur'),
   ('Définir le périmètre d’un compte', 'choisir toute la flotte, certains départements ou une spécialité afin de limiter le champ de suivi d’un utilisateur'),
   ('Définir les pages accessibles', 'sélectionner toutes les pages, un groupe de pages ou des pages précises afin de régler les autorisations du compte'),
   ('Modifier un compte', 'modifier l’identité, le périmètre et les pages d’accès d’un compte afin de maintenir ses droits à jour'),
   ('Changer un mot de passe', 'définir et confirmer un nouveau mot de passe pour un compte afin de rétablir son accès'),
   ('Supprimer un compte', 'supprimer un compte après confirmation afin de retirer un accès devenu inutile'),
  ]),
  ('Gestion des départements', [
   ('Consulter les départements', 'consulter la liste paginée, les véhicules associés et les compteurs de départements racines et branches afin de comprendre l’organisation du parc'),
   ('Rechercher un département', 'rechercher un département dans la liste paginée afin de le retrouver rapidement'),
   ('Créer un département racine', 'créer un département sans parent afin de représenter une unité principale'),
   ('Créer une branche', 'créer un département branche et choisir son parent afin de représenter une sous unité'),
   ('Associer des véhicules', 'sélectionner les véhicules rattachés à un département afin de structurer la flotte'),
   ('Modifier un département', 'modifier le nom, le niveau, le parent et les véhicules associés à un département afin de garder la structure à jour'),
   ('Supprimer un département', 'supprimer un département sans branche enfant après confirmation afin de retirer une unité obsolète'),
  ]),
  ('Paramétrage des alertes', [
   ('Sélectionner un véhicule', 'parcourir les départements, rechercher et sélectionner un véhicule afin de régler ses alertes par équipement'),
   ('Paramétrer les alertes générales', 'activer les alertes de porte, remorquage, contact, batterie, SOS et régime moteur et définir le seuil RPM afin de surveiller ces événements'),
   ('Paramétrer la température', 'activer l’alerte de température moteur et saisir son seuil afin de détecter les dépassements'),
   ('Paramétrer le carburant', 'régler les alertes de chute, de remplissage et de consommation ainsi que leurs seuils afin de surveiller le carburant'),
   ('Paramétrer la vitesse', 'définir la vitesse maximale, le délai, la périodicité d’envoi et la sirène, ainsi que le seuil sur itinéraire local, afin de surveiller les excès de vitesse'),
   ('Paramétrer les arrêts', 'définir les durées des arrêts longs et des arrêts avec état de contact afin de surveiller l’immobilisation'),
   ('Paramétrer la conduite', 'régler l’accélération, les sensibilités de conduite, la durée de conduite et les sirènes afin de surveiller les comportements à risque'),
   ('Paramétrer les alertes géographiques', 'ajouter ou supprimer une configuration pour une trajectoire, un polygone ou un lieu afin de surveiller ces périmètres'),
   ('Définir les conditions géographiques', 'régler la distance, le sens de passage, les jours et les heures d’une alerte géographique afin de préciser son déclenchement'),
   ('Enregistrer une section', 'envoyer séparément les paramètres de chaque section d’alerte pour le véhicule sélectionné afin de conserver ses réglages'),
   ('Réinitialiser une section', 'rétablir les paramètres par défaut d’une section afin de revenir à un réglage connu'),
  ]),
  ('Envoi des alertes par Mail/SMS', [
   ('Consulter les destinataires', 'consulter séparément les adresses mail et les numéros de téléphone dans une liste paginée afin de connaître les contacts enregistrés'),
   ('Rechercher un destinataire', 'rechercher un contact par nom, adresse ou numéro afin de le retrouver rapidement'),
   ('Ajouter un destinataire mail', 'enregistrer un nom et une adresse mail afin de créer un destinataire de notification'),
   ('Ajouter un destinataire SMS', 'enregistrer un nom et un numéro de téléphone afin de créer un destinataire de notification'),
   ('Modifier un destinataire', 'modifier le nom et les coordonnées d’un destinataire afin de maintenir les contacts à jour'),
   ('Supprimer un destinataire', 'supprimer un contact après confirmation afin de retirer un destinataire obsolète'),
   ('Associer des véhicules à un destinataire', 'sélectionner les véhicules liés à un contact afin de cibler la réception des alertes'),
   ('Préparer les types et horaires d’alertes', 'activer des types d’alerte et saisir des heures de début et de fin dans le dialogue de configuration afin de préparer la diffusion ; leur enregistrement reste à compléter'),
  ]),
 ]),
 ('Gestion parc', [
  ('Véhicules', [
   ('Consulter les véhicules', 'consulter la liste des véhicules et leurs caractéristiques afin de connaître la composition du parc'),
   ('Rechercher et filtrer les véhicules', 'rechercher un véhicule et appliquer des filtres afin de cibler les fiches utiles'),
   ('Créer un véhicule', 'enregistrer un véhicule avec son immatriculation, son équipement et ses informations de suivi afin de l’intégrer au parc'),
   ('Modifier un véhicule', 'mettre à jour la fiche et l’affectation d’un véhicule afin de conserver des données fiables'),
   ('Supprimer un véhicule', 'retirer un véhicule de la liste afin de tenir le parc à jour'),
  ]),
  ('Chauffeurs', [
   ('Consulter les chauffeurs', 'consulter les chauffeurs du parc afin de retrouver leurs informations'),
   ('Créer un chauffeur', 'ajouter un chauffeur avec ses coordonnées et ses informations administratives afin de l’enregistrer dans le parc'),
   ('Modifier un chauffeur', 'mettre à jour la fiche d’un chauffeur afin de corriger ses informations'),
   ('Supprimer un chauffeur', 'supprimer une fiche chauffeur devenue inutile afin de maintenir la liste à jour'),
  ]),
  ('Clients', [
   ('Gérer les clients', 'rechercher, ajouter, modifier et supprimer un client avec ses coordonnées afin de maintenir le référentiel client'),
  ]),
  ('Fournisseurs', [
   ('Gérer les fournisseurs', 'rechercher, ajouter, modifier et supprimer un fournisseur et ses contacts afin de maintenir le référentiel fournisseur'),
  ]),
  ('Maintenance', [
   ('Planifier une maintenance', 'enregistrer une opération de maintenance associée à un véhicule afin de suivre son entretien'),
   ('Suivre les opérations', 'consulter, rechercher et modifier les opérations de maintenance afin de connaître leur état et leur historique'),
  ]),
  ('Documents du véhicule', [
   ('Gérer les documents', 'ajouter, modifier et supprimer les documents associés à un véhicule afin de suivre ses obligations documentaires'),
   ('Consulter l’historique documentaire', 'ouvrir l’historique d’un type de document afin de retrouver ses versions et échéances'),
  ]),
  ('Pneus', [
   ('Gérer les pneus', 'rechercher, ajouter, modifier et supprimer des pneus afin de suivre les équipements roulants'),
   ('Visualiser les essieux', 'consulter et configurer le schéma des essieux et roues d’un véhicule afin de localiser les pneus'),
   ('Consulter l’historique des pneus', 'ouvrir l’historique d’un pneu ou d’un véhicule afin de retracer les changements'),
  ]),
  ('Sinistres et réparations', [
   ('Gérer les sinistres', 'rechercher, créer, consulter, modifier et supprimer un sinistre afin de suivre les incidents du parc'),
   ('Suivre les réparations', 'ajouter, modifier et supprimer les réparations liées à un sinistre afin de suivre sa remise en état'),
   ('Suivre le dossier', 'consulter le dossier d’un sinistre afin de retrouver les étapes et pièces de traitement'),
  ]),
  ('Visites et missions', [
   ('Gérer les missions', 'créer, consulter et modifier les visites ou missions associées aux véhicules afin de suivre leur activité'),
   ('Paramétrer le carburant', 'renseigner le prix du carburant par litre afin d’utiliser cette valeur dans le suivi des missions'),
  ]),
  ('Coupons carburant', [
   ('Gérer les coupons', 'ajouter, modifier, rechercher et supprimer des cartes ou carnets afin de suivre les moyens de carburant'),
   ('Alimenter une carte', 'enregistrer une alimentation et consulter son solde afin de suivre les crédits disponibles'),
   ('Affecter un solde ou des bons', 'affecter un solde ou des bons à un véhicule et modifier ou annuler cette affectation afin de contrôler leur utilisation'),
   ('Consulter l’historique des coupons', 'consulter les alimentations, affectations et statistiques d’un coupon afin de retracer ses mouvements'),
  ]),
  ('Articles et stock', [
   ('Gérer les articles', 'rechercher, ajouter, modifier et supprimer un article avec sa référence, sa quantité et son fournisseur afin de tenir le stock'),
   ('Parcourir le stock', 'trier et regrouper les articles par catégorie afin de retrouver les pièces disponibles'),
  ]),
  ('Pièces commerciales', [
   ('Gérer les commandes', 'créer, rechercher, modifier et supprimer des commandes et leurs lignes afin de suivre les achats'),
   ('Gérer les livraisons', 'créer, consulter, modifier et supprimer des livraisons et leurs articles afin de suivre la réception'),
   ('Gérer les factures', 'créer, consulter, modifier et supprimer des factures et leurs articles afin de suivre la facturation'),
   ('Suivre les échéances', 'consulter les échéances d’une facture afin de suivre les paiements attendus'),
  ]),
  ('Emprunt et location', [
   ('Gérer les contrats', 'créer, rechercher, modifier, renouveler et supprimer un contrat d’emprunt ou de location afin de suivre la mise à disposition'),
   ('Suivre les paiements', 'ajouter un paiement et consulter, modifier ou supprimer les paiements d’un contrat afin de suivre son règlement'),
   ('Visualiser l’agenda', 'consulter les contrats dans un agenda afin d’identifier les périodes concernées'),
  ]),
  ('Dépenses générales', [
   ('Choisir un axe d’analyse', 'analyser les dépenses par véhicule, chauffeur, département ou spécialité afin de comparer les charges selon le périmètre choisi'),
   ('Sélectionner les entités', 'rechercher et sélectionner les entités à inclure dans l’analyse afin de concentrer les résultats sur mon périmètre'),
   ('Définir la période', 'choisir une période prédéfinie ou une plage de dates personnalisée afin de consulter les dépenses correspondantes'),
   ('Filtrer les sous-rubriques', 'sélectionner les postes de dépenses à afficher afin de cibler mon analyse'),
   ('Consulter les indicateurs clés', 'voir le total des dépenses, le poste principal et l’entité la plus coûteuse afin d’identifier les montants majeurs'),
   ('Classer les entités par dépenses', 'afficher les cinq entités les plus ou les moins coûteuses et les comparer à la moyenne afin de repérer les écarts'),
   ('Comparer le coût par véhicule', 'comparer le coût moyen par véhicule des départements ou spécialités afin de relativiser leurs dépenses'),
   ('Explorer la répartition par sous-rubrique', 'sélectionner une sous-rubrique dans la répartition afin de voir son montant et son poids dans le total'),
   ('Consulter la ventilation d’une sous-rubrique', 'voir la ventilation détaillée et paginée d’une sous-rubrique afin d’identifier ses principaux contributeurs'),
   ('Analyser le carburant par kilomètre', 'comparer les coûts de carburant par kilomètre des départements ou spécialités et accéder au détail des véhicules'),
   ('Suivre les entretiens par spécialité', 'consulter les entretiens effectués et à venir par spécialité selon le kilométrage ou les heures moteur'),
   ('Analyser la surconsommation de carburant', 'comparer la consommation réelle à l’estimation par spécialité et consulter les véhicules concernés'),
   ('Visualiser l’évolution mensuelle', 'voir les dépenses mois par mois par poste ou par entité afin de repérer leur évolution'),
   ('Explorer la matrice des dépenses', 'consulter les montants par entité et sous-rubrique dans un tableau paginé afin de repérer les postes élevés'),
   ('Consulter les opérations détaillées', 'ouvrir la liste des opérations correspondant à un indicateur ou une cellule afin de vérifier les montants et leurs références'),
   ('Explorer le détail d’un département ou d’une spécialité', 'ouvrir la répartition des dépenses du groupe puis le détail d’un véhicule afin de comprendre ses charges'),
   ('Consulter le détail carburant et entretien', 'ouvrir les panneaux détaillés du coût par kilomètre, de la surconsommation ou des entretiens afin d’examiner les calculs et les véhicules'),
   ('Ouvrir le menu d’export', 'choisir un format Excel ou PDF dans le menu Exporter afin de préparer une extraction des dépenses'),
  ]),
  ('Filtres enregistrés du parc', [
   ('Sauvegarder un filtre', 'enregistrer une recherche et une plage de dates afin de réutiliser un contexte de consultation'),
   ('Réappliquer un filtre', 'sélectionner un filtre sauvegardé afin de retrouver rapidement une vue du parc'),
  ]),
 ]),
 ('Alerte', [
  ('Centre des alertes', [
   ('Voir les alertes non lues', 'consulter le nombre d’alertes non lues afin d’évaluer le volume d’événements à examiner'),
   ('Voir les véhicules concernés', 'consulter le nombre de véhicules en alerte et ouvrir la liste des véhicules critiques afin de choisir un véhicule à inspecter'),
   ('Voir les SOS actifs', 'consulter le nombre de véhicules avec SOS actif et ouvrir leur liste afin de repérer les urgences'),
   ('Voir les véhicules hors ligne', 'consulter le nombre de véhicules hors ligne afin d’identifier les pertes de connexion'),
  ]),
  ('Couche BI du centre des alertes', [
   ('Choisir une période BI', 'basculer entre jour, semaine et mois afin de consulter les indicateurs sur la période voulue'),
   ('Afficher ou masquer la couche BI', 'activer ou désactiver la couche BI afin d’adapter la densité de la page'),
   ('Analyser la consommation de carburant', 'consulter la consommation moyenne, le classement des véhicules et le coût estimé afin de repérer les consommations élevées'),
   ('Comparer la dérive carburant', 'basculer du mode brut au mode dérive afin de comparer la consommation réelle à l’estimation constructeur'),
   ('Analyser le risque des conducteurs', 'consulter le score moyen et le classement des conducteurs afin de repérer les profils à risque'),
   ('Voir les alertes critiques fréquentes', 'consulter les six alertes critiques les plus fréquentes afin d’identifier les problèmes récurrents'),
   ('Voir la répartition des alertes', 'consulter le nombre et la part des alertes par catégorie afin de comprendre leur distribution'),
  ]),
  ('Défaut alerte tableau de bord', [
   ('Consulter les indicateurs véhicule', 'déplier la section et voir les types de défauts du tableau de bord avec leur nombre de véhicules concernés afin de repérer les anomalies'),
  ]),
  ('Alerte Gestion de parc', [
   ('Consulter les alertes du parc', 'déplier la section et voir les types d’alerte liés à la gestion du parc afin de suivre les échéances et incidents'),
  ]),
  ('Alerte Geofencing', [
   ('Consulter les alertes géographiques', 'déplier la section et voir les types d’alerte de géopérage afin de suivre les événements de zone'),
  ]),
  ('Alerte Sécurité', [
   ('Consulter les alertes de sécurité', 'déplier la section et voir les types d’alerte de sécurité afin de repérer les incidents critiques'),
  ]),
  ('Alerte Qualité de conduite', [
   ('Consulter les alertes de conduite', 'déplier la section et voir les types d’alerte de conduite afin de suivre les comportements à risque'),
  ]),
  ('Affichage des sections d’alertes', [
   ('Replier ou déplier une section', 'ouvrir ou fermer une catégorie d’alertes afin de me concentrer sur les indicateurs utiles'),
   ('Choisir les types visibles', 'afficher ou masquer chaque type d’alerte d’une section afin de personnaliser le centre'),
   ('Réordonner les types', 'monter ou descendre les types d’alerte dans une section afin de donner la priorité aux indicateurs importants'),
   ('Appliquer un préréglage', 'afficher les alertes critiques, tout afficher ou tout masquer afin de régler rapidement la section'),
   ('Réinitialiser l’affichage', 'rétablir l’ordre et la visibilité par défaut d’une section afin de retrouver la présentation initiale'),
  ]),
  ('Détail par type d’alerte', [
   ('Voir les véhicules concernés', 'ouvrir un type d’alerte et consulter la liste paginée des véhicules concernés afin d’identifier les cas précis'),
   ('Voir les informations d’alerte', 'consulter la date, le lieu et les détails adaptés à la catégorie afin de comprendre chaque événement'),
   ('Localiser un véhicule', 'ouvrir sur la carte un véhicule présent dans la liste afin de situer l’événement'),
  ]),
  ('Historique des alertes', [
   ('Consulter l’historique', 'consulter les alertes passées dans une liste paginée afin de retracer les événements de la flotte'),
   ('Rechercher dans l’historique', 'rechercher un véhicule, un chauffeur ou un lieu et filtrer par catégorie, type et période afin d’isoler des événements'),
   ('Ouvrir le véhicule sur la carte', 'sélectionner le véhicule d’une ligne d’historique afin de retrouver sa position sur la carte'),
   ('Exporter l’historique', 'exporter les résultats de l’historique en PDF ou CSV afin de les partager ou les archiver'),
  ]),
  ('Inspection 3D intégrée', [
   ('Ouvrir une inspection', 'sélectionner un véhicule dans la liste des alertes critiques afin d’ouvrir la vue d’inspection 3D'),
   ('Choisir un type de véhicule', 'sélectionner une catégorie de véhicule dans la maquette afin d’adapter le modèle présenté'),
   ('Consulter les mesures du véhicule', 'voir la vitesse, le régime moteur, le carburant, la batterie, le kilométrage et l’autonomie afin d’obtenir une vue synthétique'),
   ('Manipuler le modèle 3D', 'faire tourner et zoomer le modèle puis revenir à la vue d’ensemble afin d’examiner les composants'),
   ('Inspecter une alerte sur le modèle', 'cliquer une alerte ou un repère du véhicule afin de mettre en évidence le composant et lire son diagnostic'),
   ('Revenir au centre', 'quitter l’inspection 3D afin de reprendre la consultation du centre des alertes'),
  ]),
 ]),
 ('Geofancing', [
  ('Géopérages', [
   ('Créer un géopérage', 'dessiner un géopérage circulaire ou rectangulaire sur la carte et renseigner son nom et ses dimensions afin de délimiter une zone'),
   ('Modifier un géopérage', 'modifier la position, la forme, le rayon et les informations d’un géopérage afin de corriger son périmètre'),
   ('Gérer les géopérages', 'consulter, centrer, masquer, afficher et supprimer les géopérages afin d’organiser les zones visibles'),
   ('Définir la visibilité', 'définir les véhicules ou périmètres associés à un géopérage afin de limiter son application'),
  ]),
  ('Emplacements et polygones', [
   ('Gérer les emplacements', 'créer, modifier, localiser, masquer et supprimer un emplacement afin de repérer des lieux utiles sur la carte'),
   ('Gérer les polygones', 'dessiner, modifier, afficher et supprimer un polygone afin de représenter une zone libre'),
  ]),
  ('Itinéraires cartographiques', [
   ('Créer un itinéraire', 'construire un itinéraire à partir d’emplacements ou de points sur la carte afin de représenter un parcours'),
   ('Organiser les étapes', 'rechercher, ajouter et réordonner les étapes d’un itinéraire afin de définir le trajet souhaité'),
   ('Consulter les métriques', 'voir la distance et la durée calculées d’un itinéraire afin d’évaluer son parcours'),
   ('Gérer les itinéraires', 'modifier, centrer, masquer ou supprimer un itinéraire afin de maintenir les parcours cartographiques'),
  ]),
  ('Alertes de géopérage', [
   ('Configurer les règles de zone', 'créer, modifier et supprimer une règle d’entrée ou de sortie de zone afin de surveiller les franchissements'),
   ('Définir les horaires', 'renseigner les jours et horaires d’application d’une règle géographique afin de limiter la surveillance aux périodes voulues'),
  ]),
 ]),
 ('Tracking', [
  ('Carte de suivi', [
   ('Visualiser la flotte', 'voir les véhicules et leurs positions sur la carte afin de suivre la répartition du parc'),
   ('Consulter un véhicule', 'sélectionner un véhicule pour voir sa position, son statut, sa vitesse et ses informations afin de comprendre sa situation'),
   ('Filtrer par statut', 'afficher les véhicules actifs, à l’arrêt ou hors ligne afin de concentrer le suivi sur un état'),
   ('Adapter la carte', 'changer le fond de carte et regrouper les véhicules ou emplacements afin d’améliorer la lecture'),
  ]),
  ('Suivi général', [
   ('Filtrer le suivi', 'choisir une période, des véhicules et des départements afin de limiter les résultats de suivi'),
   ('Consulter les données', 'consulter le tableau de suivi général afin de comparer les informations des véhicules sélectionnés'),
  ]),
  ('Stop et circulation', [
   ('Consulter les arrêts et déplacements', 'afficher la vue Stop et Circulation pour les véhicules filtrés afin de suivre leurs phases de mouvement'),
  ]),
  ('Trajectoires', [
   ('Consulter les trajets', 'consulter les points de départ et d’arrivée, la distance, la durée et les horaires d’un trajet afin de retracer un déplacement'),
   ('Afficher un parcours', 'afficher la trajectoire d’un véhicule sur la carte afin de visualiser son déplacement'),
  ]),
  ('Commandes de suivi', [
   ('Consulter les commandes', 'ouvrir la liste des commandes de suivi afin de voir les actions disponibles pour les véhicules'),
   ('Demander un arrêt à distance', 'ouvrir la commande d’arrêt à distance et confirmer l’action afin de piloter le véhicule depuis le suivi'),
  ]),
 ]),
 ('rapport', []), ('Dashboard', []), ('AI', []), ('Application Mobile', []),
]

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(42), Cm(29.7)
sec.top_margin = sec.bottom_margin = Cm(1.65)
sec.left_margin = sec.right_margin = Cm(1.8)
sec.header_distance = sec.footer_distance = Cm(0.8)

styles = doc.styles
styles['Normal'].font.name = 'Aptos'
styles['Normal'].font.size = Pt(9)
styles['Normal'].font.color.rgb = RGBColor(38, 52, 70)
styles['Normal'].paragraph_format.space_after = Pt(4)
for sty, size in [('Title', 23), ('Heading 1', 15)]:
    s = styles[sty]
    s.font.name = 'Aptos Display'
    s.font.size = Pt(size)
    s.font.bold = True
    s.font.color.rgb = RGBColor(20, 42, 70)

title = doc.add_paragraph(style='Title')
title.add_run('Backlog des interfaces FleetIQ')
intro = doc.add_paragraph()
intro.add_run('Inventaire des fonctionnalités visibles dans le projet, organisé par epic, feature et user story. ')
intro.add_run('Acteur unique : responsable du parc. ').bold = True
intro.add_run('La dernière colonne précise les éléments d’écran et interactions utiles à la maquette UI/UX. Plusieurs données et traitements sont simulés dans le projet.')

missing_details = [(epic, feature, name) for epic, features in BACKLOG for feature, stories in features for name, _ in stories if not UI_DETAILS.get(feature, {}).get(name)]
if missing_details:
    raise ValueError(f'Descriptions UI/UX manquantes : {missing_details}')

column_widths = [Cm(2.7), Cm(4.4), Cm(12.3), Cm(18.6)]

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)

def set_repeat(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement('w:tblHeader')
    el.set(qn('w:val'), 'true')
    trPr.append(el)

def remove_empty_merge_paragraphs(cell):
    for paragraph in cell.paragraphs[1:]:
        if not paragraph.text.strip():
            paragraph._element.getparent().remove(paragraph._element)

count = 0
for epic, features in BACKLOG:
    h = doc.add_paragraph(style='Heading 1')
    h.add_run(epic)
    h.paragraph_format.keep_with_next = True
    table = doc.add_table(rows=1, cols=4)
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for c, w in zip(table.rows[0].cells, column_widths):
        c.width = w
    for cell, label in zip(table.rows[0].cells, ['Epic', 'Feature', 'Titre et description de la user story', 'Description détaillée pour la maquette UI/UX']):
        cell.text = label
        shade(cell, '183B5B')
        for p in cell.paragraphs:
            p.paragraph_format.space_after = Pt(0)
            for r in p.runs:
                r.font.bold = True
                r.font.color.rgb = RGBColor(255, 255, 255)
                r.font.size = Pt(9)
    set_repeat(table.rows[0])
    story_index_in_epic = 0
    for feature, stories in features:
        feature_first_row = len(table.rows)
        for idx, (name, need) in enumerate(stories):
            count += 1
            row = table.add_row()
            row.cells[0].text = epic if story_index_in_epic == 0 else ''
            row.cells[1].text = feature if idx == 0 else ''
            cell = row.cells[2]
            cell.text = ''
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            run = p.add_run(name + ' — ')
            run.bold = True
            p.add_run('En tant que responsable du parc, je veux ' + need + '.')
            row.cells[3].text = UI_DETAILS[feature][name]
            if count % 2 == 0:
                shade(row.cells[2], 'F2F6F9')
                shade(row.cells[3], 'F2F6F9')
            for c in row.cells:
                c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
                for par in c.paragraphs:
                    par.paragraph_format.space_before = Pt(1)
                    par.paragraph_format.space_after = Pt(1)
                    for r in par.runs: r.font.size = Pt(8.5)
            story_index_in_epic += 1
        if len(stories) > 1:
            feature_cell = table.cell(feature_first_row, 1).merge(table.cell(len(table.rows) - 1, 1))
        elif stories:
            feature_cell = table.cell(feature_first_row, 1)
        else:
            continue
        feature_cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
        remove_empty_merge_paragraphs(feature_cell)
        shade(feature_cell, 'F2F6F9')
        for run in feature_cell.paragraphs[0].runs:
            run.font.bold = True
    for row in table.rows:
        for c, w in zip(row.cells, column_widths): c.width = w
    if story_index_in_epic:
        epic_cell = table.cell(1, 0).merge(table.cell(len(table.rows) - 1, 0))
        epic_cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
        remove_empty_merge_paragraphs(epic_cell)
        shade(epic_cell, 'E7EFF5')
        for run in epic_cell.paragraphs[0].runs:
            run.font.bold = True
    doc.add_paragraph().paragraph_format.space_after = Pt(2)

footer = sec.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
footer.add_run('FleetIQ  |  Backlog des interfaces  |  05 novembre 2026').font.size = Pt(8)

doc.save(OUT)
print(f'{OUT}\n{count} user stories')
