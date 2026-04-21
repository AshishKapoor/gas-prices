import SwiftUI

struct HeroBannerView: View {
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            RoundedRectangle(cornerRadius: 16)
                .fill(
                    LinearGradient(
                        colors: [Color.chaiOrange.opacity(0.9), Color(red: 0.5, green: 0.2, blue: 0.0)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )
                .frame(height: 160)

            VStack(alignment: .leading, spacing: 4) {
                Image(systemName: "cup.and.saucer.fill")
                    .font(.system(size: 28))
                    .foregroundColor(.white.opacity(0.9))

                Text("READY FOR A BREW?")
                    .font(.system(size: AppFont.titleMedium, weight: .black))
                    .foregroundColor(.white)
                    .tracking(1)

                Text("Chai addas near you, handpicked for riders")
                    .font(.system(size: AppFont.caption))
                    .foregroundColor(.white.opacity(0.8))
            }
            .padding(20)

            HStack {
                Spacer()
                Image(systemName: "motorcycle")
                    .font(.system(size: 60))
                    .foregroundColor(.white.opacity(0.15))
                    .padding(20)
            }
        }
        .padding(.horizontal)
    }
}
