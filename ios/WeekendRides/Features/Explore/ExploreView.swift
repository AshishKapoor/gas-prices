import SwiftUI
import MapKit

struct ExploreView: View {
    @StateObject private var viewModel = ExploreViewModel()
    @State private var selectedVenue: Venue?

    var body: some View {
        NavigationStack {
            ZStack {
                Map(coordinateRegion: $viewModel.region, showsUserLocation: true, annotationItems: viewModel.venues) { venue in
                    MapAnnotation(coordinate: CLLocationCoordinate2D(latitude: venue.latitude, longitude: venue.longitude)) {
                        VenueMapPin(venue: venue, isSelected: selectedVenue?.id == venue.id)
                            .onTapGesture { selectedVenue = venue }
                    }
                }
                .ignoresSafeArea(edges: .top)
                .colorScheme(.dark)

                if viewModel.isLoading {
                    VStack {
                        Spacer()
                        ProgressView("Loading venues...")
                            .tint(.chaiOrange)
                            .padding()
                            .background(Color.cardSurface)
                            .cornerRadius(12)
                            .padding(.bottom, 100)
                    }
                }

                if let venue = selectedVenue {
                    VStack {
                        Spacer()
                        NavigationLink(destination: RidePlannerView(venue: venue)) {
                            ExploreVenueSheet(venue: venue) {
                                selectedVenue = nil
                            }
                        }
                        .buttonStyle(.plain)
                        .padding(.bottom, 90)
                    }
                    .transition(.move(edge: .bottom))
                }
            }
            .navigationTitle("Explore")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .navigationBar)
        }
    }
}

struct VenueMapPin: View {
    let venue: Venue
    let isSelected: Bool

    var body: some View {
        VStack(spacing: 0) {
            ZStack {
                Circle()
                    .fill(isSelected ? Color.chaiOrange : Color.cardSurface)
                    .frame(width: isSelected ? 44 : 36, height: isSelected ? 44 : 36)
                    .shadow(color: .black.opacity(0.4), radius: 4)
                Image(systemName: "cup.and.saucer.fill")
                    .font(.system(size: isSelected ? 18 : 14))
                    .foregroundColor(isSelected ? .white : .chaiOrange)
            }
            Triangle()
                .fill(isSelected ? Color.chaiOrange : Color.cardSurface)
                .frame(width: 10, height: 6)
        }
        .animation(.spring(response: 0.3), value: isSelected)
    }
}

struct Triangle: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: rect.midX, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
        path.closeSubpath()
        return path
    }
}

struct ExploreVenueSheet: View {
    let venue: Venue
    let onDismiss: () -> Void

    var body: some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text(venue.name)
                    .font(.system(size: 15, weight: .bold))
                    .foregroundColor(.primaryText)
                    .lineLimit(1)
                HStack(spacing: 4) {
                    Image(systemName: "star.fill").foregroundColor(.starYellow).font(.system(size: 11))
                    Text(venue.formattedRating).font(.system(size: 12, weight: .semibold)).foregroundColor(.primaryText)
                    if !venue.formattedDistance.isEmpty {
                        Text("•").foregroundColor(.secondaryText).font(.system(size: 11))
                        Text(venue.formattedDistance).font(.system(size: 12)).foregroundColor(.secondaryText)
                    }
                }
                if let specialty = venue.specialty {
                    Text(specialty).font(.system(size: 11)).foregroundColor(.secondaryText).lineLimit(1)
                }
            }
            Spacer()
            VStack(spacing: 6) {
                Text("Plan Ride")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundColor(.white)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(Color.chaiOrange)
                    .cornerRadius(10)
                Button(action: onDismiss) {
                    Image(systemName: "xmark")
                        .font(.system(size: 12))
                        .foregroundColor(.secondaryText)
                }
            }
        }
        .padding(16)
        .background(Color.cardSurface)
        .cornerRadius(16)
        .shadow(color: .black.opacity(0.3), radius: 12)
        .padding(.horizontal)
    }
}
