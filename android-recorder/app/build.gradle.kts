plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val backendBaseUrl: String =
    (project.findProperty("fieldrec.backendBaseUrl") as String?)
        ?: "http://10.0.2.2:8000/api/v1"
val clientName: String =
    (project.findProperty("fieldrec.clientName") as String?)
        ?: "Perangkat Klien Default"
val defaultAudioProfile: String =
    (project.findProperty("fieldrec.defaultAudioProfile") as String?)
        ?: "WAV_48K_MONO"
val wifiOnlyUpload: Boolean =
    (project.findProperty("fieldrec.wifiOnlyUpload") as String?)?.toBooleanStrictOrNull()
        ?: true
val bootstrapPairingCode: String =
    (project.findProperty("fieldrec.bootstrapPairingCode") as String?)
        ?: ""

android {
    namespace = "com.fieldrec.recorder"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.fieldrec.recorder"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0-phase1"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        buildConfigField("String", "BACKEND_BASE_URL", "\"$backendBaseUrl\"")
        buildConfigField("String", "CLIENT_NAME", "\"$clientName\"")
        buildConfigField("String", "DEFAULT_AUDIO_PROFILE", "\"$defaultAudioProfile\"")
        buildConfigField("boolean", "WIFI_ONLY_UPLOAD", wifiOnlyUpload.toString())
        buildConfigField("String", "BOOTSTRAP_PAIRING_CODE", "\"$bootstrapPairingCode\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")

    implementation(composeBom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.4")

    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
    androidTestImplementation(composeBom)
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")

    debugImplementation("androidx.compose.ui:ui-tooling")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
