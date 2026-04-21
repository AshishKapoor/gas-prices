import SwiftUI

@main
struct WeekendRidesApp: App {
    @StateObject private var locationManager = LocationManager.shared

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(locationManager)
                .preferredColorScheme(.dark)
        }
    }
}
