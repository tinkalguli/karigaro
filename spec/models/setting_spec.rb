# frozen_string_literal: true

require "rails_helper"

RSpec.describe Setting, type: :model do
  describe ".fetch" do
    it "returns the typed value from the database" do
      create(:setting, key: "tatkal_fee_inr", value: 200, value_type: "integer")
      expect(described_class.fetch("tatkal_fee_inr")).to eq(200)
    end

    it "falls back to DEFAULTS when missing" do
      expect(described_class.fetch("tatkal_fee_inr")).to eq(150)
    end
  end
end
