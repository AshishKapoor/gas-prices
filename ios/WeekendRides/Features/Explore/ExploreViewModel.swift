import Foundation
import MapKit
import CoreLocation

@MainActor
final class ExploreViewModel: ObservableObject {
    @Published var venues: [Venue] = []
    @Published var isLoading = false
    @Published var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: 19.0760, longitude: 72.8777),
        span: MKCoordinateSpan(latitudeDelta: 0.05, longitudeDelta: 0.05)
    )

    private let locationManager = LocationManager.shared

    init() {
        Task { await searchNearbyCoffeeShops() }
    }

    func searchNearbyCoffeeShops() async {
        isLoading = true
        let center = locationManager.effectiveLocation
        region.center = center

        let searchRequest = MKLocalSearch.Request()
        searchRequest.naturalLanguageQuery = "coffee"
        searchRequest.region = MKCoordinateRegion(
            center: center,
            span: MKCoordinateSpan(latitudeDelta: 0.05, longitudeDelta: 0.05)
        )

        do {
            let response: MKLocalSearch.Response = try await withCheckedThrowingContinuation { continuation in
                MKLocalSearch(request: searchRequest).start { response, error in
                    if let error = error {
                        continuation.resume(throwing: error)
                    } else if let response = response {
                        continuation.resume(returning: response)
                    } else {
                        continuation.resume(throwing: CancellationError())
                    }
                }
            }
            let userLocation = CLLocation(latitude: center.latitude, longitude: center.longitude)
            venues = response.mapItems.enumerated().map { index, item in
                let coord = item.placemark.coordinate
                let distanceKm = userLocation.distance(
                    from: CLLocation(latitude: coord.latitude, longitude: coord.longitude)
                ) / 1000.0
                return Venue(
                    id: index,
                    name: item.name ?? "Coffee Shop",
                    description: nil,
                    address: item.placemark.title,
                    latitude: coord.latitude,
                    longitude: coord.longitude,
                    rating: 0.0,
                    ratingCount: 0,
                    openingHours: "",
                    specialty: item.pointOfInterestCategory == .cafe ? "Café" : "Coffee Shop",
                    phone: item.phoneNumber,
                    createdAt: "",
                    distanceKm: distanceKm,
                    photos: nil,
                    reviews: nil
                )
            }
        } catch {
            print("[ExploreViewModel] search error: \(error)")
        }
        isLoading = false
    }
}
