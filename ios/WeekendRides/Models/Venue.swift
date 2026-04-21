import Foundation

struct Venue: Codable, Identifiable {
    let id: Int
    let name: String
    let description: String?
    let address: String?
    let latitude: Double
    let longitude: Double
    let rating: Double
    let ratingCount: Int
    let openingHours: String
    let specialty: String?
    let phone: String?
    let createdAt: String
    let distanceKm: Double?
    let photos: [VenuePhoto]?
    let reviews: [Review]?

    var formattedRating: String { String(format: "%.1f", rating) }
    var formattedDistance: String {
        guard let d = distanceKm else { return "" }
        return String(format: "%.1f km", d)
    }
    var estimatedRideMinutes: Int {
        guard let d = distanceKm else { return 0 }
        return Int((d / 40.0) * 60)  // assuming 40 km/h avg speed
    }
}

struct VenuePhoto: Codable, Identifiable {
    let id: Int
    let venueId: Int
    let url: String
    let isCover: Int
    let createdAt: String
}

struct CreateVenueRequest: Encodable {
    let name: String
    let description: String?
    let address: String?
    let latitude: Double
    let longitude: Double
    let openingHours: String
    let specialty: String?
    let phone: String?
}
