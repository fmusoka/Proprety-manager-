## KBS Building (Flutter)

Ce dossier contient l'application **mobile Flutter** (client) connectée à votre projet Supabase.

### Pré-requis

- Installer Flutter (Windows):
  - Téléchargez Flutter SDK: `https://flutter.dev/docs/get-started/install/windows`
  - Ajoutez `flutter/bin` au `PATH`
  - Vérifiez:

```bash
flutter --version
flutter doctor
```

### Création / génération des fichiers natifs (Android/iOS)

Le repo contient le code Dart + configuration. Après installation de Flutter:

```bash
cd flutter/kbs_building
flutter pub get
flutter create .
```

### Config Supabase

1. Copiez `lib/env.example.dart` vers `lib/env.dart`
2. Remplissez `supabaseUrl` et `supabaseAnonKey` avec les mêmes valeurs que `.env.local`

### Configurer le SDK Android (Windows)

Si Flutter ne trouve pas le SDK :

```bash
flutter config --android-sdk "C:\Users\Lenovo\AppData\Local\Android\Sdk"
flutter doctor --android-licenses
flutter doctor
```

### Lancer

```bash
cd flutter/kbs_building
flutter pub get
flutter create .
flutter run
```

