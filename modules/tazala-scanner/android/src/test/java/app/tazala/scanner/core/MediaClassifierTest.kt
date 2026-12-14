package app.tazala.scanner.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class MediaClassifierTest {
  @Test
  fun detectsScreenRecordingFolders() {
    assertTrue(MediaClassifier.isScreenRecording(true, "Screen recordings", "Movies/Screen recordings/"))
    assertTrue(MediaClassifier.isScreenRecording(true, "ScreenRecorder", "DCIM/ScreenRecorder/"))
    assertTrue(MediaClassifier.isScreenRecording(true, "", "/storage/emulated/0/Movies/ScreenRecords/a.mp4"))
  }

  @Test
  fun ignoresCameraVideosAndPhotos() {
    assertFalse(MediaClassifier.isScreenRecording(true, "Camera", "DCIM/Camera/"))
    assertFalse(MediaClassifier.isScreenRecording(false, "Screen recordings", "Movies/Screen recordings/"))
  }

  @Test
  fun detectsMessengerSources() {
    assertEquals("whatsapp", MediaClassifier.sourceApp("WhatsApp Images", "Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Images/"))
    assertEquals("telegram", MediaClassifier.sourceApp("Telegram", "Pictures/Telegram/"))
    assertNull(MediaClassifier.sourceApp("Camera", "DCIM/Camera/"))
  }

  @Test
  fun keepsScreenshotDetection() {
    assertTrue(MediaClassifier.isScreenshot("Screenshots", "Pictures/Screenshots/"))
    assertFalse(MediaClassifier.isScreenshot("Camera", "DCIM/Camera/"))
  }
}
