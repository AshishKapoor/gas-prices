import SwiftUI

struct GreetingHeaderView: View {
    let greeting: String

    var body: some View {
        HStack {
            Text("\(greeting), ")
                .font(.system(size: AppFont.titleSmall, weight: .regular))
                .foregroundColor(.primaryText)
            +
            Text("Rahul! 🏍️")
                .font(.system(size: AppFont.titleSmall, weight: .bold))
                .foregroundColor(.chaiOrange)

            Spacer()

            Circle()
                .fill(Color.cardSurface)
                .frame(width: 40, height: 40)
                .overlay(
                    Image(systemName: "person.fill")
                        .foregroundColor(.secondaryText)
                )
        }
        .padding(.horizontal)
    }
}
