# frozen_string_literal: true

# Dynamic robots.txt so the Sitemap URL always matches the current host
# (Render free subdomain today, karigaro.com later).
class RobotsController < ActionController::Base
  def show
    body = <<~ROBOTS
      User-agent: *
      Allow: /
      Disallow: /admin
      Disallow: /admin/
      Disallow: /api/
      Disallow: /rails/
      Disallow: /up

      Sitemap: #{request.base_url}/sitemap.xml
    ROBOTS

    response.set_header("Content-Type", "text/plain; charset=utf-8")
    response.set_header("Cache-Control", "public, max-age=3600")
    response.set_header("Content-Length", body.bytesize.to_s)
    self.response_body = body
  end
end
