import Foundation

public enum MediaClassifier {
  public static func isScreenRecording(isVideo: Bool, originalFilenames: [String]) -> Bool {
    guard isVideo else { return false }
    return originalFilenames.contains { $0.lowercased().hasPrefix("rpreplay") }
  }
}
