import SwiftUI

@MainActor
final class CommunityViewModel: ObservableObject {
    @Published var checkins: [CheckIn] = []
    @Published var venues: [Int: Venue] = [:]
    @Published var isLoading = false

    init() { Task { await fetchCheckins() } }

    func fetchCheckins() async {
        isLoading = true
        do {
            let result: [CheckIn] = try await APIClient.shared.request(.listCheckins(venueId: nil))
            checkins = result
            await fetchVenuesForCheckins(result)
        } catch {
            print("[CommunityViewModel] \(error)")
        }
        isLoading = false
    }

    private func fetchVenuesForCheckins(_ checkins: [CheckIn]) async {
        let uniqueVenueIds = Set(checkins.map { $0.venueId })
        for id in uniqueVenueIds {
            if venues[id] == nil {
                if let venue: Venue = try? await APIClient.shared.request(.venueDetail(id: id)) {
                    venues[id] = venue
                }
            }
        }
    }
}

struct CommunityView: View {
    @StateObject private var viewModel = CommunityViewModel()

    var body: some View {
        NavigationStack {
            ZStack {
                Color.darkBg.ignoresSafeArea()

                if viewModel.isLoading {
                    ProgressView().tint(.chaiOrange)
                } else if viewModel.checkins.isEmpty {
                    VStack(spacing: 16) {
                        Image(systemName: "person.2")
                            .font(.system(size: 52))
                            .foregroundColor(.secondaryText)
                        Text("No check-ins yet")
                            .foregroundColor(.secondaryText)
                        Text("Be the first to check in at a chai adda!")
                            .font(.system(size: AppFont.caption))
                            .foregroundColor(.secondaryText.opacity(0.7))
                            .multilineTextAlignment(.center)
                    }
                    .padding()
                } else {
                    List {
                        ForEach(viewModel.checkins) { checkin in
                            CheckInRowView(checkin: checkin, venue: viewModel.venues[checkin.venueId])
                                .listRowBackground(Color.cardSurface)
                                .listRowSeparatorTint(Color.elevatedCard)
                        }
                    }
                    .listStyle(.plain)
                    .background(Color.darkBg)
                    .scrollContentBackground(.hidden)
                    .refreshable { await viewModel.fetchCheckins() }
                }
            }
            .navigationTitle("Community")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .navigationBar)
        }
    }
}

struct CheckInRowView: View {
    let checkin: CheckIn
    let venue: Venue?

    var body: some View {
        HStack(alignment: .top, spacing: 14) {
            ZStack {
                Circle()
                    .fill(Color.chaiOrange.opacity(0.2))
                    .frame(width: 44, height: 44)
                Image(systemName: "location.fill")
                    .foregroundColor(.chaiOrange)
                    .font(.system(size: 18))
            }

            VStack(alignment: .leading, spacing: 4) {
                if let venueName = venue?.name {
                    Text("Checked in at \(venueName)")
                        .font(.system(size: AppFont.body, weight: .semibold))
                        .foregroundColor(.primaryText)
                }
                if let note = checkin.note, !note.isEmpty {
                    Text(note)
                        .font(.system(size: AppFont.caption))
                        .foregroundColor(.secondaryText)
                        .lineLimit(2)
                }
                Text(formattedDate(checkin.createdAt))
                    .font(.system(size: 11))
                    .foregroundColor(.secondaryText.opacity(0.6))
            }
        }
        .padding(.vertical, 6)
    }

    private func formattedDate(_ isoString: String) -> String {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = formatter.date(from: isoString) {
            let rel = RelativeDateTimeFormatter()
            rel.unitsStyle = .abbreviated
            return rel.localizedString(for: date, relativeTo: Date())
        }
        return isoString
    }
}
