package com.fieldrec.recorder.core.model

import kotlin.math.roundToInt

enum class DeviceStatus {
    ONLINE,
    OFFLINE,
    READY,
    RECORDING,
    SYNCING,
    NEEDS_ATTENTION,
}

enum class RemoteCommandAction {
    GET_STATUS,
    START_USER_AUTHORIZED_SESSION,
    STOP_SESSION,
    UPDATE_AUDIO_SETTINGS,
    SYNC_SCHEDULES,
    REQUEST_UPLOAD_SYNC,
}

data class AudioProfile(
    val archiveFormat: String = "WAV PCM",
    val sampleRateHz: Int = 48_000,
    val bitDepth: Int = 16,
    val channels: Int = 1,
    val liveCodec: String = "Opus",
    val liveTargetBitrateKbps: Int = 64,
) {
    /**
     * Byte per detik PCM tak terkompresi = sampleRateHz * (bitDepth / 8) * channels.
     * Untuk 48.000 Hz, 16-bit, Mono: 96.000 B/dtk = 5,76 MB/menit = 345,6 MB/jam.
     */
    fun estimatedMegabytesPerMinute(): Double {
        val bytesPerSecond = sampleRateHz.toLong() * (bitDepth / 8L) * channels.toLong()
        val bytesPerMinute = bytesPerSecond * 60.0
        return ((bytesPerMinute / 1_000_000.0) * 100.0).roundToInt() / 100.0
    }

    fun estimatedMegabytesForMinutes(minutes: Int): Double {
        return ((estimatedMegabytesPerMinute() * minutes) * 10.0).roundToInt() / 10.0
    }
}

data class DeviceReadinessSummary(
    val status: DeviceStatus = DeviceStatus.NEEDS_ATTENTION,
    val microphonePermissionGranted: Boolean = false,
    val notificationPermissionGranted: Boolean = false,
    val pairedWithDashboard: Boolean = false,
    val reason: String = "Kerangka fondasi Fase 1: izin runtime dan mesin perekam dijadwalkan pada Fase 2.",
)
