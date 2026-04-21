import SwiftUI

struct RideStatsBarView: View {
    let distanceKm: Double
    let elevationM: Int
    let weatherCelsius: Double?
    let estimatedMins: Int

    var body: some View {
        HStack(spacing: 0) {
            StatItem(label: "DISTANCE", value: String(format: "%.1f km", distanceKm), icon: "arrow.left.and.right")
            Divider().background(Color.elevatedCard).frame(height: 40)
            StatItem(label: "ELEVATION", value: "+\(elevationM)m", icon: "arrow.up.right")
            Divider().background(Color.elevatedCard).frame(height: 40)
            if let temp = weatherCelsius {
                StatItem(label: "WEATHER", value: "\(Int(temp))°C ☀️", icon: nil)
            } else {
                StatItem(label: "ETA", value: formatTime(estimatedMins), icon: "clock")
            }
        }
        .padding(.vertical, 14)
        .background(Color.cardSurface)
        .cornerRadius(12)
        .padding(.horizontal)
    }

    private func formatTime(_ mins: Int) -> String {
        mins >= 60 ? "\(mins/60)h \(mins%60)m" : "\(mins) Mins"
    }
}

private struct StatItem: View {
    let label: String
    let value: String
    let icon: String?

    var body: some View {
        VStack(spacing: 4) {
            Text(label)
                .font(.system(size: 10, weight: .semibold))
                .foregroundColor(.secondaryText)
                .tracking(0.5)
            Text(value)
                .font(.system(size: 16, weight: .bold))
                .foregroundColor(.primaryText)
        }
        .frame(maxWidth: .infinity)
    }
}
