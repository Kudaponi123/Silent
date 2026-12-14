package com.fieldrec.recorder.ui.settings

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.fieldrec.recorder.ui.home.HomeUiState

@Composable
fun SettingsScreen(
    uiState: HomeUiState,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(
            text = "Konfigurasi & Default",
            style = MaterialTheme.typography.headlineSmall,
        )

        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = MaterialTheme.shapes.medium,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            color = MaterialTheme.colorScheme.surface,
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = "Konfigurasi Build Klien",
                    style = MaterialTheme.typography.titleMedium,
                )
                Text(
                    text = "Nama Klien: ${uiState.clientName}",
                    style = MaterialTheme.typography.labelMedium,
                )
                Text(
                    text = "Versi Aplikasi: ${uiState.appVersion}",
                    style = MaterialTheme.typography.labelMedium,
                )
                Text(
                    text = "URL Dasar Backend: ${uiState.backendBaseUrl}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    text = "Profil Audio Build: ${uiState.defaultAudioProfileKey}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    text = "Kebijakan Unggah: ${if (uiState.wifiOnlyUpload) "Khusus Wi-Fi" else "Wi-Fi & Data Seluler"}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    text = "Arsip Default: ${uiState.audioProfile.archiveFormat} (${uiState.audioProfile.sampleRateHz} Hz, ${uiState.audioProfile.bitDepth}-bit, ${uiState.audioProfile.channels} ch)",
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }

        OutlinedButton(
            onClick = onBack,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Kembali ke Layar Utama")
        }
    }
}
