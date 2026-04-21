import SwiftUI

struct HomeView: View {
    @StateObject private var viewModel = HomeViewModel()
    @EnvironmentObject private var locationManager: LocationManager

    var body: some View {
        NavigationStack {
            ZStack {
                Color.darkBg.ignoresSafeArea()

                ScrollView {
                    VStack(alignment: .leading, spacing: 20) {
                        GreetingHeaderView(greeting: viewModel.greetingText)
                            .padding(.top, 8)

                        HeroBannerView()

                        TimeSliderView(selected: Binding(
                            get: { viewModel.selectedTimeSlot },
                            set: { viewModel.selectTimeSlot($0) }
                        ))

                        // Free time label
                        Text(viewModel.freeTimeText)
                            .font(.system(size: AppFont.titleSmall, weight: .black))
                            .foregroundColor(.chaiOrange)
                            .padding(.horizontal)

                        if viewModel.isLoading {
                            HStack {
                                Spacer()
                                ProgressView()
                                    .tint(.chaiOrange)
                                    .scaleEffect(1.2)
                                Spacer()
                            }
                            .padding(.top, 30)
                        } else if let error = viewModel.errorMessage {
                            ErrorBannerView(message: error) {
                                Task { await viewModel.fetchNearbyVenues() }
                            }
                        } else if viewModel.venues.isEmpty {
                            EmptyVenuesView()
                        } else {
                            VStack(spacing: 12) {
                                ForEach(viewModel.venues) { venue in
                                    NavigationLink(destination: RidePlannerView(venue: venue)) {
                                        VenueCardView(venue: venue)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }

                        Spacer(minLength: 80)
                    }
                }
                .refreshable { await viewModel.fetchNearbyVenues() }
            }
            .navigationBarHidden(true)
            .onAppear {
                if locationManager.authorizationStatus == .notDetermined {
                    locationManager.requestPermission()
                }
            }
        }
    }
}

private struct ErrorBannerView: View {
    let message: String
    let retry: () -> Void
    var body: some View {
        VStack(spacing: 12) {
            Text("Couldn't load venues")
                .foregroundColor(.secondaryText)
            Text(message)
                .font(.system(size: AppFont.caption))
                .foregroundColor(.secondaryText.opacity(0.7))
                .multilineTextAlignment(.center)
            Button("Retry", action: retry)
                .foregroundColor(.chaiOrange)
        }
        .padding(.top, 30)
        .frame(maxWidth: .infinity)
        .padding(.horizontal)
    }
}

private struct EmptyVenuesView: View {
    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: "cup.and.saucer")
                .font(.system(size: 44))
                .foregroundColor(.secondaryText)
            Text("No chai addas found nearby")
                .foregroundColor(.secondaryText)
            Text("Try increasing your time range")
                .font(.system(size: AppFont.caption))
                .foregroundColor(.secondaryText.opacity(0.7))
        }
        .padding(.top, 40)
        .frame(maxWidth: .infinity)
    }
}
