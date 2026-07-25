# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::V1::Bookings", type: :request do
  let(:city) { create(:city, slug: "guwahati") }
  let(:service) { create(:service, slug: "electrician") }

  before do
    Setting.seed_defaults!
    create(:city_service, city: city, service: service)
  end

  describe "POST /api/v1/bookings" do
    it "creates a booking and returns 201" do
      post "/api/v1/bookings", params: {
        city_slug: "guwahati",
        customer: { full_name: "Tinkal Deka", phone: "9864098640" },
        booking: {
          service_slug: "electrician",
          booking_type: "contract",
          description: "Full house rewiring for a 3BHK apartment"
        },
        address: { full_address: "Beltola, Guwahati", latitude: 26.12, longitude: 91.80 }
      }, as: :json

      expect(response).to have_http_status(:created)
      expect(json["data"]["number"]).to be_present
      expect(json["data"]["booking_type"]).to eq("contract")
    end

    it "returns 422 for invalid payloads" do
      post "/api/v1/bookings", params: {
        customer: { full_name: "X", phone: "123" },
        booking: { service_slug: "electrician", booking_type: "normal", description: "short" },
        address: { full_address: "x" }
      }, as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      expect(json["error"]["message"]).to be_present
    end
  end

  describe "GET /api/v1/bookings/:number" do
    let!(:booking) { create(:booking, :with_address, :tatkal, customer: create(:customer, phone: "9864098640"), service: service, city: city) }

    it "requires the matching phone number" do
      get "/api/v1/bookings/#{booking.number}", params: { phone: "9999999999" }
      expect(response).to have_http_status(:not_found)
    end

    it "returns the booking when phone matches" do
      get "/api/v1/bookings/#{booking.number}", params: { phone: "9864098640" }
      expect(response).to have_http_status(:ok)
      expect(json["data"]["number"]).to eq(booking.number)
    end
  end
end
