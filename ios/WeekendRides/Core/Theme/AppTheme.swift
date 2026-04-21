import SwiftUI

extension Color {
    static let chaiOrange    = Color(red: 1.0,  green: 0.42, blue: 0.0)   // #FF6B00
    static let chaiAmber     = Color(red: 1.0,  green: 0.75, blue: 0.0)   // #FFBF00
    static let darkBg        = Color(red: 0.07, green: 0.07, blue: 0.07)  // #121212
    static let cardSurface   = Color(red: 0.12, green: 0.12, blue: 0.14)  // #1E1E24
    static let elevatedCard  = Color(red: 0.17, green: 0.17, blue: 0.20)  // #2B2B33
    static let primaryText   = Color.white
    static let secondaryText = Color(white: 0.65)
    static let starYellow    = Color(red: 1.0,  green: 0.84, blue: 0.0)
}

enum AppFont {
    static let titleLarge: CGFloat  = 28
    static let titleMedium: CGFloat = 22
    static let titleSmall: CGFloat  = 18
    static let body: CGFloat        = 15
    static let caption: CGFloat     = 12
}
