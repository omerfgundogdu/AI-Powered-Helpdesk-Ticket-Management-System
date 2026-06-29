using HelpDesk.Business.Services.Abstract;
using Microsoft.AspNetCore.Hosting;

namespace HelpDesk.API.Services
{
    public class WebRootPathProvider : IWebRootPathProvider
    {
        private readonly IWebHostEnvironment _environment;

        public WebRootPathProvider(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        public string GetWebRootPath()
        {
            return _environment.WebRootPath
                ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        }
    }
}
