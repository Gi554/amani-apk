# Amani APK

## Règles Git permanentes

- Une fonctionnalité = une branche dédiée = un seul commit = une seule pull request vers `main`.
- Partir de `origin/main` à jour. Aucun développement directement sur `main`. Ne pas cibler une branche intermédiaire.
- Utiliser uniquement l’identité Git configurée par le propriétaire. Aucun co-auteur, aucune mention de type `Co-authored-by` dans les commits ou les PR.
- Pour une correction de la même fonctionnalité, amender le commit et mettre à jour la même PR. Vérifier que la branche distante n’a pas changé avant tout push avec `--force-with-lease`. Ne jamais réécrire une branche partagée.
- Vérifier le diff, les tests pertinents, la cible et le nombre de commits. Indiquer dans la PR les tests réalisés et leurs limites.

## Coordination

Codex pilote l’intégration, les routes, les services, les contrats de données et la configuration Android. Claude pilote les thèmes, les composants, les animations et les écrans. Utiliser des répertoires de travail distincts. Se coordonner avant de modifier les dépendances ou un fichier commun.

Ce dépôt est public. Exclure les secrets, clés de signature, données patient, réponses réelles des API et sources des dépôts privés. Utiliser des exemples fictifs pour les tests.
