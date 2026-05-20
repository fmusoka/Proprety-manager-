# KBS Building — Application Android (Kotlin)

Code à copier dans votre projet Android Studio (`com.example.myapplication`).

## 1. Dépendances Gradle

Dans le fichier **racine** `build.gradle.kts` (Project), ajoutez le plugin serialization si absent :

```kotlin
plugins {
    id("org.jetbrains.kotlin.plugin.serialization") version "2.0.21" apply false
}
```

Dans **`app/build.gradle.kts`**, ajoutez :

```kotlin
plugins {
    id("org.jetbrains.kotlin.plugin.serialization")
}

android {
    // ...
    buildFeatures {
        viewBinding = true
    }
}

dependencies {
    val supabaseBom = "3.0.3"
    implementation(platform("io.github.jan-tennert.supabase:bom:$supabaseBom"))
    implementation("io.github.jan-tennert.supabase:auth-kt")
    implementation("io.github.jan-tennert.supabase:postgrest-kt")
    implementation("io.ktor:ktor-client-android:3.0.3")

    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
}
```

Synchronisez Gradle (**Sync Now**).

## 2. Copier les fichiers sources

Copiez tout le dossier :

`android-native/app/src/main/` → `VotreProjet/app/src/main/`

(remplacez les fichiers du template : `MainActivity`, layouts, `navigation`, etc.)

## 3. Supabase

1. Copiez `SupabaseConfig.kt.example` → `SupabaseConfig.kt`
2. Renseignez l’URL et la clé **anon / publishable** (mêmes valeurs que `.env.local` du site Next.js)
3. **Ne commitez jamais** `SupabaseConfig.kt` (déjà dans `.gitignore` du monorepo)

Exécutez dans Supabase SQL Editor, dans l’ordre :

- `scripts/supabase_database.sql`
- `scripts/002_seed_data.sql` (optionnel)
- `scripts/005_tenant_portal.sql`

## 4. AndroidManifest

Dans `AndroidManifest.xml`, sur la balise `<application>` :

```xml
android:name=".KbsApplication"
```

Et autorisez Internet :

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

## 5. Lancer l’app

- Émulateur ou téléphone USB
- Compte démo : voir `scripts/002_seed_data.sql` ou créez un utilisateur dans Supabase Auth

## 6. Dépôt GitHub

À la racine du monorepo `property-management-app` :

```bash
git init
git add .
git commit -m "KBS Building: web Next.js + Android natif + Flutter"
git branch -M main
git remote add origin https://github.com/VOTRE_USER/kbs-building.git
git push -u origin main
```

Ne poussez pas : `.env.local`, `SupabaseConfig.kt`, `local.properties`.
