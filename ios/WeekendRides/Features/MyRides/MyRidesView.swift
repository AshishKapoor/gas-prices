import SwiftUI

@MainActor
final class MyRidesViewModel: ObservableObject {
    @Published var rides: [Ride] = []
    @Published var isLoading = false

    init() { Task { await fetchRides() } }

    func fetchRides() async {
        isLoading = true
        do {
            rides = try await APIClient.shared.request(.listRides(venueId: nil))
        } catch {
            print("[MyRidesViewModel] \(error)")
        }
        isLoading = false
    }
}

struct MyRidesView: View {
    @StateObject private var viewModel = MyRidesViewModel()

    var body: some View {
        NavigationStack {
            ZStack {
                Color.darkBg.ignoresSafeArea()

                if viewModel.isLoading {
                    ProgressView().tint(.chaiOrange)
                } else if viewModel.rides.isEmpty {
                    VStack(spacing: 16) {
                        Image(systemName: "bicycle")
                            .font(.system(size: 52))
                            .foregroundColor(.secondaryText)
                        Text("No rides yet")
                            .foregroundColor(.secondaryText)
                        Text("Plan your first ride from the Home tab")
                            .font(.system(size: AppFont.caption))
                            .foregroundColor(.secondaryText.opacity(0.7))
                            .multilineTextAlignment(.center)
                    }
                    .padding()
                } else {
                    List {
                        ForEach(viewModel.rides) { ride in
                            NavigationLink(destination: RideDetailView(ride: ride)) {
                                RideRowView(ride: ride)
                            }
                            .listRowBackground(Color.cardSurface)
                            .listRowSeparatorTint(Color.elevatedCard)
                        }
                    }
                    .listStyle(.plain)
                    .background(Color.darkBg)
                    .scrollContentBackground(.hidden)
                    .refreshable { await viewModel.fetchRides() }
                }
            }
            .navigationTitle("My Rides")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .navigationBar)
        }
    }
}

struct RideRowView: View {
    let ride: Ride

    var body: some View {
        HStack(spacing: 14) {
            ZStack {
                Circle()
                    .fill(statusColor.opacity(0.2))
                    .frame(width: 44, height: 44)
                Image(systemName: statusIcon)
                    .foregroundColor(statusColor)
                    .font(.system(size: 18))
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(ride.title)
                    .font(.system(size: AppFont.body, weight: .semibold))
                    .foregroundColor(.primaryText)
                    .lineLimit(1)
                HStack(spacing: 8) {
                    Text(ride.formattedDistance)
                        .font(.system(size: 12))
                        .foregroundColor(.secondaryText)
                    Text("•")
                        .foregroundColor(.secondaryText)
                        .font(.system(size: 12))
                    Text(ride.formattedTime)
                        .font(.system(size: 12))
                        .foregroundColor(.secondaryText)
                }
            }

            Spacer()

            Text(ride.status.rawValue.capitalized)
                .font(.system(size: 11, weight: .semibold))
                .foregroundColor(statusColor)
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(statusColor.opacity(0.15))
                .cornerRadius(8)
        }
        .padding(.vertical, 6)
    }

    private var statusColor: Color {
        switch ride.status {
        case .planned:   return .secondaryText
        case .active:    return .chaiOrange
        case .completed: return .green
        }
    }

    private var statusIcon: String {
        switch ride.status {
        case .planned:   return "clock"
        case .active:    return "bicycle"
        case .completed: return "checkmark.circle.fill"
        }
    }
}

struct RideDetailView: View {
    let ride: Ride

    var body: some View {
        ZStack {
            Color.darkBg.ignoresSafeArea()
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    if let startLat = ride.startLat, let startLng = ride.startLng {
                        let waypoints = ride.parsedWaypoints
                        let dest = waypoints.last.map {
                            CLLocationCoordinate2DMake($0.lat, $0.lng)
                        } ?? CLLocationCoordinate2DMake(startLat + 0.1, startLng + 0.1)

                        RouteMapView(
                            startCoordinate: CLLocationCoordinate2D(latitude: startLat, longitude: startLng),
                            destinationCoordinate: dest,
                            waypoints: waypoints
                        )
                        .frame(height: 220)
                        .cornerRadius(16)
                        .padding(.horizontal)
                    }

                    RideStatsBarView(
                        distanceKm: ride.distanceKm,
                        elevationM: ride.elevationGainM,
                        weatherCelsius: ride.weatherCelsius,
                        estimatedMins: ride.estimatedMins
                    )

                    Text(ride.title)
                        .font(.system(size: AppFont.titleSmall, weight: .bold))
                        .foregroundColor(.primaryText)
                        .padding(.horizontal)
                }
                .padding(.top)
            }
        }
        .navigationTitle("Ride Details")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarColorScheme(.dark, for: .navigationBar)
    }
}

import CoreLocation
