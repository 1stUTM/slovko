import SwiftUI
import WebKit

@main
struct SlovkoApp: App {
    var body: some Scene {
        WindowGroup {
            Lessons()
        }
    }
}

struct Lessons: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(context.coordinator, name: "versions")
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.uiDelegate = context.coordinator
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        if let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "assets") {
            view.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        }
        return view
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
    static func dismantleUIView(_ view: WKWebView, coordinator: Coordinator) {
        view.configuration.userContentController.removeScriptMessageHandler(forName: "versions")
    }

    class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
        func webView(_ view: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url else { decisionHandler(.cancel); return }
            if url.isFileURL && url.lastPathComponent == "index.html" {
                decisionHandler(.allow)
            } else {
                if action.navigationType == .linkActivated && url.scheme == "https" {
                    UIApplication.shared.open(url)
                }
                decisionHandler(.cancel)
            }
        }
        func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(frame.isMainFrame && type == .microphone ? .prompt : .deny)
        }
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, let manual = message.body as? Bool, let view = message.webView,
                  let url = URL(string:"https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/version.json") else { return }
            let request = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:12)
            URLSession.shared.dataTask(with:request) { data, _, _ in
                var version = ""
                if let data = data, let json = try? JSONDecoder().decode([String:String].self, from:data) {
                    version = json["version"] ?? ""
                }
                let value = version
                DispatchQueue.main.async {
                    view.callAsyncJavaScript("showVersion(v,m)", arguments:["v":value,"m":manual], in:nil, in:.page, completionHandler:nil)
                }
            }.resume()
        }
    }
}
