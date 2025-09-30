const PROXY_CONFIG = {
  // CHANGE: Remove the wildcard from the key
  "/api": {
    target: "http://localhost:8081",
    secure: false,
    changeOrigin: true,
    logLevel: "debug",
    onProxyReq: (proxyReq, req, res) => {
      // The req.url will be something like: /api/auth/register
      console.log("Proxy intercepting request:", req.url)
      console.log("Forwarding to:", "http://localhost:8081" + req.url)
    },
    onError: (err, req, res) => {
      console.log("Proxy error:", err.message)
    },
  },
}

module.exports = PROXY_CONFIG