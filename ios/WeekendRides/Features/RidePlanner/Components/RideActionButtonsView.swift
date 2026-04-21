import SwiftUI

struct RideActionButtonsView: View {
    let onShare: () -> Void
    let onCheckIn: () -> Void
    let checkInSuccess: Bool

    var body: some View {
        HStack(spacing: 12) {
            Button(action: onShare) {
                Label("Share Ride", systemImage: "square.and.arrow.up")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(.primaryText)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(Color.elevatedCard)
                    .cornerRadius(12)
            }

            Button(action: onCheckIn) {
                HStack(spacing: 6) {
                    Image(systemName: checkInSuccess ? "checkmark.circle.fill" : "location.fill")
                    Text(checkInSuccess ? "Checked In!" : "Check-In")
                        .font(.system(size: 14, weight: .semibold))
                }
                .foregroundColor(.white)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(checkInSuccess ? Color.green : Color.chaiOrange)
                .cornerRadius(12)
            }
            .disabled(checkInSuccess)
        }
        .padding(.horizontal)
    }
}
