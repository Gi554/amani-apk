# Icône et démarrage Amani

PNG de 1024 × 1024, avec leur source SVG. Le cœur reprend le tracé de `logoPaths.ts`, sans les ondes, illisibles à cette taille.

| Fichier | Usage | Réglage Expo |
|---|---|---|
| `icon.png` | Icône complète | `icon` |
| `adaptive-foreground.png` | Dessin, fond transparent | `android.adaptiveIcon.foregroundImage` |
| `adaptive-background.png` | Fond uni | `android.adaptiveIcon.backgroundImage` |
| `adaptive-monochrome.png` | Version une couleur | `android.adaptiveIcon.monochromeImage` |
| `splash-icon.png` | Logo de démarrage, jour | démarrage natif |
| `splash-icon-dark.png` | Logo de démarrage, nuit | démarrage natif |

Couleur de secours du fond adaptatif : `#5336C8`.
Fond de démarrage : `#FCFAF6` le jour, `#2F2850` la nuit, comme le premier écran.

La toile adaptative représente 108 dp. Le dessin tient dans le cercle sûr de 66 dp : ne pas ajouter de marge.
