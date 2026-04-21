import SwiftUI

enum AppTab: Int {
    case home, explore, myRides, community, profile
}

struct ContentView: View {
    @State private var selectedTab: AppTab = .home

    var body: some View {
        TabView(selection: $selectedTab) {
            HomeView()
                .tabItem { Label("Home", systemImage: "house.fill") }
                .tag(AppTab.home)

            ExploreView()
                .tabItem { Label("Explore", systemImage: "map.fill") }
                .tag(AppTab.explore)

            MyRidesView()
                .tabItem { Label("My Rides", systemImage: "bicycle") }
                .tag(AppTab.myRides)

            CommunityView()
                .tabItem { Label("Community", systemImage: "person.2.fill") }
                .tag(AppTab.community)

            ProfileView()
                .tabItem { Label("Profile", systemImage: "person.crop.circle") }
                .tag(AppTab.profile)
        }
        .tint(.chaiOrange)
        .background(Color.darkBg)
    }
}
