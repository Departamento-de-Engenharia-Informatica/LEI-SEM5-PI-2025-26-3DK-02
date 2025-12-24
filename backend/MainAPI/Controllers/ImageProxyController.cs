using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("api/images")]
    public class ImageProxyController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<ImageProxyController> _logger;

        // Allowlist - add hosts you expect images from
        private static readonly string[] AllowedHostSuffixes = new[]
        {
            "fbcdn.net",
            "akamaihd.net",
            "cdninstagram.com"
        };

        public ImageProxyController(IHttpClientFactory httpClientFactory, ILogger<ImageProxyController> logger)
        {
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        // GET api/images/proxy?url={encodedUrl}
        [HttpGet("proxy")]
        public async Task<IActionResult> Proxy([FromQuery] string url)
        {
            if (string.IsNullOrWhiteSpace(url))
                return BadRequest(new { error = "url query parameter is required" });

            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri))
                return BadRequest(new { error = "invalid url" });

            if (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps)
                return BadRequest(new { error = "only http/https supported" });

            var host = uri.Host ?? string.Empty;

            var allowed = AllowedHostSuffixes.Any(s => host.EndsWith(s, StringComparison.OrdinalIgnoreCase));
            if (!allowed)
                return Forbid();

            try
            {
                var client = _httpClientFactory.CreateClient();
                client.Timeout = TimeSpan.FromSeconds(10);

                using var resp = await client.GetAsync(uri);

                if (!resp.IsSuccessStatusCode)
                {
                    _logger.LogInformation("Image proxy received non-success status {Status} for {Url}", resp.StatusCode, url);
                    return StatusCode((int)resp.StatusCode);
                }

                var contentType = resp.Content.Headers.ContentType?.ToString() ?? "application/octet-stream";
                var stream = await resp.Content.ReadAsStreamAsync();

                // Cache for a day
                Response.Headers["Cache-Control"] = "public, max-age=86400";

                return File(stream, contentType);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error proxying image for {Url}", url);
                return StatusCode(502, new { error = "bad_gateway", details = ex.Message });
            }
        }
    }
}

