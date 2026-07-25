# frozen_string_literal: true

require "rails_helper"

RSpec.describe Booking, type: :model do
  subject(:booking) { build(:booking) }

  it { is_expected.to belong_to(:customer) }
  it { is_expected.to belong_to(:service) }
  it { is_expected.to belong_to(:city) }
  it { is_expected.to validate_presence_of(:description) }
  it { is_expected.to validate_inclusion_of(:booking_type).in_array(Booking::BOOKING_TYPES) }
  it { is_expected.to validate_inclusion_of(:status).in_array(Booking::STATUSES) }

  it "assigns a unique booking number on create" do
    booking.save!
    expect(booking.number).to match(/\AFM-\d{6}-[A-Z0-9]{6}\z/)
  end

  describe "#can_transition_to?" do
    it "allows pending → confirmed" do
      expect(booking.can_transition_to?("confirmed")).to be(true)
    end

    it "rejects pending → completed" do
      expect(booking.can_transition_to?("completed")).to be(false)
    end
  end
end
