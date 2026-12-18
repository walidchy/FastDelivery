# TD1 • Revue des formulations de la page 5

Les pages 1 à 3 décrivent le cas. La dernière page soumet des formulations à la critique. Les mesures proposées ci-dessous restent à valider. Les deux occurrences de SF28 sont distinguées par leur objet.

Extraits | Problème | Formulation retenue ou proposée
---|---|---
SF01, SF19 | Sécurité invérifiable | Exiger HTTPS en production, refuser les échanges en clair, stocker un hachage Argon2id salé et exclure les secrets des journaux.
SF02, SF09, SF27, SF28 stock | Doublons et ordre temporel imprécis | Confirmer et réserver toutes les lignes dans une transaction. Une erreur annule toutes les écritures. Une répétition de la même demande ne double jamais la réservation.
SF03, SF12 | Charge et périmètre absents | Proposer un p95 inférieur à 400 ms pour recherche et devis à 500 utilisateurs actifs sur le jeu de référence. Mesurer les appels externes séparément.
SF04, SF20 | Libération et intégrité imprécises | Libérer une seule fois le reliquat réservé de chaque ligne annulée. Vérifier à chaque validation que le réservé reste entre zéro et le stock enregistré.
SF05 | Contredit la disponibilité complète | Refuser les commandes partielles. Aucun reliquat à livrer ultérieurement.
SF06, SF21 | Permanence et seuil confondus | Service prévu 24 h/24, week-ends compris. Proposer une disponibilité mensuelle de 99,9 % mesurée par sondes de bout en bout, maintenance incluse.
SF07, SF15, SF25 | Cumul ambigu | Appliquer d’abord 7 % GOLD ou 10 % VIP sur HT, puis la meilleure promotion admissible, plafond global de 20 % du HT initial pour ces deux remises.
SF08, SF14 | Périmètre et durée vagues | Conserver cinq ans les opérations sensibles des employés avec acteur, action, ressource, date, résultat et identifiant de corrélation.
SF10, SF16, SF24 | Volume et charge imprécis | Tester 100 000 clients et 500 utilisateurs simultanés avec recherche, commande et affectation. Valider le volume de commandes historique et la répartition de la charge avant mesure.
SF11, SF18, SF26 | Bornes contradictoires | Autoriser le client à annuler uniquement avant EXPEDIEE. Sérialiser expédition et annulation. Après livraison, appliquer la procédure de retour.
SF13 | Oublie les réservations | Calculer le disponible à la vente par produit et entrepôt en soustrayant le réservé du stock enregistré.
SF17, SF23 | Permissions mélangées | Séparer lecture des commandes, transitions autorisées par métier, modification du catalogue par le commercial et consultation comptable des factures.
SF22 | Expérience subjective | Vérifier sur mobile, tablette et ordinateur que le client consulte au clavier ses commandes et la chronologie de livraison sans débordement.
SF28 carte | Identifiant réutilisé | Accepter une transaction CARTE simulée sur une commande existante et ignorer les confirmations dupliquées.
SF29 | Deux traces sans contrainte atomique | Enregistrer la preuve et la transition LIVREE avec le même identifiant de livraison et une seule occurrence logique.

La matrice de traçabilité fournit les critères et les identifiants de tests. Toute modification des règles confirmées nécessite une décision documentée et approuvée.
