# FastDelivery

Plateforme marocaine de vente et de livraison fondée sur le cas ENSIAS TD1. **Jalon 1** • La démonstration locale affiche l’état réel du site, de l’API et de PostgreSQL. Les comptes, le catalogue, les commandes et les paiements sont prévus aux jalons suivants.

## Démarrer sous Windows

Prérequis testés sur ce PC avec PowerShell, JDK 21, Node.js 26, npm et PostgreSQL 18. Prévoir Node 22 ou supérieur et les outils PostgreSQL dans le PATH (initdb, pg_ctl, psql, createdb). Utiliser JAVA_HOME pour sélectionner le JDK. En son absence le lanceur essaie le JDK d’Android Studio, puis le PATH. Maven est fourni par le wrapper. Internet est nécessaire au premier démarrage.

Depuis le dossier FastDelivery, double-cliquer sur Start-FastDelivery.bat ou exécuter dans PowerShell

```powershell
.\Start-FastDelivery.bat
```

Ouvrir [la démo](http://127.0.0.1:3000). Vérifier les trois indicateurs, actualiser, basculer en anglais et tester le thème sombre. L’[API](http://127.0.0.1:8080/api/v1/status), [Actuator](http://127.0.0.1:8080/actuator/health) et [Swagger](http://127.0.0.1:8080/swagger-ui.html) sont accessibles localement. Aucun compte requis.

Le lanceur crée un cluster distinct sur 127.0.0.1 port 55432, les bases fastdelivery et fastdelivery_test, des clés aléatoires locales et les journaux dans .local. Préserver ce répertoire privé et ne jamais le publier. Le service habituel sur 5432 reste indépendant. Si un port est occupé, consulter .local/api.log, .local/web.err et .local/postgres.log. Après une modification Java, arrêter puis relancer. Après un changement du verrou npm, exécuter npm.cmd ci dans apps/web à l’arrêt.

## Vérifier et arrêter

Avec la démo en cours et Chrome installé, exécuter dans une deuxième fenêtre PowerShell

```powershell
powershell.exe -NoProfile -File .\scripts\local.ps1 test
```

Cette commande vérifie Maven et Flyway sur fastdelivery_test puis exécute lint, typecheck, build et Playwright. Les tests navigateur utilisent le serveur de démonstration. Pour les relancer seuls ou lancer le contrôle de charge facultatif avec k6 installé

```powershell
npm.cmd --prefix apps/web test
k6 run tests/performance/readiness.js
```

Pour arrêter les processus suivis et le cluster sans supprimer les données

```powershell
.\Stop-FastDelivery.bat
```

## Option Docker Compose

Arrêter le mode natif avant de lancer la pile Docker. Utiliser Docker Desktop en mode Linux. Au premier lancement seulement, copier .env.example vers .env et renseigner DB_PASSWORD avec une valeur aléatoire privée. Conserver la même valeur pour réutiliser le volume.

```powershell
docker compose config --quiet
docker compose up --build -d
docker compose logs -f api
```

Les adresses HTTP sont identiques. PostgreSQL reste interne à Compose. Pour arrêter sans supprimer le volume

```powershell
docker compose down
```

## Dossier de conception

- [Avancement et limites](docs/progress.md)
- [Périmètre, acteurs et cas](docs/requirements/scope.md) · [Matrice et UC01](docs/requirements/traceability.md) · [Revue TD1](docs/requirements/td1-review.md)
- [Architecture](docs/architecture/design.md) · [Modèle et dictionnaire](docs/architecture/model.md) · [Décisions ouvertes](docs/decisions/001-policies.md)
- [Interface](docs/architecture/interface.md) · [Contrat de disponibilité](docs/architecture/readiness.md) · [Stratégie de tests](docs/testing/strategy.md)

Ce mode local est réservé au développement. Ne pas le publier sur Internet.
