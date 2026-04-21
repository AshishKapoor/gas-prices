import Foundation

struct Review: Codable, Identifiable {
    let id: Int
    let venueId: Int
    let rating: Int
    let reviewer: String
    let body: String?
    let createdAt: String
}

struct CreateReviewRequest: Encodable {
    let rating: Int
    let reviewer: String
    let body: String?
}
