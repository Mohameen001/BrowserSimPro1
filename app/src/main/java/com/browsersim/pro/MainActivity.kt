package com.browsersim.pro

import android.app.Activity
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.graphics.Color
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.*
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private val bg = Color.rgb(11, 18, 32)
    private val panel = Color.rgb(20, 34, 56)
    private val blue = Color.rgb(112, 176, 255)
    private val white = Color.rgb(237, 244, 255)
    private val muted = Color.rgb(157, 176, 200)
    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())

    private lateinit var apiBase: EditText
    private lateinit var apiKey: EditText
    private lateinit var target: EditText
    private lateinit var osSpinner: Spinner
    private lateinit var browserSpinner: Spinner
    private lateinit var speedSpinner: Spinner
    private lateinit var status: TextView
    private lateinit var log: TextView
    private lateinit var webView: WebView
    private lateinit var browseButton: Button
    private lateinit var testButton: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = bg
        window.navigationBarColor = bg
        buildScreen()
    }

    private fun buildScreen() {
        val scroll = ScrollView(this).apply { setBackgroundColor(bg) }
        val page = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(18), dp(18), dp(28))
        }
        scroll.addView(page)
        setContentView(scroll)

        page.addView(text("BrowserSim Pro", 27f, blue, true))
        page.addView(text("Android browser & website testing", 14f, muted))
        page.addView(space(18))
        page.addView(sectionTitle("Browser"))
        target = edit("https://example.com", "Website URL")
        page.addView(target)
        browseButton = button("Open website in Android browser")
        page.addView(browseButton)
        webView = WebView(this).apply {
            visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, dp(420)
            ).apply { topMargin = dp(12) }
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean = false
            }
            webChromeClient = WebChromeClient()
            setBackgroundColor(Color.WHITE)
        }
        page.addView(webView)

        page.addView(space(20))
        page.addView(sectionTitle("Remote compatibility test"))
        apiBase = edit("https://YOUR-BACKEND-HOST.example.com", "Backend API base URL")
        page.addView(apiBase)
        apiKey = edit("", "Private API key", password = true)
        page.addView(apiKey)
        page.addView(text("Use your own hosted BrowserSim backend. Keep the API key private.", 12f, muted))
        osSpinner = spinner(listOf("Windows desktop profile", "Linux desktop profile", "Android mobile profile"))
        page.addView(label("Device / OS profile")); page.addView(osSpinner)
        browserSpinner = spinner(listOf("Chrome / Chromium", "Firefox", "WebKit", "Microsoft Edge (Windows runner)"))
        page.addView(label("Browser engine")); page.addView(browserSpinner)
        speedSpinner = spinner(listOf("Fast", "Normal", "Slow"))
        page.addView(label("Network speed")); page.addView(speedSpinner)
        testButton = button("Run website test")
        page.addView(testButton)
        status = text("Ready", 14f, blue, true)
        page.addView(status)
        page.addView(label("Test logs"))
        log = text("No test has been run.", 12f, muted)
        log.setPadding(dp(12), dp(12), dp(12), dp(12))
        log.setBackgroundColor(Color.rgb(6, 12, 22))
        page.addView(log)
        page.addView(space(18))
        page.addView(sectionTitle("Proxy / IP configuration"))
        page.addView(text(
            "For remote browser tests, configure your authorized proxy on the backend using PROXY_SERVER, PROXY_USERNAME and PROXY_PASSWORD environment variables. Do not put proxy credentials or API keys in a public GitHub repository. The Android WebView uses the phone's normal network connection.",
            13f, muted
        ))
        page.addView(space(12))
        page.addView(text(
            "Note: Windows/Linux/Android selections configure test profiles; they do not install or emulate those operating systems. Chrome, Firefox and WebKit run on the remote test server. Edge requires a Windows runner with Edge installed.",
            12f, muted
        ))

        browseButton.setOnClickListener { openInWebView() }
        testButton.setOnClickListener { submitTest() }
    }

    private fun openInWebView() {
        val address = normalizeUrl(target.text.toString())
        if (address == null) {
            toast("Enter a valid website URL.")
            return
        }
        webView.visibility = View.VISIBLE
        webView.loadUrl(address)
        browseButton.text = "Reload website"
    }

    private fun submitTest() {
        val base = apiBase.text.toString().trim().trimEnd('/')
        val key = apiKey.text.toString().trim()
        val address = normalizeUrl(target.text.toString())
        if (address == null) { toast("Enter a valid website URL."); return }
        if (!base.startsWith("https://")) { toast("Backend URL must use HTTPS."); return }
        if (key.isBlank()) { toast("Enter your private API key."); return }

        val os = when (osSpinner.selectedItemPosition) {
            0 -> "windows"; 1 -> "linux"; else -> "android"
        }
        val browser = when (browserSpinner.selectedItemPosition) {
            0 -> "chrome"; 1 -> "firefox"; 2 -> "webkit"; else -> "edge"
        }
        val speed = when (speedSpinner.selectedItemPosition) {
            0 -> "fast"; 1 -> "normal"; else -> "slow"
        }

        testButton.isEnabled = false
        status.text = "Submitting test…"
        log.text = "Connecting to BrowserSim backend…"

        worker.execute {
            try {
                val body = JSONObject().apply {
                    put("url", address); put("os", os); put("browser", browser); put("speed", speed)
                }
                val response = request("$base/api/jobs", "POST", key, body.toString())
                val jobId = JSONObject(response).getString("id")
                appendLog("Job created: $jobId")
                var finished = false
                var attempts = 0
                while (!finished && attempts < 120) {
                    Thread.sleep(1500)
                    attempts++
                    val stateText = request("$base/api/jobs/$jobId", "GET", key, null)
                    val state = JSONObject(stateText)
                    val stateName = state.optString("status")
                    val logs = state.optJSONArray("logs")
                    val lines = StringBuilder()
                    if (logs != null) {
                        for (i in 0 until logs.length()) {
                            val item = logs.getJSONObject(i)
                            lines.append(item.optString("message")).append('\n')
                        }
                    }
                    main.post { log.text = lines.toString() }
                    if (stateName == "completed") {
                        val result = state.getJSONObject("result")
                        val summary = "Completed\nHTTP: ${result.opt("httpStatus")}\nLoad: ${result.optLong("loadTimeMs")} ms\nTitle: ${result.optString("title")}\nBrowser: ${result.optString("browser")}\nProfile: ${result.optString("profile")}\nSpeed: ${result.optString("speed")}"
                        main.post { status.text = summary; testButton.isEnabled = true }
                        finished = true
                    } else if (stateName == "failed") {
                        val message = state.optString("error", "Test failed.")
                        main.post { status.text = message; testButton.isEnabled = true }
                        finished = true
                    }
                }
                if (!finished) main.post {
                    status.text = "Timed out waiting for the test. Check backend logs."
                    testButton.isEnabled = true
                }
            } catch (e: Exception) {
                main.post {
                    status.text = "Error: ${e.message ?: "Connection failed"}"
                    testButton.isEnabled = true
                }
            }
        }
    }

    private fun request(url: String, method: String, key: String, body: String?): String {
        val connection = (URL(url).openConnection() as HttpURLConnection)
        connection.requestMethod = method
        connection.connectTimeout = 15000
        connection.readTimeout = 30000
        connection.setRequestProperty("Authorization", "Bearer $key")
        connection.setRequestProperty("Content-Type", "application/json")
        if (body != null) {
            connection.doOutput = true
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
        }
        val code = connection.responseCode
        val stream = if (code in 200..299) connection.inputStream else connection.errorStream
        val text = stream?.bufferedReader()?.use { it.readText() } ?: ""
        connection.disconnect()
        if (code !in 200..299) {
            val message = try { JSONObject(text).optString("error", text) } catch (_: Exception) { text }
            throw IllegalStateException("HTTP $code: $message")
        }
        return text
    }

    private fun normalizeUrl(raw: String): String? {
        var value = raw.trim()
        if (value.isEmpty()) return null
        if (!value.startsWith("http://") && !value.startsWith("https://")) value = "https://$value"
        return try {
            val u = java.net.URL(value)
            if (u.protocol != "https" && u.protocol != "http") null else value
        } catch (_: Exception) { null }
    }

    private fun appendLog(message: String) {
        main.post { log.append("\n$message") }
    }

    private fun spinner(items: List<String>): Spinner {
        val s = Spinner(this)
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, items)
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        s.adapter = adapter
        return s
    }

    private fun edit(hintText: String, contentDescription: String, password: Boolean = false): EditText {
        return EditText(this).apply {
            hint = contentDescription
            setHintTextColor(muted)
            setTextColor(white)
            textSize = 15f
            setPadding(dp(13), dp(10), dp(13), dp(10))
            setBackgroundColor(panel)
            contentDescription = contentDescription
            if (password) inputType = android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD
            else if (contentDescription.contains("URL")) inputType = android.text.InputType.TYPE_CLASS_TEXT or android.text.InputType.TYPE_TEXT_VARIATION_URI
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(50)).apply { bottomMargin = dp(9) }
        }
    }

    private fun button(caption: String) = Button(this).apply {
        text = caption
        setTextColor(Color.rgb(5, 18, 35))
        setBackgroundColor(blue)
        isAllCaps = false
        textSize = 15f
        layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(50)).apply { topMargin = dp(8); bottomMargin = dp(8) }
    }

    private fun text(value: String, size: Float, color: Int, bold: Boolean = false) =
        TextView(this).apply {
            text = value; textSize = size; setTextColor(color)
            if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
            setPadding(0, dp(4), 0, dp(4))
        }

    private fun sectionTitle(value: String) = text(value, 18f, white, true)
    private fun label(value: String) = text(value, 13f, muted)
    private fun space(height: Int) = View(this).apply {
        layoutParams = LinearLayout.LayoutParams(1, dp(height))
    }
    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()
    private fun toast(value: String) = Toast.makeText(this, value, Toast.LENGTH_SHORT).show()

    override fun onDestroy() {
        webView.destroy()
        worker.shutdownNow()
        super.onDestroy()
    }
}
