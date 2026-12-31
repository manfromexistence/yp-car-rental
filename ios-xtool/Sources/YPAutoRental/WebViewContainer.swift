import SwiftUI
import WebKit
import UniformTypeIdentifiers

struct WebViewContainer: UIViewRepresentable {
    func makeCoordinator() -> Bridge { Bridge() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(context.coordinator, forURLScheme: "app")
        config.userContentController.add(context.coordinator, name: "ypBridge")
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.load(URLRequest(url: URL(string: "app://localhost/")!))
        return view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Bridge: NSObject, WKURLSchemeHandler, WKNavigationDelegate, WKScriptMessageHandler, URLSessionTaskDelegate {
        private var token: String?
        private let routes = [
            "wp_login": ("POST","auth/login"), "wp_get_vehicles": ("GET","vehicles"),
            "wp_get_quote": ("POST","quote"), "wp_get_bookings": ("GET","bookings"),
            "wp_create_booking": ("POST","bookings"), "wp_submit_inspection": ("POST","inspections"),
            "wp_admin_overview": ("GET","admin/overview")
        ]
        private func local(_ url: URL?) -> Bool {
            url?.scheme == "app" && url?.host == "localhost"
        }
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(local(action.request.url) ? .allow : .cancel)
        }
        func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
            do {
                guard let url = task.request.url, local(url),
                      let root = Bundle.module.url(forResource: "web", withExtension: nil)
                else { throw URLError(.badURL) }
                let name = url.path == "/" || url.path.isEmpty ? "index.html" : url.path
                let file = root.appendingPathComponent(name).standardizedFileURL
                guard file.path.hasPrefix(root.path + "/") else { throw URLError(.badURL) }
                let data = try Data(contentsOf: file)
                let mime = file.pathExtension == "js" ? "text/javascript" :
                    UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
                task.didReceive(URLResponse(url: url, mimeType: mime, expectedContentLength: data.count,
                                            textEncodingName: mime.hasPrefix("text/") ? "utf-8" : nil))
                task.didReceive(data)
                task.didFinish()
            } catch { task.didFailWithError(error) }
        }
        func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}

        func urlSession(_ session: URLSession, task: URLSessionTask,
                        willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
                        completionHandler: @escaping (URLRequest?) -> Void) {
            completionHandler(nil)
        }

        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, local(message.frameInfo.request.url),
                  let view = message.webView, let body = message.body as? [String: Any],
                  let id = body["id"] as? Int, let command = body["command"] as? String,
                  let (method, path) = routes[command], let payload = body["payload"] as? [String: Any]
            else { return }
            if command == "wp_login" { token = nil }
            var request = URLRequest(url: URL(string: "https://bmf-luxury-ch-342200.hostingersite.com/wp-json/yp/v1/" + path)!)
            request.httpMethod = method
            request.timeoutInterval = 25
            request.httpShouldHandleCookies = false
            if let token { request.setValue("Bearer " + token, forHTTPHeaderField: "Authorization") }
            if method == "POST" {
                request.httpBody = try? JSONSerialization.data(withJSONObject: payload)
                request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            }
            Task { @MainActor in
                var value: Any = NSNull()
                var failure: Any = NSNull()
                do {
                    let session = URLSession(configuration: .ephemeral)
                    let (data, response) = try await session.data(for: request, delegate: self)
                    let json = try JSONSerialization.jsonObject(with: data)
                    if let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) {
                        if command == "wp_login" {
                            guard var profile = json as? [String:Any],
                                  let secret = profile.removeValue(forKey: "token") as? String
                            else { throw URLError(.cannotParseResponse) }
                            token = secret
                            value = profile
                        } else { value = json }
                    } else {
                        failure = (json as? [String:Any])?["message"] as? String ?? "Request rejected"
                    }
                } catch { failure = error.localizedDescription }
                _ = try? await view.callAsyncJavaScript("window.ypReply(id, value, failure)",
                    arguments: ["id":id, "value":value, "failure":failure], in: nil, in: .page)
            }
        }
    }
}
