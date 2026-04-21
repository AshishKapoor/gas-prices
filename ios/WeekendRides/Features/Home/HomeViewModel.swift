import Foundation
import Combine

enum RideTimeSlot: Int, CaseIterable {
    case min15, min30, min45, hr1, hr2

    var label: String { ["15min", "30min", "45min", "1hr", "2hr"][rawValue] }
    var radiusKm: Double { [10, 20, 30, 40, 80][rawValue] }
    var displayMinutes: Int { [15, 30, 45, 60, 120][rawValue] }
}

@MainActor
final class HomeViewModel: ObservableObject {
    @Published var venues: [Venue] = []
    @Published var selectedTimeSlot: RideTimeSlot = .min45
    @Published var isLoading = false
    @Published var errorMessage: String?

    private let locationManager = LocationManager.shared

    init() {
        Task { await fetchNearbyVenues() }
    }

    func selectTimeSlot(_ slot: RideTimeSlot) {
        selectedTimeSlot = slot
        Task { await fetchNearbyVenues() }
    }

    func fetchNearbyVenues() async {
        isLoading = true
        errorMessage = nil
        do {
            let loc = locationManager.effectiveLocation
            let result: [Venue] = try await APIClient.shared.request(
                .nearbyVenues(lat: loc.latitude, lng: loc.longitude, radiusKm: selectedTimeSlot.radiusKm)
            )
            venues = result
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    var greetingText: String {
        let hour = Calendar.current.component(.hour, from: Date())
        switch hour {
        case 5..<12: return "Good Morning"
        case 12..<17: return "Good Afternoon"
        case 17..<21: return "Good Evening"
        default:     return "Good Night"
        }
    }

    var freeTimeText: String {
        let slot = selectedTimeSlot
        return slot.displayMinutes < 60
            ? "\(slot.displayMinutes) MINUTES FREE"
            : "\(slot.displayMinutes / 60) HOUR\(slot.displayMinutes > 60 ? "S" : "") FREE"
    }
}
