import SwiftUI

struct ProfileView: View {
    @AppStorage("riderName") private var riderName: String = "Rahul"
    @AppStorage("bikeModel") private var bikeModel: String = "Royal Enfield Classic 350"
    @AppStorage("serverURL") private var serverURL: String = "https://weekend-rides.vercel.app"
    @State private var isEditingName = false
    @State private var isEditingBike = false

    var body: some View {
        NavigationStack {
            ZStack {
                Color.darkBg.ignoresSafeArea()

                List {
                    // Profile header
                    Section {
                        HStack(spacing: 16) {
                            ZStack {
                                Circle()
                                    .fill(Color.chaiOrange.opacity(0.2))
                                    .frame(width: 70, height: 70)
                                Image(systemName: "person.fill")
                                    .font(.system(size: 32))
                                    .foregroundColor(.chaiOrange)
                            }
                            VStack(alignment: .leading, spacing: 4) {
                                Text(riderName)
                                    .font(.system(size: AppFont.titleSmall, weight: .bold))
                                    .foregroundColor(.primaryText)
                                Text(bikeModel)
                                    .font(.system(size: AppFont.caption))
                                    .foregroundColor(.secondaryText)
                                Label("Rider", systemImage: "motorcycle")
                                    .font(.system(size: 11))
                                    .foregroundColor(.chaiOrange)
                            }
                        }
                        .padding(.vertical, 8)
                        .listRowBackground(Color.cardSurface)
                    }

                    // Settings
                    Section("RIDER INFO") {
                        SettingsRow(label: "Rider Name", value: riderName, icon: "person") {
                            isEditingName = true
                        }
                        SettingsRow(label: "Bike Model", value: bikeModel, icon: "motorcycle") {
                            isEditingBike = true
                        }
                    }
                    .listRowBackground(Color.cardSurface)

                    Section("APP SETTINGS") {
                        SettingsRow(label: "Server URL", value: serverURL, icon: "network") {
                        }
                        HStack {
                            Image(systemName: "moon.stars.fill")
                                .foregroundColor(.chaiAmber)
                                .frame(width: 28)
                            Text("Dark Mode")
                                .foregroundColor(.primaryText)
                            Spacer()
                            Text("Always On")
                                .font(.system(size: AppFont.caption))
                                .foregroundColor(.secondaryText)
                        }
                    }
                    .listRowBackground(Color.cardSurface)

                    Section("ABOUT") {
                        InfoRow(label: "Version", value: "1.0.0")
                        InfoRow(label: "Built for", value: "Weekend Riders ☕🏍️")
                    }
                    .listRowBackground(Color.cardSurface)
                }
                .listStyle(.insetGrouped)
                .scrollContentBackground(.hidden)
            }
            .navigationTitle("Profile")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .navigationBar)
            .alert("Rider Name", isPresented: $isEditingName) {
                TextField("Your name", text: $riderName)
                Button("Save") {}
                Button("Cancel", role: .cancel) {}
            }
            .alert("Bike Model", isPresented: $isEditingBike) {
                TextField("Your bike", text: $bikeModel)
                Button("Save") {}
                Button("Cancel", role: .cancel) {}
            }
        }
    }
}

private struct SettingsRow: View {
    let label: String
    let value: String
    let icon: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack {
                Image(systemName: icon)
                    .foregroundColor(.chaiOrange)
                    .frame(width: 28)
                Text(label)
                    .foregroundColor(.primaryText)
                Spacer()
                Text(value)
                    .font(.system(size: AppFont.caption))
                    .foregroundColor(.secondaryText)
                    .lineLimit(1)
                Image(systemName: "chevron.right")
                    .font(.system(size: 11))
                    .foregroundColor(.secondaryText)
            }
        }
    }
}

private struct InfoRow: View {
    let label: String
    let value: String

    var body: some View {
        HStack {
            Text(label)
                .foregroundColor(.primaryText)
            Spacer()
            Text(value)
                .font(.system(size: AppFont.caption))
                .foregroundColor(.secondaryText)
        }
    }
}
