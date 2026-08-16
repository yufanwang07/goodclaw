package ai.goodclaw.app.node

import ai.goodclaw.app.protocol.GoodClawCalendarCommand
import ai.goodclaw.app.protocol.GoodClawCallLogCommand
import ai.goodclaw.app.protocol.GoodClawCameraCommand
import ai.goodclaw.app.protocol.GoodClawCapability
import ai.goodclaw.app.protocol.GoodClawContactsCommand
import ai.goodclaw.app.protocol.GoodClawDeviceCommand
import ai.goodclaw.app.protocol.GoodClawLocationCommand
import ai.goodclaw.app.protocol.GoodClawMobileUiCommand
import ai.goodclaw.app.protocol.GoodClawMotionCommand
import ai.goodclaw.app.protocol.GoodClawNotificationsCommand
import ai.goodclaw.app.protocol.GoodClawPhotosCommand
import ai.goodclaw.app.protocol.GoodClawSmsCommand
import ai.goodclaw.app.protocol.GoodClawSystemCommand
import ai.goodclaw.app.protocol.GoodClawTalkCommand
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class InvokeCommandRegistryTest {
  private val coreCapabilities =
    setOf(
      GoodClawCapability.Canvas.rawValue,
      GoodClawCapability.Device.rawValue,
      GoodClawCapability.Notifications.rawValue,
      GoodClawCapability.System.rawValue,
      GoodClawCapability.Talk.rawValue,
      GoodClawCapability.Contacts.rawValue,
      GoodClawCapability.Calendar.rawValue,
    )

  private val optionalCapabilities =
    setOf(
      GoodClawCapability.Camera.rawValue,
      GoodClawCapability.Location.rawValue,
      GoodClawCapability.Sms.rawValue,
      GoodClawCapability.CallLog.rawValue,
      GoodClawCapability.Motion.rawValue,
      GoodClawCapability.Photos.rawValue,
      GoodClawCapability.VoiceWake.rawValue,
      GoodClawCapability.MobileUI.rawValue,
    )

  private val coreCommands =
    setOf(
      GoodClawDeviceCommand.Status.rawValue,
      GoodClawDeviceCommand.Info.rawValue,
      GoodClawDeviceCommand.Permissions.rawValue,
      GoodClawDeviceCommand.Health.rawValue,
      GoodClawNotificationsCommand.List.rawValue,
      GoodClawNotificationsCommand.Actions.rawValue,
      GoodClawSystemCommand.Notify.rawValue,
      GoodClawTalkCommand.PttStart.rawValue,
      GoodClawTalkCommand.PttStop.rawValue,
      GoodClawTalkCommand.PttCancel.rawValue,
      GoodClawTalkCommand.PttOnce.rawValue,
      GoodClawContactsCommand.Search.rawValue,
      GoodClawContactsCommand.Add.rawValue,
      GoodClawCalendarCommand.Events.rawValue,
      GoodClawCalendarCommand.Add.rawValue,
    )

  private val optionalCommands =
    setOf(
      GoodClawCameraCommand.Snap.rawValue,
      GoodClawCameraCommand.Clip.rawValue,
      GoodClawCameraCommand.List.rawValue,
      GoodClawLocationCommand.Get.rawValue,
      GoodClawMotionCommand.Activity.rawValue,
      GoodClawMotionCommand.Pedometer.rawValue,
      GoodClawSmsCommand.Send.rawValue,
      GoodClawSmsCommand.Search.rawValue,
      GoodClawCallLogCommand.Search.rawValue,
      GoodClawPhotosCommand.Latest.rawValue,
      GoodClawMobileUiCommand.Observe.rawValue,
      GoodClawMobileUiCommand.Act.rawValue,
    )

  private val debugCommands = setOf("debug.logs", "debug.ed25519")

  @Test
  fun advertisedCapabilities_respectsFeatureAvailability() {
    val capabilities = InvokeCommandRegistry.advertisedCapabilities(defaultFlags())

    assertContainsAll(capabilities, coreCapabilities)
    assertMissingAll(capabilities, optionalCapabilities)
  }

  @Test
  fun advertisedCapabilities_includesFeatureCapabilitiesWhenEnabled() {
    val capabilities =
      InvokeCommandRegistry.advertisedCapabilities(
        defaultFlags(
          cameraEnabled = true,
          locationEnabled = true,
          sendSmsAvailable = true,
          readSmsAvailable = true,
          smsSearchPossible = true,
          callLogAvailable = true,
          photosAvailable = true,
          motionActivityAvailable = true,
          motionPedometerAvailable = true,
          voiceWakeEnabled = true,
          mobileUiAvailable = true,
        ),
      )

    assertContainsAll(capabilities, coreCapabilities + optionalCapabilities)
  }

  @Test
  fun advertisedCommands_respectsFeatureAvailability() {
    val commands = InvokeCommandRegistry.advertisedCommands(defaultFlags())

    assertContainsAll(commands, coreCommands)
    assertMissingAll(commands, optionalCommands + debugCommands)
  }

  @Test
  fun advertisedCommands_includesDeviceAppsOnlyWhenUserOptedIn() {
    val disabled = InvokeCommandRegistry.advertisedCommands(defaultFlags(installedAppsSharingEnabled = false))
    val enabled = InvokeCommandRegistry.advertisedCommands(defaultFlags(installedAppsSharingEnabled = true))

    assertFalse(disabled.contains(GoodClawDeviceCommand.Apps.rawValue))
    assertTrue(enabled.contains(GoodClawDeviceCommand.Apps.rawValue))
  }

  @Test
  fun advertisedCommands_includesFeatureCommandsWhenEnabled() {
    val commands =
      InvokeCommandRegistry.advertisedCommands(
        defaultFlags(
          cameraEnabled = true,
          locationEnabled = true,
          sendSmsAvailable = true,
          readSmsAvailable = true,
          smsSearchPossible = true,
          callLogAvailable = true,
          photosAvailable = true,
          motionActivityAvailable = true,
          motionPedometerAvailable = true,
          debugBuild = true,
          mobileUiAvailable = true,
        ),
      )

    assertContainsAll(commands, coreCommands + optionalCommands + debugCommands)
  }

  @Test
  fun advertisedCommands_onlyIncludesSupportedMotionCommands() {
    val commands =
      InvokeCommandRegistry.advertisedCommands(
        NodeRuntimeFlags(
          cameraEnabled = false,
          locationEnabled = false,
          sendSmsAvailable = false,
          readSmsAvailable = false,
          smsSearchPossible = false,
          callLogAvailable = false,
          photosAvailable = false,
          motionActivityAvailable = true,
          motionPedometerAvailable = false,
          installedAppsSharingEnabled = false,
          debugBuild = false,
        ),
      )

    assertTrue(commands.contains(GoodClawMotionCommand.Activity.rawValue))
    assertFalse(commands.contains(GoodClawMotionCommand.Pedometer.rawValue))
  }

  @Test
  fun advertisedCommands_splitsSmsSendAndSearchAvailability() {
    val readOnlyCommands =
      InvokeCommandRegistry.advertisedCommands(
        defaultFlags(readSmsAvailable = true, smsSearchPossible = true),
      )
    val sendOnlyCommands =
      InvokeCommandRegistry.advertisedCommands(
        defaultFlags(sendSmsAvailable = true),
      )
    val requestableSearchCommands =
      InvokeCommandRegistry.advertisedCommands(
        defaultFlags(smsSearchPossible = true),
      )

    assertTrue(readOnlyCommands.contains(GoodClawSmsCommand.Search.rawValue))
    assertFalse(readOnlyCommands.contains(GoodClawSmsCommand.Send.rawValue))
    assertTrue(sendOnlyCommands.contains(GoodClawSmsCommand.Send.rawValue))
    assertFalse(sendOnlyCommands.contains(GoodClawSmsCommand.Search.rawValue))
    assertTrue(requestableSearchCommands.contains(GoodClawSmsCommand.Search.rawValue))
  }

  @Test
  fun advertisedCapabilities_includeSmsWhenEitherSmsPathIsAvailable() {
    val readOnlyCapabilities =
      InvokeCommandRegistry.advertisedCapabilities(
        defaultFlags(readSmsAvailable = true),
      )
    val sendOnlyCapabilities =
      InvokeCommandRegistry.advertisedCapabilities(
        defaultFlags(sendSmsAvailable = true),
      )
    val requestableSearchCapabilities =
      InvokeCommandRegistry.advertisedCapabilities(
        defaultFlags(smsSearchPossible = true),
      )

    assertTrue(readOnlyCapabilities.contains(GoodClawCapability.Sms.rawValue))
    assertTrue(sendOnlyCapabilities.contains(GoodClawCapability.Sms.rawValue))
    assertFalse(requestableSearchCapabilities.contains(GoodClawCapability.Sms.rawValue))
  }

  @Test
  fun advertisedCommands_excludesCallLogWhenUnavailable() {
    val commands = InvokeCommandRegistry.advertisedCommands(defaultFlags(callLogAvailable = false))

    assertFalse(commands.contains(GoodClawCallLogCommand.Search.rawValue))
  }

  @Test
  fun advertisedCapabilities_excludesCallLogWhenUnavailable() {
    val capabilities = InvokeCommandRegistry.advertisedCapabilities(defaultFlags(callLogAvailable = false))

    assertFalse(capabilities.contains(GoodClawCapability.CallLog.rawValue))
  }

  @Test
  fun advertisedPhotosSurface_respectsFeatureAvailability() {
    val disabledFlags = defaultFlags(photosAvailable = false)
    val enabledFlags = defaultFlags(photosAvailable = true)

    assertFalse(InvokeCommandRegistry.advertisedCapabilities(disabledFlags).contains(GoodClawCapability.Photos.rawValue))
    assertFalse(InvokeCommandRegistry.advertisedCommands(disabledFlags).contains(GoodClawPhotosCommand.Latest.rawValue))
    assertTrue(InvokeCommandRegistry.advertisedCapabilities(enabledFlags).contains(GoodClawCapability.Photos.rawValue))
    assertTrue(InvokeCommandRegistry.advertisedCommands(enabledFlags).contains(GoodClawPhotosCommand.Latest.rawValue))
  }

  @Test
  fun find_returnsForegroundMetadataForCameraCommands() {
    val list = InvokeCommandRegistry.find(GoodClawCameraCommand.List.rawValue)
    val location = InvokeCommandRegistry.find(GoodClawLocationCommand.Get.rawValue)
    val pttStart = InvokeCommandRegistry.find(GoodClawTalkCommand.PttStart.rawValue)
    val pttStop = InvokeCommandRegistry.find(GoodClawTalkCommand.PttStop.rawValue)
    val pttCancel = InvokeCommandRegistry.find(GoodClawTalkCommand.PttCancel.rawValue)
    val pttOnce = InvokeCommandRegistry.find(GoodClawTalkCommand.PttOnce.rawValue)

    assertNotNull(list)
    assertEquals(true, list?.requiresForeground)
    assertNotNull(location)
    assertEquals(false, location?.requiresForeground)
    assertNotNull(pttStart)
    assertEquals(false, pttStart?.requiresForeground)
    assertNotNull(pttStop)
    assertEquals(false, pttStop?.requiresForeground)
    assertNotNull(pttCancel)
    assertEquals(false, pttCancel?.requiresForeground)
    assertNotNull(pttOnce)
    assertEquals(true, pttOnce?.requiresForeground)
  }

  @Test
  fun find_returnsNullForUnknownCommand() {
    assertNull(InvokeCommandRegistry.find("not.real"))
  }

  private fun defaultFlags(
    cameraEnabled: Boolean = false,
    locationEnabled: Boolean = false,
    sendSmsAvailable: Boolean = false,
    readSmsAvailable: Boolean = false,
    smsSearchPossible: Boolean = false,
    callLogAvailable: Boolean = false,
    photosAvailable: Boolean = false,
    motionActivityAvailable: Boolean = false,
    motionPedometerAvailable: Boolean = false,
    installedAppsSharingEnabled: Boolean = false,
    debugBuild: Boolean = false,
    voiceWakeEnabled: Boolean = false,
    mobileUiAvailable: Boolean = false,
  ): NodeRuntimeFlags =
    NodeRuntimeFlags(
      cameraEnabled = cameraEnabled,
      locationEnabled = locationEnabled,
      sendSmsAvailable = sendSmsAvailable,
      readSmsAvailable = readSmsAvailable,
      smsSearchPossible = smsSearchPossible,
      callLogAvailable = callLogAvailable,
      photosAvailable = photosAvailable,
      motionActivityAvailable = motionActivityAvailable,
      motionPedometerAvailable = motionPedometerAvailable,
      installedAppsSharingEnabled = installedAppsSharingEnabled,
      debugBuild = debugBuild,
      voiceWakeEnabled = voiceWakeEnabled,
      mobileUiAvailable = mobileUiAvailable,
    )

  private fun assertContainsAll(
    actual: List<String>,
    expected: Set<String>,
  ) {
    expected.forEach { value -> assertTrue(actual.contains(value)) }
  }

  private fun assertMissingAll(
    actual: List<String>,
    forbidden: Set<String>,
  ) {
    forbidden.forEach { value -> assertFalse(actual.contains(value)) }
  }
}
