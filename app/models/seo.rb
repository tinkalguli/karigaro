# frozen_string_literal: true

# Shared SEO copy and structured data for the public SPA shell.
module Seo
  SITE_NAME = "Karigaro"
  DEFAULT_TITLE = "Electrician & WiFi Repair in Guwahati | Karigaro"
  DEFAULT_DESCRIPTION =
    "Book trusted electricians and WiFi technicians in Guwahati in minutes. " \
    "Tatkal same-day service, fair inspection-based pricing. Call or WhatsApp +91 93956 42144."
  KEYWORDS =
    "electrician Guwahati, WiFi repair Guwahati, home services Assam, " \
    "router repair Guwahati, emergency electrician Guwahati, Karigaro, " \
    "internet not working Guwahati, electrician near me Guwahati"

  PHONE = "+91-9395642144"
  PHONE_DISPLAY = "+91 93956 42144"

  FAQS = [
    {
      question: "Do you charge a fixed price for services?",
      answer: "No. A booking reserves a technician. After inspecting the issue on-site, they quote a fair price. You can accept or decline before any paid work begins. The only upfront amount is the optional Tatkal priority fee."
    },
    {
      question: "What is Tatkal booking?",
      answer: "Tatkal is our priority service. You pay a small fee and we aim to have a technician at your door within 1–3 hours, subject to availability and your location in Guwahati."
    },
    {
      question: "Can I book for today?",
      answer: "Yes — if you book before the daily cutoff (default 6 PM IST). After that, Normal bookings default to the next day. Tatkal remains available based on technician capacity."
    },
    {
      question: "Which areas of Guwahati do you cover?",
      answer: "We currently serve Guwahati and surrounding neighbourhoods within our configured service radius."
    },
    {
      question: "Can I just call or WhatsApp instead of booking online?",
      answer: "Absolutely. Call or WhatsApp us on +91 93956 42144 anytime — with or without an online booking. We’ll take your details and arrange a technician."
    }
  ].freeze

  SERVICES = [
    {
      name: "Electrician",
      description: "Certified electricians in Guwahati for fan installation, switch repair, wiring, MCB, light fitting, power issues and new electrical work."
    },
    {
      name: "WiFi & Internet Repair",
      description: "WiFi and internet repair in Guwahati — router setup, internet not working, slow WiFi, LAN wiring, office WiFi and mesh setup."
    }
  ].freeze

  module_function

  def local_business_json_ld(base_url:)
    {
      "@context" => "https://schema.org",
      "@type" => "HomeAndConstructionBusiness",
      "@id" => "#{base_url}/#business",
      "name" => SITE_NAME,
      "alternateName" => "Karigaro Guwahati",
      "description" => "Reliable home services in Guwahati — electricians and WiFi technicians on demand.",
      "url" => base_url,
      "telephone" => PHONE,
      "image" => "#{base_url}/og-image.jpg",
      "priceRange" => "₹₹",
      "areaServed" => {
        "@type" => "City",
        "name" => "Guwahati",
        "containedInPlace" => { "@type" => "State", "name" => "Assam", "containedInPlace" => { "@type" => "Country", "name" => "India" } }
      },
      "address" => {
        "@type" => "PostalAddress",
        "addressLocality" => "Guwahati",
        "addressRegion" => "Assam",
        "addressCountry" => "IN"
      },
      "geo" => {
        "@type" => "GeoCoordinates",
        "latitude" => 26.1445,
        "longitude" => 91.7362
      },
      "openingHoursSpecification" => {
        "@type" => "OpeningHoursSpecification",
        "dayOfWeek" => %w[Monday Tuesday Wednesday Thursday Friday Saturday Sunday],
        "opens" => "08:00",
        "closes" => "20:00"
      },
      "contactPoint" => [
        {
          "@type" => "ContactPoint",
          "telephone" => PHONE,
          "contactType" => "customer service",
          "areaServed" => "IN",
          "availableLanguage" => %w[en hi as]
        }
      ],
      "sameAs" => [],
      "hasOfferCatalog" => {
        "@type" => "OfferCatalog",
        "name" => "Karigaro home services",
        "itemListElement" => SERVICES.map do |service|
          {
            "@type" => "Offer",
            "itemOffered" => {
              "@type" => "Service",
              "name" => service[:name],
              "description" => service[:description],
              "areaServed" => "Guwahati",
              "provider" => { "@type" => "LocalBusiness", "name" => SITE_NAME }
            }
          }
        end
      }
    }
  end

  def faq_json_ld
    {
      "@context" => "https://schema.org",
      "@type" => "FAQPage",
      "mainEntity" => FAQS.map do |faq|
        {
          "@type" => "Question",
          "name" => faq[:question],
          "acceptedAnswer" => {
            "@type" => "Answer",
            "text" => faq[:answer]
          }
        }
      end
    }
  end

  def website_json_ld(base_url:)
    {
      "@context" => "https://schema.org",
      "@type" => "WebSite",
      "name" => SITE_NAME,
      "url" => base_url,
      "description" => DEFAULT_DESCRIPTION,
      "inLanguage" => "en-IN",
      "publisher" => {
        "@type" => "Organization",
        "name" => SITE_NAME,
        "url" => base_url,
        "logo" => {
          "@type" => "ImageObject",
          "url" => "#{base_url}/icon.png"
        }
      }
    }
  end
end
