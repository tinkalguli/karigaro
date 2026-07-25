# frozen_string_literal: true

# Serves a sitemap for public marketing + booking routes.
# Expand with city/service landing pages as SEO pages are added.
class SitemapsController < ApplicationController
  def show
    base = request.base_url
    today = Time.zone.today.iso8601
    urls = [
      { loc: "#{base}/", changefreq: "weekly", priority: "1.0", lastmod: today },
      { loc: "#{base}/book", changefreq: "weekly", priority: "0.9", lastmod: today },
      { loc: "#{base}/book?service=electrician", changefreq: "monthly", priority: "0.8", lastmod: today },
      { loc: "#{base}/book?service=wifi-internet-repair", changefreq: "monthly", priority: "0.8", lastmod: today },
      { loc: "#{base}/book?type=tatkal", changefreq: "monthly", priority: "0.7", lastmod: today },
      { loc: "#{base}/book?type=contract", changefreq: "monthly", priority: "0.6", lastmod: today }
    ]

    xml = +%Q(<?xml version="1.0" encoding="UTF-8"?>\n)
    xml << %Q(<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n)
    urls.each do |u|
      xml << "  <url>\n"
      xml << "    <loc>#{ERB::Util.html_escape(u[:loc])}</loc>\n"
      xml << "    <lastmod>#{u[:lastmod]}</lastmod>\n"
      xml << "    <changefreq>#{u[:changefreq]}</changefreq>\n"
      xml << "    <priority>#{u[:priority]}</priority>\n"
      xml << "  </url>\n"
    end
    xml << "</urlset>\n"

    expires_in 1.day, public: true
    render xml: xml, content_type: "application/xml"
  end
end
