import SwiftUI

struct ContentView: View {
    var body: some View {
        ARViewContainer()
            .ignoresSafeArea()
            .overlay(alignment: .top) {
                Text("Tap a detected floor to place your pet")
                    .font(.footnote)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(.ultraThinMaterial, in: Capsule())
                    .padding(.top, 12)
            }
    }
}

#Preview {
    ContentView()
}
