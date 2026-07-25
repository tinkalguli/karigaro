# frozen_string_literal: true

# Service address for a booking (or future saved customer address).
# Coordinates are optional until Google Maps location picking is enabled.
class Address < ApplicationRecord
  belongs_to :addressable, polymorphic: true
  belongs_to :city

  validates :full_address, presence: true, length: { maximum: 500 }
  validates :latitude, numericality: { greater_than_or_equal_to: -90, less_than_or_equal_to: 90 }, allow_nil: true
  validates :longitude, numericality: { greater_than_or_equal_to: -180, less_than_or_equal_to: 180 }, allow_nil: true

  def coordinates
    return nil unless latitude && longitude

    [latitude.to_f, longitude.to_f]
  end

  def google_maps_url
    return nil unless coordinates

    "https://www.google.com/maps?q=#{latitude},#{longitude}"
  end
end
