package com.fieldrec.recorder.core.config

import com.fieldrec.recorder.BuildConfig

object AppConfig {
    val backendBaseUrl: String = BuildConfig.BACKEND_BASE_URL
    val clientName: String = BuildConfig.CLIENT_NAME
    val defaultAudioProfile: String = BuildConfig.DEFAULT_AUDIO_PROFILE
    val wifiOnlyUpload: Boolean = BuildConfig.WIFI_ONLY_UPLOAD
    val bootstrapPairingCode: String = BuildConfig.BOOTSTRAP_PAIRING_CODE
    val appVersion: String = BuildConfig.VERSION_NAME
    const val PHASE_NUMBER: Int = 1
}
