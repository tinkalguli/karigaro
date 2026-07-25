# frozen_string_literal: true

# Dynamic robots.txt so the Sitemap URL always matches the current host
# (Render free subdomain today, karigaro.com later).
class RobotsController < ApplicationController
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

    render plain: body, content_type: "text/plain"
  end
end
