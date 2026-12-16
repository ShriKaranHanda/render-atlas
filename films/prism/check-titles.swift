// Optional independent check of the exported MP4 on macOS, with no raster
// reference images or imported caption files. Run from the project root.
import AVFoundation
import Foundation
import Vision

let path = CommandLine.arguments.dropFirst().first ?? "Showcase/Render-Atlas-The-Reveal-Prism.mp4"
let generator = AVAssetImageGenerator(asset: AVURLAsset(url: URL(fileURLWithPath: path)))
generator.appliesPreferredTrackTransform = true
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero

// This list is intentionally independent of the renderer. Check the approved
// wording and timing even when the new export is technically playable.
let chapters = [
    "Shadows & occlusion", "Reflections", "Ray tracing", "Materials",
    "Geometry", "Atmosphere", "Water", "Foliage", "Camera effects",
    "Anti-aliasing & upscaling", "Animation", "VFX & physics", "Game feel",
    "Audio", "World building", "Performance"
]
var checks: [(Int, [String])] = [
    (84, ["One light", "Studio lighting", "01 / Lighting"]),
    (280, ["What makes a game", "look good?", "Explore 345 lessons in Render Atlas."])
]
for (i, chapter) in chapters.enumerated() {
    checks.append((382 + i * 45, [String(format: "%02d / ", i + 2) + chapter]))
}
checks.append((1180, ["One scene. Three renderers.", "Blender", "Three.js", "C++"]))
checks.append((1679, ["Render Atlas", "ratlas.shrikaranhanda.com"]))

func compact(_ text: String) -> String { text.filter { !$0.isWhitespace } }
func recognize(_ image: CGImage) throws -> [String] {
    let request = VNRecognizeTextRequest()
    request.recognitionLanguages = ["en-US"]
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = false
    request.minimumTextHeight = 0.019
    try VNImageRequestHandler(cgImage: image).perform([request])
    return (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
}
var missing = 0
for (frame, expected) in checks {
    let result = try await generator.image(at: CMTime(value: Int64(frame), timescale: 60))
    let image = result.image
    var lines = try recognize(image)
    // A short name like C++ can be missed when scanning an entire image.
    // Check each renderer's own title area in the three-way comparison.
    if frame == 1180 {
        let w = CGFloat(image.width)/3, h = CGFloat(image.height)
        for (i, name) in expected.dropFirst().enumerated() {
            let bounds = CGRect(x: (CGFloat(i)+0.14)*w, y: 0.735*h, width: 0.72*w, height: 0.23*h)
            if !lines.contains(name), let label = image.cropping(to: bounds) {
                lines.append(contentsOf: try recognize(label))
            }
        }
    }
    let actual = compact(lines.joined())
    for text in expected where !actual.contains(compact(text)) {
        print("Inspect frame \(frame) for “\(text)”. Recognized \(lines).")
        missing += 1
    }
}
if missing > 0 { exit(1) }
print("Read all 17 chapter labels, the question, the renderer names and the closing address in \(path).")
