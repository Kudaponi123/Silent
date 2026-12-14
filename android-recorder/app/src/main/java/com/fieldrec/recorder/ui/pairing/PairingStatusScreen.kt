package com.fieldrec.recorder.ui.pairing

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun PairingStatusScreen(
    clientName: String,
    backendBaseUrl: String,
    bootstrapPairingCode: String,
    paired: Boolean,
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
            text = "Pemasangan Dashboard",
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
                    text = if (paired) "Perangkat Terpasang" else "Belum Terpasang",
                    style = MaterialTheme.typography.titleMedium,
                )
                Text(
                    text = "Profil Klien: $clientName",
                    style = MaterialTheme.typography.bodyMedium,
                )
                Text(
                    text = "Endpoint Backend: $backendBaseUrl",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    text = if (bootstrapPairingCode.isNotBlank()) {
                        "Kode Bootstrap Klien: $bootstrapPairingCode (memerlukan konfirmasi eksplisit di perangkat pada Fase 4)"
                    } else {
                        "Kode Bootstrap Klien: belum ditanamkan saat build"
                    },
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    text = "Pemasangan QR/kode sekali pakai berumur pendek dan penyimpanan kredensial Android Keystore akan diimplementasikan pada Fase 4.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(
                    onClick = {},
                    enabled = false,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Buat Kode Pemasangan (Fase 4)")
                }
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
