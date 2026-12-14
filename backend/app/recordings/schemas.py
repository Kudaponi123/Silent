from pydantic import BaseModel


class AudioDefaults(BaseModel):
    archive_format: str = "WAV_PCM"
    sample_rate_hz: int = 48000
    bit_depth: int = 16
    channels: int = 1
    live_codec: str = "Opus"
    live_target_bitrate_kbps: int = 64
    optional_compressed_archive: str = "AAC 128 kbps"
    estimated_mb_per_minute: float = 5.76
    estimated_mb_per_hour: float = 345.6
