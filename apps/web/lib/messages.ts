export const messages = {
  fr: {
    title: "État des services", online: "Tous les services sont opérationnels",
    checking: "Vérification en cours", degraded: "Service interrompu",
    retry: "Réessayer", refresh: "Actualiser", updated: "Dernière vérification à",
    status: "Composants", interval: "Vérification toutes les 30 s",
    labels: ["Interface web", "API FastDelivery", "Base de données"],
    descriptions: ["Affichage de cette page", "Communication avec le serveur", "Lecture des données PostgreSQL"],
    good: "Opérationnel", bad: "Indisponible", unknown: "Non vérifié",
    theme: "Changer de thème", language: "Switch to English", local: "Environnement local",
    info: "Vérifiez que les services locaux sont démarrés, puis réessayez.",
  },
  en: {
    title: "Service status", online: "All systems operational",
    checking: "Checking services", degraded: "Service interruption",
    retry: "Try again", refresh: "Refresh", updated: "Last checked at",
    status: "Components", interval: "Checked every 30 seconds",
    labels: ["Web interface", "FastDelivery API", "Database"],
    descriptions: ["Rendering this page", "Connection to the server", "Reading PostgreSQL data"],
    good: "Operational", bad: "Unavailable", unknown: "Unverified",
    theme: "Switch theme", language: "Passer au français", local: "Local environment",
    info: "Check that local services are running, then try again.",
  },
};
