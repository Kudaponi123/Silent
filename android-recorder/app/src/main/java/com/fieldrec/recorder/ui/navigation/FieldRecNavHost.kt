package com.fieldrec.recorder.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.fieldrec.recorder.ui.consent.OnboardingConsentScreen
import com.fieldrec.recorder.ui.home.HomeViewModel
import com.fieldrec.recorder.ui.home.RecorderHomeScreen
import com.fieldrec.recorder.ui.pairing.PairingStatusScreen
import com.fieldrec.recorder.ui.settings.SettingsScreen

private object Routes {
    const val HOME = "home"
    const val CONSENT = "consent"
    const val PAIRING = "pairing"
    const val SETTINGS = "settings"
}

@Composable
fun FieldRecNavHost(
    homeViewModel: HomeViewModel = viewModel(),
) {
    val navController = rememberNavController()
    val uiState by homeViewModel.uiState.collectAsStateWithLifecycle()

    Scaffold { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = Routes.HOME,
            modifier = Modifier.padding(innerPadding),
        ) {
            composable(Routes.HOME) {
                RecorderHomeScreen(
                    uiState = uiState,
                    onOpenConsent = { navController.navigate(Routes.CONSENT) },
                    onOpenPairing = { navController.navigate(Routes.PAIRING) },
                    onOpenSettings = { navController.navigate(Routes.SETTINGS) },
                )
            }
            composable(Routes.CONSENT) {
                OnboardingConsentScreen(
                    onBack = { navController.popBackStack() },
                )
            }
            composable(Routes.PAIRING) {
                PairingStatusScreen(
                    clientName = uiState.clientName,
                    backendBaseUrl = uiState.backendBaseUrl,
                    bootstrapPairingCode = uiState.bootstrapPairingCode,
                    paired = uiState.readiness.pairedWithDashboard,
                    onBack = { navController.popBackStack() },
                )
            }
            composable(Routes.SETTINGS) {
                SettingsScreen(
                    uiState = uiState,
                    onBack = { navController.popBackStack() },
                )
            }
        }
    }
}
