import SwiftUI

struct VenueDetailCardView: View {
    let venue: Venue

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(venue.name.uppercased())
                .font(.system(size: AppFont.body, weight: .black))
                .foregroundColor(.primaryText)
                .tracking(0.5)

            HStack(spacing: 6) {
                Image(systemName: "star.fill")
                    .foregroundColor(.starYellow)
                    .font(.system(size: 13))
                Text(venue.formattedRating)
                    .font(.system(size: 13, weight: .bold))
                    .foregroundColor(.primaryText)
                Text("Rating")
                    .font(.system(size: 12))
                    .foregroundColor(.secondaryText)
            }

            HStack(spacing: 6) {
                Image(systemName: "clock")
                    .foregroundColor(.chaiOrange)
                    .font(.system(size: 13))
                Text("Opening: \(venue.openingHours)")
                    .font(.system(size: 13))
                    .foregroundColor(.secondaryText)
            }

            if let specialty = venue.specialty {
                HStack(alignment: .top, spacing: 6) {
                    Image(systemName: "flame.fill")
                        .foregroundColor(.chaiAmber)
                        .font(.system(size: 13))
                    Text("Specialty: \(specialty)")
                        .font(.system(size: 13))
                        .foregroundColor(.secondaryText)
                }
            }

            if let phone = venue.phone {
                HStack(spacing: 6) {
                    Image(systemName: "phone")
                        .foregroundColor(.chaiOrange)
                        .font(.system(size: 13))
                    Text(phone)
                        .font(.system(size: 13))
                        .foregroundColor(.chaiOrange)
                }
            }
        }
        .padding(16)
        .background(Color.cardSurface)
        .cornerRadius(14)
        .padding(.horizontal)
    }
}
