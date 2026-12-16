# Paiement des consultations en préversion Android

La préversion com.gi554.amani.preview active par défaut le paiement des consultations admissibles sur https://api-test.amanibj.com. Toute autre combinaison de package et d’origine désactive cette passerelle. Le serveur Amani choisit le mode FeexPay. Le paramètre mobile ne peut pas imposer le mode sandbox au serveur.

1. Conserver le serveur de test en mode sandbox. Vérifier le retour du prestataire dans cet environnement et obtenir les scénarios et numéros de simulation autorisés.
2. Laisser EXPO_PUBLIC_AMANI_FEEXPAY_PREVIEW absente ou lui donner la valeur sandbox. Les identifiants FeexPay restent côté serveur.
3. Avec un patient fictif et un rendez-vous de test, vérifier le montant, la devise, le réseau, le refus, la perte de connexion, la reprise après validation, la déconnexion et le retour dans l’agenda. Comparer les références de l’historique et du prestataire. Vérifier aussi deux téléphones simultanés.
4. Pour désactiver les paiements lors de la prochaine construction, définir EXPO_PUBLIC_AMANI_FEEXPAY_PREVIEW=off. Toute valeur explicite différente de sandbox désactive le parcours.

Les contrôles locaux ne remplacent ni la validation du montant par le serveur ni la prévention des doublons entre plusieurs installations.
