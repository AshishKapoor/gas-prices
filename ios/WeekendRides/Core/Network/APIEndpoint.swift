import Foundation

enum APIEndpoint {
    case listVenues(limit: Int = 50, offset: Int = 0)
    case nearbyVenues(lat: Double, lng: Double, radiusKm: Double)
    case venueDetail(id: Int)
    case createVenue
    case updateVenue(id: Int)
    case venueReviews(venueId: Int, limit: Int = 20)
    case createReview(venueId: Int)
    case listRides(venueId: Int?)
    case rideDetail(id: Int)
    case createRide
    case updateRide(id: Int)
    case startRide(id: Int)
    case completeRide(id: Int)
    case listCheckins(venueId: Int?)
    case createCheckin

    var path: String {
        switch self {
        case .listVenues:                  return "/venues"
        case .nearbyVenues:                return "/venues/nearby"
        case .venueDetail(let id):         return "/venues/\(id)"
        case .createVenue:                 return "/venues"
        case .updateVenue(let id):         return "/venues/\(id)"
        case .venueReviews(let id, _):     return "/venues/\(id)/reviews"
        case .createReview(let id):        return "/venues/\(id)/reviews"
        case .listRides:                   return "/rides"
        case .rideDetail(let id):          return "/rides/\(id)"
        case .createRide:                  return "/rides"
        case .updateRide(let id):          return "/rides/\(id)"
        case .startRide(let id):           return "/rides/\(id)/start"
        case .completeRide(let id):        return "/rides/\(id)/complete"
        case .listCheckins:                return "/checkins"
        case .createCheckin:               return "/checkins"
        }
    }

    var method: String {
        switch self {
        case .createVenue, .createReview, .createRide, .createCheckin: return "POST"
        case .updateVenue, .updateRide:                                 return "PUT"
        case .startRide, .completeRide:                                 return "PATCH"
        default:                                                         return "GET"
        }
    }

    func urlRequest(baseURL: URL) -> URLRequest {
        var components = URLComponents(url: baseURL.appendingPathComponent(path), resolvingAgainstBaseURL: false)!

        var queryItems: [URLQueryItem] = []
        switch self {
        case .listVenues(let limit, let offset):
            queryItems = [.init(name: "limit", value: "\(limit)"), .init(name: "offset", value: "\(offset)")]
        case .nearbyVenues(let lat, let lng, let radius):
            queryItems = [.init(name: "lat", value: "\(lat)"), .init(name: "lng", value: "\(lng)"), .init(name: "radius_km", value: "\(radius)")]
        case .venueReviews(_, let limit):
            queryItems = [.init(name: "limit", value: "\(limit)")]
        case .listRides(let venueId):
            if let id = venueId { queryItems = [.init(name: "venue_id", value: "\(id)")] }
        case .listCheckins(let venueId):
            if let id = venueId { queryItems = [.init(name: "venue_id", value: "\(id)")] }
        default: break
        }

        if !queryItems.isEmpty { components.queryItems = queryItems }

        var req = URLRequest(url: components.url!)
        req.httpMethod = method
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        return req
    }
}
