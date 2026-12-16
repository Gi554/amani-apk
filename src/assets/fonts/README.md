# Polices

| Fichier | Usage | Modification |
|---|---|---|
| `Figtree-Regular.ttf`, `Figtree-SemiBold.ttf`, `Figtree-Bold.ttf` | toute l'app | aucune |
| `NotoSans-Regular.ttf`, `NotoSans-Bold.ttf` | textes contenant ɖ, ɛ, ɔ, que Figtree n'a pas | aucune |
| `Andika-Regular.ttf` | PDF du carnet et des reçus, voir `src/navigation` | aucune |

Sources : paquets `@expo-google-fonts/figtree` 0.4.1 et `@expo-google-fonts/noto-sans` 0.4.2 ; Andika depuis
https://github.com/google/fonts. Licence SIL Open Font License 1.1, textes dans `licences/`.

Android n'applique pas de façon fiable la graisse d'une police variable, d'où un fichier fixe par graisse.
« Andika » est un nom réservé : ne pas modifier ce fichier sans le renommer.
