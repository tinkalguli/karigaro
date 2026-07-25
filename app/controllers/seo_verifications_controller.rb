# frozen_string_literal: true

# Serves Google Search Console HTML verification files as plain text
# (avoids the React SPA catch-all swallowing *.html requests).
class SeoVerificationsController < ActionController::Base
  def google
    body = "google-site-verification: googled29a106a7470c6c0.html"
    response.set_header("Content-Type", "text/html; charset=utf-8")
    response.set_header("Content-Length", body.bytesize.to_s)
    self.response_body = body
  end
end
