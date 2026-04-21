import Foundation
import MapKit

@MainActor
final class ExploreViewModel: ObservableObject {
    @Published var venues: [Venue] = []
    @Published var isLoading = false
    @Published var selectedVenue: Venue?
    @Published var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: 19.0760, longitude: 72.8777),
        span: MKCoordinateSpan(latitudeDelta: 1.5, longitudeDelta: 1.5)
    )

    init() {
        Task { await fetchAllVenues() }
    }

    func fetchAllVenues() async {
        isLoading = true
        do {
            let result: [Venue] = try await APIClient.shared.request(.listVenues())
            venues = result
            if let first = result.first {
                region.center = CLLocationCoordinate2D(latitude: first.latitude, longitude: first.longitude)
            }
        } catch {
            print("[ExploreViewModel] error: \(error)")
        }
        isLoading = false
    }
}
