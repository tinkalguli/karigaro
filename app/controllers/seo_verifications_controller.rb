# frozen_string_literal: true

# Serves Google Search Console HTML verification files as plain text
# (avoids the React SPA catch-all swallowing *.html requests).
class SeoVerificationsController < ApplicationController
  def google
    render plain: "google-site-verification: googled29a106a7470c6c0.html",
           content_type: "text/html"
  end
end
