import SwiftUI

struct ARViewContainer: UIViewRepresentable {
    func makeUIView(context: Context) -> PetARView {
        PetARView(frame: .zero)
    }

    func updateUIView(_ uiView: PetARView, context: Context) {}
}
