import ARKit
import RealityKit
import UIKit

/// Phase 1 scaffold: detect a horizontal plane, let the user tap to place a
/// placeholder pet there, and give it a simple idle bob so the scene feels alive.
/// The sphere stand-in should be swapped for a rigged pet asset in a later phase.
final class PetARView: ARView {

    private var petAnchor: AnchorEntity?

    required init(frame: CGRect) {
        super.init(frame: frame)
        configureSession()
        setupTapGesture()
    }

    @MainActor required dynamic init?(coder decoder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    private func configureSession() {
        let configuration = ARWorldTrackingConfiguration()
        configuration.planeDetection = [.horizontal]
        configuration.environmentTexturing = .automatic
        session.run(configuration)
    }

    private func setupTapGesture() {
        let tap = UITapGestureRecognizer(target: self, action: #selector(handleTap(_:)))
        addGestureRecognizer(tap)
    }

    @objc
    private func handleTap(_ sender: UITapGestureRecognizer) {
        // Only one pet for now; ignore further taps once it's placed.
        guard petAnchor == nil else { return }

        let location = sender.location(in: self)
        guard let result = raycast(
            from: location,
            allowing: .estimatedPlane,
            alignment: .horizontal
        ).first else { return }

        let anchor = AnchorEntity(world: result.worldTransform)
        anchor.addChild(makePet())
        scene.addAnchor(anchor)
        petAnchor = anchor
    }

    private func makePet() -> ModelEntity {
        let mesh = MeshResource.generateSphere(radius: 0.06)
        let material = SimpleMaterial(color: .systemYellow, isMetallic: false)
        let pet = ModelEntity(mesh: mesh, materials: [material])
        pet.generateCollisionShapes(recursive: true)
        startIdleAnimation(on: pet)
        return pet
    }

    private func startIdleAnimation(on entity: ModelEntity) {
        var raised = entity.transform
        raised.translation.y += 0.015

        let bob = FromToByAnimation(
            from: entity.transform,
            to: raised,
            duration: 0.9,
            timing: .easeInOut,
            bindTarget: .transform,
            repeatMode: .autoReverse
        )

        guard let animation = try? AnimationResource.generate(with: bob) else { return }
        entity.playAnimation(animation)
    }
}
