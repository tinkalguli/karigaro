# frozen_string_literal: true

# Public sitemap for Google Search Console / crawlers.
# Inherits from ActionController::Base (not ApplicationController) so
# allow_browser / CSRF never interfere with bots.
class SitemapsController < ActionController::Base
  def show
    xml = build_xml

    response.set_header("Content-Type", "application/xml; charset=utf-8")
    response.set_header("Cache-Control", "public, max-age=3600")
    response.set_header("Content-Length", xml.bytesize.to_s)

    # Explicit body so HEAD requests also advertise the correct Content-Length
    # (Google sometimes probes with HEAD before GET).
    self.response_body = xml
  end

  private

  def build_xml
    base = request.base_url
    today = Time.zone.today.iso8601

    # Keep only clean URLs — query-string booking deep links are fine on the
    # site, but Google prefers stable paths in the sitemap.
    urls = [
      { loc: "#{base}/", changefreq: "weekly", priority: "1.0" },
      { loc: "#{base}/book", changefreq: "weekly", priority: "0.9" }
    ]

    xml = +%Q(<?xml version="1.0" encoding="UTF-8"?>\n)
    xml << %Q(<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n)
    urls.each do |u|
      xml << "  <url>\n"
      xml << "    <loc>#{ERB::Util.html_escape(u[:loc])}</loc>\n"
      xml << "    <lastmod>#{today}</lastmod>\n"
      xml << "    <changefreq>#{u[:changefreq]}</changefreq>\n"
      xml << "    <priority>#{u[:priority]}</priority>\n"
      xml << "  </url>\n"
    end
    xml << "</urlset>\n"
    xml
  end
end
