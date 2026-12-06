# Mobile native craft

## Header

**Governs:** motion, interaction and shader craft in mobile apps built with Flutter, SwiftUI, Jetpack Compose or React Native: entrances, custom fragment shaders, physics-driven card stacks, and spatial 3D transitions.

**Loaded when:** the request or repository involves iOS, Android, Flutter, SwiftUI, React Native, Expo, Jetpack Compose, mobile interaction design, gestures or haptics.

**How the supervisor uses it:** in planning, to specify each interaction as a timeline with durations, a per-platform implementation and a failure path. In dispatch, by pasting the worker injection block into every mobile brief with the full entry for the pattern being built. In verification, by auditing the gates on a real device.

**Verification note:** the API names in this file were checked on 2026-12-06 through search excerpts of the official Flutter, Apple, Android and React Native library documentation, not full page reads. Treat every API name as "verify against current docs" for the SDK version the project targets. Minimum OS versions in particular should be reconfirmed.

## Contents

1. Part 1: The four choreographed native/Flutter interaction patterns
2. Part 2: Platform implementation map
3. Part 3: Mobile-wide rules
4. Budgets and constraints
5. Gates
6. Worker injection block

---

## Part 1: The four choreographed native/Flutter interaction patterns

Each entry gives the pattern, a timeline with durations, the implementation approach per platform, and its failure and reduced-motion behaviour.

### Pattern 1: Choreographed Entrance

Staggered splash-to-home transitions (for example a glowing orbital ring expanding into the balance and card stack) instead of abrupt screen swaps.

**Bar:** the whole sequence runs in about 1.2 seconds or less. Elements share continuity between splash and home. It can be interrupted. It does not replay every time the app resumes.

**Timeline**

| Time | Event |
|---|---|
| 0 to 150ms | The splash mark holds, matching the native launch screen exactly so there is no jump |
| 100 to 600ms | The orbital ring scales from the mark's size outward past the screen edge, easing out, while its glow fades |
| 350 to 800ms | The balance rises about 12pt and fades in, with its digits counting up |
| 500 to 1100ms | The cards spring in from below with a 60ms stagger, back card first |
| 1100 to 1200ms | Settle, with an optional light haptic |

**Rules**

- Runs once per cold start, not on resume from the background.
- Any touch during the sequence jumps to the final state.
- Never wait on the network. Show the last cached balance or a skeleton, and let live data resolve in place.

**Per platform**

- **Flutter:** one `AnimationController` of 1200ms with an `Interval` curve per element, a `CustomPainter` for the ring, and shared layout so the mark becomes the header.
- **SwiftUI:** `PhaseAnimator` or `KeyframeAnimator` for the sequence, `matchedGeometryEffect` for continuity from ring to header, and `.snappy` or `.smooth` springs for the cards.
- **Jetpack Compose:** `Animatable` values or `updateTransition` with `spring()` specs and staggered start delays, and a `Canvas` for the ring.
- **React Native:** Reanimated shared values with delayed spring animations, running on the UI thread.

**Failure and reduced motion**

- Reduced motion: a 200ms crossfade from splash to home, with no ring and no stagger.
- Data fails to load: the entrance still completes and the home screen shows its error state.
- Frames drop on a low-end device: skip the ring and keep the fade.

### Pattern 2: Custom Fragment Shaders

Real-time GPU aurora and mesh-gradient backgrounds (`AuroraBackground`) and tactile state shaders (for example tapping "Freeze" triggers a crystalline frost/ice shader creeping across a card, plus an animated status banner).

**Bar:** frost grows from the tap point through a noise-thresholded mask in roughly 800 to 1200ms, with a haptic at the trigger. Unfreezing reverses it. The shader is feedback only. The backend call is the truth, so the interface is optimistic and rolls back visibly if the call fails.

**`AuroraBackground`**

- Uniforms: time, resolution, three palette colors taken from the project's tokens, and intensity.
- Layered, domain-warped noise shaped into smooth bands. One full cycle takes 20 to 40 seconds, so it reads as ambient and never competes with content.
- Render at half resolution or lower and scale up. Pause when offscreen or backgrounded. In low-power mode, show a static frame.
- On iOS 18 and later a `MeshGradient` with animated control points gives a similar result at lower cost.

**Freeze timeline**

| Time | Event |
|---|---|
| 0ms | Tap "Freeze". A medium haptic fires, the optimistic frozen state is set, and the API call starts |
| 0 to 1000ms | The frost mask grows from the tap point. Mask = a smooth threshold of (distance from tap, minus progress, plus noise at the edge). Cellular noise supplies crystalline normals that refract the card, with desaturation, a cool tint and a few specular sparkles |
| 200 to 600ms | The status banner slides in: "Card frozen" |
| On success | The frozen state holds |
| On failure | The frost melts back in 400ms, the banner becomes an error with a retry action, and an error haptic fires |
| Unfreeze | The reverse (a melt) in 600 to 800ms |

**Per platform**

- **Flutter:** write the shader as a `.frag` file listed under `flutter: shaders:` in `pubspec.yaml`. Load it with `FragmentProgram.fromAsset`, set uniforms with `setFloat`, and paint it through a `CustomPainter`. To refract the card's own pixels, pass a snapshot of the card as an image sampler.
- **SwiftUI:** a Metal function exposed through `ShaderLibrary`. Use `.colorEffect` for the aurora, `.layerEffect` for the frost (it samples the layer), and `.distortionEffect` for refraction, driven by `TimelineView(.animation)`. These modifiers need iOS 17 or later. Trigger the haptic with `sensoryFeedback`.
- **Jetpack Compose:** an AGSL `RuntimeShader` (API 33 and later), applied with `RenderEffect.createRuntimeShaderEffect(...)`, converted with `asComposeRenderEffect()` and set in `Modifier.graphicsLayer`. Below API 33, fall back to a gradient with an animated overlay.
- **React Native:** `@shopify/react-native-skia` with `Skia.RuntimeEffect.Make` for the SkSL shader, uniforms fed from Reanimated shared values, and `expo-haptics` for the haptic.

**Failure and reduced motion**

- Reduced motion: a 200ms crossfade to the frozen appearance with no creep, and a banner that appears without sliding.
- Shader unsupported or fails to compile: a static frosted overlay image.
- API failure: the visible rollback above. The card must never look frozen when it is not.

### Pattern 3: Physics-Driven Card Stack & Flip

Smooth vertical and swipe reordering of stacked cards with spring physics, and a 3D flip to reveal sensitive details (card number, expiry, CVV).

**Bar:** springs with a damping ratio around 0.7 to 0.85, velocity-based fling thresholds, and gestures that can be caught mid-flight.

**Stack behaviour**

- Depth styling: each card behind the top is offset by 12 to 16pt, scaled down by 4 to 5%, and slightly dimmed.
- Drag: the top card follows the finger one to one.
- Release: if the velocity exceeds about 800pt per second, or the card has travelled more than 40% of its height, it goes to the back and the stack reorders. Otherwise it springs back.
- Springs: damping ratio 0.7 to 0.85 with a response of about 0.35 to 0.45 seconds, carrying the release velocity.
- Interruptible: grabbing a card mid-flight takes over from its current position and velocity.
- The z-order swap happens when the moving card overlaps the others least. A selection haptic marks the reorder.

**Flip timeline**

| Time | Event |
|---|---|
| 0ms | Tap "Show details". The authentication prompt appears |
| After success | The card rotates around its vertical axis with perspective, over 450 to 600ms on a spring |
| At 90 degrees | The face swaps from front to back while the card is edge-on |
| Revealed | The back shows card number, expiry and CVV. A re-hide timer starts |
| After 30s, or on app background | The card flips back and the details are cleared from memory |

**Security requirements.** Because the flip exposes payment data, the pattern is not complete without these:

- Biometric or passcode confirmation before reveal.
- Automatic re-hide on a timeout (30 seconds by default) and whenever the app goes to the background.
- Capture protection where the platform offers it. Android can block screenshots and recording with `FLAG_SECURE`. iOS cannot block screenshots, so hide the details while the scene is being captured and obscure the app-switcher snapshot.
- No card data in logs, analytics or crash reports.
- The CVV is never stored. PCI DSS forbids storing the card verification code after authorization, even encrypted.
- Details are fetched through the issuer's or processor's secure SDK where one exists, so the card number never enters the app's own memory. Otherwise fetch on reveal, hold in memory only, and clear on hide.
- Copy to clipboard only on an explicit action.

**Per platform**

- **Flutter:** `GestureDetector` with a `SpringSimulation` run through `AnimationController.animateWith`. The flip is a `Transform` with a perspective entry and a Y rotation. Authentication through `local_auth`. Capture protection through a package such as `no_screenshot` or `screen_protector`.
- **SwiftUI:** `DragGesture` with spring animations, and `rotation3DEffect` for the flip. Authentication through `LAContext.evaluatePolicy`. `UIScreen.isCaptured` is deprecated; use the scene capture state (`UITraitCollection.sceneCaptureState`, or `isSceneCaptured` in SwiftUI).
- **Jetpack Compose:** `Animatable` with `spring(dampingRatio, stiffness)`, drag handling with a velocity tracker, and `graphicsLayer` with `rotationY` and `cameraDistance`. Authentication through `BiometricPrompt` from `androidx.biometric`. `WindowManager.LayoutParams.FLAG_SECURE` on the window.
- **React Native:** `react-native-gesture-handler` with Reanimated springs that take the release velocity, and a `rotateY` transform with `perspective`. Authentication through `expo-local-authentication`. Capture protection through `expo-screen-capture`.

**Failure and reduced motion**

- Reduced motion: reorder with a crossfade, and reveal with a crossfade instead of a rotation.
- Authentication fails or is cancelled: the card stays on its front and no data is fetched.
- The details fail to load: the card stays on its front and shows an inline error.

### Pattern 4: Spatial 3D Globe-to-Portal Transitions

An interactive 3D spinning Earth with glowing location markers → an expanding luminous warp portal transition → a full 360° gyroscopic panorama viewer → a reverse warp back to the globe.

**Bar:** markers are placed by converting latitude and longitude to sphere coordinates. The panorama is preloaded before the portal starts, so the transition never stalls. The gyroscope input is smoothed and has a drag fallback. Motion permission is requested at the moment of use. Panorama texture size is matched to device memory.

**Timeline**

| Time | Event |
|---|---|
| Idle | The globe turns slowly (3 to 6 degrees per second). Drag spins it with inertia. Markers pulse on a 1.5 to 2 second loop |
| Marker in view or focused | Its panorama starts preloading |
| 0 to 600ms after tap | The camera flies to center the marker and its glow intensifies. If the panorama is not ready, a progress ring shows on the marker and the portal waits |
| 600 to 1400ms | The portal: a luminous ring expands from the marker's screen position, a radial warp bends the globe outward, and the panorama's opening view fades in inside the ring. A haptic marks the start |
| From 1400ms | The panorama viewer: the equirectangular image on the inside of a sphere, steered by the gyroscope, with a close button and title fading in |
| On close | The reverse warp over 600 to 800ms, back to the globe with the camera on the marker |

**Technique**

- **Marker placement.** With Y up and radius `r`: `x = r · cos(lat) · sin(lon)`, `y = r · sin(lat)`, `z = r · cos(lat) · cos(lon)`. Adjust for the engine's axis convention and the texture's longitude offset. Hide markers on the far side of the globe.
- **Shader route.** Both the globe and the panorama can be drawn entirely in a fragment shader: intersect the view ray with a sphere and look up the equirectangular texture. This avoids a 3D engine and keeps the pattern consistent with Pattern 2.
- **Engine route.** On iOS use RealityKit; SceneKit is soft-deprecated in the 26 SDKs. On Android use Filament, or SceneView as a Compose-friendly layer over it. For Flutter and React Native, check the current package ecosystem before choosing (verify against current docs).
- **Panorama memory.** A 4096 by 2048 image is about 34MB uncompressed in GPU memory, and 8192 by 4096 is about 134MB. Default to 4096 by 2048, use GPU-compressed textures, and reserve the larger size for devices with ample memory.
- **Gyroscope.** Read device attitude (`CMMotionManager.startDeviceMotionUpdates` on iOS, `Sensor.TYPE_ROTATION_VECTOR` on Android, `sensors_plus` in Flutter, `DeviceMotion` from `expo-sensors` in Expo). Smooth by interpolating toward the new orientation each frame. Offer a recenter control.
- **Permission.** Ask for motion access when the user first opens a panorama, with a one-line explanation, not at launch.

**Per platform**

- **Flutter:** fragment shaders for the globe, portal warp and panorama, with `sensors_plus` for attitude.
- **SwiftUI:** RealityKit for the globe and panorama sphere, a `.layerEffect` or `.distortionEffect` shader for the portal warp, and Core Motion for attitude.
- **Jetpack Compose:** Filament or SceneView for 3D, an AGSL `RuntimeShader` for the warp, and the rotation vector sensor for attitude.
- **React Native:** Skia runtime shaders for the globe, warp and panorama, with `expo-sensors` for attitude.

**Failure and reduced motion**

- Reduced motion: a 300ms crossfade from globe to panorama with no warp, and drag control only, with the gyroscope off by default.
- Motion permission denied: drag control.
- The panorama fails to load: stay on the globe and show an inline error on the marker.
- Low memory: load the smaller panorama.
- Accessibility: the markers are also offered as a plain list of locations, since a spinning globe is not operable with a screen reader.

---

## Part 2: Platform implementation map

### Stack: Flutter

- **Shaders:** `.frag` files declared under `flutter: shaders:` in `pubspec.yaml`, loaded as fragment programs with `FragmentProgram.fromAsset`, uniforms set with `setFloat`, drawn through `CustomPainter`.
- **Renderer:** Impeller is the default on iOS and on Android API 29 and later.
- **Motion:** animation controllers with `Interval` curves, and `SpringSimulation` with `SpringDescription` for physics.
- **Reduced motion:** read `MediaQuery.disableAnimationsOf` (documented as Android's "Remove animations") and, on newer Flutter versions, the separate `MediaQuery.reduceMotionOf` flag for iOS Reduce Motion. Read both, and verify against current docs for the installed version.
- **Haptics:** the `HapticFeedback` class.
- **Packages:** `sensors_plus` for device motion, `local_auth` for biometrics, `no_screenshot` or `screen_protector` for capture protection.

### Stack: SwiftUI

- **Shaders:** Metal-backed shader effects through `ShaderLibrary` with `.colorEffect`, `.distortionEffect` and `.layerEffect` (iOS 17 and later).
- **Gradients:** `MeshGradient` (iOS 18 and later).
- **Motion:** `TimelineView(.animation)` for timeline-driven views, `matchedGeometryEffect` for matched geometry, `PhaseAnimator` and `KeyframeAnimator` for sequences, and the `.snappy`, `.bouncy`, `.smooth` and `spring(duration:bounce:)` spring animations.
- **Reduced motion:** `@Environment(\.accessibilityReduceMotion)`.
- **Haptics:** the `sensoryFeedback` modifier.
- **System:** `LAContext.evaluatePolicy` for biometrics, `CMMotionManager` for attitude, `ProcessInfo.processInfo.isLowPowerModeEnabled` for low-power mode, and the scene capture state for capture detection.

### Stack: Jetpack Compose

- **Shaders:** AGSL runtime shaders with `RuntimeShader` (API 33 and later), applied through `RenderEffect.createRuntimeShaderEffect` and `Modifier.graphicsLayer`.
- **Motion:** spring animation specs with `spring(dampingRatio, stiffness)`, `Animatable`, and graphics layers for rotation, scale and camera distance.
- **Reduced motion:** the system animator duration scale (`Settings.Global.ANIMATOR_DURATION_SCALE`, or `ValueAnimator.areAnimatorsEnabled()`). Compose applies the scale to its own animations; custom shader loops must check it themselves.
- **Navigation:** the predictive back gesture is the default for apps targeting SDK 36, so back handling must use the back-callback APIs.
- **System:** `BiometricPrompt` from `androidx.biometric`, `FLAG_SECURE`, `Sensor.TYPE_ROTATION_VECTOR`, and `PowerManager.isPowerSaveMode`.

### Stack: React Native

- **Animation:** animations on the UI thread through a worklet-based animation library: `react-native-reanimated` (version 4 at the time of checking, New Architecture only), with worklets in the separate `react-native-worklets` package.
- **Gestures:** a native gesture handler, `react-native-gesture-handler` (version 3 at the time of checking, New Architecture only).
- **Shaders:** a Skia-based renderer for shaders, `@shopify/react-native-skia`, with `Skia.RuntimeEffect.Make`.
- **Reduced motion:** `AccessibilityInfo.isReduceMotionEnabled`, or Reanimated's `useReducedMotion`, which reads the value at app start. Subscribe to the change event for live updates.
- **Expo packages:** `expo-sensors`, `expo-local-authentication`, `expo-screen-capture` and `expo-haptics`.

---

## Part 3: Mobile-wide rules

- **Frame rate.** 60fps is the floor, and 120fps on high-refresh displays.
- **Threading.** Animation runs on the UI or render thread, never the JS thread. In React Native that means no per-frame state updates from JavaScript.
- **Accessibility settings.** Honor Reduce Motion and animation-scale settings, dynamic type and screen readers. Every control has a label, and every custom gesture has a non-gesture alternative.
- **Touch targets.** 44pt on iOS and 48dp on Android.
- **Platform conventions.** Respect safe areas and platform navigation gestures: the edge swipe on iOS and predictive back on Android.
- **Haptics.** Pair haptics with key state changes, and follow the system's haptic settings.
- **Power.** Pause shaders when offscreen or backgrounded, and lower their quality in low-power mode.
- **Interruptibility.** Any animation the user can touch can be caught mid-flight.
- **Testing.** Test on a real mid-range device, not only a simulator. Record the device model with the results.

---

## Budgets and constraints

| Item | Limit |
|---|---|
| Frame time | 16.7ms (60fps) floor; 8.3ms (120fps) on high-refresh displays |
| Entrance sequence | About 1.2 seconds or less, once per cold start |
| Frost creep | 800 to 1200ms |
| Rollback on failure | 400ms |
| Card flip | 450 to 600ms |
| Spring damping ratio | 0.7 to 0.85 |
| Fling threshold | About 800pt per second, or 40% of card height |
| Sensitive detail re-hide | 30 seconds, and on app background |
| Portal transition | About 800ms, after a 600ms camera move |
| Panorama texture | 4096 by 2048 by default; 8192 by 4096 only with ample memory |
| Background shader resolution | Half resolution or lower |
| Touch target | 44pt iOS, 48dp Android |
| Reduced-motion substitute | A crossfade of 200 to 300ms |

---

## Gates

1. The entrance completes in about 1.2 seconds or less, can be interrupted by a touch, and runs once per cold start.
2. Each pattern holds 60fps on a real mid-range device, measured with the platform's profiler, with the device model recorded.
3. No animation is driven per frame from the JS thread.
4. With Reduce Motion (or the Android animation scale at zero) enabled, every pattern shows its reduced alternative.
5. Layouts hold at the largest standard dynamic type size without clipping.
6. Every control has a screen reader label, and every custom gesture has a non-gesture alternative.
7. Touch targets are at least 44pt on iOS and 48dp on Android.
8. Safe areas, the iOS edge swipe and Android predictive back all work on every screen.
9. Haptics accompany the key state changes and follow system settings.
10. Shaders stop when offscreen or backgrounded and reduce quality in low-power mode.
11. With the freeze API forced to fail, the frost visibly rolls back and an error with a retry appears.
12. The card reveal requires biometric or passcode confirmation, and cancelling it fetches no data.
13. Revealed details re-hide after the timeout and when the app goes to the background.
14. Capture protection is enabled where the platform offers it, and the app-switcher snapshot is obscured.
15. A search of logs, analytics events and crash reports finds no card data, and the CVV is never written to storage.
16. The panorama is fully loaded before the portal starts, and a failed load keeps the user on the globe with an error.
17. The panorama works by drag with motion permission denied, and permission is requested at first use, not at launch.
18. Memory returns to baseline after ten open-and-close cycles of the panorama.
19. Every API used was checked against current official documentation for the targeted SDK version, with the link recorded.

---

## Worker injection block

Paste the block below into every mobile brief, then add the full entry for the pattern being built and the project's tokens.

```text
RAY MOBILE CRAFT RULES. Your output is audited against every line.

PERFORMANCE
- 60fps floor, 120fps on high-refresh displays. Measure on a real mid-range device and record the model.
- Run animation on the UI or render thread. Never drive frames from the JS thread.
- Pause shaders when offscreen or backgrounded. Lower shader quality in low-power mode.
- Render ambient background shaders at half resolution or lower.

MOTION
- Springs: damping ratio 0.7-0.85. Carry release velocity into the spring.
- Every touchable animation can be caught mid-flight.
- Entrance sequences: about 1.2s or less, once per cold start, skippable by touch, never waiting on the network.
- Honor Reduce Motion and the Android animation scale: substitute a 200-300ms crossfade.

ACCESSIBILITY AND PLATFORM
- Touch targets 44pt on iOS, 48dp on Android.
- Support dynamic type and screen readers. Label every control. Give every custom gesture a non-gesture alternative.
- Respect safe areas, the iOS edge swipe and Android predictive back.
- Pair haptics with key state changes and follow system haptic settings.

TRUTH AND FAILURE
- A shader or animation is feedback only. The backend call is the truth.
- Optimistic UI must roll back visibly when the call fails, with an error and a retry.
- Specify and build the failure path for every pattern: load failure, permission denied, unsupported shader.

SENSITIVE DATA (any screen that reveals card or account details)
- Require biometric or passcode confirmation before reveal.
- Re-hide after 30 seconds and whenever the app goes to the background.
- Enable capture protection where the platform offers it. Obscure the app-switcher snapshot.
- No card data in logs, analytics or crash reports. Never store the CVV.
- Fetch details through the issuer's or processor's secure SDK where one exists.
  Otherwise fetch on reveal, hold in memory only, clear on hide.

DISCIPLINE
- Check every API against current official docs for the targeted SDK version and record the link.
  If you cannot verify one, say so in your report instead of guessing.
- Request permissions at the moment of use, with a one-line reason.

Before reporting, test with Reduce Motion on, with the network failing, and with permissions denied,
and list any rule above you could not meet, with the reason.
```
