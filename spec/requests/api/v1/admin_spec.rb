# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::V1::Auth & Admin", type: :request do
  let!(:admin) { create(:user, email: "admin@karigaro.com", password: "password123") }

  describe "POST /api/v1/auth/login" do
    it "returns a JWT for valid credentials" do
      post "/api/v1/auth/login", params: { email: "admin@karigaro.com", password: "password123" }, as: :json
      expect(response).to have_http_status(:ok)
      expect(json["data"]["token"]).to be_present
      expect(json["data"]["user"]["email"]).to eq("admin@karigaro.com")
    end

    it "rejects bad passwords" do
      post "/api/v1/auth/login", params: { email: "admin@karigaro.com", password: "wrong" }, as: :json
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "GET /api/v1/admin/dashboard" do
    it "requires authentication" do
      get "/api/v1/admin/dashboard"
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns counters for admins" do
      get "/api/v1/admin/dashboard", headers: auth_headers_for(admin)
      expect(response).to have_http_status(:ok)
      expect(json["data"]["counters"]).to include("today_bookings", "pending_bookings")
    end
  end

  describe "booking assignment flow" do
    let(:city) { create(:city) }
    let(:service) { create(:service) }
    let(:booking) { create(:booking, city: city, service: service) }
    let(:technician) { create(:technician, city: city) }

    before { create(:technician_service, technician: technician, service: service) }

    it "assigns a technician and advances status" do
      patch "/api/v1/admin/bookings/#{booking.id}/assign_technician",
            params: { technician_id: technician.id },
            headers: auth_headers_for(admin),
            as: :json

      expect(response).to have_http_status(:ok)
      expect(json["data"]["status"]).to eq("assigned")
      expect(json["data"]["technician"]["full_name"]).to eq(technician.full_name)
    end
  end
end
