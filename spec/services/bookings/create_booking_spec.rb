# frozen_string_literal: true

require "rails_helper"

RSpec.describe Bookings::CreateBooking do
  let(:city) { create(:city, slug: "guwahati") }
  let(:service) { create(:service, slug: "electrician") }

  before do
    Setting.seed_defaults!
    create(:city_service, city: city, service: service)
  end

  def valid_params(overrides = {})
    {
      city_slug: "guwahati",
      customer: { full_name: "Tinkal Deka", phone: "9864098640" },
      booking: {
        service_slug: "electrician",
        booking_type: "tatkal",
        description: "Power socket near kitchen is sparking"
      }.merge(overrides.fetch(:booking, {})),
      address: {
        full_address: "Zoo Road, Guwahati",
        latitude: 26.17,
        longitude: 91.78
      }
    }.deep_merge(overrides.except(:booking))
  end

  it "creates a tatkal booking with snapshotted fee and pending payment" do
    result = described_class.call(params: valid_params)

    expect(result).to be_success
    booking = result.value
    expect(booking.booking_type).to eq("tatkal")
    expect(booking.tatkal_fee_amount).to eq(150)
    expect(booking.payments.count).to eq(1)
    expect(booking.address).to be_present
  end

  it "rejects normal bookings without a valid date" do
    result = described_class.call(
      params: valid_params(booking: { booking_type: "normal", preferred_date: nil })
    )
    expect(result).to be_failure
    expect(result.error).to match(/Preferred date/)
  end

  it "upserts customers by phone" do
    described_class.call(params: valid_params)
    described_class.call(params: valid_params(customer: { full_name: "Tinkal D.", phone: "9864098640" }))
    expect(Customer.where(phone: "9864098640").count).to eq(1)
    expect(Customer.find_by(phone: "9864098640").full_name).to eq("Tinkal D.")
  end
end
