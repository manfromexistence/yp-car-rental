// swift-tools-version: 5.10
import PackageDescription

let package = Package(
    name: "YPAutoRental",
    platforms: [.iOS(.v15)],
    products: [.library(name: "YPAutoRental", targets: ["YPAutoRental"])],
    targets: [.target(name: "YPAutoRental", resources: [.copy("Resources/web")])]
)
