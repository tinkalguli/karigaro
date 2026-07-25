# frozen_string_literal: true

# Serves a minimal sitemap for the public marketing + booking routes.
# Expand with city/service landing pages as SEO pages are added.
class SitemapsController < ApplicationController
  def show
    base = request.base_url
    urls = [
      { loc: "#{base}/", changefreq: "weekly", priority: "1.0" },
      { loc: "#{base}/book", changefreq: "weekly", priority: "0.9" },
      { loc: "#{base}/book?service=electrician", changefreq: "monthly", priority: "0.7" },
      { loc: "#{base}/book?service=wifi-internet-repair", changefreq: "monthly", priority: "0.7" }
    ]

    xml = +%Q(<?xml version="1.0" encoding="UTF-8"?>\n)
    xml << %Q(<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n)
    urls.each do |u|
      xml << "  <url>\n"
      xml << "    <loc>#{u[:loc]}</loc>\n"
      xml << "    <changefreq>#{u[:changefreq]}</changefreq>\n"
      xml << "    <priority>#{u[:priority]}</priority>\n"
      xml << "  </url>\n"
    end
    xml << "</urlset>\n"

    render xml: xml, content_type: "application/xml"
  end
end
