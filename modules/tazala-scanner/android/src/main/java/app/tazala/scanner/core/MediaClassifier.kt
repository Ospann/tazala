package app.tazala.scanner.core

object MediaClassifier {
  private val screenRecordingMarkers = listOf("screenrecord", "screen recording", "screen_recording")

  fun isScreenshot(bucket: String, path: String): Boolean =
    bucket.contains("screenshot", ignoreCase = true) || path.contains("screenshot", ignoreCase = true)

  fun isScreenRecording(isVideo: Boolean, bucket: String, path: String): Boolean {
    if (!isVideo) return false
    val location = "$bucket/$path".lowercase()
    return screenRecordingMarkers.any { location.contains(it) }
  }

  fun sourceApp(bucket: String, path: String): String? {
    val location = "$bucket/$path".lowercase()
    return when {
      location.contains("whatsapp") -> "whatsapp"
      location.contains("telegram") -> "telegram"
      else -> null
    }
  }
}
