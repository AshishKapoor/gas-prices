import Foundation

enum RideStatus: String, Codable {
    case planned, active, completed
}

struct Waypoint: Codable {
    let lat: Double
    let lng: Double
    let label: String?
}

struct Ride: Codable, Identifiable {
    let id: Int
    let venueId: Int?
    let title: String
    let distanceKm: Double
    let elevationGainM: Int
    let estimatedMins: Int
    let polyline: String?
    let startLat: Double?
    let startLng: Double?
    let weatherCelsius: Double?
    let status: RideStatus
    let createdAt: String

    var parsedWaypoints: [Waypoint] {
        guard let raw = polyline,
              let data = raw.data(using: .utf8),
              let waypoints = try? JSONDecoder().decode([Waypoint].self, from: data)
        else { return [] }
        return waypoints
    }

    var formattedDistance: String { String(format: "%.1f km", distanceKm) }
    var formattedElevation: String { "+\(elevationGainM)m" }
    var formattedTime: String {
        estimatedMins >= 60
            ? "\(estimatedMins / 60)h \(estimatedMins % 60)m"
            : "\(estimatedMins) Mins"
    }
}

struct CreateRideRequest: Encodable {
    let venueId: Int?
    let title: String
    let distanceKm: Double
    let elevationGainM: Int
    let estimatedMins: Int
    let polyline: String?
    let startLat: Double?
    let startLng: Double?
    let weatherCelsius: Double?
}
