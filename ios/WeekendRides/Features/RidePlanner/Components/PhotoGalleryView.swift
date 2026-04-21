import SwiftUI

struct PhotoGalleryView: View {
    let photos: [VenuePhoto]
    let baseURL: String

    var body: some View {
        if !photos.isEmpty {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    ForEach(photos) { photo in
                        AsyncImage(url: URL(string: "https://weekend-rides.vercel.app\(photo.url)")) { phase in
                            switch phase {
                            case .success(let image):
                                image
                                    .resizable()
                                    .scaledToFill()
                                    .frame(width: 100, height: 80)
                                    .cornerRadius(10)
                                    .clipped()
                            case .failure:
                                PhotoPlaceholder()
                            case .empty:
                                PhotoPlaceholder()
                                    .overlay(ProgressView().tint(.chaiOrange))
                            @unknown default:
                                PhotoPlaceholder()
                            }
                        }
                    }
                }
                .padding(.horizontal)
            }
        }
    }
}

private struct PhotoPlaceholder: View {
    var body: some View {
        RoundedRectangle(cornerRadius: 10)
            .fill(Color.elevatedCard)
            .frame(width: 100, height: 80)
            .overlay(
                Image(systemName: "photo")
                    .foregroundColor(.secondaryText)
            )
    }
}
