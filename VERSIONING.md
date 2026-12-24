# Versions Android d’Amani Patient

## Préparer une diffusion

1. Mettre à jour ensemble la version dans app.json, package.json et le verrou npm. Le champ versionCode de la configuration Expo est un plancher réservé aux vérifications du projet. Ne jamais l’utiliser pour l’affichage.
2. Depuis main, lancer Android preview. Pour une préversion interne, laisser testers désactivé. Le fichier et son empreinte portent le même nom, par exemple `Amani-0.2.0-12.apk` et `Amani-0.2.0-12.sha256`.
3. Pour une livraison, cocher testers. Après vérification du numéro, de la version et de la signature dans le binaire, puis dépôt de l’artefact, le workflow crée un tag immuable par convention, par exemple `v0.2.0`, sur le SHA réellement compilé. Distribuer uniquement l’artefact de cette exécution réussie. Pour renvoyer le même binaire, reprendre cet artefact. Pour une nouvelle livraison, incrémenter la version. Le script ne déplace jamais un tag existant. Un tag ne publie rien en boutique et n’envoie aucun message.
4. Les artefacts expirent après sept jours. Conserver l’APK distribué et son empreinte. La clé jetable actuelle ne permet pas de garantir une mise à jour par-dessus l’installation précédente. Prévoir une clé de signature stable avant une campagne de mises à jour.

## Numérotation

Tous les workflows Patient et les compilations locales partagent les références Git `android-build/N` du dépôt Gi554/amani-apk. Préserver et protéger ces tags et les tags de diffusion contre la suppression et la réécriture. Les anciens codes 1 et 2 restent réservés. Le script tente de créer le prochain tag sur le commit courant. Seul le gagnant peut utiliser ce numéro. En cas de collision, il relit les réservations et recommence. Un échec peut laisser un trou. Le numéro indique l’ordre de réservation, indépendamment de l’ordre de fin des compilations.

Pour changer de workflow, conserver le plugin Expo et exécuter `node scripts/android-version.cjs reserve` après prebuild et avant chaque compilation dans un checkout propre de main. Donner à cette étape un jeton GitHub avec contents: write. Le fichier de réservation temporaire est consommé une seule fois par Gradle. Sans réservation, une compilation CI échoue. Garder une seule variante installable par invocation, désactiver le cache de configuration Gradle et conserver le contrôle du manifeste de l’APK final. Pour la diffusion, conserver l’étape tag après la sauvegarde de l’artefact.

En local, utiliser `npm run android` avec Git, Node et la CLI GitHub connectée, sur un commit déjà poussé. L’accès au compteur est nécessaire. Les tests, l’export JavaScript et les contrôles du manifeste seuls ne réservent aucun numéro.

## Mon espace

Importer `versionLabel` depuis `src/services/appVersion.ts`. Exemple de rendu dans le binaire installé — « Version 0.2.0 (12) ». Le module expose aussi `version` et `versionCode` séparément. Masquer la ligne si le libellé est nul. Expo Go fournit ses propres métadonnées.

## Proposition serveur à discuter, sans implémentation

Prévoir une politique publique de mise à jour par application, plateforme et canal. Elle fournirait le dernier code disponible, le code minimum accepté, une URL HTTPS de distribution approuvée et un message. Comparer les codes natifs à l’ouverture et au retour au premier plan. Suggérer une mise à jour sous le dernier code et la demander avant les fonctions incompatibles sous le minimum. En cas d’indisponibilité, conserver l’accès et réessayer plus tard. Préserver l’aide urgente et ne pas interrompre une consultation en cours. N’augmenter le minimum qu’après vérification de la disponibilité d’une mise à jour installable et signée avec la même clé.
