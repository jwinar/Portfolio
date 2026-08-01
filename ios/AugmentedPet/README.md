# Augmented Pet — Phase 1 Scaffold

A virtual pet anchored into the real world via ARKit/RealityKit. This is
Phase 1 only: plane detection + placing a placeholder pet with a basic idle
animation. No weather/time reactivity or persistence yet (that's Phase 2/3).

This code was written outside Xcode (no macOS toolchain available in this
environment) and has **not been compiled or run**. Treat it as a strong draft
to open and build in Xcode — expect to fix a few API/import details on first
build.

## Set up the Xcode project

1. In Xcode: **File > New > Project > iOS > App**.
   - Interface: SwiftUI
   - Language: Swift
   - Name: `AugmentedPet` (or your choice)
2. Delete the template's generated `ContentView.swift` and `AugmentedPetApp.swift`.
3. Drag these files from `ios/AugmentedPet/` into the project:
   - `AugmentedPetApp.swift`
   - `ContentView.swift`
   - `ARViewContainer.swift`
   - `PetARView.swift`
4. Add the camera permission: select the target > **Info** tab > add
   `Privacy - Camera Usage Description` (see `Info-Additions.plist` for the
   exact key/value).
5. Set the deployment target to iOS 17+ (uses recent RealityKit animation
   APIs).
6. Build to a physical device — ARKit plane detection does not work in the
   Simulator.

## What it does right now

- Requests camera access and starts an `ARWorldTrackingConfiguration` with
  horizontal plane detection.
- Tapping a detected floor area raycasts and anchors a placeholder pet (a
  yellow sphere) at that point.
- The pet gently bobs up and down (`FromToByAnimation`, `.autoReverse`) as a
  stand-in idle animation.

## Known gaps / next steps

- **Pet model**: swap the sphere for a real rigged asset (`.usdz`) once art
  is ready — swap `MeshResource.generateSphere` + `SimpleMaterial` for
  `ModelEntity.loadModel(named:)`.
- **Phase 2**: wire in WeatherKit + time-of-day to drive the pet's animation
  state instead of a single idle loop.
- **Phase 3**: persist pet placement/state with SwiftData so it's still
  there next launch.
- Only one pet can be placed per session right now (`petAnchor` guard) —
  intentional for Phase 1 simplicity.
