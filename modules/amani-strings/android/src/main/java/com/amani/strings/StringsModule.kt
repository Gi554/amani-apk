package com.amani.strings

import android.media.AudioAttributes
import android.media.SoundPool
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class StringsModule : Module() {
  private var pool: SoundPool? = null
  private var sample = 0

  @Synchronized private fun prepare(): Boolean {
    if (pool != null) return true
    val context = appContext.reactContext ?: return false
    val attributes = AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_GAME)
      .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
      .build()
    val player = SoundPool.Builder().setMaxStreams(7).setAudioAttributes(attributes).build()
    pool = player
    sample = player.load(context, R.raw.amani_pluck, 1)
    if (sample == 0) releasePool()
    return sample != 0
  }

  @Synchronized private fun releasePool() {
    pool?.release()
    pool = null
    sample = 0
  }

  @Synchronized private fun playNote(rate: Double) {
    if (rate in 0.5..2.0) pool?.play(sample, 0.3f, 0.3f, 1, 0, rate.toFloat())
  }

  override fun definition() = ModuleDefinition {
    Name("AmaniStrings")
    Function("prepare") { prepare() }
    Function("pluck") { rate: Double -> playNote(rate) }
    Function("stop") { releasePool() }
    OnActivityEntersBackground { releasePool() }
    OnDestroy { releasePool() }
  }
}
