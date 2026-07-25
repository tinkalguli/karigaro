# frozen_string_literal: true

# A bookable service category (Electrician, WiFi & Internet Repair, ...).
# `examples` is a jsonb list of typical jobs shown on the website; `icon` is
# an identifier mapped to an icon component on the frontend.
class Service < ApplicationRecord
  has_many :city_services, dependent: :destroy
  has_many :cities, through: :city_services
  has_many :technician_services, dependent: :destroy
  has_many :technicians, through: :technician_services
  has_many :bookings, dependent: :restrict_with_error

  validates :name, presence: true, length: { maximum: 80 }
  validates :slug, presence: true, uniqueness: true,
                   format: { with: /\A[a-z0-9-]+\z/, message: "only lowercase letters, digits and dashes" }
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validate :examples_must_be_string_array

  scope :active, -> { where(active: true) }
  scope :ordered, -> { order(:position, :name) }
  scope :available_in, lambda { |city|
    joins(:city_services).where(city_services: { city_id: city.id, active: true })
  }

  before_validation :generate_slug, on: :create

  def to_param
    slug
  end

  private

  def generate_slug
    self.slug ||= name&.parameterize
  end

  def examples_must_be_string_array
    return if examples.is_a?(Array) && examples.all?(String)

    errors.add(:examples, "must be an array of strings")
  end
end
