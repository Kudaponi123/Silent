package com.fieldrec.recorder.ui.consent

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun OnboardingConsentScreen(
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val commitments = listOf(
        "Persetujuan Terinformasi: FIELDREC dibuat khusus untuk perekaman resmi dengan pemberitahuan dan persetujuan pemilik perangkat serta pihak terkait.",
        "Status Rekaman Terlihat: Sesi aktif selalu menampilkan indikator mikrofon Android dan notifikasi foreground persisten lengkap dengan tombol hentikan.",
        "Izin Runtime Standar: Izin mikrofon dan notifikasi diminta secara transparan melalui dialog izin resmi Android pada Fase 2.",
        "Kepatuhan Pembatasan OS: Pembatasan latar belakang Android, force-stop, dan kondisi setelah restart dilaporkan secara jujur tanpa dilewati.",
    )

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(
            text = "Persetujuan & Keterbukaan Privasi",
            style = MaterialTheme.typography.headlineSmall,
        )
        Text(
            text = "Pratinjau informasi · Alur izin runtime aktif pada Fase 2",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        commitments.forEach { item ->
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.medium,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                color = MaterialTheme.colorScheme.surface,
            ) {
                Text(
                    text = item,
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(16.dp),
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
