import Foundation
import CoreLocation

@MainActor
final class RidePlannerViewModel: ObservableObject {
    @Published var ride: Ride?
    @Published var isLoading = false
    @Published var checkInSuccess = false
    @Published var errorMessage: String?

    let venue: Venue
    private let locationManager = LocationManager.shared

    init(venue: Venue) {
        self.venue = venue
        Task { await loadOrCreateRide() }
    }

    var startCoordinate: CLLocationCoordinate2D {
        locationManager.effectiveLocation
    }

    var destinationCoordinate: CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: venue.latitude, longitude: venue.longitude)
    }

    var waypoints: [Waypoint] {
        ride?.parsedWaypoints ?? [
            Waypoint(lat: startCoordinate.latitude, lng: startCoordinate.longitude, label: "Start"),
            Waypoint(lat: destinationCoordinate.latitude, lng: destinationCoordinate.longitude, label: venue.name)
        ]
    }

    func loadOrCreateRide() async {
        isLoading = true
        do {
            let rides: [Ride] = try await APIClient.shared.request(.listRides(venueId: venue.id))
            if let existing = rides.first(where: { $0.status != .completed }) {
                ride = existing
            } else {
                let loc = startCoordinate
                let distKm = venue.distanceKm ?? 15.0
                let body = CreateRideRequest(
                    venueId: venue.id,
                    title: "Ride to \(venue.name)",
                    distanceKm: distKm,
                    elevationGainM: 0,
                    estimatedMins: venue.estimatedRideMinutes,
                    polyline: nil,
                    startLat: loc.latitude,
                    startLng: loc.longitude,
                    weatherCelsius: nil
                )
                let newRide: Ride = try await APIClient.shared.post(.createRide, body: body)
                ride = newRide
            }
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    func startRide() async {
        guard let rideId = ride?.id else { return }
        do {
            let updated: Ride = try await APIClient.shared.request(.startRide(id: rideId))
            ride = updated
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func checkIn(note: String = "") async {
        guard let rideId = ride?.id else { return }
        do {
            let body = CreateCheckinRequest(venueId: venue.id, rideId: rideId, note: note.isEmpty ? nil : note)
            let _: CheckIn = try await APIClient.shared.post(.createCheckin, body: body)
            checkInSuccess = true
        } catch {
            errorMessage = error.localizedDescription
        }
    }
}
