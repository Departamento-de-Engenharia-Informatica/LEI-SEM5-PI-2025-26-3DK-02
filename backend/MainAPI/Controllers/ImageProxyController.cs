using System;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ImageProxyController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<ImageProxyController> _logger;

        // Whitelist common hosts to avoid open-proxy abuse
        private static readonly string[] AllowedHosts = new[]
        {
            "facebook.com",
            "fbcdn.net",
            "scontent",
            "gravatar.com",
            "lh3.googleusercontent.com",
            "cdn" // generic fallback for some CDNs
        };

        public ImageProxyController(IHttpClientFactory httpClientFactory, ILogger<ImageProxyController> logger)
        {
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        // GET api/imageproxy?url=https%3A%2F%2Fscontent.xx.fbcdn.net%2F...jpg
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] string url)
        {
            if (string.IsNullOrWhiteSpace(url)) return BadRequest(new { error = "Missing url" });

            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri))
            {
                return BadRequest(new { error = "Invalid url" });
            }

            if (uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeHttp)
            {
                return BadRequest(new { error = "Only HTTP/HTTPS supported" });
            }

            var host = uri.Host ?? string.Empty;
            // simple whitelist check
            if (!AllowedHosts.Any(h => host.Contains(h, StringComparison.OrdinalIgnoreCase)))
            {
                _logger.LogWarning("Blocked image proxy request to host {Host}", host);
                return Forbid();
            }

            try
            {
                var client = _httpClientFactory.CreateClient();

                // Prepare request message to allow setting headers (some CDNs block non-browser UAs)
                using var message = new HttpRequestMessage(HttpMethod.Get, uri);
                // Set common browser-like headers
                message.Headers.Accept.Clear();
                message.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("image/*"));
                // Provide a common User-Agent string to mimic a browser request
                message.Headers.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
                // Provide a referer header for hosts that validate origin (use the frontend origin if available)
                if (Request.Headers.TryGetValue("Origin", out var origin) && !string.IsNullOrEmpty(origin))
                {
                    message.Headers.Referrer = new Uri(origin);
                }

                using var response = await client.SendAsync(message, HttpCompletionOption.ResponseHeadersRead);

                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning("Image proxy fetch failed {Status} for {Url}", response.StatusCode, url);
                    return StatusCode((int)response.StatusCode);
                }

                var contentType = response.Content.Headers.ContentType?.ToString() ?? "application/octet-stream";
                var stream = await response.Content.ReadAsStreamAsync();
                return File(stream, contentType);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error proxying image {Url}", url);
                return StatusCode(500);
            }
        }
    }
}
