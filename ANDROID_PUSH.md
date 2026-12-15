# Appels et notifications Android

La version courante vérifie les appels au premier plan par WebSocket et lecture authentifiée des appels en attente. Les notifications Android à distance sont désactivées. Le réglage apparaît uniquement si un registre est fourni à PatientEntry.

## Mise en service

1. Configurer Firebase pour le package Android du build. Fournir google-services.json à la racine au moment du build, hors Git. Les identifiants du compte de service restent sur le serveur.
2. Brancher PushRegistry sur les routes authentifiées du serveur, une fois disponibles. Fournir une instance stable et liée au compte et à l’installation. enabled indique le consentement pour ce téléphone, link remplace son jeton FCM et unlink révoque cette installation. Les opérations doivent être idempotentes et respecter le signal d’annulation. La préférence globale push_enabled ne suffit pas.
3. Raccorder la révocation à la déconnexion, au changement de compte et à la suppression du compte avant activation. Prévoir une expiration serveur en cas de déconnexion hors ligne. Ne jamais journaliser le jeton.
4. Envoyer via FCM HTTP v1 sur amani-calls ou amani-updates. Le texte doit rester générique, sans nom, motif, contenu de discussion ou lien privé. Utiliser une durée de vie courte pour les appels et supprimer les jetons invalides.
5. L’ouverture doit repasser par le verrouillage et la consultation des appels en attente. Une notification ne suffit pas à décrocher. Aucune interface d’appel plein écran n’est fournie.

## Recette sur deux appareils de test

Vérifier le refus de permission, la rotation du jeton, la désactivation et la déconnexion. Tester un appel en arrière-plan, écran verrouillé et processus arrêté par Android. Tester séparément un arrêt forcé dans les paramètres. Vérifier qu’un appel terminé avant ouverture ne peut plus être accepté et que le changement de compte ne révèle aucune information. Utiliser des comptes fictifs.
