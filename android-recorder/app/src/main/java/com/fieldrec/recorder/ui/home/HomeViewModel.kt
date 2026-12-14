package com.fieldrec.recorder.ui.home

import androidx.lifecycle.ViewModel
import com.fieldrec.recorder.core.config.AppConfig
import com.fieldrec.recorder.core.model.AudioProfile
import com.fieldrec.recorder.core.model.DeviceReadinessSummary
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class HomeUiState(
    val phaseNumber: Int = AppConfig.PHASE_NUMBER,
    val appVersion: String = AppConfig.appVersion,
    val clientName: String = AppConfig.clientName,
    val backendBaseUrl: String = AppConfig.backendBaseUrl,
    val defaultAudioProfileKey: String = AppConfig.defaultAudioProfile,
    val wifiOnlyUpload: Boolean = AppConfig.wifiOnlyUpload,
    val bootstrapPairingCode: String = AppConfig.bootstrapPairingCode,
    val audioProfile: AudioProfile = AudioProfile(),
    val readiness: DeviceReadinessSummary = DeviceReadinessSummary(),
)

class HomeViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(HomeUiState())
    val uiState: StateFlow<HomeUiState> = _uiState.asStateFlow()
}
