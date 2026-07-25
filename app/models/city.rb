# frozen_string_literal: true

# A city the platform operates in. Adding a city is a data operation
# (row + city_services links), never a code change.
class City < ApplicationRecord
  has_many :city_services, dependent: :destroy
  has_many :services, through: :city_services
  has_many :technicians, dependent: :restrict_with_error
  has_many :bookings, dependent: :restrict_with_error

  validates :name, :state, :country, presence: true
  validates :slug, presence: true, uniqueness: true,
                   format: { with: /\A[a-z0-9-]+\z/, message: "only lowercase letters, digits and dashes" }
  validates :service_radius_km, numericality: { greater_than: 0 }

  scope :active, -> { where(active: true) }

  before_validation :generate_slug, on: :create

  def to_param
    slug
  end

  private

  def generate_slug
    self.slug ||= name&.parameterize
  end
end
