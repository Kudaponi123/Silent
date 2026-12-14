package com.fieldrec.recorder

import com.fieldrec.recorder.core.model.AudioProfile
import com.fieldrec.recorder.core.model.DeviceStatus
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DomainModelsTest {
    @Test
    fun defaultAudioProfileMatchesSpecEstimate() {
        val profile = AudioProfile()
        assertEquals(48_000, profile.sampleRateHz)
        assertEquals(16, profile.bitDepth)
        assertEquals(1, profile.channels)
        assertEquals(5.76, profile.estimatedMegabytesPerMinute(), 0.001)
        assertEquals(345.6, profile.estimatedMegabytesForMinutes(60), 0.1)
    }

    @Test
    fun deviceStatusVocabularyContainsAllSixStates() {
        val names = DeviceStatus.entries.map { it.name }.toSet()
        assertTrue(
            names.containsAll(
                setOf("ONLINE", "OFFLINE", "READY", "RECORDING", "SYNCING", "NEEDS_ATTENTION")
            )
        )
    }
}
