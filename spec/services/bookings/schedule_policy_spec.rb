# frozen_string_literal: true

require "rails_helper"

RSpec.describe Bookings::SchedulePolicy do
  let(:policy) { described_class.new(now: Time.zone.parse("2026-07-25 14:00")) }

  before { Setting.seed_defaults! }

  it "exposes the configurable tatkal fee" do
    expect(policy.tatkal_fee).to eq(150)
  end

  it "includes today and tomorrow before cutoff" do
    expect(policy.available_dates).to include(Date.new(2026, 7, 25), Date.new(2026, 7, 26))
  end

  it "excludes today after the cutoff hour" do
    late = described_class.new(now: Time.zone.parse("2026-07-25 19:00"))
    expect(late.available_dates).to eq([Date.new(2026, 7, 26)])
  end

  it "filters past slots for today" do
    slots = policy.slots_for(Date.new(2026, 7, 25))
    expect(slots).not_to include("08:00 - 10:00")
    expect(slots).to include("16:00 - 18:00")
  end
end
