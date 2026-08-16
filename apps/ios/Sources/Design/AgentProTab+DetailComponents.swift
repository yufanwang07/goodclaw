import GoodClawKit
import SwiftUI

extension AgentProTab {
    func detailMetric(label: GoodClawTextValue, value: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            label.text
                .font(GoodClawType.caption2Medium)
                .foregroundStyle(.secondary)
            Text(verbatim: value)
                .font(GoodClawType.subheadSemiBold)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(10)
        .background(
            Color.primary.opacity(0.055),
            in: RoundedRectangle(cornerRadius: GoodClawRadius.sm, style: .continuous))
    }

    func emptyDetailRow(
        icon: String,
        title: GoodClawTextValue,
        detail: GoodClawTextValue) -> some View
    {
        HStack(spacing: 12) {
            ProIconBadge(systemName: icon, color: .secondary)
            VStack(alignment: .leading, spacing: 3) {
                title.text
                    .font(GoodClawType.subheadSemiBold)
                detail.text
                    .font(GoodClawType.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
            }
            Spacer(minLength: 8)
        }
    }
}
