import SwiftUI

struct TimeSliderView: View {
    @Binding var selected: RideTimeSlot

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("HOW MUCH FREE TIME DO YOU HAVE? ☕")
                .font(.system(size: AppFont.caption, weight: .semibold))
                .foregroundColor(.secondaryText)
                .padding(.horizontal)

            HStack(spacing: 0) {
                ForEach(RideTimeSlot.allCases, id: \.rawValue) { slot in
                    Button(action: { withAnimation(.spring(response: 0.3)) { selected = slot } }) {
                        Text(slot.label)
                            .font(.system(size: 13, weight: selected == slot ? .bold : .medium))
                            .foregroundColor(selected == slot ? .white : .secondaryText)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 8)
                            .background(
                                selected == slot
                                    ? Color.chaiOrange
                                    : Color.clear
                            )
                            .cornerRadius(selected == slot ? 20 : 0)
                    }
                }
            }
            .background(Color.cardSurface)
            .cornerRadius(20)
            .padding(.horizontal)
        }
    }
}
