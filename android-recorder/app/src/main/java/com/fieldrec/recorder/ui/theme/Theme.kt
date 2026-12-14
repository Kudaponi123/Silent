package com.fieldrec.recorder.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Cobalt700,
    onPrimary = Color.White,
    primaryContainer = Cobalt100,
    onPrimaryContainer = Slate950,
    secondary = Slate700,
    onSecondary = Color.White,
    background = Slate50,
    onBackground = Slate950,
    surface = Color.White,
    onSurface = Slate950,
    surfaceVariant = Slate50,
    onSurfaceVariant = Slate500,
    outline = Slate200,
    error = Crimson600,
    onError = Color.White,
)

@Composable
fun FieldRecTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = LightColors,
        typography = FieldRecTypography,
        content = content,
    )
}
