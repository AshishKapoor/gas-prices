import SwiftUI

struct VenueCardView: View {
    let venue: Venue

    var body: some View {
        HStack(spacing: 12) {
            // Venue icon/thumbnail
            ZStack {
                RoundedRectangle(cornerRadius: 10)
                    .fill(Color.elevatedCard)
                    .frame(width: 80, height: 80)
                Image(systemName: "cup.and.saucer.fill")
                    .font(.system(size: 28))
                    .foregroundColor(.chaiOrange)
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(venue.name)
                    .font(.system(size: AppFont.body, weight: .semibold))
                    .foregroundColor(.primaryText)
                    .lineLimit(2)

                HStack(spacing: 4) {
                    if let distance = venue.formattedDistance.isEmpty ? nil : venue.formattedDistance {
                        Text(distance)
                            .font(.system(size: AppFont.caption))
                            .foregroundColor(.secondaryText)
                        Text("•")
                            .foregroundColor(.secondaryText)
                            .font(.system(size: AppFont.caption))
                    }
                    Text("\(venue.estimatedRideMinutes) min Ride")
                        .font(.system(size: AppFont.caption))
                        .foregroundColor(.secondaryText)
                }

                HStack(spacing: 3) {
                    Image(systemName: "star.fill")
                        .font(.system(size: 11))
                        .foregroundColor(.starYellow)
                    Text(venue.formattedRating)
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundColor(.primaryText)
                    Text("(\(venue.ratingCount.formatted()))")
                        .font(.system(size: 11))
                        .foregroundColor(.secondaryText)
                }
            }

            Spacer()

            Image(systemName: "chevron.right")
                .font(.system(size: 13, weight: .semibold))
                .foregroundColor(.secondaryText)
        }
        .padding(14)
        .background(Color.cardSurface)
        .cornerRadius(14)
        .padding(.horizontal)
    }
}
