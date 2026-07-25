# frozen_string_literal: true

# Rate limiting and abuse protection. Thresholds are intentionally generous
# in development/test and stricter in production.
class Rack::Attack
  Rack::Attack.cache.store = ActiveSupport::Cache::MemoryStore.new

  # Always allow health checks and SEO crawler endpoints.
  safelist("healthcheck") { |req| req.path == "/up" }
  safelist("seo") do |req|
    req.path == "/sitemap.xml" ||
      req.path == "/robots.txt" ||
      req.path.match?(/\A\/google[a-f0-9]+\.html\z/)
  end

  throttle("req/ip", limit: 300, period: 1.minute) do |req|
    req.ip unless req.path.start_with?("/assets", "/vite")
  end

  throttle("logins/ip", limit: 10, period: 1.minute) do |req|
    req.ip if req.path == "/api/v1/auth/login" && req.post?
  end

  throttle("logins/email", limit: 5, period: 1.minute) do |req|
    if req.path == "/api/v1/auth/login" && req.post?
      req.params.dig("email").to_s.downcase.presence
    end
  end

  throttle("bookings/ip", limit: 15, period: 1.minute) do |req|
    req.ip if req.path == "/api/v1/bookings" && req.post?
  end

  self.throttled_responder = lambda do |_request|
    [
      429,
      { "Content-Type" => "application/json" },
      [{ error: { message: "Too many requests. Please slow down and try again." } }.to_json]
    ]
  end
end
