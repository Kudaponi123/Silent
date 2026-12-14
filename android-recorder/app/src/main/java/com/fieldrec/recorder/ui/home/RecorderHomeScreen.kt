package com.fieldrec.recorder.ui.home

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.fieldrec.recorder.ui.theme.Amber700

@Composable
fun RecorderHomeScreen(
    uiState: HomeUiState,
    onOpenConsent: () -> Unit,
    onOpenPairing: () -> Unit,
    onOpenSettings: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(
            text = "Perekam FIELDREC",
            style = MaterialTheme.typography.headlineSmall,
        )
        Text(
            text = "Klien: ${uiState.clientName} · Fase ${uiState.phaseNumber} · v${uiState.appVersion}",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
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
                    text = "Kesiapan Perangkat",
                    style = MaterialTheme.typography.titleMedium,
                )
                Text(
                    text = "Status: ${uiState.readiness.status.name}",
                    style = MaterialTheme.typography.labelMedium,
                    color = Amber700,
                )
                Text(
                    text = uiState.readiness.reason,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(modifier = Modifier.height(4.dp))
                Button(
                    onClick = {},
                    enabled = false,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Rekaman Lokal (Tersedia di Fase 2)")
                }
            }
        }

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
                    text = "Profil Audio Default",
                    style = MaterialTheme.typography.titleMedium,
                )
                val profile = uiState.audioProfile
                Text(
                    text = "${profile.archiveFormat} · ${profile.sampleRateHz} Hz · ${profile.bitDepth}-bit · Mono",
                    style = MaterialTheme.typography.bodyMedium,
                )
                Text(
                    text = "Estimasi penyimpanan: ${profile.estimatedMegabytesPerMinute()} MB/menit (${profile.estimatedMegabytesForMinutes(60)} MB/jam)",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    text = "Codec langsung (Fase 6): ${profile.liveCodec} @ ${profile.liveTargetBitrateKbps} kbps",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = MaterialTheme.shapes.medium,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            color = MaterialTheme.colorScheme.surface,
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "Navigasi Aplikasi",
                    style = MaterialTheme.typography.titleMedium,
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    OutlinedButton(
                        onClick = onOpenConsent,
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Persetujuan")
                    }
                    OutlinedButton(
                        onClick = onOpenPairing,
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Pemasangan")
                    }
                }
                OutlinedButton(
                    onClick = onOpenSettings,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Konfigurasi & Default")
                }
            }
        }
    }
}
