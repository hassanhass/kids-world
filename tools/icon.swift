// Draws the home-screen icon (sky gradient, sun glow, balloon + teddy) into PNGs.
// Usage: swift tools/icon.swift <out-dir>
import AppKit

let outDir = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "."

func drawIcon(size: Int) -> Data? {
    let s = CGFloat(size)
    guard let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8,
                                     samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                                     colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { return nil }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let rect = NSRect(x: 0, y: 0, width: s, height: s)

    // sky
    let sky = NSGradient(colors: [NSColor(srgbRed: 0.37, green: 0.74, blue: 1, alpha: 1),
                                  NSColor(srgbRed: 0.80, green: 0.95, blue: 1, alpha: 1)])!
    sky.draw(in: rect, angle: -90)

    // sun glow, top-left
    let sunGlow = NSGradient(colors: [NSColor(srgbRed: 1, green: 0.86, blue: 0.3, alpha: 0.95),
                                      NSColor(srgbRed: 1, green: 0.86, blue: 0.3, alpha: 0)])!
    sunGlow.draw(fromCenter: NSPoint(x: s * 0.2, y: s * 0.82), radius: 0,
                 toCenter: NSPoint(x: s * 0.2, y: s * 0.82), radius: s * 0.32, options: [])

    // grass hill
    NSColor(srgbRed: 0.50, green: 0.84, blue: 0.43, alpha: 1).setFill()
    NSBezierPath(ovalIn: NSRect(x: -s * 0.25, y: -s * 0.55, width: s * 1.5, height: s * 0.85)).fill()

    // emoji
    func emoji(_ e: String, _ pt: CGFloat, _ x: CGFloat, _ y: CGFloat) {
        let font = NSFont(name: "Apple Color Emoji", size: pt) ?? NSFont.systemFont(ofSize: pt)
        let str = NSAttributedString(string: e, attributes: [.font: font])
        let sz = str.size()
        str.draw(at: NSPoint(x: x - sz.width / 2, y: y - sz.height / 2))
    }
    emoji("🎈", s * 0.36, s * 0.70, s * 0.66)
    emoji("🧸", s * 0.52, s * 0.44, s * 0.36)

    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])
}

for size in [180, 192, 512] {
    if let data = drawIcon(size: size) {
        let url = URL(fileURLWithPath: outDir).appendingPathComponent("icon-\(size).png")
        try? data.write(to: url)
        print("wrote", url.path)
    }
}
