# frozen_string_literal: true

# A field technician. `status` drives availability-aware assignment; the
# current_* location columns are ready for future live GPS tracking.
class Technician < ApplicationRecord
  STATUSES = %w[available busy offline].freeze

  belongs_to :city
  has_many :technician_services, dependent: :destroy
  has_many :services, through: :technician_services
  has_many :bookings, dependent: :nullify

  validates :full_name, presence: true, length: { maximum: 100 }
  validates :phone, presence: true, uniqueness: true,
                    format: { with: Customer::INDIAN_PHONE_REGEX, message: "must be a valid 10-digit Indian mobile number" }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :status, inclusion: { in: STATUSES }
  validate :skills_must_be_string_array

  normalizes :phone, with: ->(value) { value.to_s.gsub(/\D/, "").delete_prefix("91").last(10) }

  scope :active, -> { where(active: true) }
  scope :available, -> { active.where(status: "available") }
  scope :skilled_in, ->(service) { joins(:technician_services).where(technician_services: { service_id: service.id }) }

  STATUSES.each do |value|
    define_method("#{value}?") { status == value }
  end

  def update_location!(latitude:, longitude:)
    update!(current_latitude: latitude, current_longitude: longitude, location_updated_at: Time.current)
  end

  def active_jobs_count
    bookings.where(status: Booking::ACTIVE_STATUSES).count
  end

  private

  def skills_must_be_string_array
    return if skills.is_a?(Array) && skills.all?(String)

    errors.add(:skills, "must be an array of strings")
  end
end
