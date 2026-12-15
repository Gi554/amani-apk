package com.amani.voice

import android.media.MediaDataSource
import android.media.MediaPlayer
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private class Clip(private val bytes: ByteArray) : MediaDataSource() {
  override fun getSize() = bytes.size.toLong()
  override fun readAt(position: Long, buffer: ByteArray, offset: Int, size: Int): Int {
    if (size == 0) return 0
    if (position < 0 || position >= bytes.size) return -1
    val count = minOf(size, bytes.size - position.toInt())
    bytes.copyInto(buffer, offset, position.toInt(), position.toInt() + count)
    return count
  }
  override fun close() { bytes.fill(0) }
}

class PlaybackModule : Module() {
  private var foreground = true
  private var owner: String? = null
  private var player: MediaPlayer? = null
  private var source: Clip? = null

  @Synchronized private fun clear() {
    owner = null
    runCatching { player?.release() }
    player = null
    source?.close()
    source = null
  }

  @Synchronized private fun prepare(id: String, bytes: ByteArray) {
    check(foreground && bytes.size in 1..33554432)
    clear()
    try {
      val clip = Clip(bytes)
      source = clip
      val audio = MediaPlayer()
      player = audio
      audio.setDataSource(clip)
      audio.prepare()
      check(audio.duration > 0)
      owner = id
    } catch (e: Exception) {
      clear()
      throw e
    }
  }

  @Synchronized private fun control(id: String, action: String, ms: Int): Map<String,Any> {
    val audio = requireNotNull(player)
    check(foreground && id == owner)
    when (action) {
      "play" -> audio.start()
      "pause" -> if (audio.isPlaying) audio.pause()
      "seek" -> audio.seekTo(ms.coerceIn(0,audio.duration))
    }
    return mapOf("playing" to audio.isPlaying, "position" to audio.currentPosition, "duration" to audio.duration)
  }

  override fun definition() = ModuleDefinition {
    Name("AmaniPlayback")
    AsyncFunction("prepare") { id: String, bytes: ByteArray -> prepare(id,bytes) }
    AsyncFunction("control") { id: String, action: String, ms: Int -> control(id,action,ms) }
    AsyncFunction("stop") { id: String ->
      synchronized(this@PlaybackModule) { if (owner == id) clear() }
    }
    OnActivityEntersBackground { synchronized(this@PlaybackModule) { foreground = false; clear() } }
    OnActivityEntersForeground { synchronized(this@PlaybackModule) { foreground = true } }
    OnDestroy { clear() }
  }
}
