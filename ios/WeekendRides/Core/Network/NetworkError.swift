import Foundation

enum NetworkError: LocalizedError {
    case invalidURL
    case invalidResponse
    case httpError(Int, Data)
    case decodingError(Error)
    case unknown(Error)

    var errorDescription: String? {
        switch self {
        case .invalidURL:           return "Invalid URL"
        case .invalidResponse:      return "Invalid server response"
        case .httpError(let code, _): return "Server error \(code)"
        case .decodingError(let e): return "Decoding error: \(e.localizedDescription)"
        case .unknown(let e):       return e.localizedDescription
        }
    }
}
