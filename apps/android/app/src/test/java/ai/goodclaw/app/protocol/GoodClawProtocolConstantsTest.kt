package ai.goodclaw.app.protocol

import org.junit.Assert.assertTrue
import org.junit.Test

class GoodClawProtocolConstantsTest {
  @Test
  fun generatedCapabilitiesAreUniqueProtocolIds() {
    val values = GoodClawCapability.entries.map { it.rawValue }

    assertTrue(values.isNotEmpty())
    assertTrue(values.all { it.isNotBlank() && "." !in it })
    assertTrue(values.size == values.toSet().size)
  }

  @Test
  fun generatedCommandGroupsMatchTheirNamespaces() {
    val groups =
      listOf(
        GoodClawCanvasCommand.NamespacePrefix to GoodClawCanvasCommand.entries.map { it.rawValue },
        GoodClawCanvasA2UICommand.NamespacePrefix to GoodClawCanvasA2UICommand.entries.map { it.rawValue },
        GoodClawCameraCommand.NamespacePrefix to GoodClawCameraCommand.entries.map { it.rawValue },
        GoodClawSmsCommand.NamespacePrefix to GoodClawSmsCommand.entries.map { it.rawValue },
        GoodClawTalkCommand.NamespacePrefix to GoodClawTalkCommand.entries.map { it.rawValue },
        GoodClawLocationCommand.NamespacePrefix to GoodClawLocationCommand.entries.map { it.rawValue },
        GoodClawDeviceCommand.NamespacePrefix to GoodClawDeviceCommand.entries.map { it.rawValue },
        GoodClawNotificationsCommand.NamespacePrefix to GoodClawNotificationsCommand.entries.map { it.rawValue },
        GoodClawSystemCommand.NamespacePrefix to GoodClawSystemCommand.entries.map { it.rawValue },
        GoodClawPhotosCommand.NamespacePrefix to GoodClawPhotosCommand.entries.map { it.rawValue },
        GoodClawContactsCommand.NamespacePrefix to GoodClawContactsCommand.entries.map { it.rawValue },
        GoodClawCalendarCommand.NamespacePrefix to GoodClawCalendarCommand.entries.map { it.rawValue },
        GoodClawMotionCommand.NamespacePrefix to GoodClawMotionCommand.entries.map { it.rawValue },
        GoodClawCallLogCommand.NamespacePrefix to GoodClawCallLogCommand.entries.map { it.rawValue },
      )

    val commands = groups.flatMap { (prefix, values) -> values.onEach { assertTrue(it.startsWith(prefix)) } }
    assertTrue(commands.size == commands.toSet().size)
  }
}
