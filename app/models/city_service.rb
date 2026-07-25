# frozen_string_literal: true

# Join model: which services are live in which city.
class CityService < ApplicationRecord
  belongs_to :city
  belongs_to :service

  validates :service_id, uniqueness: { scope: :city_id }

  scope :active, -> { where(active: true) }
end
