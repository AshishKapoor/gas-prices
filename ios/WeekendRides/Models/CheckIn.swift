import Foundation

struct CheckIn: Codable, Identifiable {
    let id: Int
    let venueId: Int
    let rideId: Int?
    let note: String?
    let createdAt: String
}

struct CreateCheckinRequest: Encodable {
    let venueId: Int
    let rideId: Int?
    let note: String?
}
