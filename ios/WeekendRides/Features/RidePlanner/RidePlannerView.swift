import SwiftUI

struct RidePlannerView: View {
    let venue: Venue
    @StateObject private var viewModel: RidePlannerViewModel
    @State private var showShareSheet = false
    @Environment(\.dismiss) private var dismiss

    init(venue: Venue) {
        self.venue = venue
        _viewModel = StateObject(wrappedValue: RidePlannerViewModel(venue: venue))
    }

    var body: some View {
        ZStack {
            Color.darkBg.ignoresSafeArea()

            ScrollView {
                VStack(spacing: 16) {
                    // Header
                    HStack {
                        Button(action: { dismiss() }) {
                            Image(systemName: "arrow.left")
                                .font(.system(size: 18, weight: .semibold))
                                .foregroundColor(.primaryText)
                        }
                        Spacer()
                        Text("RIDE PLANNER")
                            .font(.system(size: AppFont.titleSmall, weight: .black))
                            .foregroundColor(.primaryText)
                            .tracking(1)
                        Spacer()
                        // Balance spacer
                        Color.clear.frame(width: 18, height: 18)
                    }
                    .padding(.horizontal)
                    .padding(.top, 8)

                    Text("ROUTE TO \(venue.name.uppercased())")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundColor(.secondaryText)
                        .tracking(1)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal)

                    // Map
                    RouteMapView(
                        startCoordinate: viewModel.startCoordinate,
                        destinationCoordinate: viewModel.destinationCoordinate,
                        waypoints: viewModel.waypoints
                    )
                    .frame(height: 220)
                    .cornerRadius(16)
                    .padding(.horizontal)

                    // Stats bar
                    if let ride = viewModel.ride {
                        RideStatsBarView(
                            distanceKm: ride.distanceKm,
                            elevationM: ride.elevationGainM,
                            weatherCelsius: ride.weatherCelsius,
                            estimatedMins: ride.estimatedMins
                        )

                        // ETA badge
                        HStack {
                            Spacer()
                            Label(ride.formattedTime, systemImage: "clock.fill")
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundColor(.primaryText)
                                .padding(.horizontal, 14)
                                .padding(.vertical, 8)
                                .background(Color.cardSurface)
                                .cornerRadius(20)
                            Spacer()
                        }
                    } else if viewModel.isLoading {
                        ProgressView().tint(.chaiOrange)
                    }

                    // START RIDE button
                    Button(action: {
                        Task { await viewModel.startRide() }
                    }) {
                        HStack {
                            Text("START RIDE")
                                .font(.system(size: AppFont.body, weight: .black))
                                .tracking(1)
                            Image(systemName: "chevron.right")
                                .font(.system(size: 14, weight: .bold))
                        }
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 18)
                        .background(
                            LinearGradient(
                                colors: [.chaiOrange, .chaiAmber],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                        .cornerRadius(14)
                        .padding(.horizontal)
                    }

                    // Venue detail card with photo
                    HStack(alignment: .top, spacing: 12) {
                        VenueDetailCardView(venue: venue)
                            .frame(maxWidth: .infinity)

                        // Cover photo thumbnail
                        if let coverPhoto = venue.photos?.first(where: { $0.isCover == 1 }) ?? venue.photos?.first {
                            AsyncImage(url: URL(string: "https://weekend-rides.vercel.app\(coverPhoto.url)")) { phase in
                                if case .success(let img) = phase {
                                    img.resizable().scaledToFill()
                                        .frame(width: 80, height: 80)
                                        .cornerRadius(12)
                                        .clipped()
                                } else {
                                    RoundedRectangle(cornerRadius: 12)
                                        .fill(Color.elevatedCard)
                                        .frame(width: 80, height: 80)
                                }
                            }
                            .padding(.trailing)
                            .padding(.top)
                        }
                    }

                    // Photo gallery
                    if let photos = venue.photos, !photos.isEmpty {
                        PhotoGalleryView(photos: photos, baseURL: "https://weekend-rides.vercel.app")
                    }

                    // Action buttons
                    RideActionButtonsView(
                        onShare: { showShareSheet = true },
                        onCheckIn: { Task { await viewModel.checkIn() } },
                        checkInSuccess: viewModel.checkInSuccess
                    )

                    Spacer(minLength: 40)
                }
            }
        }
        .navigationBarHidden(true)
        .sheet(isPresented: $showShareSheet) {
            ShareSheet(items: ["Check out \(venue.name) on Weekend Rides! 🏍️☕"])
        }
        .alert("Error", isPresented: Binding(get: { viewModel.errorMessage != nil }, set: { _ in viewModel.errorMessage = nil })) {
            Button("OK") { viewModel.errorMessage = nil }
        } message: {
            Text(viewModel.errorMessage ?? "")
        }
    }
}

struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]
    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }
    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}
