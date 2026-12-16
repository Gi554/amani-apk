# Paiement des consultations en préversion Android

Le bouton de paiement reste désactivé par défaut. Le serveur Amani choisit le mode FeexPay. Le nom de domaine et la variable mobile ne garantissent pas le mode de test.

1. Faire confirmer par l’équipe serveur que l’API de test utilise FeexPay en mode sandbox et que le retour du prestataire est configuré pour cet environnement. Obtenir les scénarios et numéros de simulation autorisés.
2. Pour la construction de test uniquement, définir EXPO_PUBLIC_AMANI_FEEXPAY_PREVIEW=sandbox. L’option ne s’applique qu’à l’origine de test exacte configurée dans PatientEntry. Elle est publique et ne contient aucun secret. Les identifiants FeexPay restent côté serveur.
3. Avec un patient fictif et un rendez-vous de test, vérifier le montant, la devise, le réseau, le refus, la perte de connexion, la reprise après validation, la déconnexion et le retour dans l’agenda. Comparer les références de l’historique et du prestataire. Vérifier aussi deux téléphones simultanés.
4. Retirer la variable pour la prochaine construction sans paiement. Aucune activation de production n’est prévue par cette option.

Les contrôles locaux ne remplacent ni la validation du montant par le serveur ni la prévention des doublons entre plusieurs installations.
