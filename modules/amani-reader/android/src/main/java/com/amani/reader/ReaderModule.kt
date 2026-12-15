package com.amani.reader

import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID

class ReaderModule : Module() {
  private var session: String? = null
  private var pages: File? = null

  @Synchronized private fun clear() {
    pages?.listFiles()?.forEach { it.delete() }
    pages?.delete()
    pages = null
    session = null
  }

  @Synchronized private fun render(id: String, bytes: ByteArray): List<Map<String,Any>> {
    check(bytes.size in 1..12582912)
    clear()
    val cache = requireNotNull(appContext.reactContext).cacheDir
    val folder = File(cache, "amani-reader-" + UUID.randomUUID())
    check(folder.mkdir())
    pages = folder
    session = id
    val source = File(folder, "source.pdf")
    try {
      source.writeBytes(bytes)
      val descriptor = ParcelFileDescriptor.open(source, ParcelFileDescriptor.MODE_READ_ONLY)
      val renderer = try { PdfRenderer(descriptor) } catch (e: Exception) {
        descriptor.close()
        throw e
      }
      return renderer.use { pdf ->
        check(pdf.pageCount in 1..24)
        (0 until pdf.pageCount).map { index ->
          pdf.openPage(index).use { page ->
            check(page.width > 0 && page.height > 0)
            val scale = 1600.0 / maxOf(page.width, page.height)
            val width = (page.width * scale).toInt().coerceAtLeast(1)
            val height = (page.height * scale).toInt().coerceAtLeast(1)
            val image = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
            try {
              image.eraseColor(Color.WHITE)
              page.render(image, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
              val output = File(folder, "page-$index.jpg")
              output.outputStream().use { check(image.compress(Bitmap.CompressFormat.JPEG, 90, it)) }
              mapOf("uri" to Uri.fromFile(output).toString(), "width" to width, "height" to height)
            } finally {
              image.recycle()
            }
          }
        }
      }
    } catch (e: Exception) {
      clear()
      throw e
    } finally {
      source.delete()
    }
  }
  @Synchronized private fun discard(id: String) {
    if (session == id) clear()
  }
  override fun definition() = ModuleDefinition {
    Name("AmaniReader")
    AsyncFunction("render") { id: String, bytes: ByteArray -> render(id, bytes) }
    AsyncFunction("discard") { id: String -> discard(id) }
    OnDestroy { clear() }
  }
}
